import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, MessageSquareText, ListChecks, Timer } from "lucide-react";
import clsx from "clsx";
import { Modal } from "../../components/ui/Modal";
import { Input, TextArea } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import type { QuestionType } from "../../types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: {
    type: QuestionType;
    prompt: string;
    options: string[];
    correctOptionIndex?: number;
    timeLimitSec?: number;
  }) => void;
}

const TYPE_META: { type: QuestionType; label: string; desc: string; icon: React.ReactNode }[] = [
  { type: "mcq", label: "Multiple choice", desc: "Simple live poll, no right answer", icon: <ListChecks size={16} /> },
  { type: "quiz", label: "Timed quiz", desc: "One correct answer, scored by speed", icon: <Timer size={16} /> },
  { type: "open", label: "Word cloud", desc: "Open text, visualized live", icon: <MessageSquareText size={16} /> },
];

export function QuestionEditor({ open, onClose, onSubmit }: Props) {
  const [type, setType] = useState<QuestionType>("mcq");
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [timeLimit, setTimeLimit] = useState(20);

  function reset() {
    setType("mcq");
    setPrompt("");
    setOptions(["", "", "", ""]);
    setCorrectIndex(0);
    setTimeLimit(20);
  }

  function handleClose() {
    reset();
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    if (type !== "open" && options.filter((o) => o.trim()).length < 2) return;
    onSubmit({
      type,
      prompt,
      options: type === "open" ? [] : options,
      correctOptionIndex: type === "quiz" ? correctIndex : undefined,
      timeLimitSec: type === "quiz" ? timeLimit : undefined,
    });
    reset();
  }

  return (
    <Modal open={open} onClose={handleClose} title="New question" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-2">
          {TYPE_META.map((t) => (
            <button
              type="button"
              key={t.type}
              onClick={() => setType(t.type)}
              className={clsx(
                "flex flex-col items-start gap-1.5 rounded-[var(--radius-sm)] border p-3 text-left transition-all",
                type === t.type
                  ? "border-brand-500 bg-brand-500/8 ring-2 ring-brand-500/20"
                  : "border-paper-300 hover:border-brand-300 dark:border-ink-600"
              )}
            >
              <span className={clsx("text-brand-600 dark:text-brand-400")}>{t.icon}</span>
              <span className="text-xs font-semibold text-ink-900 dark:text-paper-100">{t.label}</span>
              <span className="text-[11px] leading-tight text-ink-500 dark:text-paper-300/60">{t.desc}</span>
            </button>
          ))}
        </div>

        <TextArea
          label="Question prompt"
          placeholder="e.g. Which data structure has O(1) average lookup time?"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={2}
          autoFocus
        />

        {type !== "open" && (
          <div className="flex flex-col gap-2.5">
            <span className="text-sm font-medium text-ink-800 dark:text-paper-200">
              Answer options {type === "quiz" && <span className="font-normal text-ink-500">— mark the correct one</span>}
            </span>
            {options.map((opt, i) => (
              <motion.div key={i} layout className="flex items-center gap-2">
                {type === "quiz" && (
                  <button
                    type="button"
                    onClick={() => setCorrectIndex(i)}
                    aria-label={`Mark option ${i + 1} correct`}
                    className={clsx(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
                      correctIndex === i
                        ? "border-success-500 bg-success-500 text-white"
                        : "border-paper-300 text-ink-400 hover:border-success-400 dark:border-ink-600"
                    )}
                  >
                    ✓
                  </button>
                )}
                <Input
                  value={opt}
                  placeholder={`Option ${i + 1}`}
                  onChange={(e) => {
                    const next = [...options];
                    next[i] = e.target.value;
                    setOptions(next);
                  }}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions(options.filter((_, idx) => idx !== i))}
                    className="text-ink-400 hover:text-live-500"
                    aria-label="Remove option"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </motion.div>
            ))}
            {options.length < 6 && (
              <button
                type="button"
                onClick={() => setOptions([...options, ""])}
                className="flex items-center gap-1.5 self-start text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                <Plus size={14} /> Add option
              </button>
            )}
          </div>
        )}

        {type === "quiz" && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-paper-200">
              Time limit: {timeLimit}s
            </label>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              className="w-full accent-brand-600"
            />
          </div>
        )}

        <div className="mt-1 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit">Add question</Button>
        </div>
      </form>
    </Modal>
  );
}
