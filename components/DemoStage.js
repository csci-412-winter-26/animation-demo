// components/DemoStage.js
import { Text, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { theme } from '../constants/theme';

export function DemoBox({ animatedStyle, label }) {
  return (
    <Animated.View style={[styles.box, animatedStyle]}>
      <Text style={styles.label}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 110,
    height: 110,
    borderRadius: 24,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    // Glow via shadow
    shadowColor: theme.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 10,
  },
  label: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.85,
  },
});