import { db } from "./db";
import { newId, randomAvatar } from "./id";
import type { Question, Room, Participant, Response } from "../types";

export const DEMO_ROOM_CODE = "SPACE1";

const DEMO_NAMES = [
  "Aiden", "Priya", "Mateo", "Sofia", "Kenji", "Amara", "Liam", "Fatima",
  "Noah", "Zainab", "Ivy", "Hassan", "Mila", "Oliver", "Ravi", "Chloe",
  "Yusuf", "Elena", "Theo", "Nadia", "Leo", "Sana", "Emma", "Diego",
];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Insert a fully-populated demo session, but only if it doesn't already exist. */
export async function ensureSeedData() {
  const existing = await db.rooms.where("code").equals(DEMO_ROOM_CODE).first();
  if (existing) return;

  const now = Date.now();
  const roomId = newId("room");

  const room: Room = {
    id: roomId,
    code: DEMO_ROOM_CODE,
    title: "Intro to Astronomy — Live Session",
    hostName: "Ms. Rivera",
    status: "live",
    currentQuestionId: null,
    createdAt: now - 1000 * 60 * 22,
    updatedAt: now,
  };

  const q1: Question = {
    id: newId("q"),
    roomId,
    type: "mcq",
    prompt: "Which planet has the most moons in our solar system?",
    options: [
      { id: "o1", text: "Jupiter" },
      { id: "o2", text: "Saturn" },
      { id: "o3", text: "Neptune" },
      { id: "o4", text: "Uranus" },
    ],
    order: 0,
    status: "closed",
    startedAt: now - 1000 * 60 * 20,
    closedAt: now - 1000 * 60 * 18,
  };

  const q2: Question = {
    id: newId("q"),
    roomId,
    type: "quiz",
    prompt: "How long does it take light from the Sun to reach Earth?",
    options: [
      { id: "o1", text: "8 minutes" },
      { id: "o2", text: "8 seconds" },
      { id: "o3", text: "1 hour" },
      { id: "o4", text: "8 hours" },
    ],
    correctOptionId: "o1",
    timeLimitSec: 20,
    order: 1,
    status: "closed",
    startedAt: now - 1000 * 60 * 14,
    closedAt: now - 1000 * 60 * 13,
    pointsAwarded: 100,
  };

  const q3: Question = {
    id: newId("q"),
    roomId,
    type: "open",
    prompt: "In one word: what comes to mind when you think of space?",
    options: [],
    order: 2,
    status: "active",
    startedAt: now - 1000 * 60 * 2,
  };

  const q4: Question = {
    id: newId("q"),
    roomId,
    type: "mcq",
    prompt: "What galaxy do we live in?",
    options: [
      { id: "o1", text: "Andromeda" },
      { id: "o2", text: "Milky Way" },
      { id: "o3", text: "Triangulum" },
      { id: "o4", text: "Whirlpool" },
    ],
    order: 3,
    status: "draft",
  };

  room.currentQuestionId = q3.id;

  const participantCount = 24;
  const participants: Participant[] = Array.from({ length: participantCount }).map((_, i) => ({
    id: newId("p"),
    roomId,
    name: DEMO_NAMES[i % DEMO_NAMES.length],
    emoji: randomAvatar(),
    joinedAt: now - 1000 * 60 * (21 - (i % 20)),
    lastSeenAt: now - Math.floor(Math.random() * 4000),
    score: 0,
    connected: Math.random() > 0.12,
  }));

  const responses: Response[] = [];

  // Q1 (mcq) — weighted distribution, ~92% response rate
  const q1Weights = [0.52, 0.28, 0.11, 0.09];
  participants.forEach((p, i) => {
    if (i % 12 === 0) return; // some non-responders
    const r = Math.random();
    let acc = 0;
    let chosen = q1.options[0].id;
    for (let k = 0; k < q1Weights.length; k++) {
      acc += q1Weights[k];
      if (r <= acc) {
        chosen = q1.options[k].id;
        break;
      }
    }
    responses.push({
      id: newId("r"),
      roomId,
      questionId: q1.id,
      participantId: p.id,
      optionId: chosen,
      submittedAt: q1.startedAt! + Math.floor(Math.random() * 15000),
    });
  });

  // Q2 (quiz) — ~85% response rate, correct answer weighted highest, award points
  const q2Weights = [0.61, 0.14, 0.13, 0.12];
  participants.forEach((p, i) => {
    if (i % 7 === 0) return;
    const r = Math.random();
    let acc = 0;
    let chosen = q2.options[0].id;
    for (let k = 0; k < q2Weights.length; k++) {
      acc += q2Weights[k];
      if (r <= acc) {
        chosen = q2.options[k].id;
        break;
      }
    }
    const timeTakenMs = 1200 + Math.floor(Math.random() * 14000);
    const correct = chosen === q2.correctOptionId;
    if (correct) {
      const speedBonus = Math.max(0, 1 - timeTakenMs / ((q2.timeLimitSec ?? 20) * 1000));
      p.score += Math.round((q2.pointsAwarded ?? 100) * (0.5 + 0.5 * speedBonus));
    }
    responses.push({
      id: newId("r"),
      roomId,
      questionId: q2.id,
      participantId: p.id,
      optionId: chosen,
      correct,
      timeTakenMs,
      submittedAt: q2.startedAt! + timeTakenMs,
    });
  });

  // Q3 (open / word cloud) — realistic word soup, ~60% responded so far (still active)
  const words = [
    "infinity", "stars", "wonder", "galaxies", "silence", "vast", "mystery", "aliens",
    "wonder", "stars", "black holes", "infinity", "dark", "cold", "vast", "stars",
    "nebula", "curiosity", "gravity", "stars", "infinity", "peaceful", "vast", "unknown",
  ];
  participants.forEach((p, i) => {
    if (i % 3 === 0) return; // still active, not everyone answered yet
    responses.push({
      id: newId("r"),
      roomId,
      questionId: q3.id,
      participantId: p.id,
      text: rand(words),
      submittedAt: q3.startedAt! + Math.floor(Math.random() * 90000),
    });
  });

  await db.transaction("rw", db.rooms, db.questions, db.participants, db.responses, async () => {
    await db.rooms.put(room);
    await db.questions.bulkPut([q1, q2, q3, q4]);
    await db.participants.bulkPut(participants);
    await db.responses.bulkPut(responses);
  });
}
