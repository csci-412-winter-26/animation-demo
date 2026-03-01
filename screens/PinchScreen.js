// screens/PinchScreen.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { GestureCard } from '../components/GestureCard';
import { DemoBox } from '../components/DemoStage';
import { theme } from '../constants/theme';

export function PinchScreen() {
  // --- Pan values (carried over from PanScreen) ---
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);

  // --- Pinch values ---
  // savedScale: what scale the box was at BEFORE this pinch started
  // (same idea as originX/Y in PanScreen — snapshot at gesture start)
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  // ─────────────────────────────────────────────
  // KEY CONCEPT: e.scale is a MULTIPLIER, not a delta
  //
  //   Pan:   e.translationX = 40px (moved 40px since drag started)
  //   Pinch: e.scale = 1.6   (fingers are 1.6x further apart than at start)
  //
  // So the formula is:  scale = savedScale * e.scale
  // NOT:                scale = savedScale + e.scale
  // ─────────────────────────────────────────────

  const pinch = Gesture.Pinch()
    .onStart(() => {
      // Snapshot current scale before this pinch begins
      savedScale.value = scale.value;
    })
    .onUpdate((e) => {
      // Multiply (not add) — e.scale resets to 1.0 at the start of each pinch
      scale.value = Math.max(0.5, Math.min(4, savedScale.value * e.scale));
    })
    .onEnd(() => {
      // Snap back to 1 if released below minimum feel threshold
      if (scale.value < 0.8) {
        scale.value = withSpring(1, { damping: 12 });
      }
    });

  const pan = Gesture.Pan()
    .onStart(() => {
      originX.value = translateX.value;
      originY.value = translateY.value;
    })
    .onUpdate((e) => {
      translateX.value = originX.value + e.translationX;
      translateY.value = originY.value + e.translationY;
    })
    .onEnd((e) => {
      translateX.value = withSpring(0, { velocity: e.velocityX });
      translateY.value = withSpring(0, { velocity: e.velocityY });
    });

  // ─────────────────────────────────────────────
  // Gesture.Simultaneous lets BOTH gestures fire at the same time.
  // Without this, the first gesture to activate would block the other.
  // ─────────────────────────────────────────────
  const composed = Gesture.Simultaneous(pan, pinch);

  const animatedStyle = useAnimatedStyle(() => {
    // Derive glow intensity from scale (bigger = more glow)
    const shadowRadius = interpolate(scale.value, [0.5, 1, 4], [4, 18, 50], Extrapolation.CLAMP);
    const shadowOpacity = interpolate(scale.value, [0.5, 1, 4], [0.2, 0.6, 1.0], Extrapolation.CLAMP);

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
      shadowRadius,
      shadowOpacity,
    };
  });

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Gesture Demo</Text>

      <GestureCard
        title="Pinch  🤌"
        description={
          `Pinch to scale. Pan while pinching — both work simultaneously.\n` +
          `Glow intensity is derived from the scale value.`
        }
      >
        <GestureDetector gesture={composed}>
          <DemoBox animatedStyle={animatedStyle} label="PINCH ME" />
        </GestureDetector>
      </GestureCard>

      <View style={styles.logCard}>
        <Text style={styles.logTitle}>What's happening</Text>
        <LogRow event="e.scale"              detail="multiplier from pinch start (1.0 = no change, 2.0 = 2× apart)" />
        <LogRow event="savedScale * e.scale" detail="snapshot pattern — same idea as originX in Pan" />
        <LogRow event="Math.max/min"         detail="hard clamp: box stays between 0.5× and 4×" />
        <LogRow event="Simultaneous()"       detail="both pan + pinch fire together on one element" />
        <LogRow event="derived shadow"       detail="shadowRadius/Opacity interpolated from scale value" />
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
    width: 145,
    flexShrink: 0,
  },
  logDetail: {
    color: theme.textMuted,
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});