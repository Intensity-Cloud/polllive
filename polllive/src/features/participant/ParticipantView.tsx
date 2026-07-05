import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { PartyPopper, Trophy, Wifi } from "lucide-react";
import { TopNav } from "../../components/layout/TopNav";
import { Card } from "../../components/ui/Card";
import { Badge, LiveBadge } from "../../components/ui/Badge";
import { Avatar } from "../../components/ui/Avatar";
import { EmptyState } from "../../components/ui/EmptyState";
import { SkeletonDashboard } from "../../components/ui/Skeleton";
import { Button } from "../../components/ui/Button";
import { WaitingScreen } from "./WaitingScreen";
import { OptionGrid, CountdownRing, OpenTextForm } from "./AnswerControls";
import { BarRaceChart } from "../../components/charts/BarRaceChart";
import { WordCloud } from "../../components/charts/WordCloud";
import { useRoomData } from "../../hooks/useRoomData";
import { db } from "../../lib/db";
import { getSession } from "../../lib/session";
import { heartbeatParticipant, markParticipantLeft, submitResponse } from "../../lib/actions";
import type { Participant } from "../../types";

export function ParticipantView() {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const { room, questions, participants, responses, loading } = useRoomData(code);
  const [participant, setParticipant] = useState<Participant | null | undefined>(undefined);
  const questionStartRef = useRef<number>(0);

  // Resolve this tab's participant identity.
  useEffect(() => {
    const session = getSession();
    if (session.role !== "participant" || !session.participantId) {
      navigate(`/join/${code}`, { replace: true });
      return;
    }
    db.participants.get(session.participantId).then((p) => {
      if (!p) {
        navigate(`/join/${code}`, { replace: true });
      } else {
        setParticipant(p);
      }
    });
  }, [code, navigate]);

  // Keep local participant record in sync with live data (score updates etc).
  useEffect(() => {
    if (!participant) return;
    const fresh = participants.find((p) => p.id === participant.id);
    if (fresh && fresh.score !== participant.score) setParticipant(fresh);
  }, [participants, participant]);

  // Presence heartbeat.
  useEffect(() => {
    if (!room || !participant) return;
    heartbeatParticipant(room.code, participant.id);
    const id = setInterval(() => heartbeatParticipant(room.code, participant.id), 4000);
    const onLeave = () => markParticipantLeft(room.code, participant.id);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      clearInterval(id);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [room, participant]);

  const activeQuestion = questions.find((q) => q.status === "active");
  const lastClosedQuestion = [...questions].reverse().find((q) => q.status === "closed");
  const displayQuestion = activeQuestion ?? lastClosedQuestion;

  useEffect(() => {
    if (activeQuestion) questionStartRef.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestion?.id]);

  if (loading || participant === undefined) {
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
        <TopNav />
        <div className="mx-auto max-w-md px-4 py-10">
          <SkeletonDashboard />
        </div>
      </div>
    );
  }

  if (!room || !participant) {
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
        <TopNav />
        <div className="mx-auto max-w-md px-4 py-16">
          <EmptyState
            icon={<Wifi size={20} />}
            title="Session unavailable"
            description="This room no longer exists."
            action={<Button onClick={() => navigate("/")}>Back to home</Button>}
          />
        </div>
      </div>
    );
  }

  if (room.status === "ended") {
    const sorted = [...participants].sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex((p) => p.id === participant.id) + 1;
    return (
      <div className="min-h-screen bg-paper-100 dark:bg-ink-950">
        <TopNav />
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-600/10 text-brand-600 dark:text-brand-400">
              <PartyPopper size={26} />
            </div>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-paper-50">Session complete</h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-paper-300/70">Thanks for playing along in {room.title}.</p>
            <Card className="mt-6 flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <Avatar emoji={participant.emoji} size="lg" />
                <div className="text-left">
                  <p className="font-semibold text-ink-900 dark:text-paper-100">{participant.name}</p>
                  <p className="text-xs text-ink-500 dark:text-paper-300/60">Rank #{rank || "—"} of {participants.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 font-display text-2xl font-bold text-brand-600 dark:text-brand-400">
                <Trophy size={20} className="text-warn-500" />
                {participant.score}
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-100 pb-16 dark:bg-ink-950">
      <TopNav
        right={
          <div className="flex items-center gap-2">
            <Avatar emoji={participant.emoji} size="sm" />
            <span className="hidden text-sm font-medium text-ink-700 dark:text-paper-200 sm:inline">{participant.name}</span>
          </div>
        }
      />
      <div className="mx-auto max-w-md px-4 pt-6 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-ink-500 dark:text-paper-300/60">{room.title}</p>
            <p className="font-mono text-xs tracking-widest text-ink-400 dark:text-paper-300/40">{room.code}</p>
          </div>
          {participant.score > 0 && (
            <Badge tone="brand">
              <Trophy size={11} className="text-warn-500" /> {participant.score} pts
            </Badge>
          )}
        </div>

        <AnimatePresence mode="wait">
          {!displayQuestion ? (
            <motion.div key="waiting" exit={{ opacity: 0 }}>
              <WaitingScreen name={participant.name} emoji={participant.emoji} roomTitle={room.title} />
            </motion.div>
          ) : (
            <QuestionStage
              key={displayQuestion.id}
              question={displayQuestion}
              isActive={displayQuestion.status === "active"}
              room={room}
              participant={participant}
              responses={responses.filter((r) => r.questionId === displayQuestion.id)}
              participantCount={participants.length}
              questionStartRef={questionStartRef}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function QuestionStage({
  question,
  isActive,
  room,
  participant,
  responses,
  participantCount,
  questionStartRef,
}: {
  question: import("../../types").Question;
  isActive: boolean;
  room: import("../../types").Room;
  participant: Participant;
  responses: import("../../types").Response[];
  participantCount: number;
  questionStartRef: React.MutableRefObject<number>;
}) {
  const myResponse = responses.find((r) => r.participantId === participant.id);
  const answered = !!myResponse;

  // Force a re-render every 250ms while a timed quiz is running and
  // unanswered, so the moment the clock hits zero we flip out of the
  // answerable state — even if no other sync event happens to trigger it.
  const [, forceTick] = useState(0);
  useEffect(() => {
    if (question.type !== "quiz" || !isActive || answered) return;
    const id = setInterval(() => forceTick((t) => t + 1), 250);
    return () => clearInterval(id);
  }, [question.type, isActive, answered, question.id]);

  const timeExpired =
    question.type === "quiz" && isActive && question.startedAt
      ? Date.now() - question.startedAt > (question.timeLimitSec ?? 20) * 1000
      : false;

  async function handleAnswer(payload: { optionId?: string; text?: string }) {
    if (answered || !isActive) return;
    const timeTaken = Date.now() - (questionStartRef.current || Date.now());
    await submitResponse(room, question, participant.id, payload, timeTaken);
  }

  const showResults = !isActive || answered || question.type === "open";
  const revealCorrect = !isActive && question.type === "quiz";

  const barData =
    question.type !== "open"
      ? question.options.map((o) => ({
          id: o.id,
          label: o.text,
          votes: responses.filter((r) => r.optionId === o.id).length,
          isCorrect: o.id === question.correctOptionId,
        }))
      : [];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          {isActive ? <LiveBadge /> : <Badge tone="neutral">Results</Badge>}
          {question.type === "quiz" && isActive && question.startedAt && !answered && !timeExpired && (
            <CountdownRing totalSec={question.timeLimitSec ?? 20} startedAt={question.startedAt} />
          )}
        </div>
        <h2 className="font-display text-lg font-bold leading-snug text-ink-900 dark:text-paper-50">{question.prompt}</h2>

        <div className="mt-5">
          {question.type === "open" ? (
            answered || showResults ? (
              responses.length > 0 ? (
                <WordCloud words={responses.map((r) => r.text ?? "")} />
              ) : (
                <p className="py-10 text-center text-sm text-ink-400">No responses yet</p>
              )
            ) : (
              <OpenTextForm disabled={!isActive} onSubmit={(text) => handleAnswer({ text })} />
            )
          ) : answered || !isActive || timeExpired ? (
            <>
              <OptionGrid
                options={question.options}
                selectedId={myResponse?.optionId}
                correctOptionId={question.correctOptionId}
                revealed={revealCorrect}
                disabled
                onSelect={() => {}}
              />
              {answered && !revealCorrect && (
                <p className="mt-4 flex items-center justify-center gap-1.5 text-sm font-medium text-ink-500 dark:text-paper-300/70">
                  <motion.span
                    className="h-1.5 w-1.5 rounded-full bg-brand-500"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                  />
                  Answer locked in — waiting for results
                </p>
              )}
              {revealCorrect && myResponse && (
                <ResultBanner correct={!!myResponse.correct} />
              )}
              {(revealCorrect || (!isActive && question.type === "mcq")) && (
                <div className="mt-5 border-t border-paper-200/70 pt-4 dark:border-ink-700/60">
                  <BarRaceChart data={barData} showCorrect={question.type === "quiz"} />
                </div>
              )}
            </>
          ) : (
            <OptionGrid options={question.options} onSelect={(id) => handleAnswer({ optionId: id })} />
          )}
        </div>

        <p className="mt-5 text-center text-xs text-ink-400">
          {responses.length} of {participantCount} responded
        </p>
      </Card>
    </motion.div>
  );
}

function ResultBanner({ correct }: { correct: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`mt-4 rounded-[var(--radius-sm)] px-4 py-3 text-center text-sm font-semibold ${
        correct
          ? "bg-success-500/12 text-success-700 dark:text-success-400"
          : "bg-live-500/10 text-live-600 dark:text-live-400"
      }`}
    >
      {correct ? "🎉 Correct! Points added to your score." : "Not quite — see the correct answer above."}
    </motion.div>
  );
}
