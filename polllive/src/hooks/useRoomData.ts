import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../lib/db";
import { getRoomBus } from "../lib/bus";
import type { SyncMessage } from "../types";

/**
 * Subscribes to a room's full state. `useLiveQuery` already re-runs
 * automatically whenever *this* tab writes to Dexie. To pick up writes
 * made by *other* tabs (host tab + N participant tabs, or vice versa),
 * we bump a local `tick` counter whenever a BroadcastChannel message
 * arrives, which is included in the liveQuery's dependency array and
 * forces a fresh read from IndexedDB.
 */
export function useRoomData(roomCode: string | null) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!roomCode) return;
    const bus = getRoomBus(roomCode);
    const unsub = bus.subscribe((msg: SyncMessage) => {
      if (msg.type === "STATE_CHANGED" || msg.type === "PARTICIPANT_HEARTBEAT" || msg.type === "PARTICIPANT_LEFT") {
        setTick((t) => t + 1);
      }
    });
    return unsub;
  }, [roomCode]);

  const data = useLiveQuery(async () => {
    if (!roomCode) return null;
    const room = await db.rooms.where("code").equals(roomCode.toUpperCase()).first();
    if (!room) return { room: null, questions: [], participants: [], responses: [] };
    const [questions, participants, responses] = await Promise.all([
      db.questions.where("roomId").equals(room.id).sortBy("order"),
      db.participants.where("roomId").equals(room.id).toArray(),
      db.responses.where("roomId").equals(room.id).toArray(),
    ]);
    return { room, questions, participants, responses };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, tick]);

  return {
    room: data?.room ?? null,
    questions: data?.questions ?? [],
    participants: data?.participants ?? [],
    responses: data?.responses ?? [],
    loading: data === undefined,
  };
}
