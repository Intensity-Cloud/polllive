import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { LogIn, Users } from "lucide-react";
import { TopNav } from "../../components/layout/TopNav";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { SplitFlap } from "../../components/ui/SplitFlap";
import { getRoomByCode } from "../../lib/db";
import { joinRoom } from "../../lib/actions";
import { saveSession, getSession } from "../../lib/session";
import { db } from "../../lib/db";
import type { Room } from "../../types";

export function JoinRoom() {
  const params = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(params.code?.toUpperCase() ?? "");
  const [name, setName] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(!!params.code);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (params.code) {
      getRoomByCode(params.code).then((r) => {
        setRoom(r ?? null);
        if (!r) setError(`No live session with code "${params.code?.toUpperCase()}".`);
        setChecking(false);
      });
    }
  }, [params.code]);

  // If this browser already has an active participant identity for this room, skip straight in.
  useEffect(() => {
    if (!room) return;
    const session = getSession();
    if (session.role === "participant" && session.roomId === room.id && session.participantId) {
      db.participants.get(session.participantId).then((p) => {
        if (p) navigate(`/play/${room.code}`, { replace: true });
      });
    }
  }, [room, navigate]);

  async function handleFindRoom(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setChecking(true);
    const r = await getRoomByCode(code.trim());
    setChecking(false);
    if (!r) {
      setError("No live session with that code. Double-check and try again.");
      return;
    }
    if (r.status === "ended") {
      setError("This session has ended.");
      return;
    }
    setRoom(r);
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!room) return;
    if (!name.trim()) {
      setError("Tell us what to call you.");
      return;
    }
    setJoining(true);
    const participant = await joinRoom(room, name);
    saveSession("participant", room.id, participant.id);
    navigate(`/play/${room.code}`);
  }

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
      <TopNav />
      <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md flex-col justify-center px-4 py-10 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card className="p-7">
            {!room ? (
              <>
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] bg-live-500/10 text-live-600 dark:text-live-400">
                  <LogIn size={20} />
                </div>
                <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-paper-50">Enter room code</h1>
                <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">
                  Ask your host for the 5-character code shown on their screen.
                </p>
                <form onSubmit={handleFindRoom} className="mt-6 flex flex-col gap-4">
                  <Input
                    autoFocus
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.toUpperCase());
                      setError("");
                    }}
                    placeholder="e.g. SPACE1"
                    maxLength={6}
                    className="text-center font-mono text-xl uppercase tracking-[0.3em]"
                    error={error}
                  />
                  <Button type="submit" size="lg" loading={checking}>
                    Find session
                  </Button>
                </form>
              </>
            ) : (
              <>
                <div className="mb-5 flex items-center justify-between">
                  <SplitFlap value={room.code} size="sm" tone="brand" />
                  <div className="flex items-center gap-1.5 text-xs text-ink-500 dark:text-paper-300/60">
                    <Users size={13} /> {room.title}
                  </div>
                </div>
                <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-paper-50">What's your name?</h1>
                <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">
                  This is how you'll appear on the host's screen.
                </p>
                <form onSubmit={handleJoin} className="mt-6 flex flex-col gap-4">
                  <Input
                    autoFocus
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. Priya"
                    maxLength={24}
                    error={error}
                  />
                  <Button type="submit" size="lg" variant="live" loading={joining}>
                    Join session
                  </Button>
                </form>
              </>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
