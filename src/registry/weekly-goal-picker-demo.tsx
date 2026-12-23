"use client";

import { useState } from "react";
import { WeeklyGoalPicker, type WeeklyGoalDay } from "./weekly-goal-picker";

export default function WeeklyGoalPickerDemo() {
  const [days, setDays] = useState<WeeklyGoalDay[]>(["mon", "wed", "fri"]);

  return (
    <div className="flex min-h-80 w-full items-center justify-center p-3 sm:p-8">
      <WeeklyGoalPicker label="Weekly practice goal" value={days} onChange={setDays} />
    </div>
  );
}
