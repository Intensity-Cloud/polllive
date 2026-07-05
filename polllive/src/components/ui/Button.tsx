import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "live";
type Size = "sm" | "md" | "lg";

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationEnd"> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  children?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white shadow-[var(--shadow-glow-brand)] hover:bg-brand-500 disabled:bg-brand-600/50",
  secondary:
    "bg-white text-ink-900 border border-paper-300 hover:border-brand-400 hover:text-brand-700 dark:bg-ink-800 dark:text-paper-100 dark:border-ink-600 dark:hover:border-brand-400",
  ghost:
    "bg-transparent text-ink-700 hover:bg-ink-900/5 dark:text-paper-200 dark:hover:bg-white/5",
  danger:
    "bg-white text-live-600 border border-live-500/30 hover:bg-live-500/10 dark:bg-transparent",
  live: "bg-live-500 text-white shadow-[var(--shadow-glow-live)] hover:bg-live-600",
};

const sizeClasses: Record<Size, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5 rounded-[var(--radius-sm)]",
  md: "text-sm px-4 py-2.5 gap-2 rounded-[var(--radius-sm)]",
  lg: "text-base px-6 py-3.5 gap-2.5 rounded-[var(--radius-md)]",
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", size = "md", icon, iconRight, loading, className, children, disabled, ...rest }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.96 }}
        whileHover={disabled ? undefined : { y: -1 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        disabled={disabled || loading}
        className={clsx(
          "inline-flex items-center justify-center font-medium transition-colors cursor-pointer select-none",
          "disabled:cursor-not-allowed disabled:opacity-60",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...rest}
      >
        {loading ? (
          <motion.span
            className="h-4 w-4 rounded-full border-2 border-current border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}
          />
        ) : (
          icon
        )}
        {children}
        {!loading && iconRight}
      </motion.button>
    );
  }
);
Button.displayName = "Button";
