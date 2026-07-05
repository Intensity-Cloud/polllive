export type QuestionType = "mcq" | "quiz" | "open";

export type RoomStatus = "lobby" | "live" | "ended";

export type QuestionStatus = "draft" | "active" | "closed";

export interface Option {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  roomId: string;
  type: QuestionType;
  prompt: string;
  options: Option[]; // empty for "open" type
  correctOptionId?: string; // only for "quiz"
  timeLimitSec?: number; // only for "quiz"
  order: number;
  status: QuestionStatus;
  startedAt?: number; // epoch ms, set when activated
  closedAt?: number;
  pointsAwarded?: number; // base points for quiz correctness
}

export interface Room {
  id: string;
  code: string;
  title: string;
  hostName: string;
  status: RoomStatus;
  currentQuestionId: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Participant {
  id: string;
  roomId: string;
  name: string;
  emoji: string;
  joinedAt: number;
  lastSeenAt: number;
  score: number;
  connected: boolean;
}

export interface Response {
  id: string;
  roomId: string;
  questionId: string;
  participantId: string;
  optionId?: string; // mcq / quiz
  text?: string; // open
  correct?: boolean; // quiz
  timeTakenMs?: number;
  submittedAt: number;
}

/** Messages exchanged over BroadcastChannel between tabs in the same room */
export type SyncMessage =
  | { type: "PING"; from: string; ts: number }
  | { type: "STATE_CHANGED"; scope: "room" | "question" | "response" | "participant"; ts: number }
  | { type: "REQUEST_SNAPSHOT"; from: string }
  | { type: "PARTICIPANT_HEARTBEAT"; participantId: string; ts: number }
  | { type: "PARTICIPANT_LEFT"; participantId: string };

export interface RoomSnapshotExport {
  room: Room;
  questions: Question[];
  participants: Participant[];
  responses: Response[];
  exportedAt: number;
}
