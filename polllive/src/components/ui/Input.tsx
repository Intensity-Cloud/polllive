import { forwardRef } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

const fieldBase =
  "w-full rounded-[var(--radius-sm)] border border-paper-300 bg-paper-50 px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/50 transition-all " +
  "focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/12 outline-none " +
  "dark:bg-ink-900 dark:border-ink-600 dark:text-paper-100 dark:focus:bg-ink-900 dark:placeholder:text-paper-300/30";

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, hint, error, className, id, ...rest }, ref) => {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-paper-200">{label}</span>}
      <input
        ref={ref}
        id={id}
        className={clsx(fieldBase, error && "border-live-500 focus:ring-live-500/15", className)}
        {...rest}
      />
      {hint && !error && <span className="mt-1.5 block text-xs text-ink-500 dark:text-paper-300/60">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs font-medium text-live-600">{error}</span>}
    </label>
  );
});
Input.displayName = "Input";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(({ label, hint, className, ...rest }, ref) => {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-paper-200">{label}</span>}
      <textarea ref={ref} className={clsx(fieldBase, "resize-none", className)} {...rest} />
      {hint && <span className="mt-1.5 block text-xs text-ink-500 dark:text-paper-300/60">{hint}</span>}
    </label>
  );
});
TextArea.displayName = "TextArea";
