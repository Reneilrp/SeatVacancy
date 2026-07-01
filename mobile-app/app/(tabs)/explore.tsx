import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POLL_INTERVAL_MS, SEATS_ENDPOINT } from '@/constants/api';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function StatusScreen() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];
  const insets = useSafeAreaInsets();
  const entry = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entry, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [entry]);

  const entryStyle = {
    opacity: entry,
    transform: [
      {
        translateY: entry.interpolate({
          inputRange: [0, 1],
          outputRange: [12, 0],
        }),
      },
    ],
  };

  const intervalSeconds = Math.round(POLL_INTERVAL_MS / 1000);

  return (
    <ThemedView style={styles.container}>
      <View pointerEvents="none" style={[styles.glowTop, { backgroundColor: palette.highlight }]} />
      <View pointerEvents="none" style={[styles.glowBottom, { backgroundColor: palette.surfaceAlt }]} />
      <Animated.ScrollView
        style={entryStyle}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}>
        <ThemedText type="title" style={[styles.title, { fontFamily: Fonts.rounded }]}
        >
          Lab Status
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: palette.muted }]}
        >
          System info and quick reference
        </ThemedText>

        <View
          style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ThemedText style={[styles.cardLabel, { color: palette.muted, fontFamily: Fonts.mono }]}
          >
            Server
          </ThemedText>
          <ThemedText style={[styles.cardValue, { color: palette.text, fontFamily: Fonts.mono }]}
          >
            {SEATS_ENDPOINT}
          </ThemedText>
          <ThemedText style={[styles.cardHint, { color: palette.muted }]}
          >
            Keep your device on the same Wi-Fi as the seat server.
          </ThemedText>
        </View>

        <View style={styles.row}>
          <View
            style={[
              styles.card,
              styles.cardHalf,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <ThemedText style={[styles.cardLabel, { color: palette.muted, fontFamily: Fonts.mono }]}
            >
              Polling
            </ThemedText>
            <ThemedText style={[styles.cardValue, { color: palette.text }]}
            >
              Every {intervalSeconds}s
            </ThemedText>
            <ThemedText style={[styles.cardHint, { color: palette.muted }]}
            >
              Auto-refresh enabled
            </ThemedText>
          </View>
          <View
            style={[
              styles.card,
              styles.cardHalf,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <ThemedText style={[styles.cardLabel, { color: palette.muted, fontFamily: Fonts.mono }]}
            >
              Theme
            </ThemedText>
            <ThemedText style={[styles.cardValue, { color: palette.text }]}
            >
              {theme === 'dark' ? 'Dark' : 'Light'}
            </ThemedText>
            <ThemedText style={[styles.cardHint, { color: palette.muted }]}
            >
              Matches system setting
            </ThemedText>
          </View>
        </View>

        <View
          style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ThemedText style={[styles.cardLabel, { color: palette.muted, fontFamily: Fonts.mono }]}
          >
            Legend
          </ThemedText>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: palette.success }]} />
            <ThemedText style={[styles.legendText, { color: palette.text }]}
            >
              Available
            </ThemedText>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: palette.danger }]} />
            <ThemedText style={[styles.legendText, { color: palette.text }]}
            >
              Occupied
            </ThemedText>
          </View>
        </View>
      </Animated.ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  glowTop: {
    position: 'absolute',
    top: -140,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 999,
    opacity: 0.4,
  },
  glowBottom: {
    position: 'absolute',
    bottom: -140,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 999,
    opacity: 0.3,
  },
  title: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: -6,
  },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginTop: 18,
  },
  cardHalf: {
    flex: 1,
    marginHorizontal: 6,
  },
  cardLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 10,
  },
  cardHint: {
    marginTop: 6,
    fontSize: 12,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
  },
});
