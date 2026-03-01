// screens/SwipeScreen.js
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { GestureCard } from '../components/GestureCard';
import { theme } from '../constants/theme';

// ─────────────────────────────────────────────
// Swipe thresholds — tune these to taste
// A gesture counts as a swipe if EITHER condition is met:
//   - velocity threshold: fast flick regardless of distance
//   - distance threshold: dragged far enough regardless of speed
// ─────────────────────────────────────────────
const VELOCITY_THRESHOLD = 800;   // px/sec
const DISTANCE_THRESHOLD = 120;   // px

const CARD_WIDTH  = 220;
const OFF_SCREEN  = 450;          // how far to fly off screen

const CARD_COLORS = [
  { bg: theme.accent,    label: 'Swipe me away' },
  { bg: '#F5A66E',       label: 'Another one'   },
  { bg: '#6EF5A6',       label: 'Keep going'    },
  { bg: '#F56E8E',       label: 'Last card'     },
];

function SwipeCard({ color, label, onSwiped }) {
  const translateX   = useSharedValue(0);
  const translateY   = useSharedValue(0);
  const opacity      = useSharedValue(1);

  // ─────────────────────────────────────────────
  // KEY CONCEPT: swipe detection happens entirely in onEnd.
  // During onUpdate we just follow the finger normally (like Pan).
  // In onEnd we check velocity + distance to decide: swipe or snap back.
  // ─────────────────────────────────────────────
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY * 0.3; // vertical drag is dampened
    })
    .onEnd((e) => {
      const isSwipe =
        Math.abs(e.velocityX)   > VELOCITY_THRESHOLD ||
        Math.abs(e.translationX) > DISTANCE_THRESHOLD;

      if (isSwipe) {
        // Fly off in the direction of the swipe
        const direction = e.translationX > 0 ? 1 : -1;

        // Animate off screen, then call onSwiped to remove the card from state
        translateX.value = withTiming(
          direction * OFF_SCREEN,
          { duration: 300 },
          () => runOnJS(onSwiped)()   // ← callback fires after animation ends
        );
        opacity.value = withTiming(0, { duration: 280 });

      } else {
        // Didn't qualify — spring back to center
        translateX.value = withSpring(0, { damping: 15, stiffness: 180 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 180 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    // Tilt follows horizontal drag: left = tilt left, right = tilt right
    const rotate = interpolate(
      translateX.value,
      [-DISTANCE_THRESHOLD, 0, DISTANCE_THRESHOLD],
      [-18, 0, 18],
      Extrapolation.CLAMP
    );

    // Fade out as card approaches swipe threshold
    const dragOpacity = interpolate(
      Math.abs(translateX.value),
      [0, DISTANCE_THRESHOLD],
      [1, 0.6],
      Extrapolation.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
      opacity: dragOpacity * opacity.value,
    };
  });

  // Direction indicator fades in as you drag
  const leftStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [-20, -80], [0, 1], Extrapolation.CLAMP),
  }));
  const rightStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [20, 80], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, { backgroundColor: color.bg }, animatedStyle]}>
        {/* Direction labels that appear as you drag */}
        <Animated.Text style={[styles.dirLabel, styles.dirLeft, leftStyle]}>← NOPE</Animated.Text>
        <Animated.Text style={[styles.dirLabel, styles.dirRight, rightStyle]}>YEP →</Animated.Text>
        <Text style={styles.cardLabel}>{color.label}</Text>
      </Animated.View>
    </GestureDetector>
  );
}

export function SwipeScreen() {
  const [cards, setCards] = React.useState(CARD_COLORS);

  const handleSwiped = () => {
    // Remove the top card (last in array = top of stack)
    setCards(prev => prev.slice(0, -1));
  };

  const reset = () => setCards(CARD_COLORS);

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>Gesture Demo</Text>

      <GestureCard
        title="Swipe  👋"
        description={
          `Swipe is Pan + velocity/distance check in onEnd.\n` +
          `Fast flick OR drag past threshold both trigger it.`
        }
      >
        <View style={styles.stack}>
          {cards.length === 0 ? (
            <Pressable style={styles.resetBtn} onPress={reset}>
              <Text style={styles.resetLabel}>Reset ↺</Text>
            </Pressable>
          ) : (
            // Render stack — last card in array sits on top
            cards.map((card, i) => {
              const isTop = i === cards.length - 1;
              const offset = (cards.length - 1 - i) * 6; // stack peek offset

              return (
                <View
                  key={i}
                  style={[
                    styles.cardWrapper,
                    {
                      // Stack cards behind the top card with slight offset
                      transform: [{ translateY: offset }, { scale: 1 - offset * 0.003 }],
                      zIndex: i,
                    },
                  ]}
                >
                  {isTop ? (
                    <SwipeCard color={card} label={card.label} onSwiped={handleSwiped} />
                  ) : (
                    // Background cards are static — no gesture needed
                    <View style={[styles.card, { backgroundColor: card.bg, opacity: 0.5 }]} />
                  )}
                </View>
              );
            })
          )}
        </View>
      </GestureCard>

      <View style={styles.logCard}>
        <Text style={styles.logTitle}>What's happening</Text>
        <LogRow event="Gesture.Pan()"       detail="swipe IS pan — no separate Gesture.Swipe() exists" />
        <LogRow event="e.velocityX"         detail={`fast flick > ${VELOCITY_THRESHOLD}px/s = swipe`} />
        <LogRow event="e.translationX"      detail={`slow drag > ${DISTANCE_THRESHOLD}px = also swipe`} />
        <LogRow event="withTiming callback" detail="runOnJS(onSwiped) fires after fly-off animation ends" />
        <LogRow event="runOnJS()"           detail="needed to call setState from the UI thread" />
        <LogRow event="direction * OFF_SCREEN" detail="positive/negative decides left or right exit" />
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
  stack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardWrapper: {
    position: 'absolute',
  },
  card: {
    width: CARD_WIDTH,
    height: 160,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  cardLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  dirLabel: {
    position: 'absolute',
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
  },
  dirLeft:  { left: 16 },
  dirRight: { right: 16 },
  resetBtn: {
    backgroundColor: theme.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  resetLabel: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '700',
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