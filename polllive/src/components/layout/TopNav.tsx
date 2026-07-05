import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { useThemeStore } from "../../store/useThemeStore";

export function TopNav({ right }: { right?: React.ReactNode }) {
  const { theme, toggle } = useThemeStore();

  return (
    <header className="sticky top-0 z-30 border-b border-paper-300/60 bg-paper-100/80 backdrop-blur-md dark:border-ink-700/60 dark:bg-ink-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-brand-600 font-display text-sm font-bold text-white">
            P
          </span>
          <span className="font-display text-lg font-bold text-ink-900 dark:text-paper-50">PollLive</span>
        </Link>
        <div className="flex items-center gap-3">
          {right}
          <motion.button
            whileTap={{ scale: 0.9, rotate: 20 }}
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-ink-900/5 dark:text-paper-300 dark:hover:bg-white/10"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
