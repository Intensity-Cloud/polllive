import { motion } from "framer-motion";
import { Hourglass } from "lucide-react";
import { Avatar } from "../../components/ui/Avatar";

export function WaitingScreen({ name, emoji, roomTitle }: { name: string; emoji: string; roomTitle: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-5 py-16 text-center"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600/10 text-brand-600 dark:text-brand-400"
      >
        <Hourglass size={26} />
      </motion.div>
      <div>
        <h2 className="font-display text-xl font-bold text-ink-900 dark:text-paper-50">Hang tight, {name.split(" ")[0]}</h2>
        <p className="mt-1 max-w-xs text-sm text-ink-500 dark:text-paper-300/70">
          Your host is setting up the next question for <span className="font-medium">{roomTitle}</span>.
        </p>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-paper-300 bg-white px-3 py-1.5 dark:border-ink-600 dark:bg-ink-800">
        <Avatar emoji={emoji} size="sm" />
        <span className="text-xs font-medium text-ink-600 dark:text-paper-300">You're in</span>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-brand-500"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
          />
        ))}
      </div>
    </motion.div>
  );
}
