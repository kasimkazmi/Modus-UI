"use client";

import { useRef, useState, type ReactNode, type PointerEvent, type KeyboardEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface PageFlipProps {
  /** Pages in reading order. Two are shown side by side as an open spread. */
  pages: ReactNode[];
  /** Width of one page in pixels. */
  pageWidth?: number;
  /** Height of one page in pixels. */
  pageHeight?: number;
  /** Shade the turning page and the pages under it. */
  shadow?: boolean;
  /** Called with the new spread index after a turn. */
  onSpreadChange?: (spread: number) => void;
  className?: string;
}

type Mode = "idle" | "next" | "prev";

const SPRING = { type: "spring", stiffness: 260, damping: 32 } as const;

export function PageFlip({
  pages,
  pageWidth = 240,
  pageHeight = 340,
  shadow = true,
  onSpreadChange,
  className,
}: PageFlipProps) {
  const reduceMotion = useReducedMotion();
  const [spread, setSpread] = useState(0);
  const [mode, setMode] = useState<Mode>("idle");
  const progress = useMotionValue(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const spreads = Math.ceil((pages.length + 1) / 2);
  const left = spread * 2 - 1;
  const canNext = spread < spreads - 1;
  const canPrev = spread > 0;

  const rotateY = useTransform(progress, [0, 1], mode === "prev" ? [0, 180] : [0, -180]);
  const shade = useTransform(progress, [0, 0.5, 1], [0, 1, 0]);

  const page = (i: number) => pages[i] ?? null;

  function finish(direction: Mode, commit: boolean) {
    const done = () => {
      if (commit) {
        const next = spread + (direction === "next" ? 1 : -1);
        setSpread(next);
        onSpreadChange?.(next);
      }
      progress.set(0);
      setMode("idle");
    };
    if (reduceMotion) return done();
    animate(progress, commit ? 1 : 0, { ...SPRING, onComplete: done });
  }

  function turn(direction: "next" | "prev") {
    if (mode !== "idle") return;
    if (direction === "next" ? !canNext : !canPrev) return;
    setMode(direction);
    finish(direction, true);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (mode !== "idle") return;
    const box = e.currentTarget.getBoundingClientRect();
    const direction = e.clientX - box.left > box.width / 2 ? "next" : "prev";
    if (direction === "next" ? !canNext : !canPrev) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, moved: false };
    setMode(direction);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || mode === "idle") return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    const p = (mode === "next" ? -dx : dx) / (pageWidth * 2);
    progress.set(Math.min(1, Math.max(0, p)));
  }

  function onPointerUp() {
    if (!drag.current || mode === "idle") return;
    const { moved } = drag.current;
    drag.current = null;
    finish(mode, !moved || progress.get() > 0.25);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") turn("next");
    if (e.key === "ArrowLeft") turn("prev");
  }

  // While a page turns, the pages it uncovers sit underneath.
  const under =
    mode === "next"
      ? [page(left), page(left + 3)]
      : mode === "prev"
        ? [page(left - 2), page(left + 1)]
        : [page(left), page(left + 1)];
  const front = mode === "next" ? page(left + 1) : page(left);
  const back = mode === "next" ? page(left + 2) : page(left - 1);

  const slot = "absolute top-0 overflow-hidden bg-card";
  const gradient = (towards: "left" | "right") =>
    `linear-gradient(to ${towards}, rgba(0,0,0,0.35), transparent 60%)`;

  return (
    <div
      role="region"
      aria-roledescription="book"
      aria-label={`Spread ${spread + 1} of ${spreads}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        "relative cursor-grab touch-none select-none rounded-sm outline-none active:cursor-grabbing",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      style={{ width: pageWidth * 2, height: pageHeight, perspective: 1600 }}
    >
      {under.map((content, side) =>
        content === null ? null : (
          <div
            key={side}
            className={cn(slot, side === 0 ? "rounded-l-sm" : "rounded-r-sm", "shadow-md")}
            style={{ left: side * pageWidth, width: pageWidth, height: pageHeight }}
          >
            {content}
            {shadow && mode !== "idle" && (
              <motion.div
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: shade,
                  background: gradient(side === 0 ? "left" : "right"),
                }}
              />
            )}
          </div>
        ),
      )}

      {mode !== "idle" && (
        <motion.div
          className="absolute top-0"
          style={{
            left: mode === "next" ? pageWidth : 0,
            width: pageWidth,
            height: pageHeight,
            rotateY,
            transformStyle: "preserve-3d",
            transformOrigin: mode === "next" ? "left center" : "right center",
          }}
        >
          {[front, back].map((content, face) => (
            <div
              key={face}
              className={cn(slot, "inset-0")}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: face === 1 ? "rotateY(180deg)" : undefined,
              }}
            >
              {content}
              {shadow && (
                <motion.div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    opacity: shade,
                    background: gradient((mode === "next") === (face === 0) ? "left" : "right"),
                  }}
                />
              )}
            </div>
          ))}
        </motion.div>
      )}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent"
        style={{ left: pageWidth }}
      />
    </div>
  );
}
