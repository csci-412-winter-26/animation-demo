// App.js
import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { PanScreen, PinchScreen, TapScreen, SwipeScreen } from './screens';
import { theme } from './constants/theme';

// 👇 When adding new gestures, import their screen and add to this list
const SCREENS = [
  { key: 'tap', label: 'Tap', component: TapScreen },
  { key: 'pan', label: 'Pan', component: PanScreen },
  { key: 'pinch', label: 'Pinch', component: PinchScreen },
  { key: 'swipe', label: 'Swipe', component: SwipeScreen },
];

export default function App() {
  const [active, setActive] = useState('tap');
  const ActiveScreen = SCREENS.find((s) => s.key === active).component;

  return (
    // GestureHandlerRootView MUST be the outermost view
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar barStyle='light-content' />
        <SafeAreaView style={styles.root}>
          <ScrollView>
            {/* Tab bar */}
            <View style={styles.tabBar}>
              {SCREENS.map((screen) => (
                <TouchableOpacity
                  key={screen.key}
                  style={[
                    styles.tab,
                    active === screen.key && styles.tabActive,
                  ]}
                  onPress={() => setActive(screen.key)}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      active === screen.key && styles.tabLabelActive,
                    ]}
                  >
                    {screen.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Active screen */}
            <ActiveScreen />
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: theme.surface,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: theme.accent,
  },
  tabLabel: {
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#fff',
  },
});
