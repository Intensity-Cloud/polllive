import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";

const PALETTE = ["#5B5FEF", "#FF5D73", "#2FD180", "#FFB020", "#4B4D8F", "#837FFF"];

// Deterministic pseudo-random offset per word so layout doesn't jump wildly on re-render.
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
  return Math.abs(h);
}

export function WordCloud({ words }: { words: string[] }) {
  const freq = useMemo(() => {
    const map = new Map<string, number>();
    for (const raw of words) {
      const w = raw.trim().toLowerCase();
      if (!w) continue;
      map.set(w, (map.get(w) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [words]);

  if (freq.length === 0) return null;

  const max = freq[0][1];
  const min = freq[freq.length - 1][1];

  return (
    <div className="flex min-h-[220px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-2 py-6">
      <AnimatePresence>
        {freq.map(([word, count], i) => {
          const ratio = max === min ? 1 : (count - min) / (max - min);
          const fontSize = 0.95 + ratio * 2.3; // rem
          const rotate = (hash(word) % 3) - 1 === 0 ? 0 : ((hash(word) % 7) - 3) * 1.5;
          const color = PALETTE[hash(word) % PALETTE.length];
          return (
            <motion.span
              key={word}
              layout
              initial={{ opacity: 0, scale: 0.4, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: Math.min(i * 0.02, 0.4) }}
              whileHover={{ scale: 1.12, rotate: 0 }}
              style={{ fontSize: `${fontSize}rem`, color, fontWeight: 600 + Math.round(ratio * 200) }}
              className="font-display leading-none cursor-default"
              title={`${count} response${count > 1 ? "s" : ""}`}
            >
              {word}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
