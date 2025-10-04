import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@theme/colors';

type Props = {
  title: string;
  subtitle?: string;
  primaryValue: string;
  secondaryValue?: string;
  accent?: 'positive' | 'negative' | 'neutral';
};

const gradientByAccent: Record<NonNullable<Props['accent']>, string[]> = {
  positive: ['#1D976C', '#93F9B9'],
  negative: ['#93291E', '#ED213A'],
  neutral: ['#373B44', '#4286F4']
};

const StatCard = ({ title, subtitle, primaryValue, secondaryValue, accent = 'neutral' }: Props) => {
  const gradient = gradientByAccent[accent];

  return (
    <LinearGradient colors={gradient} style={styles.container} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <View style={styles.overlay}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <Text style={styles.primary}>{primaryValue}</Text>
        {secondaryValue ? <Text style={styles.secondary}>{secondaryValue}</Text> : null}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden'
  },
  overlay: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.25)'
  },
  title: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '500'
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2
  },
  primary: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    marginTop: 12
  },
  secondary: {
    color: colors.textPrimary,
    fontSize: 14,
    marginTop: 4
  }
});

export default StatCard;
