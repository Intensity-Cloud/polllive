import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useToastStore } from "../../store/useToastStore";

const icons = {
  success: <CheckCircle2 size={18} className="text-success-500" />,
  error: <XCircle size={18} className="text-live-500" />,
  info: <Info size={18} className="text-brand-500" />,
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={() => dismiss(t.id)}
            className="pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] border border-paper-300/70 bg-white px-4 py-3 text-sm font-medium text-ink-800 shadow-[var(--shadow-panel-lg)] dark:border-ink-600 dark:bg-ink-800 dark:text-paper-100"
          >
            {icons[t.variant]}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
