import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Mover } from '@app-types/index';
import { colors } from '@theme/colors';

const formatPercent = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
const formatVolume = (value: number) =>
  value >= 1_000_000_000
    ? `${(value / 1_000_000_000).toFixed(1)}B`
    : value >= 1_000_000
    ? `${(value / 1_000_000).toFixed(1)}M`
    : `${(value / 1_000).toFixed(1)}K`;

type Props = {
  data: Mover[];
  type: 'gainer' | 'loser';
};

const accentColorByType = {
  gainer: colors.positive,
  loser: colors.negative
};

const MoverList = ({ data, type }: Props) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.symbol}
      scrollEnabled={false}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => {
        const percent = formatPercent(item.percentChange);
        return (
          <View style={styles.row}>
            <View style={styles.symbolCol}>
              <Text style={styles.symbol}>{item.symbol}</Text>
              <Text style={styles.price}>${item.price.toLocaleString()}</Text>
            </View>
            <View style={styles.statsCol}>
              <Text style={[styles.percent, { color: accentColorByType[type] }]}>{percent}</Text>
              <Text style={styles.volume}>{formatVolume(item.volumeQuote)} vol</Text>
            </View>
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12
  },
  separator: {
    height: 1,
    backgroundColor: colors.border
  },
  symbolCol: {
    flex: 1
  },
  statsCol: {
    alignItems: 'flex-end'
  },
  symbol: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600'
  },
  price: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2
  },
  percent: {
    fontSize: 16,
    fontWeight: '700'
  },
  volume: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2
  }
});

export default MoverList;
