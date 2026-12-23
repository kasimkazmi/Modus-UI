"use client";

import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { ReactionBar, type Reaction } from "./reaction-bar";
import { NativeStage } from "./native-stage";

const REACTIONS: Reaction[] = [
  { id: "like", emoji: "👍", label: "Like" },
  { id: "love", emoji: "❤️", label: "Love" },
  { id: "laugh", emoji: "😂", label: "Laugh" },
  { id: "wow", emoji: "😮", label: "Wow" },
];
const COUNTS = { like: 12, love: 8, laugh: 3, wow: 0 };

export function ReactionBarDemo() {
  const [mine, setMine] = useState<string | null>(null);
  // Undefined means no preview. Null previews removal of a confirmed reaction.
  const [pending, setPending] = useState<string | null>();
  const previewTrigger = useRef<HTMLElement | null>(null);
  const preview = REACTIONS.find((reaction) => reaction.id === pending);
  const confirmed = REACTIONS.find((reaction) => reaction.id === mine);

  useEffect(() => {
    if (pending !== undefined) return;
    previewTrigger.current?.focus();
    previewTrigger.current = null;
  }, [pending]);

  return (
    <NativeStage height={360}>
      {(c) => (
        <View style={{ flex: 1, justifyContent: "center", gap: 14, padding: 16 }}>
          <View
            style={{
              padding: 14,
              borderRadius: 16,
              backgroundColor: c.card,
              borderWidth: 1,
              borderColor: c.border,
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: c.mutedForeground }}>
              Maya Chen
            </Text>
            <Text style={{ fontSize: 16, lineHeight: 22, color: c.foreground }}>
              Finally shipped the new onboarding.
            </Text>
          </View>
          <ReactionBar
            reactions={REACTIONS}
            counts={COUNTS}
            value={mine}
            onChange={(next) => {
              if (Platform.OS === "web") {
                const active = document.activeElement;
                previewTrigger.current =
                  active instanceof HTMLElement && active.closest('[role="toolbar"]')
                    ? active
                    : null;
              }
              setPending(next);
            }}
            colors={{
              pill: c.muted,
              selectedPill: c.card,
              selectedBorder: c.primary,
              text: c.foreground,
              count: c.mutedForeground,
            }}
          />
          <View
            style={{
              minHeight: 106,
              borderRadius: 14,
              backgroundColor: c.muted,
              padding: 12,
              gap: 8,
            }}
          >
            <Text
              accessibilityLiveRegion="polite"
              style={{ fontSize: 14, fontWeight: "600", color: c.foreground }}
            >
              {preview
                ? `Preview: ${preview.emoji} ${preview.label}`
                : pending === null
                  ? `Remove ${confirmed?.label}?`
                  : confirmed
                    ? `${confirmed.label} confirmed`
                    : "Choose a reaction to preview it."}
            </Text>
            {pending !== undefined && (
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setMine(pending);
                    setPending(undefined);
                  }}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    borderRadius: 10,
                    backgroundColor: c.primary,
                  }}
                >
                  <Text style={{ fontWeight: "700", color: c.primaryForeground }}>
                    {pending === null ? "Remove reaction" : "Confirm reaction"}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setPending(undefined)}
                  style={{ paddingHorizontal: 12, paddingVertical: 10 }}
                >
                  <Text style={{ fontWeight: "600", color: c.foreground }}>Cancel</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      )}
    </NativeStage>
  );
}

export default ReactionBarDemo;
