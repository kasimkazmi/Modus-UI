"use client";

import { useEffect, useRef, useState, type ComponentRef } from "react";
import { PanResponder, Platform, Pressable, Text, TextInput, View } from "react-native";
import { SnapSheet } from "./snap-sheet";
import { NativeStage } from "./native-stage";

const OPEN_DISTANCE = 56;
const launcherGestureStyle = { userSelect: "none", touchAction: "none" } as const;

export function SnapSheetDemo() {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [draft, setDraft] = useState("");
  const [posted, setPosted] = useState("");
  const launcher = useRef<ComponentRef<typeof Pressable>>(null);
  const noteInput = useRef<ComponentRef<typeof TextInput>>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (open && Platform.OS === "web") {
      noteInput.current?.focus();
    } else if (restoreFocus.current) {
      restoreFocus.current = false;
      launcher.current?.focus();
    }
  }, [open]);

  function closeComposer() {
    restoreFocus.current = Platform.OS === "web";
    setOpen(false);
  }

  const pull = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dx, dy }) => dy < -6 && -dy > Math.abs(dx),
      onPanResponderMove: (_, { dy }) => setProgress(Math.min(1, Math.max(0, -dy / OPEN_DISTANCE))),
      onPanResponderRelease: (_, { dy }) => {
        setProgress(0);
        if (dy <= -OPEN_DISTANCE) setOpen(true);
      },
      onPanResponderTerminate: () => setProgress(0),
    }),
  ).current;

  return (
    <NativeStage>
      {(c) => (
        <View style={{ flex: 1 }}>
          <View
            aria-hidden={open}
            accessibilityElementsHidden={open}
            importantForAccessibility={open ? "no-hide-descendants" : "auto"}
            style={{ flex: 1, justifyContent: "space-between", padding: 20 }}
          >
            <View style={{ gap: 12 }}>
              <Text style={{ fontSize: 22, fontWeight: "700", color: c.foreground }}>
                Field notes
              </Text>
              <View style={{ borderRadius: 16, backgroundColor: c.muted, padding: 16, gap: 6 }}>
                <Text
                  accessibilityLiveRegion="polite"
                  style={{ fontSize: 15, color: c.foreground }}
                >
                  {posted || "Your latest note will appear here."}
                </Text>
              </View>
            </View>
            <View style={{ gap: 8 }}>
              <View
                {...pull.panHandlers}
                aria-hidden
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 52,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: progress === 1 ? c.primary : c.border,
                  backgroundColor: c.card,
                  ...(Platform.OS === "web" ? launcherGestureStyle : {}),
                }}
              >
                <Text style={{ fontSize: 13, color: c.foreground }}>
                  {progress === 1 ? "Release to compose" : "Pull up to compose"}
                </Text>
                <View
                  style={{
                    position: "absolute",
                    bottom: 0,
                    height: 3,
                    width: `${progress * 80}%`,
                    backgroundColor: c.primary,
                    borderRadius: 2,
                  }}
                />
              </View>
              <Pressable
                ref={launcher}
                tabIndex={open ? -1 : 0}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setOpen(true)}
                style={{
                  alignItems: "center",
                  padding: 12,
                  borderRadius: 14,
                  backgroundColor: c.primary,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: "700", color: c.primaryForeground }}>
                  New note
                </Text>
              </Pressable>
            </View>
          </View>
          <SnapSheet
            open={open}
            onClose={closeComposer}
            title="Compose note"
            snapPoints={[0.58, 0.9]}
            colors={{ surface: c.card, handle: c.border, title: c.foreground }}
          >
            {open && (
              <View style={{ gap: 12 }}>
                <TextInput
                  ref={noteInput}
                  accessibilityLabel="Note"
                  multiline
                  maxLength={240}
                  placeholder="Write a note…"
                  placeholderTextColor={c.mutedForeground}
                  value={draft}
                  onChangeText={setDraft}
                  style={{
                    minHeight: 84,
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor: c.muted,
                    color: c.foreground,
                    textAlignVertical: "top",
                  }}
                />
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={closeComposer}
                    style={{ padding: 12 }}
                  >
                    <Text style={{ color: c.foreground, fontWeight: "600" }}>Close draft</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={!draft.trim()}
                    onPress={() => {
                      setPosted(draft.trim());
                      setDraft("");
                      closeComposer();
                    }}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: c.primary,
                      opacity: draft.trim() ? 1 : 0.5,
                    }}
                  >
                    <Text style={{ color: c.primaryForeground, fontWeight: "700" }}>Post note</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </SnapSheet>
        </View>
      )}
    </NativeStage>
  );
}

export default SnapSheetDemo;
