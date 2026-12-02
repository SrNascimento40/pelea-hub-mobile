import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '@/constants/theme';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';

interface BadgeProps {
  label: string;
  tone?: Tone;
}

const toneMap: Record<Tone, { bg: string; fg: string; border: string }> = {
  success: { bg: colors.successMuted, fg: colors.success, border: 'rgba(61,158,92,0.28)' },
  warning: { bg: colors.warningMuted, fg: colors.warning, border: 'rgba(201,138,43,0.28)' },
  danger: { bg: colors.dangerMuted, fg: colors.danger, border: 'rgba(184,60,56,0.30)' },
  info: { bg: colors.infoMuted, fg: colors.info, border: 'rgba(125,147,173,0.28)' },
  neutral: { bg: 'transparent', fg: colors.textMuted, border: colors.borderStrong },
  accent: { bg: colors.primaryMuted, fg: colors.primary, border: 'rgba(212,160,60,0.30)' },
};

/** Pílula de status: ponto + texto mono, fundo quase transparente. */
export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const t = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={[styles.dot, { backgroundColor: t.fg }]} />
      <Text style={[styles.label, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
