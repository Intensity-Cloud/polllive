import { motion } from "framer-motion";
import clsx from "clsx";

export function Avatar({ emoji, connected, size = "md" }: { emoji: string; connected?: boolean; size?: "sm" | "md" | "lg" }) {
  const sizeClasses = { sm: "h-7 w-7 text-sm", md: "h-9 w-9 text-base", lg: "h-12 w-12 text-xl" };
  return (
    <motion.div
      layout
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.5, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={clsx(
        "relative flex items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 shadow-sm",
        sizeClasses[size]
      )}
    >
      <span>{emoji}</span>
      {connected !== undefined && (
        <span
          className={clsx(
            "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-ink-800",
            connected ? "bg-success-500" : "bg-ink-500/50"
          )}
        />
      )}
    </motion.div>
  );
}

export function ProgressBar({ value, tone = "brand" }: { value: number; tone?: "brand" | "success" | "live" }) {
  const toneClasses = { brand: "bg-brand-500", success: "bg-success-500", live: "bg-live-500" };
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-900/8 dark:bg-white/10">
      <motion.div
        className={clsx("h-full rounded-full", toneClasses[tone])}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
