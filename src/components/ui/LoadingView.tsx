import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing, tracking } from '@/constants/theme';

export function LoadingView({ label = 'Carregando' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.label}>[{label.replace(/\.+$/, '')}]</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  label: {
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: 11.5,
    letterSpacing: tracking.label,
  },
});
