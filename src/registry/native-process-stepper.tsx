import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import {
  AccessibilityInfo,
  Animated,
  findNodeHandle,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const NATIVE_DRIVER = Platform.OS !== "web";

export interface NativeProcessStep {
  title: string;
  description?: string;
  content: ReactNode;
}

export interface NativeProcessStepperColors {
  text: string;
  mutedText: string;
  track: string;
  primary: string;
  primaryText: string;
}

const DEFAULT_COLORS: NativeProcessStepperColors = {
  text: "#18181b",
  mutedText: "#52525b",
  track: "#e4e4e7",
  primary: "#27272a",
  primaryText: "#ffffff",
};

export interface NativeProcessStepperProps {
  steps: readonly NativeProcessStep[];
  onComplete: () => void;
  onStepChange?: (index: number) => void;
  autoFocus?: boolean;
  colors?: Partial<NativeProcessStepperColors>;
}

export function NativeProcessStepper({
  steps,
  onComplete,
  onStepChange,
  autoFocus = false,
  colors,
}: NativeProcessStepperProps) {
  const palette = { ...DEFAULT_COLORS, ...colors };
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(true);
  const heading = useRef<ComponentRef<typeof View>>(null);
  const hasNavigated = useRef(false);
  const offset = useRef(new Animated.Value(0)).current;
  const currentIndex = Math.min(index, steps.length - 1);
  const step = steps[currentIndex];
  const stepTitle = step?.title;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReduceMotion(value);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (stepTitle === undefined || (!autoFocus && !hasNavigated.current)) return;
    if (!NATIVE_DRIVER) heading.current?.focus();
    else {
      const node = findNodeHandle(heading.current);
      if (typeof node === "number") AccessibilityInfo.setAccessibilityFocus(node);
    }
  }, [autoFocus, currentIndex, stepTitle]);

  useEffect(() => {
    if (reduceMotion) offset.setValue(0);
    return () => offset.stopAnimation();
  }, [offset, reduceMotion]);

  if (!step) return null;

  const last = currentIndex === steps.length - 1;
  const changeStep = (next: number) => {
    hasNavigated.current = true;
    if (!reduceMotion) {
      offset.setValue(next > currentIndex ? 16 : -16);
      Animated.timing(offset, {
        toValue: 0,
        duration: 220,
        useNativeDriver: NATIVE_DRIVER,
      }).start();
    }
    setIndex(next);
    onStepChange?.(next);
  };

  return (
    <View style={styles.root}>
      <View aria-hidden style={styles.track}>
        {steps.map((_, position) => (
          <View
            key={position}
            style={[
              styles.segment,
              { backgroundColor: position <= currentIndex ? palette.primary : palette.track },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.counter, { color: palette.mutedText }]}>
        Step {currentIndex + 1} of {steps.length}
      </Text>
      <Animated.View style={{ gap: 8, transform: [{ translateX: offset }] }}>
        <View
          ref={heading}
          tabIndex={-1}
          accessible
          accessibilityRole="header"
          accessibilityLabel={step.title}
        >
          <Text style={[styles.title, { color: palette.text }]}>{step.title}</Text>
        </View>
        {step.description && (
          <Text style={[styles.description, { color: palette.mutedText }]}>{step.description}</Text>
        )}
        {step.content}
      </Animated.View>
      <View style={styles.navigation}>
        {currentIndex > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => changeStep(currentIndex - 1)}
            style={styles.button}
          >
            <Text style={[styles.buttonText, { color: palette.text }]}>Back</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          onPress={last ? onComplete : () => changeStep(currentIndex + 1)}
          style={[styles.button, styles.forward, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.buttonText, { color: palette.primaryText }]}>
            {last ? "Finish tour" : "Next"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  track: { flexDirection: "row", gap: 5 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  counter: { fontSize: 12, fontWeight: "600" },
  title: { fontSize: 24, fontWeight: "700" },
  description: { fontSize: 14, lineHeight: 21 },
  navigation: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  forward: { marginLeft: "auto" },
  buttonText: { fontSize: 14, fontWeight: "700" },
});
