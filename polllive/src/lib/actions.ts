import { db } from "./db";
import { getRoomBus } from "./bus";
import { newId, newRoomCode, randomAvatar } from "./id";
import type { Question, QuestionType, Room, Participant, Response } from "../types";

function ping(code: string, scope: "room" | "question" | "response" | "participant") {
  getRoomBus(code).publish({ type: "STATE_CHANGED", scope, ts: Date.now() });
}

/* ------------------------------- Rooms ------------------------------- */

export async function createRoom(title: string, hostName: string): Promise<Room> {
  let code = newRoomCode();
  // Vanishingly unlikely, but guard against collisions anyway.
  while (await db.rooms.where("code").equals(code).first()) code = newRoomCode();

  const room: Room = {
    id: newId("room"),
    code,
    title: title.trim() || "Untitled session",
    hostName: hostName.trim() || "Host",
    status: "lobby",
    currentQuestionId: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  await db.rooms.put(room);
  return room;
}

export async function setRoomStatus(room: Room, status: Room["status"]) {
  await db.rooms.update(room.id, { status, updatedAt: Date.now() });
  ping(room.code, "room");
}

export async function deleteRoom(room: Room) {
  await db.transaction("rw", db.rooms, db.questions, db.participants, db.responses, async () => {
    await db.rooms.delete(room.id);
    await db.questions.where("roomId").equals(room.id).delete();
    await db.participants.where("roomId").equals(room.id).delete();
    await db.responses.where("roomId").equals(room.id).delete();
  });
  ping(room.code, "room");
}

/* ----------------------------- Questions ------------------------------ */

export async function addQuestion(
  room: Room,
  input: {
    type: QuestionType;
    prompt: string;
    options: string[];
    correctOptionIndex?: number;
    timeLimitSec?: number;
  }
): Promise<Question> {
  const count = await db.questions.where("roomId").equals(room.id).count();
  const options = input.options
    .filter((o) => o.trim().length > 0)
    .map((text, i) => ({ id: `o${i + 1}`, text: text.trim() }));

  const question: Question = {
    id: newId("q"),
    roomId: room.id,
    type: input.type,
    prompt: input.prompt.trim(),
    options,
    correctOptionId:
      input.type === "quiz" && input.correctOptionIndex !== undefined
        ? options[input.correctOptionIndex]?.id
        : undefined,
    timeLimitSec: input.type === "quiz" ? input.timeLimitSec ?? 20 : undefined,
    order: count,
    status: "draft",
    pointsAwarded: input.type === "quiz" ? 100 : undefined,
  };
  await db.questions.put(question);
  ping(room.code, "question");
  return question;
}

export async function updateQuestion(roomCode: string, questionId: string, patch: Partial<Question>) {
  await db.questions.update(questionId, patch);
  ping(roomCode, "question");
}

export async function deleteQuestion(roomCode: string, questionId: string) {
  await db.transaction("rw", db.questions, db.responses, async () => {
    await db.questions.delete(questionId);
    await db.responses.where("questionId").equals(questionId).delete();
  });
  ping(roomCode, "question");
}

export async function activateQuestion(room: Room, questionId: string) {
  await db.transaction("rw", db.rooms, db.questions, async () => {
    // close any currently active question first
    const active = await db.questions.where({ roomId: room.id, status: "active" }).toArray();
    for (const q of active) {
      await db.questions.update(q.id, { status: "closed", closedAt: Date.now() });
    }
    await db.questions.update(questionId, { status: "active", startedAt: Date.now(), closedAt: undefined });
    await db.rooms.update(room.id, { currentQuestionId: questionId, status: "live", updatedAt: Date.now() });
  });
  ping(room.code, "question");
}

export async function closeQuestion(room: Room, questionId: string) {
  await db.questions.update(questionId, { status: "closed", closedAt: Date.now() });
  ping(room.code, "question");
}

/* ---------------------------- Participants ----------------------------- */

export async function joinRoom(room: Room, name: string): Promise<Participant> {
  const participant: Participant = {
    id: newId("p"),
    roomId: room.id,
    name: name.trim() || "Guest",
    emoji: randomAvatar(),
    joinedAt: Date.now(),
    lastSeenAt: Date.now(),
    score: 0,
    connected: true,
  };
  await db.participants.put(participant);
  ping(room.code, "participant");
  return participant;
}

export async function heartbeatParticipant(roomCode: string, participantId: string) {
  await db.participants.update(participantId, { lastSeenAt: Date.now(), connected: true });
  getRoomBus(roomCode).publish({ type: "PARTICIPANT_HEARTBEAT", participantId, ts: Date.now() });
}

export async function markParticipantLeft(roomCode: string, participantId: string) {
  await db.participants.update(participantId, { connected: false });
  getRoomBus(roomCode).publish({ type: "PARTICIPANT_LEFT", participantId });
}

export async function removeParticipant(roomCode: string, participantId: string) {
  await db.transaction("rw", db.participants, db.responses, async () => {
    await db.participants.delete(participantId);
    await db.responses.where("participantId").equals(participantId).delete();
  });
  ping(roomCode, "participant");
}

/* ------------------------------ Responses ------------------------------- */

export async function submitResponse(
  room: Room,
  question: Question,
  participantId: string,
  answer: { optionId?: string; text?: string },
  timeTakenMs?: number
): Promise<Response> {
  const existing = await db.responses
    .where({ questionId: question.id, participantId })
    .first();
  if (existing) return existing; // one answer per question per participant

  const correct =
    question.type === "quiz" && answer.optionId ? answer.optionId === question.correctOptionId : undefined;

  const response: Response = {
    id: newId("r"),
    roomId: room.id,
    questionId: question.id,
    participantId,
    optionId: answer.optionId,
    text: answer.text?.trim(),
    correct,
    timeTakenMs,
    submittedAt: Date.now(),
  };
  await db.responses.put(response);

  if (correct) {
    const limitMs = (question.timeLimitSec ?? 20) * 1000;
    const speedBonus = Math.max(0, 1 - (timeTakenMs ?? limitMs) / limitMs);
    const points = Math.round((question.pointsAwarded ?? 100) * (0.5 + 0.5 * speedBonus));
    const p = await db.participants.get(participantId);
    if (p) await db.participants.update(participantId, { score: p.score + points });
  }

  ping(room.code, "response");
  return response;
}
