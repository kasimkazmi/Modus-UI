import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  NativeProcessStepper,
  type NativeProcessStep,
  type NativeProcessStepperColors,
} from "./native-process-stepper";
import { SnapSheet, type SnapSheetColors } from "./snap-sheet";

const SNAP_POINTS = [0.92];

export interface OnboardingSheetColors extends NativeProcessStepperColors, SnapSheetColors {}

export interface OnboardingSheetProps {
  open: boolean;
  onClose: () => void;
  onComplete: () => void;
  steps: readonly NativeProcessStep[];
  title?: string;
  colors?: Partial<OnboardingSheetColors>;
}

export function OnboardingSheet({
  open,
  onClose,
  onComplete,
  steps,
  title = "Quick tour",
  colors,
}: OnboardingSheetProps) {
  const visible = open && steps.length > 0;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReduceMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [visible, onClose]);

  return (
    <SnapSheet
      open={visible}
      onClose={onClose}
      title={title}
      snapPoints={SNAP_POINTS}
      colors={colors}
    >
      {visible && (
        <View
          style={styles.body}
          role="dialog"
          aria-modal
          accessibilityLabel={title}
          accessibilityViewIsModal
        >
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
              <Text style={[styles.closeText, { color: colors?.mutedText ?? "#52525b" }]}>
                Close tour
              </Text>
            </Pressable>
            <NativeProcessStepper
              steps={steps}
              colors={colors}
              autoFocus
              onStepChange={() => scroll.current?.scrollTo({ y: 0, animated: !reduceMotion })}
              onComplete={() => {
                onComplete();
                onClose();
              }}
            />
          </ScrollView>
        </View>
      )}
    </SnapSheet>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  content: { paddingBottom: 16 },
  close: {
    alignSelf: "flex-end",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 8,
  },
  closeText: { fontSize: 13, fontWeight: "600" },
});
