"use client";

import { useState } from "react";
import { MilestoneCard } from "./milestone-card";

export default function MilestoneCardDemo() {
  const [days, setDays] = useState(7);

  return (
    <div className="flex min-h-[360px] w-full flex-col items-center justify-center gap-5 p-5">
      <div className="w-full max-w-sm" aria-live="polite" aria-atomic="true">
        <MilestoneCard
          title="Practice streak"
          value={`${days} days`}
          description="You practiced every day. Keep the streak going with another session."
        />
      </div>
      <button
        type="button"
        onClick={() => setDays((current) => current + 1)}
        className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Log another day
      </button>
    </div>
  );
}
