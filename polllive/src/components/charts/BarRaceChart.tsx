import { motion, LayoutGroup } from "framer-motion";
import { Check } from "lucide-react";
import clsx from "clsx";

export interface BarDatum {
  id: string;
  label: string;
  votes: number;
  isCorrect?: boolean;
}

const barPalette = [
  "bg-brand-500",
  "bg-live-500",
  "bg-success-500",
  "bg-warn-500",
  "bg-ink-500",
];

export function BarRaceChart({ data, showCorrect = false }: { data: BarDatum[]; showCorrect?: boolean }) {
  const total = data.reduce((s, d) => s + d.votes, 0) || 1;
  const max = Math.max(...data.map((d) => d.votes), 1);
  const sorted = [...data].sort((a, b) => b.votes - a.votes);

  return (
    <LayoutGroup>
      <div className="flex flex-col gap-3">
        {sorted.map((d, i) => {
          const pct = (d.votes / total) * 100;
          const widthPct = (d.votes / max) * 100;
          return (
            <motion.div key={d.id} layout transition={{ type: "spring", stiffness: 300, damping: 30 }} className="group">
              <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                <span
                  className={clsx(
                    "flex items-center gap-1.5 font-medium text-ink-800 dark:text-paper-100",
                    showCorrect && d.isCorrect && "text-success-600 dark:text-success-400"
                  )}
                >
                  {showCorrect && d.isCorrect && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-success-500 text-white">
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                  {d.label}
                </span>
                <span className="font-mono text-xs text-ink-500 dark:text-paper-300/70">
                  {d.votes} · {pct.toFixed(0)}%
                </span>
              </div>
              <div className="h-8 w-full overflow-hidden rounded-[var(--radius-xs)] bg-ink-900/6 dark:bg-white/8">
                <motion.div
                  className={clsx(
                    "h-full rounded-[var(--radius-xs)]",
                    showCorrect && d.isCorrect ? "bg-success-500" : barPalette[i % barPalette.length]
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${widthPct}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
