import React, { useMemo } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet, Text } from 'react-native';
import { useMoversData } from '@hooks/useMoversData';
import { colors } from '@theme/colors';
import SectionHeader from '@components/SectionHeader';
import StatCard from '@components/StatCard';
import MoverList from '@components/MoverList';
import NewsList from '@components/NewsList';
import NotificationLog from '@components/NotificationLog';
import ErrorBanner from '@components/ErrorBanner';
import { TimeframeKey } from '@app-types/index';

const HomeScreen = () => {
  const { payload, loading, error, refresh, lastUpdated } = useMoversData();
  const { movers, news, logs } = payload;

  const timeframeOrder: [TimeframeKey, string][] = useMemo(
    () => [
      ['1m', '1 Minute'],
      ['10m', '10 Minutes'],
      ['1h', '1 Hour'],
      ['1d', '1 Day']
    ],
    []
  );

  const primaryGainer = movers['1m'].topGainers[0];
  const primaryLoser = movers['1m'].topLosers[0];

  const lastUpdatedLabel = new Date(lastUpdated).toLocaleTimeString();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.accent} />}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.greeting}>Crypto Top Movers</Text>
      <Text style={styles.subtitle}>Live market movers, curated news, and alerts in one place.</Text>
      <Text style={styles.timestamp}>Last updated {lastUpdatedLabel}</Text>

      {error ? <ErrorBanner message={error} /> : null}

      <View style={styles.statsRow}>
        <StatCard
          title="Top Gainer (1m)"
          subtitle={primaryGainer?.symbol ?? '—'}
          primaryValue={primaryGainer ? `${primaryGainer.percentChange.toFixed(2)}%` : '—'}
          secondaryValue={primaryGainer ? `$${primaryGainer.price.toLocaleString()}` : 'Waiting for data'}
          accent="positive"
        />
        <StatCard
          title="Top Loser (1m)"
          subtitle={primaryLoser?.symbol ?? '—'}
          primaryValue={primaryLoser ? `${primaryLoser.percentChange.toFixed(2)}%` : '—'}
          secondaryValue={primaryLoser ? `$${primaryLoser.price.toLocaleString()}` : 'Waiting for data'}
          accent="negative"
        />
      </View>

      <View style={styles.panel}>
        <SectionHeader title="Top Movers by Interval" subtitle="Compare percentage change across timeframes" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.timeframeRow}>
          {timeframeOrder.map(([key, label]) => {
            const data = movers[key];
            return (
              <View key={key} style={styles.timeframeCard}>
                <Text style={styles.timeframeTitle}>{label}</Text>
                <Text style={styles.timeframeSubtitle}>Top Gainers</Text>
                <MoverList data={data.topGainers} type="gainer" />
                <View style={styles.separatorLarge} />
                <Text style={styles.timeframeSubtitle}>Top Losers</Text>
                <MoverList data={data.topLosers} type="loser" />
              </View>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.panel}>
        <SectionHeader title="News & Sentiment" subtitle="Curated headlines mapped to movers" />
        <NewsList data={news} />
      </View>

      <View style={styles.panel}>
        <SectionHeader title="Notification Log" subtitle="Last 1,000 alerts (sample)" />
        <NotificationLog data={logs} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 60
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '700',
    marginTop: 48
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8
  },
  timestamp: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 6
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginVertical: 24
  },
  timeframeRow: {
    gap: 16,
    paddingVertical: 8
  },
  timeframeCard: {
    width: 260,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4
  },
  timeframeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6
  },
  timeframeSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 10
  },
  separatorLarge: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10
  },
  panel: {
    marginBottom: 28,
    padding: 20,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6
  }
});

export default HomeScreen;
