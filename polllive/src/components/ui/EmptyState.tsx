import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface Props {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: Props) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-paper-300 bg-paper-50/60 px-8 py-14 text-center dark:border-ink-600 dark:bg-ink-900/40"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600/10 text-brand-600 dark:text-brand-400">
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold text-ink-900 dark:text-paper-100">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-ink-500 dark:text-paper-300/70">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
