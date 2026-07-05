import { motion, AnimatePresence } from "framer-motion";
import { Play, Square, Trash2, ChevronDown, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Badge, LiveBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { BarRaceChart } from "../../components/charts/BarRaceChart";
import { WordCloud } from "../../components/charts/WordCloud";
import { ResponseDonut } from "../../components/charts/ResponseDonut";
import type { Question, Response } from "../../types";

const TYPE_LABEL: Record<Question["type"], string> = { mcq: "Poll", quiz: "Quiz", open: "Word cloud" };

export function QuestionCard({
  question,
  responses,
  participantCount,
  onActivate,
  onClose,
  onDelete,
}: {
  question: Question;
  responses: Response[];
  participantCount: number;
  onActivate: () => void;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(question.status !== "draft");

  // Auto-reveal the live results panel the moment a question goes live,
  // even if it started out collapsed as a draft.
  useEffect(() => {
    if (question.status === "active") setExpanded(true);
  }, [question.status]);

  const answered = responses.length;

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
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx(
        "rounded-[var(--radius-md)] border bg-white transition-colors dark:bg-ink-800",
        question.status === "active"
          ? "border-live-500/50 shadow-[var(--shadow-glow-live)]"
          : "border-paper-300/70 dark:border-ink-600/60"
      )}
    >
      <div className="flex items-center gap-3 p-4">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <motion.span animate={{ rotate: expanded ? 180 : 0 }} className="text-ink-400">
            <ChevronDown size={16} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <Badge tone="neutral">{TYPE_LABEL[question.type]}</Badge>
              {question.status === "active" && <LiveBadge />}
              {question.status === "closed" && <Badge tone="brand">Closed</Badge>}
              {question.status === "draft" && <Badge tone="neutral">Draft</Badge>}
              {question.type === "quiz" && (
                <span className="flex items-center gap-1 text-xs text-ink-500 dark:text-paper-300/60">
                  <Clock size={12} /> {question.timeLimitSec}s
                </span>
              )}
            </div>
            <p className="truncate font-display text-sm font-semibold text-ink-900 dark:text-paper-100">
              {question.prompt}
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {question.status === "draft" && (
            <Button size="sm" variant="live" icon={<Play size={14} />} onClick={onActivate}>
              Launch
            </Button>
          )}
          {question.status === "active" && (
            <Button size="sm" variant="secondary" icon={<Square size={14} />} onClick={onClose}>
              End
            </Button>
          )}
          {question.status === "closed" && (
            <Button size="sm" variant="secondary" icon={<Play size={14} />} onClick={onActivate}>
              Relaunch
            </Button>
          )}
          <button
            onClick={onDelete}
            className="rounded-full p-2 text-ink-400 transition-colors hover:bg-live-500/10 hover:text-live-500"
            aria-label="Delete question"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 border-t border-paper-200/70 px-4 pb-4 pt-4 dark:border-ink-700/60 sm:flex-row">
              <div className="flex-1">
                {question.type === "open" ? (
                  responses.length > 0 ? (
                    <WordCloud words={responses.map((r) => r.text ?? "")} />
                  ) : (
                    <p className="py-8 text-center text-sm text-ink-400">Waiting for the first response…</p>
                  )
                ) : barData.some((b) => b.votes > 0) ? (
                  <BarRaceChart data={barData} showCorrect={question.type === "quiz"} />
                ) : (
                  <p className="py-8 text-center text-sm text-ink-400">Waiting for the first response…</p>
                )}
              </div>
              <div className="flex shrink-0 flex-row items-center gap-4 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-paper-200/70 sm:pl-4 sm:dark:border-ink-700/60">
                <ResponseDonut answered={answered} total={Math.max(participantCount, 1)} size={84} />
                <p className="text-xs text-ink-500 dark:text-paper-300/60">
                  {answered} / {participantCount} responded
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
