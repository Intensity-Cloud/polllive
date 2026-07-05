import Dexie, { type Table } from "dexie";
import type { Room, Question, Participant, Response } from "../types";

/**
 * PollLive persistence layer.
 *
 * All durable room state lives in IndexedDB (via Dexie) so a host or
 * participant can close the tab or refresh mid-session and resume exactly
 * where they left off. localStorage is used only for small session flags
 * (e.g. "which room/participant am I currently attached to") — see
 * `lib/session.ts`.
 */
class PollLiveDB extends Dexie {
  rooms!: Table<Room, string>;
  questions!: Table<Question, string>;
  participants!: Table<Participant, string>;
  responses!: Table<Response, string>;

  constructor() {
    super("polllive-db");
    this.version(1).stores({
      rooms: "id, code, status, updatedAt",
      questions: "id, roomId, order, status",
      participants: "id, roomId, connected",
      responses: "id, roomId, questionId, participantId, [questionId+participantId]",
    });
  }
}

export const db = new PollLiveDB();

/* ------------------------------------------------------------------ */
/* Convenience query helpers                                          */
/* ------------------------------------------------------------------ */

export async function getRoomByCode(code: string): Promise<Room | undefined> {
  return db.rooms.where("code").equals(code.toUpperCase()).first();
}

export async function getRoomState(roomId: string) {
  const [room, questions, participants, responses] = await Promise.all([
    db.rooms.get(roomId),
    db.questions.where("roomId").equals(roomId).sortBy("order"),
    db.participants.where("roomId").equals(roomId).toArray(),
    db.responses.where("roomId").equals(roomId).toArray(),
  ]);
  return { room, questions, participants, responses };
}

export async function wipeRoom(roomId: string) {
  await db.transaction("rw", db.rooms, db.questions, db.participants, db.responses, async () => {
    await db.rooms.delete(roomId);
    await db.questions.where("roomId").equals(roomId).delete();
    await db.participants.where("roomId").equals(roomId).delete();
    await db.responses.where("roomId").equals(roomId).delete();
  });
}
