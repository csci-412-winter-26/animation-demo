// screens/PanScreen.js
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

export function PanScreen() {
  // Current rendered position
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Where the box was at the START of this drag
  // (so each drag continues from where it stopped, not from center)
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);

  const pan = Gesture.Pan()
    .onStart(() => {
      // Snapshot current position before drag begins
      originX.value = translateX.value;
      originY.value = translateY.value;
    })
    .onUpdate((e) => {
      // e.translationX/Y is delta FROM where THIS drag started
      translateX.value = originX.value + e.translationX;
      translateY.value = originY.value + e.translationY;
    })
    .onEnd((e) => {
      // withSpring(0) snaps back to center with physics bounce
      // Pass velocity so the spring feels continuous, not abrupt
      translateX.value = withSpring(0, { velocity: e.velocityX });
      translateY.value = withSpring(0, { velocity: e.velocityY });
    });

  const animatedStyle = useAnimatedStyle(() => {
    // Tilt the box based on how far it's been dragged horizontally
    // Maps drag of -150..150px → tilt of -15..15 degrees
    const tilt = interpolate(
      translateX.value,
      [-150, 150],
      [-15, 15],
      Extrapolation.CLAMP  // don't go beyond 15° even if dragged further
    );

    // Shrink slightly as it moves away from center (depth illusion)
    const distance = Math.sqrt(translateX.value ** 2 + translateY.value ** 2);
    const scale = interpolate(distance, [0, 200], [1, 0.85], Extrapolation.CLAMP);

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${tilt}deg` },
        { scale },
      ],
    };
  });

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Gesture Demo</Text>

      <GestureCard
        title="Pan  ✋"
        description={
          `Drag the box freely. It remembers where it stopped between drags,\n` +
          `then springs back with velocity on release.`
        }
      >
        <GestureDetector gesture={pan}>
          <DemoBox animatedStyle={animatedStyle} label="DRAG ME" />
        </GestureDetector>
      </GestureCard>

      <View style={styles.logCard}>
        <Text style={styles.logTitle}>What's happening</Text>
        <LogRow event="onStart"       detail="snapshot origin so drag continues from rest position" />
        <LogRow event="onUpdate"      detail="e.translationX/Y = delta from drag start, not screen" />
        <LogRow event="onEnd"         detail="spring back; pass e.velocityX/Y for natural feel" />
        <LogRow event="interpolate"   detail="maps drag distance → tilt angle + scale" />
        <LogRow event="Extrapolation.CLAMP" detail="caps the output so tilt doesn't go past ±15°" />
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