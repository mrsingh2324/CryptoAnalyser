import React from 'react';
import { View, Text, StyleSheet, FlatList, Linking, TouchableOpacity } from 'react-native';
import { NewsItem } from '@app-types/index';
import { colors } from '@theme/colors';

const sentimentColor: Record<NewsItem['sentiment'], string> = {
  positive: colors.positive,
  negative: colors.negative,
  neutral: colors.textSecondary
};

type Props = {
  data: NewsItem[];
};

const NewsList = ({ data }: Props) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      scrollEnabled={false}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => Linking.openURL(item.url)}
          activeOpacity={0.7}
          style={styles.card}
        >
          <View style={styles.headerRow}>
            <Text style={styles.source}>{item.source}</Text>
            <Text style={[styles.sentiment, { color: sentimentColor[item.sentiment] }]}>
              {item.sentiment.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.summary}>{item.summary}</Text>
          <Text style={styles.timestamp}>{new Date(item.publishedAt).toLocaleTimeString()}</Text>
        </TouchableOpacity>
      )}
    />
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  separator: {
    height: 16
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  source: {
    color: colors.textSecondary,
    fontSize: 12,
    letterSpacing: 0.4
  },
  sentiment: {
    fontSize: 12,
    fontWeight: '600'
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600'
  },
  summary: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 6
  },
  timestamp: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 12
  }
});

export default NewsList;
