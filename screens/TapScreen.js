// screens/TapScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { GestureCard } from '../components/GestureCard';
import { DemoBox } from '../components/DemoStage';
import { theme } from '../constants/theme';

export function TapScreen() {
  // --- Shared values (run on UI thread) ---
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);       // subtle tilt on press
  const colorProgress = useSharedValue(0);  // 0 = accent, 1 = accentAlt
  const tapCount = useSharedValue(0);       // just for the label

  // --- Gesture definition ---
  const tap = Gesture.Tap()
    .onBegin(() => {
      // Finger just touched down
      scale.value = withSpring(0.88, { damping: 12, stiffness: 200 });
      rotation.value = withSpring(-6, { damping: 10 });
      colorProgress.value = withTiming(1, { duration: 120 });
    })
    .onFinalize(() => {
      // Finger lifted (covers both success and cancelled taps)
      scale.value = withSequence(
        withSpring(1.12, { damping: 8, stiffness: 300 }),  // little bounce up
        withSpring(1,    { damping: 14, stiffness: 200 })
      );
      rotation.value = withSpring(0, { damping: 10 });
      colorProgress.value = withTiming(0, { duration: 250 });
      tapCount.value += 1;
    });

  // --- Animated styles (derived from shared values) ---
  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      colorProgress.value,
      [0, 1],
      [theme.accent, theme.accentAlt]
    );
    return {
      transform: [
        { scale: scale.value },
        { rotate: `${rotation.value}deg` },
      ],
      backgroundColor,
    };
  });

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Gesture Demo</Text>

      <GestureCard
        title="Tap  👆"
        description={
          `onBegin fires when finger touches down.\n` +
          `onFinalize fires when finger lifts or gesture is cancelled.`
        }
      >
        {/* GestureDetector must wrap an Animated.View (or child of one) */}
        <GestureDetector gesture={tap}>
          <DemoBox animatedStyle={animatedStyle} label="TAP ME" />
        </GestureDetector>
      </GestureCard>

      {/* Event log */}
      <View style={styles.logCard}>
        <Text style={styles.logTitle}>What's happening</Text>
        <LogRow event="onBegin"    detail="scale → 0.88, tilt → –6°, color shift" />
        <LogRow event="onFinalize" detail="bounce to 1.12 → spring back to 1" />
        <LogRow event="withSpring" detail="physics-based, set damping + stiffness" />
        <LogRow event="withSequence" detail="chain animations one after another" />
        <LogRow event="interpolateColor" detail="smoothly blends between two colors" />
      </View>
    </View>
  );
}

function LogRow({ event, detail }) {
  return (
    <View style={styles.logRow}>
      <Text style={styles.logEvent}>{event}</Text>
      <Text style={styles.logDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop: 60,
  },
  heading: {
    color: theme.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 20,
  },
  logCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: theme.surface,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 10,
  },
  logTitle: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  logRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  logEvent: {
    color: theme.accent,
    fontSize: 13,
    fontWeight: '600',
    width: 120,
    flexShrink: 0,
  },
  logDetail: {
    color: theme.textMuted,
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});