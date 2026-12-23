"use client";

import { useState } from "react";
import { Switch, Text, View } from "react-native";
import { NativeProcessStepper } from "./native-process-stepper";
import { NativeStage } from "./native-stage";

export default function NativeProcessStepperDemo() {
  const [reminders, setReminders] = useState(false);
  const [summary, setSummary] = useState(false);
  const [complete, setComplete] = useState(false);

  return (
    <NativeStage height={320}>
      {(c) => (
        <View style={{ flex: 1, justifyContent: "center", padding: 18 }}>
          {complete ? (
            <Text accessibilityLiveRegion="polite" style={{ color: c.foreground }}>
              Setup complete.
            </Text>
          ) : (
            <NativeProcessStepper
              colors={{
                text: c.foreground,
                mutedText: c.mutedForeground,
                track: c.border,
                primary: c.primary,
                primaryText: c.primaryForeground,
              }}
              onComplete={() => setComplete(true)}
              steps={[
                {
                  title: "Practice reminders",
                  content: (
                    <Switch
                      accessibilityLabel="Practice reminders"
                      value={reminders}
                      onValueChange={setReminders}
                    />
                  ),
                },
                {
                  title: "Weekly summary",
                  content: (
                    <Switch
                      accessibilityLabel="Weekly summary"
                      value={summary}
                      onValueChange={setSummary}
                    />
                  ),
                },
              ]}
            />
          )}
        </View>
      )}
    </NativeStage>
  );
}
