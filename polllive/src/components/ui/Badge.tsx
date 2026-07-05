import type { ReactNode } from "react";
import clsx from "clsx";

type Tone = "brand" | "live" | "success" | "warn" | "neutral";

const toneClasses: Record<Tone, string> = {
  brand: "bg-brand-600/10 text-brand-700 dark:text-brand-400",
  live: "bg-live-500/10 text-live-600 dark:text-live-400",
  success: "bg-success-500/10 text-success-600 dark:text-success-400",
  warn: "bg-warn-500/10 text-warn-600 dark:text-warn-400",
  neutral: "bg-ink-900/6 text-ink-700 dark:bg-white/8 dark:text-paper-200",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function LiveBadge({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live-500/12 px-2.5 py-1 text-xs font-bold tracking-wider text-live-600 dark:text-live-400">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-live-500 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-live-500" />
      </span>
      {label}
    </span>
  );
}
