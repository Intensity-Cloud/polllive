import type { SyncMessage } from "../types";

/**
 * Thin wrapper around BroadcastChannel that gives every room its own
 * channel ("polllive:room:<code>"). All real state lives in IndexedDB;
 * this channel only carries small "something changed, go re-read the
 * database" pings plus presence heartbeats. This keeps every open tab
 * (host dashboard, N participant tabs) in sync in near real time
 * without a server, and degrades gracefully (falls back to polling) in
 * environments where BroadcastChannel isn't available.
 */
export class RoomBus {
  private channel: BroadcastChannel | null;
  private listeners = new Set<(msg: SyncMessage) => void>();
  private pollTimer: number | null = null;

  constructor(roomCode: string) {
    if (typeof BroadcastChannel !== "undefined") {
      this.channel = new BroadcastChannel(`polllive:room:${roomCode.toUpperCase()}`);
      this.channel.onmessage = (ev: MessageEvent<SyncMessage>) => {
        this.listeners.forEach((fn) => fn(ev.data));
      };
    } else {
      this.channel = null;
      // Fallback: fire a periodic synthetic ping so subscribers re-poll IndexedDB.
      this.pollTimer = window.setInterval(() => {
        this.listeners.forEach((fn) => fn({ type: "STATE_CHANGED", scope: "room", ts: Date.now() }));
      }, 1500);
    }
  }

  publish(msg: SyncMessage) {
    this.channel?.postMessage(msg);
  }

  subscribe(fn: (msg: SyncMessage) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  close() {
    this.channel?.close();
    if (this.pollTimer) window.clearInterval(this.pollTimer);
    this.listeners.clear();
  }
}

const busCache = new Map<string, RoomBus>();

/** Get (or lazily create) the shared bus instance for a room code. */
export function getRoomBus(roomCode: string): RoomBus {
  const key = roomCode.toUpperCase();
  let bus = busCache.get(key);
  if (!bus) {
    bus = new RoomBus(key);
    busCache.set(key, bus);
  }
  return bus;
}
