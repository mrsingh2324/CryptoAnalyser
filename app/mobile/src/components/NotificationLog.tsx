import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { NotificationLogEntry } from '@app-types/index';
import { colors } from '@theme/colors';

type Props = {
  data: NotificationLogEntry[];
};

const NotificationLog = ({ data }: Props) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      scrollEnabled={false}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.row}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
          </View>
          <Text style={styles.body}>{item.body}</Text>
        </View>
      )}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    paddingVertical: 12
  },
  separator: {
    height: 1,
    backgroundColor: colors.border
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  title: {
    color: colors.textPrimary,
    fontWeight: '600',
    fontSize: 15
  },
  timestamp: {
    color: colors.textSecondary,
    fontSize: 12
  },
  body: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18
  }
});

export default NotificationLog;
