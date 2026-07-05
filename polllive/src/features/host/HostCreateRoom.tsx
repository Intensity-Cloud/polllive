import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Rocket, History } from "lucide-react";
import { TopNav } from "../../components/layout/TopNav";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { createRoom } from "../../lib/actions";
import { db } from "../../lib/db";
import { getSession, saveSession } from "../../lib/session";
import type { Room } from "../../types";

export function HostCreateRoom() {
  const [title, setTitle] = useState("");
  const [hostName, setHostName] = useState("");
  const [creating, setCreating] = useState(false);
  const [priorRoom, setPriorRoom] = useState<Room | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const session = getSession();
    if (session.role === "host" && session.roomId) {
      db.rooms.get(session.roomId).then((room) => {
        if (room && room.status !== "ended") setPriorRoom(room);
      });
    }
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    const room = await createRoom(title, hostName || "Host");
    saveSession("host", room.id);
    navigate(`/host/${room.code}`);
  }

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
      <TopNav />
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        {priorRoom && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <Card className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-warn-500/10 text-warn-600">
                  <History size={16} />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-900 dark:text-paper-100">Resume "{priorRoom.title}"?</p>
                  <p className="text-xs text-ink-500 dark:text-paper-300/60">Room {priorRoom.code} is still open.</p>
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => navigate(`/host/${priorRoom.code}`)}>
                Resume
              </Button>
            </Card>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="p-7">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-brand-600/10 text-brand-600 dark:text-brand-400">
              <Rocket size={20} />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-paper-50">Set up your session</h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">
              You'll get a room code participants can join from any phone.
            </p>

            <form onSubmit={handleCreate} className="mt-6 flex flex-col gap-4">
              <Input
                label="Session title"
                placeholder="e.g. Chapter 4 Review"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
              <Input
                label="Your name"
                placeholder="e.g. Ms. Rivera"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
              />
              <Button type="submit" size="lg" loading={creating} className="mt-2">
                Create session
              </Button>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
