import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Download, FileJson, Plus, Users, CheckCircle2, Square, Rocket } from "lucide-react";
import { TopNav } from "../../components/layout/TopNav";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Badge, LiveBadge } from "../../components/ui/Badge";
import { SplitFlap } from "../../components/ui/SplitFlap";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { QuestionEditor } from "./QuestionEditor";
import { QuestionCard } from "./QuestionCard";
import { ParticipantPanel } from "./ParticipantPanel";
import { useRoomData } from "../../hooks/useRoomData";
import {
  activateQuestion,
  addQuestion,
  closeQuestion,
  deleteQuestion,
  removeParticipant,
  setRoomStatus,
} from "../../lib/actions";
import { exportResultsCSV, exportSnapshotJSON } from "../../lib/export";
import { useToastStore } from "../../store/useToastStore";
import type { QuestionType } from "../../types";

export function HostDashboard() {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const push = useToastStore((s) => s.push);
  const { room, questions, participants, responses, loading } = useRoomData(code);
  const [editorOpen, setEditorOpen] = useState(false);

  const connectedCount = participants.filter((p) => p.connected).length;
  const activeQuestion = questions.find((q) => q.status === "active");
  const totalResponses = responses.length;
  const avgResponseRate = useMemo(() => {
    const withAnswers = questions.filter((q) => q.status !== "draft");
    if (withAnswers.length === 0 || participants.length === 0) return 0;
    const rates = withAnswers.map((q) => responses.filter((r) => r.questionId === q.id).length / participants.length);
    return Math.round((rates.reduce((a, b) => a + b, 0) / rates.length) * 100);
  }, [questions, responses, participants]);

  // Auto-close a timed quiz the moment its countdown runs out, so the
  // host doesn't have to babysit the clock.
  useEffect(() => {
    if (!room || !activeQuestion || activeQuestion.type !== "quiz" || !activeQuestion.startedAt) return;
    const limitMs = (activeQuestion.timeLimitSec ?? 20) * 1000;
    const remaining = activeQuestion.startedAt + limitMs - Date.now();
    if (remaining <= 0) {
      closeQuestion(room, activeQuestion.id);
      return;
    }
    const timer = setTimeout(() => closeQuestion(room, activeQuestion.id), remaining + 150);
    return () => clearTimeout(timer);
  }, [room, activeQuestion]);

  if (loading) {
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
        <TopNav />
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <SkeletonDashboard />
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
        <TopNav />
        <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
          <EmptyState
            icon={<Square size={20} />}
            title="Session not found"
            description={`No room matches code "${code}". It may have ended.`}
            action={<Button onClick={() => navigate("/host")}>Create a new session</Button>}
          />
        </div>
      </div>
    );
  }

  async function handleAddQuestion(input: {
    type: QuestionType;
    prompt: string;
    options: string[];
    correctOptionIndex?: number;
    timeLimitSec?: number;
  }) {
    await addQuestion(room!, input);
    setEditorOpen(false);
    push("Question added", "success");
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(room!.code);
    push("Room code copied", "success");
  }

  function handleCopyLink() {
    const url = `${window.location.origin}/play/${room!.code}`;
    navigator.clipboard.writeText(url);
    push("Join link copied", "success");
  }

  async function handleEndSession() {
    await setRoomStatus(room!, "ended");
    push("Session ended", "info");
  }

  return (
    <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
      <TopNav
        right={
          <div className="hidden items-center gap-2 sm:flex">
            <Badge tone="neutral">{room.status === "ended" ? "Ended" : "Hosting"}</Badge>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Stage / hero */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="stage-grid relative overflow-hidden rounded-[var(--radius-xl)] bg-ink-950 p-6 text-paper-50 shadow-[var(--shadow-panel-lg)] sm:p-8"
        >
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2">
                {room.status === "live" ? <LiveBadge label="SESSION LIVE" /> : <Badge tone="neutral">Lobby</Badge>}
                <span className="text-xs text-paper-300/60">Hosted by {room.hostName}</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-balance sm:text-3xl">{room.title}</h1>
              <p className="mt-1 text-sm text-paper-300/70">Participants join at this URL with the code below</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <SplitFlap value={room.code} size="md" tone="brand" />
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-paper-100 transition-colors hover:bg-white/10"
                >
                  <Copy size={13} /> Copy code
                </button>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-paper-100 transition-colors hover:bg-white/10"
                >
                  <Copy size={13} /> Copy join link
                </button>
              </div>
            </div>

            <div className="flex gap-6 sm:gap-8">
              <StatBlock icon={<Users size={15} />} label="Participants" value={connectedCount} />
              <StatBlock icon={<CheckCircle2 size={15} />} label="Avg. response rate" value={`${avgResponseRate}%`} />
              <StatBlock icon={<Rocket size={15} />} label="Responses" value={totalResponses} />
            </div>
          </div>

          {room.status !== "ended" && (
            <div className="relative z-10 mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
              <Button variant="ghost" size="sm" className="text-paper-100 hover:bg-white/10" onClick={handleEndSession}>
                End session
              </Button>
            </div>
          )}
        </motion.div>

        {/* Body */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-paper-100">Questions</h2>
              <Button size="sm" icon={<Plus size={15} />} onClick={() => setEditorOpen(true)}>
                New question
              </Button>
            </div>

            {questions.length === 0 ? (
              <EmptyState
                icon={<Plus size={22} />}
                title="No questions yet"
                description="Add a multiple-choice poll, a timed quiz, or an open word-cloud question to get started."
                action={<Button onClick={() => setEditorOpen(true)}>Add your first question</Button>}
              />
            ) : (
              <AnimatePresence initial={false}>
                <div className="flex flex-col gap-3">
                  {questions.map((q) => (
                    <QuestionCard
                      key={q.id}
                      question={q}
                      responses={responses.filter((r) => r.questionId === q.id)}
                      participantCount={participants.length}
                      onActivate={() => activateQuestion(room, q.id)}
                      onClose={() => closeQuestion(room, q.id)}
                      onDelete={() => deleteQuestion(room.code, q.id)}
                    />
                  ))}
                </div>
              </AnimatePresence>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <Card className="p-4">
              <h3 className="mb-3 font-display text-sm font-semibold text-ink-900 dark:text-paper-100">
                Participants ({participants.length})
              </h3>
              <ParticipantPanel participants={participants} onRemove={(id) => removeParticipant(room.code, id)} />
            </Card>

            <Card className="p-4">
              <h3 className="mb-3 font-display text-sm font-semibold text-ink-900 dark:text-paper-100">Export results</h3>
              <div className="flex flex-col gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Download size={14} />}
                  onClick={() => exportResultsCSV(room.code, questions, responses, participants)}
                  disabled={responses.length === 0}
                >
                  Download CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<FileJson size={14} />}
                  onClick={() =>
                    exportSnapshotJSON({ room, questions, participants, responses, exportedAt: Date.now() })
                  }
                  disabled={responses.length === 0}
                >
                  Download JSON
                </Button>
              </div>
            </Card>

            {activeQuestion && (
              <Card className="border-live-500/30 p-4">
                <div className="mb-1 flex items-center gap-2">
                  <LiveBadge label="NOW SHOWING" />
                </div>
                <p className="mt-2 text-sm font-medium text-ink-800 dark:text-paper-100">{activeQuestion.prompt}</p>
              </Card>
            )}
          </div>
        </div>
      </div>

      <QuestionEditor open={editorOpen} onClose={() => setEditorOpen(false)} onSubmit={handleAddQuestion} />
    </div>
  );
}

function StatBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: number | string }) {
  return (
    <div className="text-left">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-paper-300/60">
        {icon} {label}
      </div>
      <motion.div
        key={String(value)}
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-2xl font-bold tabular-nums"
      >
        {value}
      </motion.div>
    </div>
  );
}
