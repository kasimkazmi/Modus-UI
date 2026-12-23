"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MilestoneCardProps {
  title: string;
  value: string;
  description?: string;
  className?: string;
}

const RAYS = [0, 60, 120, 180, 240, 300];

export function MilestoneCard({ title, value, description, className }: MilestoneCardProps) {
  const reduce = useReducedMotion();

  return (
    <div
      className={cn(
        "relative isolate w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card px-6 pb-7 pt-8 text-center text-card-foreground shadow-sm",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-44 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.16),transparent_74%)]"
      />
      <div aria-hidden="true" className="relative mx-auto grid size-28 place-items-center">
        <motion.div
          key={value}
          className="absolute inset-0"
          initial={reduce ? false : { opacity: 0, scale: 0.55, rotate: -18 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
        >
          {RAYS.map((angle) => (
            <span
              key={angle}
              className="absolute inset-0 grid justify-items-center"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <span className="mt-1 h-2 w-0.5 rounded-full bg-primary/55" />
            </span>
          ))}
        </motion.div>
        <motion.div
          key={`mark-${value}`}
          className="grid size-16 place-items-center rounded-[22px] border border-primary/25 bg-primary/10 text-3xl text-primary shadow-sm"
          initial={reduce ? false : { scale: 0.72, y: 8 }}
          animate={{ scale: 1, y: 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 340, damping: 19 }}
        >
          <span>✦</span>
        </motion.div>
      </div>
      <p className="mt-2 text-sm font-medium text-muted-foreground">{title}</p>
      <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight">{value}</p>
      {description && (
        <p className="mx-auto mt-3 max-w-xs text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
