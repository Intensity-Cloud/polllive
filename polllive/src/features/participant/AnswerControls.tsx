import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Send } from "lucide-react";
import clsx from "clsx";
import { Button } from "../../components/ui/Button";
import { TextArea } from "../../components/ui/Input";
import type { Option } from "../../types";

const OPTION_COLORS = [
  "border-brand-500 bg-brand-500/8 hover:bg-brand-500/14",
  "border-live-500 bg-live-500/8 hover:bg-live-500/14",
  "border-success-500 bg-success-500/8 hover:bg-success-500/14",
  "border-warn-500 bg-warn-500/8 hover:bg-warn-500/14",
  "border-ink-500 bg-ink-500/8 hover:bg-ink-500/14",
  "border-brand-700 bg-brand-700/8 hover:bg-brand-700/14",
];

export function OptionGrid({
  options,
  selectedId,
  correctOptionId,
  revealed,
  disabled,
  onSelect,
}: {
  options: Option[];
  selectedId?: string;
  correctOptionId?: string;
  revealed?: boolean;
  disabled?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((opt, i) => {
        const isSelected = selectedId === opt.id;
        const isCorrect = revealed && opt.id === correctOptionId;
        const isWrongSelected = revealed && isSelected && opt.id !== correctOptionId;
        return (
          <motion.button
            key={opt.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(opt.id)}
            whileTap={disabled ? undefined : { scale: 0.97 }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className={clsx(
              "relative flex min-h-[64px] items-center justify-between gap-3 rounded-[var(--radius-md)] border-2 px-4 py-3.5 text-left text-sm font-semibold transition-all disabled:cursor-not-allowed",
              isSelected && !revealed && "ring-4 ring-brand-500/25",
              revealed
                ? isCorrect
                  ? "border-success-500 bg-success-500/12 text-success-700 dark:text-success-400"
                  : isWrongSelected
                    ? "border-live-500 bg-live-500/10 text-live-600 dark:text-live-400"
                    : "border-paper-300 text-ink-400 opacity-60 dark:border-ink-600"
                : clsx(OPTION_COLORS[i % OPTION_COLORS.length], "text-ink-900 dark:text-paper-100")
            )}
          >
            <span>{opt.text}</span>
            {isSelected && !revealed && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white"
              >
                <Check size={14} strokeWidth={3} />
              </motion.span>
            )}
            {isCorrect && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-500 text-white"
              >
                <Check size={14} strokeWidth={3} />
              </motion.span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

export function CountdownRing({ totalSec, startedAt }: { totalSec: number; startedAt: number }) {
  const [remaining, setRemaining] = useState(totalSec);

  useEffect(() => {
    const tick = () => {
      const elapsed = (Date.now() - startedAt) / 1000;
      setRemaining(Math.max(0, totalSec - elapsed));
    };
    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [totalSec, startedAt]);

  const pct = Math.max(0, remaining / totalSec);
  const urgent = remaining <= 5 && remaining > 0;

  return (
    <div className="flex items-center gap-2">
      <div className="relative h-9 w-9">
        <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="3" className="text-ink-900/10 dark:text-white/10" />
          <motion.circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            stroke={urgent ? "#FF5D73" : "#5B5FEF"}
            strokeDasharray={2 * Math.PI * 15.5}
            animate={{ strokeDashoffset: 2 * Math.PI * 15.5 * (1 - pct) }}
            transition={{ duration: 0.15, ease: "linear" }}
          />
        </svg>
        <span className={clsx("absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums", urgent && "text-live-500")}>
          {Math.ceil(remaining)}
        </span>
      </div>
      <span className="text-xs text-ink-500 dark:text-paper-300/60">seconds left</span>
    </div>
  );
}

export function OpenTextForm({ disabled, onSubmit }: { disabled?: boolean; onSubmit: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit(text.trim());
      }}
      className="flex flex-col gap-3"
    >
      <TextArea
        autoFocus
        disabled={disabled}
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 40))}
        placeholder="Type a word or short phrase…"
        rows={2}
        maxLength={40}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-ink-400">{text.length}/40</span>
        <Button type="submit" disabled={disabled || !text.trim()} icon={<Send size={15} />}>
          Submit
        </Button>
      </div>
    </form>
  );
}
