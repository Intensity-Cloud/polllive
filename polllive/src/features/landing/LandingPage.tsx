import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Cloud, Timer, Wifi, WifiOff } from "lucide-react";
import { TopNav } from "../../components/layout/TopNav";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Card } from "../../components/ui/Card";
import { SplitFlap } from "../../components/ui/SplitFlap";
import { getRoomByCode } from "../../lib/db";
import { DEMO_ROOM_CODE } from "../../lib/seed";
import { useToastStore } from "../../store/useToastStore";

export function LandingPage() {
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setJoinError("Enter the 5-character room code.");
      return;
    }
    const room = await getRoomByCode(code);
    if (!room) {
      setJoinError("No live session with that code.");
      return;
    }
    navigate(`/play/${code}`);
  }

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
      <TopNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-600/[0.06] to-transparent dark:from-brand-500/[0.08]" />
        <div className="mx-auto max-w-5xl px-4 pb-16 pt-16 text-center sm:px-6 sm:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8 flex justify-center"
          >
            <SplitFlap value="POLL" size="lg" tone="ink" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="text-balance font-display text-4xl font-bold tracking-tight text-ink-900 dark:text-paper-50 sm:text-6xl"
          >
            Ask the room.
            <br />
            <span className="text-brand-600 dark:text-brand-400">Watch it answer live.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="mx-auto mt-5 max-w-xl text-balance text-lg text-ink-600 dark:text-paper-300/80"
          >
            Live polls, timed quizzes, and word clouds that update in real time — no server,
            no sign-up, no lag. Just a room code and a projector.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-2"
          >
            <Card className="p-6 text-left">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-brand-600/10 text-brand-600 dark:text-brand-400">
                <BarChart3 size={20} />
              </div>
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">Host a session</h3>
              <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">
                Build polls, timed quizzes, and word clouds, then run them on the big screen.
              </p>
              <Button className="mt-4 w-full justify-between" onClick={() => navigate("/host")}>
                Start hosting <ArrowRight size={16} />
              </Button>
            </Card>

            <Card className="p-6 text-left">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-live-500/10 text-live-600 dark:text-live-400">
                <Timer size={20} />
              </div>
              <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">Join a session</h3>
              <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">Enter the code shown on the host's screen.</p>
              <form onSubmit={handleJoin} className="mt-4 flex gap-2">
                <Input
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase());
                    setJoinError("");
                  }}
                  placeholder="e.g. SPACE1"
                  maxLength={6}
                  error={joinError}
                  className="font-mono uppercase tracking-widest"
                />
                <Button type="submit" variant="live" className="shrink-0">
                  Join
                </Button>
              </form>
              <button
                type="button"
                className="mt-3 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                onClick={() => {
                  setJoinCode(DEMO_ROOM_CODE);
                  push(`Try the live demo room: ${DEMO_ROOM_CODE}`, "info");
                }}
              >
                Or try the demo room →
              </button>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { icon: <Wifi size={18} />, title: "Real-time, no server", body: "BroadcastChannel keeps every open tab in sync instantly." },
            { icon: <Cloud size={18} />, title: "Survives a refresh", body: "Every response is written to IndexedDB the moment it's submitted." },
            { icon: <WifiOff size={18} />, title: "Works offline", body: "100% client-side — deploy it as a static site anywhere." },
          ].map((f) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="rounded-[var(--radius-md)] border border-paper-300/60 bg-white/60 p-5 dark:border-ink-700 dark:bg-ink-900/40"
            >
              <div className="mb-2 text-brand-600 dark:text-brand-400">{f.icon}</div>
              <h4 className="font-display text-sm font-semibold text-ink-900 dark:text-paper-100">{f.title}</h4>
              <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
