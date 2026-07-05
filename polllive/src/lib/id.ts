import { customAlphabet, nanoid } from "nanoid";

// Unambiguous alphabet — no 0/O, 1/I/L confusion.
const codeAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const generateCode = customAlphabet(codeAlphabet, 5);

export function newRoomCode(): string {
  return generateCode();
}

export function newId(prefix: string): string {
  return `${prefix}_${nanoid(10)}`;
}

const PARTICIPANT_EMOJIS = [
  "🦊", "🐼", "🐨", "🦁", "🐸", "🐙", "🦄", "🐝", "🦉", "🐳",
  "🐢", "🦋", "🐧", "🦖", "🐬", "🦩", "🐺", "🦔", "🐯", "🦈",
];

export function randomAvatar(): string {
  return PARTICIPANT_EMOJIS[Math.floor(Math.random() * PARTICIPANT_EMOJIS.length)];
}
