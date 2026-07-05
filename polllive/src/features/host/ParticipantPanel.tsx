import { AnimatePresence, motion } from "framer-motion";
import { Trophy, UserX } from "lucide-react";
import { Avatar } from "../../components/ui/Avatar";
import { EmptyState } from "../../components/ui/EmptyState";
import type { Participant } from "../../types";

export function ParticipantPanel({
  participants,
  onRemove,
}: {
  participants: Participant[];
  onRemove: (id: string) => void;
}) {
  const sorted = [...participants].sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);

  if (participants.length === 0) {
    return (
      <EmptyState
        icon={<UserX size={22} />}
        title="No one's here yet"
        description="Share the room code — participants will appear here the instant they join."
      />
    );
  }

  return (
    <div className="flex max-h-[420px] flex-col gap-1.5 overflow-x-hidden overflow-y-auto pr-1">
      <AnimatePresence initial={false}>
        {sorted.map((p, i) => (
          <motion.div
            key={p.id}
            layout
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12, height: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="group flex items-center gap-3 rounded-[var(--radius-sm)] px-2 py-1.5 hover:bg-ink-900/4 dark:hover:bg-white/5"
          >
            <span className="w-4 shrink-0 text-center text-xs font-mono text-ink-400">
              {i === 0 && p.score > 0 ? <Trophy size={13} className="text-warn-500" /> : i + 1}
            </span>
            <Avatar emoji={p.emoji} connected={p.connected} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-800 dark:text-paper-100">{p.name}</span>
            {p.score > 0 && (
              <span className="shrink-0 font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">{p.score} pts</span>
            )}
            <button
              onClick={() => onRemove(p.id)}
              className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-ink-400 hover:text-live-500"
              aria-label={`Remove ${p.name}`}
            >
              <UserX size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
