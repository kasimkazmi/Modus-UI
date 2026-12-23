"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type FeedbackButtonState = "idle" | "pending" | "success" | "error";

export interface FeedbackButtonProps {
  label: string;
  state?: FeedbackButtonState;
  labels?: Partial<Record<Exclude<FeedbackButtonState, "idle">, string>>;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_LABELS = { pending: "Working…", success: "Done", error: "Try again" };

export function FeedbackButton({
  label,
  state = "idle",
  labels,
  onClick,
  disabled = false,
  className,
}: FeedbackButtonProps) {
  const reduce = useReducedMotion();
  const pending = state === "pending";
  const unavailable = disabled || pending;
  const text = state === "idle" ? label : (labels?.[state] ?? DEFAULT_LABELS[state]);

  return (
    <>
      <motion.button
        type="button"
        aria-disabled={unavailable || undefined}
        onClick={() => {
          if (!unavailable) onClick();
        }}
        whileTap={unavailable || reduce ? undefined : { scale: 0.97 }}
        className={cn(
          "grid min-h-11 min-w-36 place-items-center rounded-xl border border-transparent bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          state === "error" && "border-destructive/30 bg-destructive text-destructive-foreground",
          unavailable && "cursor-default opacity-70",
          className,
        )}
      >
        <motion.span
          key={state}
          className="inline-flex items-center gap-2"
          initial={reduce ? false : { opacity: 0.5, y: 4 }}
          animate={{ opacity: 1, y: 0, x: state === "error" && !reduce ? [0, -3, 3, 0] : 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
        >
          {pending && (
            <motion.span
              aria-hidden="true"
              className="size-3.5 rounded-full border-2 border-current border-r-transparent"
              animate={reduce ? { rotate: 0 } : { rotate: 360 }}
              transition={
                reduce ? { duration: 0 } : { repeat: Infinity, duration: 0.75, ease: "linear" }
              }
            />
          )}
          {state === "success" && <span aria-hidden="true">✓</span>}
          {state === "error" && <span aria-hidden="true">!</span>}
          {text}
        </motion.span>
      </motion.button>
      <span className="sr-only" role="status">
        {state === "idle" ? "" : text}
      </span>
    </>
  );
}
