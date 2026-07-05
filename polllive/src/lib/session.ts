/**
 * Small, ephemeral flags that identify *this browser tab's* role and
 * identity. Kept in localStorage (cheap, synchronous) — never used for
 * the actual room/poll data, which lives in IndexedDB.
 */

const KEYS = {
  role: "polllive:role", // "host" | "participant"
  roomId: "polllive:roomId",
  participantId: "polllive:participantId",
  theme: "polllive:theme", // "light" | "dark"
  tabId: "polllive:tabId",
} as const;

export type Role = "host" | "participant";

export function getTabId(): string {
  let id = sessionStorage.getItem(KEYS.tabId);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(KEYS.tabId, id);
  }
  return id;
}

export function saveSession(role: Role, roomId: string, participantId?: string) {
  localStorage.setItem(KEYS.role, role);
  localStorage.setItem(KEYS.roomId, roomId);
  if (participantId) localStorage.setItem(KEYS.participantId, participantId);
}

export function getSession(): { role: Role | null; roomId: string | null; participantId: string | null } {
  return {
    role: (localStorage.getItem(KEYS.role) as Role) || null,
    roomId: localStorage.getItem(KEYS.roomId),
    participantId: localStorage.getItem(KEYS.participantId),
  };
}

export function clearSession() {
  localStorage.removeItem(KEYS.role);
  localStorage.removeItem(KEYS.roomId);
  localStorage.removeItem(KEYS.participantId);
}

export function getTheme(): "light" | "dark" {
  return (localStorage.getItem(KEYS.theme) as "light" | "dark") || "light";
}

export function setTheme(theme: "light" | "dark") {
  localStorage.setItem(KEYS.theme, theme);
}
