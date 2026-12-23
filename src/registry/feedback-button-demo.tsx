"use client";

import { useEffect, useState } from "react";
import { FeedbackButton, type FeedbackButtonState } from "./feedback-button";

export default function FeedbackButtonDemo() {
  const [state, setState] = useState<FeedbackButtonState>("idle");
  const [simulateError, setSimulateError] = useState(true);

  useEffect(() => {
    if (state !== "pending") return;
    const timer = setTimeout(() => {
      setState(simulateError ? "error" : "success");
      setSimulateError(false);
    }, 650);
    return () => clearTimeout(timer);
  }, [state, simulateError]);

  return (
    <div className="flex min-h-64 w-full flex-col items-center justify-center gap-5 p-5">
      <FeedbackButton
        label="Save draft"
        state={state}
        labels={{ pending: "Saving…", success: "Draft saved", error: "Save failed · Retry" }}
        onClick={() => setState("pending")}
      />
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={simulateError}
          disabled={state === "pending"}
          onChange={(event) => setSimulateError(event.target.checked)}
          className="accent-primary"
        />
        Simulate a save error
      </label>
    </div>
  );
}
