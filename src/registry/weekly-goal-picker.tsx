"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const DAYS = [
  { id: "mon", label: "Monday", short: "Mon" },
  { id: "tue", label: "Tuesday", short: "Tue" },
  { id: "wed", label: "Wednesday", short: "Wed" },
  { id: "thu", label: "Thursday", short: "Thu" },
  { id: "fri", label: "Friday", short: "Fri" },
  { id: "sat", label: "Saturday", short: "Sat" },
  { id: "sun", label: "Sunday", short: "Sun" },
] as const;

export type WeeklyGoalDay = (typeof DAYS)[number]["id"];

export interface WeeklyGoalPickerProps {
  value: readonly WeeklyGoalDay[];
  onChange: (days: WeeklyGoalDay[]) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const COUNTER = {
  enter: (direction: number) => ({ y: `${direction * 80}%`, opacity: 0, filter: "blur(2px)" }),
  visible: { y: "0%", opacity: 1, filter: "blur(0px)" },
  exit: (direction: number) => ({ y: `${-direction * 80}%`, opacity: 0, filter: "blur(2px)" }),
};

const BUTTON =
  "grid size-12 shrink-0 place-items-center rounded-full border border-border bg-background text-xl text-foreground hover:bg-muted aria-disabled:cursor-default aria-disabled:opacity-40";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function WeeklyGoalPicker({
  value,
  onChange,
  label = "Weekly goal",
  disabled = false,
  className,
}: WeeklyGoalPickerProps) {
  const headingId = useId();
  const reduceMotion = useReducedMotion();
  const selected = DAYS.filter(({ id }) => value.includes(id));
  const firstUnselected = DAYS.find(({ id }) => !value.includes(id));
  const lastSelected = selected.at(-1);
  const count = selected.length;
  const [roll, setRoll] = useState({ count, direction: 1 });

  if (roll.count !== count) {
    setRoll({ count, direction: Math.sign(count - roll.count) });
  }

  const toggle = (day: WeeklyGoalDay) => {
    if (disabled) return;

    const wasSelected = value.includes(day);
    onChange(
      DAYS.filter(({ id }) => (id === day ? !wasSelected : value.includes(id))).map(({ id }) => id),
    );
  };

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className={cn(
        "w-full max-w-md rounded-3xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
    >
      <p id={headingId} className="text-sm font-semibold">
        {label}
      </p>

      <div className="my-5 flex items-center justify-center gap-6 rounded-2xl bg-muted/50 px-3 py-5">
        <button
          type="button"
          aria-label="Remove one day"
          aria-disabled={disabled || !lastSelected}
          onClick={() => lastSelected && toggle(lastSelected.id)}
          className={cn(BUTTON, FOCUS)}
        >
          <span aria-hidden="true">−</span>
        </button>

        <div aria-hidden="true" className="flex min-w-20 flex-col items-center">
          <span className="grid h-[1.1em] w-[1.2em] place-items-center overflow-hidden text-center text-6xl font-semibold tabular-nums leading-none tracking-tight">
            {reduceMotion ? (
              count
            ) : (
              <AnimatePresence initial={false} custom={roll.direction}>
                <motion.span
                  key={count}
                  className="col-start-1 row-start-1"
                  custom={roll.direction}
                  variants={COUNTER}
                  initial="enter"
                  animate="visible"
                  exit="exit"
                  transition={{ duration: 0.19, ease: "easeOut" }}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            )}
          </span>
          <span className="mt-1 whitespace-nowrap text-xs font-medium text-muted-foreground">
            {count === 1 ? "day a week" : "days a week"}
          </span>
        </div>
        <span role="status" className="sr-only">
          {count} {count === 1 ? "day" : "days"} a week
        </span>

        <button
          type="button"
          aria-label="Add one day"
          aria-disabled={disabled || !firstUnselected}
          onClick={() => firstUnselected && toggle(firstUnselected.id)}
          className={cn(BUTTON, FOCUS)}
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>

      <div role="group" aria-label="Days of the week" className="grid grid-cols-7 gap-1 sm:gap-2">
        {DAYS.map(({ id, label: dayLabel, short }) => {
          const pressed = value.includes(id);
          return (
            <motion.button
              key={id}
              type="button"
              aria-label={dayLabel}
              aria-pressed={pressed}
              disabled={disabled}
              onClick={() => toggle(id)}
              whileTap={reduceMotion || disabled ? undefined : { scale: 0.94 }}
              className={cn(
                "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-semibold disabled:opacity-50 sm:text-xs",
                pressed
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                FOCUS,
              )}
            >
              {short}
              <span
                aria-hidden="true"
                className="grid size-3 place-items-center text-[10px] leading-none"
              >
                {pressed ? "✓" : <span className="size-1 rounded-full bg-current opacity-40" />}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
