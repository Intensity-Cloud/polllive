import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";

interface Props {
  value: string;
  size?: "sm" | "md" | "lg" | "xl";
  tone?: "brand" | "ink" | "live";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-6 text-lg rounded-[6px]",
  md: "h-12 w-9 text-2xl rounded-[8px]",
  lg: "h-16 w-12 text-4xl rounded-[10px]",
  xl: "h-20 w-14 text-5xl rounded-[12px]",
};

const toneClasses = {
  brand: "bg-brand-600 text-white",
  ink: "bg-ink-800 text-paper-50",
  live: "bg-live-500 text-white",
};

/**
 * Airport-departure-board style character flaps. Used for the room code
 * (the app's signature visual moment) and for punchy live counters
 * (participant count, response tally) so every number change feels like
 * an event rather than a silent DOM update.
 */
export function SplitFlap({ value, size = "lg", tone = "ink", className }: Props) {
  const chars = value.split("");
  return (
    <div className={clsx("flex gap-1.5", className)} style={{ perspective: 400 }}>
      {chars.map((ch, i) => (
        <div
          key={`${i}-${ch}`}
          className={clsx(
            "relative flex items-center justify-center font-display font-bold shadow-[0_2px_0_rgba(0,0,0,0.25)]",
            sizeClasses[size],
            toneClasses[tone]
          )}
        >
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/25" />
          <AnimatePresence mode="popLayout">
            <motion.span
              key={ch}
              initial={{ rotateX: 90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: -90, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1], delay: i * 0.035 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
