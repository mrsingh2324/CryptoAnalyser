import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@theme/colors';

type Props = {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  style?: ViewStyle;
};

const SectionHeader = ({ title, subtitle, trailing, style }: Props) => {
  return (
    <View style={[styles.container, style]}>
      <View>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600'
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2
  },
  trailing: {
    marginLeft: 12
  }
});

export default SectionHeader;
