"use client";

import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type ViewProps } from "react-native";
import { ChoiceChips } from "./choice-chips";
import { NativeStage } from "./native-stage";
import { OnboardingSheet } from "./onboarding-sheet";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label) => ({
  label,
  value: label,
}));
const HISTORY = [2, 1, 3, 0, 1, 2, 1, 2, 0, 3, 2, 1, 0, 2];

export default function OnboardingSheetDemo() {
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [days, setDays] = useState(["Mon", "Wed", "Fri"]);
  const [range, setRange] = useState<7 | 14>(7);
  const [logged, setLogged] = useState(false);
  const launcher = useRef<ComponentRef<typeof Pressable>>(null);
  const restoreFocus = useRef(false);
  const chart = HISTORY.slice(-range);
  const sessions = chart.reduce((total, day) => total + day, 0);
  const close = () => {
    restoreFocus.current = Platform.OS === "web";
    setOpen(false);
  };

  useEffect(() => {
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      launcher.current?.focus();
    }
  }, [open]);

  const handleWebKey: NonNullable<ViewProps["onKeyDown"]> = (event) => {
    if (!open || !(event.currentTarget instanceof HTMLElement)) return;
    const { key, repeat, shiftKey } = event.nativeEvent as unknown as KeyboardEvent;
    if (key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
    const dialog = event.currentTarget.querySelector('[role="dialog"]');
    if (!dialog) return;
    const focused = event.currentTarget.ownerDocument.activeElement;
    if (
      key === " " &&
      focused instanceof HTMLElement &&
      dialog.contains(focused) &&
      focused.matches('[role="checkbox"]:not([aria-disabled="true"])')
    ) {
      event.preventDefault();
      if (!repeat) focused.click();
      return;
    }
    if (key !== "Tab") return;
    const buttons = [
      ...dialog.querySelectorAll<HTMLButtonElement>('button:not([tabindex="-1"]):not([disabled])'),
    ].filter((button) => !button.closest('[aria-hidden="true"]'));
    const first = buttons[0];
    const last = buttons.at(-1);
    if (shiftKey && focused === first) {
      event.preventDefault();
      last?.focus();
    } else if (!shiftKey && focused === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return (
    <NativeStage height={500}>
      {(c) => (
        <View style={styles.stage} {...(Platform.OS === "web" ? { onKeyDown: handleWebKey } : {})}>
          <View
            aria-hidden={open}
            accessibilityElementsHidden={open}
            importantForAccessibility={open ? "no-hide-descendants" : "auto"}
            style={styles.dashboard}
          >
            <Text
              accessibilityRole="header"
              style={[styles.dashboardTitle, { color: c.foreground }]}
            >
              Practice journal
            </Text>
            <Text accessibilityLiveRegion="polite" style={{ color: c.mutedForeground }}>
              {completed
                ? "Tour complete. Your practice settings are ready."
                : "Try the tools for planning and tracking practice."}
            </Text>
            <View style={[styles.summary, { borderColor: c.border, backgroundColor: c.card }]}>
              <Text style={[styles.label, { color: c.foreground }]}>
                {days.length} practice {days.length === 1 ? "day" : "days"} a week
              </Text>
              <Text style={{ color: c.mutedForeground }}>
                {days.length ? days.join(" · ") : "No days selected"}
              </Text>
              <Text style={{ color: c.mutedForeground }}>
                {range}-day history · {logged ? "Session logged today" : "No session logged today"}
              </Text>
            </View>
            <Pressable
              ref={launcher}
              tabIndex={open ? -1 : 0}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpen(true)}
              style={[styles.control, { backgroundColor: c.primary }]}
            >
              <Text style={[styles.label, { color: c.primaryForeground }]}>
                {completed ? "Replay tour" : "Start tour"}
              </Text>
            </Pressable>
          </View>

          <OnboardingSheet
            open={open}
            onClose={close}
            onComplete={() => setCompleted(true)}
            title="Practice tour"
            colors={{
              surface: c.card,
              handle: c.border,
              title: c.foreground,
              text: c.foreground,
              mutedText: c.mutedForeground,
              track: c.border,
              primary: c.primary,
              primaryText: c.primaryForeground,
            }}
            steps={[
              {
                title: "Plan your week",
                description: "Choose the days you want to practice.",
                content: (
                  <View style={styles.stepContent}>
                    <ChoiceChips
                      options={DAYS}
                      value={days}
                      onChange={setDays}
                      multiple
                      colors={{
                        chip: c.background,
                        selectedChip: c.primary,
                        text: c.foreground,
                        selectedText: c.primaryForeground,
                        border: c.border,
                      }}
                    />
                    <Text accessibilityLiveRegion="polite" style={{ color: c.mutedForeground }}>
                      {days.length} {days.length === 1 ? "day" : "days"} selected
                    </Text>
                  </View>
                ),
              },
              {
                title: "Explore your activity",
                description: "Switch the time range to compare practice totals.",
                content: (
                  <View style={styles.stepContent}>
                    <View style={[styles.chart, { backgroundColor: c.muted }]} aria-hidden>
                      {chart.map((height, index) => (
                        <View
                          key={index}
                          style={[
                            styles.bar,
                            {
                              height: 5 + height * 18,
                              backgroundColor: height ? c.primary : c.border,
                            },
                          ]}
                        />
                      ))}
                    </View>
                    <Text accessibilityLiveRegion="polite" style={{ color: c.foreground }}>
                      {sessions} sessions in the last {range} days
                    </Text>
                    <View style={styles.ranges}>
                      {([7, 14] as const).map((period) => (
                        <Pressable
                          key={period}
                          accessibilityRole="button"
                          aria-pressed={range === period}
                          onPress={() => setRange(period)}
                          style={[
                            styles.control,
                            { backgroundColor: range === period ? c.primary : c.muted },
                          ]}
                        >
                          <Text
                            style={[
                              styles.label,
                              { color: range === period ? c.primaryForeground : c.foreground },
                            ]}
                          >
                            {period} days
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ),
              },
              {
                title: "Log a practice session",
                description: "Mark today complete to see it on your dashboard.",
                content: (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: logged }}
                    aria-checked={logged}
                    accessibilityLabel="Today’s practice"
                    onPress={() => setLogged((current) => !current)}
                    style={[styles.check, { backgroundColor: c.muted }]}
                  >
                    <View
                      aria-hidden
                      style={[
                        styles.mark,
                        {
                          borderColor: c.primary,
                          backgroundColor: logged ? c.primary : c.background,
                        },
                      ]}
                    >
                      {logged && <Text style={{ color: c.primaryForeground }}>✓</Text>}
                    </View>
                    <Text style={[styles.label, { color: c.foreground }]}>Today’s practice</Text>
                  </Pressable>
                ),
              },
            ]}
          />
        </View>
      )}
    </NativeStage>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1 },
  dashboard: { flex: 1, justifyContent: "center", gap: 12, padding: 18 },
  dashboardTitle: { fontSize: 25, fontWeight: "700" },
  summary: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 7 },
  label: { fontSize: 14, fontWeight: "700" },
  stepContent: { gap: 10, paddingVertical: 6 },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
    minHeight: 84,
    padding: 12,
    borderRadius: 14,
  },
  bar: { flex: 1, borderRadius: 4 },
  ranges: { flexDirection: "row", gap: 8 },
  control: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  check: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    borderRadius: 12,
    padding: 12,
  },
  mark: {
    width: 23,
    height: 23,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
