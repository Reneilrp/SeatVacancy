import axios from 'axios';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { POLL_INTERVAL_MS, REQUEST_TIMEOUT_MS, SEATS_ENDPOINT } from '@/constants/api';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type SeatItem = { id: string; status: number | boolean };

const seatIdCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const TOP_CONTENT_SPACING = 20;
const BOTTOM_CONTENT_SPACING = 24;

const formatSeatLabel = (id: string) => {
  if (id.toLowerCase().startsWith('seat')) {
    return `Seat ${id.slice(4)}`.trim();
  }
  return id.replace(/_/g, ' ');
};

export default function Index() {
  const theme = useColorScheme() ?? 'light';
  const palette = Colors[theme];
  const insets = useSafeAreaInsets();

  const [seats, setSeats] = useState<SeatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  const entry = useRef(new Animated.Value(0)).current;
  const hasLoadedRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    Animated.timing(entry, {
      toValue: 1,
      duration: 650,
      useNativeDriver: true,
    }).start();
  }, [entry]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadSeats = useCallback(async () => {
    try {
      if (isMountedRef.current) {
        setError(null);
      }

      const res = await axios.get(SEATS_ENDPOINT, { timeout: REQUEST_TIMEOUT_MS });
      if (!isMountedRef.current) {
        return;
      }

      const data = res.data ?? {};
      const nextSeats = Object.entries(data).map(([id, status]) => ({
        id,
        status: Boolean(status),
      }));
      nextSeats.sort((a, b) => seatIdCollator.compare(a.id, b.id));

      setSeats(nextSeats);
      setIsOnline(true);
      setLastUpdated(new Date());
    } catch {
      if (!isMountedRef.current) {
        return;
      }
      setIsOnline(false);
      setError('Waiting for seat server...');
    } finally {
      if (!hasLoadedRef.current && isMountedRef.current) {
        setLoading(false);
        hasLoadedRef.current = true;
      }
    }
  }, []);

  useEffect(() => {
    void loadSeats();
    const interval = setInterval(() => {
      void loadSeats();
    }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(interval);
    };
  }, [loadSeats]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadSeats();
    if (isMountedRef.current) {
      setRefreshing(false);
    }
  }, [loadSeats]);

  const summary = useMemo(() => {
    const total = seats.length;
    const occupied = seats.filter((seat) => Boolean(seat.status)).length;
    return {
      total,
      occupied,
      available: Math.max(total - occupied, 0),
    };
  }, [seats]);

  const entryStyle = {
    opacity: entry,
    transform: [
      {
        translateY: entry.interpolate({
          inputRange: [0, 1],
          outputRange: [14, 0],
        }),
      },
    ],
  };

  const lastSync = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Not synced';

  const renderItem = ({ item }: { item: SeatItem }) => {
    const occupied = Boolean(item.status);
    return (
      <View
        style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <View style={styles.cardTop}>
          <Text style={[styles.seatId, { color: palette.text }]}>{formatSeatLabel(item.id)}</Text>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: occupied ? palette.danger : palette.success },
            ]}>
            <Text style={styles.statusPillText}>{occupied ? 'Occupied' : 'Available'}</Text>
          </View>
        </View>
        <Text style={[styles.seatMeta, { color: palette.muted, fontFamily: Fonts.mono }]}>
          {occupied ? 'In use' : 'Ready for study'}
        </Text>
      </View>
    );
  };

  const listHeader = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <ThemedText type="title" style={[styles.title, { fontFamily: Fonts.rounded }]}>
            EPIC Laboratory
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: palette.muted }]}>
            Real-time seat availability
          </ThemedText>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isOnline ? palette.success : palette.danger },
            ]}
          />
          <Text style={[styles.statusText, { color: palette.text }]}>
            {isOnline ? 'Live' : 'Offline'}
          </Text>
        </View>
      </View>
      <View style={styles.metaRow}>
        <View style={[styles.metaPill, { backgroundColor: palette.surfaceAlt }]}>
          <Text style={[styles.metaText, { color: palette.muted, fontFamily: Fonts.mono }]}>
            Last sync {lastSync}
          </Text>
        </View>
        <View style={[styles.metaPill, { backgroundColor: palette.surfaceAlt }]}>
          <Text style={[styles.metaText, { color: palette.muted, fontFamily: Fonts.mono }]}>
            Polling every {Math.round(POLL_INTERVAL_MS / 1000)}s
          </Text>
        </View>
      </View>
      {!isOnline ? (
        <View
          style={[
            styles.offlineBanner,
            { backgroundColor: palette.surfaceAlt, borderColor: palette.border },
          ]}>
          <Text style={[styles.offlineTitle, { color: palette.danger }]}>Connection lost</Text>
          <Text style={[styles.offlineBody, { color: palette.muted, fontFamily: Fonts.mono }]}>
            {seats.length > 0
              ? `Showing last synced data from ${lastSync}. Pull to refresh when the server is back.`
              : 'Trying to reconnect to the seat server...'}
          </Text>
        </View>
      ) : null}
      <View style={styles.summaryRow}>
        <SummaryCard label="Total" value={summary.total} tone="neutral" palette={palette} />
        <SummaryCard label="Available" value={summary.available} tone="success" palette={palette} />
        <SummaryCard label="Occupied" value={summary.occupied} tone="danger" palette={palette} />
      </View>
      {loading && seats.length === 0 ? (
        <View style={styles.stateRow}>
          <ActivityIndicator color={palette.tint} />
          <ThemedText style={[styles.stateText, { color: palette.muted }]}>Loading seats...</ThemedText>
        </View>
      ) : null}
      {error && seats.length === 0 ? (
        <ThemedText style={[styles.errorText, { color: palette.danger }]}>{error}</ThemedText>
      ) : null}
    </View>
  );

  const emptyState = !loading && !error ? (
    <View style={styles.emptyState}>
      <ThemedText style={[styles.emptyTitle, { color: palette.text }]}>No seats reported yet</ThemedText>
      <ThemedText style={[styles.emptyBody, { color: palette.muted }]}>
        Once the server sends data, seats will appear here.
      </ThemedText>
    </View>
  ) : null;

  return (
    <ThemedView style={styles.container}>
      <View pointerEvents="none" style={[styles.glowOne, { backgroundColor: palette.highlight }]} />
      <View pointerEvents="none" style={[styles.glowTwo, { backgroundColor: palette.surfaceAlt }]} />
      <Animated.View style={[styles.listWrap, entryStyle]}>
        <FlatList
          data={seats}
          numColumns={2}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingTop: insets.top + TOP_CONTENT_SPACING,
              paddingBottom: insets.bottom + BOTTOM_CONTENT_SPACING,
            },
          ]}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={emptyState}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      </Animated.View>
    </ThemedView>
  );
}

type SummaryCardProps = {
  label: string;
  value: number;
  tone: 'neutral' | 'success' | 'danger';
  palette: typeof Colors.light;
};

function SummaryCard({ label, value, tone, palette }: SummaryCardProps) {
  const accent =
    tone === 'success' ? palette.success : tone === 'danger' ? palette.danger : palette.tint;

  return (
    <View
      style={[
        styles.summaryCard,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      <View style={[styles.summaryAccent, { backgroundColor: accent }]} />
      <ThemedText style={[styles.summaryLabel, { color: palette.muted, fontFamily: Fonts.mono }]}>
        {label}
      </ThemedText>
      <ThemedText style={[styles.summaryValue, { color: palette.text }]}>{value}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listWrap: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  glowOne: {
    position: 'absolute',
    top: -140,
    right: -90,
    width: 240,
    height: 240,
    borderRadius: 999,
    opacity: 0.45,
  },
  glowTwo: {
    position: 'absolute',
    bottom: -160,
    left: -100,
    width: 260,
    height: 260,
    borderRadius: 999,
    opacity: 0.35,
  },
  header: {
    marginBottom: 18,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    paddingRight: 12,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
  },
  metaPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 8,
    marginBottom: 8,
  },
  metaText: {
    fontSize: 12,
  },
  offlineBanner: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  offlineTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  offlineBody: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    marginTop: 18,
    marginHorizontal: -4,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginHorizontal: 4,
  },
  summaryAccent: {
    height: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  summaryValue: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: '600',
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  stateText: {
    fontSize: 13,
    marginLeft: 10,
  },
  errorText: {
    marginTop: 12,
    fontSize: 13,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    marginHorizontal: 6,
    minHeight: 120,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seatId: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  seatMeta: {
    marginTop: 18,
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 18,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyBody: {
    marginTop: 6,
    fontSize: 13,
    textAlign: 'center',
  },
});
