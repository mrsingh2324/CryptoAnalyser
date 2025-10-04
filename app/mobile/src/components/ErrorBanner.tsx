import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@theme/colors';

type Props = {
  message: string;
};

const ErrorBanner = ({ message }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connection issue</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(220, 38, 38, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.35)',
    marginBottom: 16
  },
  title: {
    color: colors.negative,
    fontWeight: '700',
    marginBottom: 4,
    fontSize: 14
  },
  message: {
    color: colors.textPrimary,
    fontSize: 13,
    lineHeight: 18
  }
});

export default ErrorBanner;
