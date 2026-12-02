import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fontSize, radius, shadows, spacing, tracking } from '@/constants/theme';

interface StatTileProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}

const toneColor: Record<NonNullable<StatTileProps['tone']>, string> = {
  default: colors.textMuted,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
};

// adjustsFontSizeToFit não existe na web: reduz o corpo conforme o tamanho do valor.
function valueSize(value: string) {
  if (value.length > 11) return 18;
  if (value.length > 8) return 22;
  return fontSize.xxl;
}

/** Número grande e respirando; o tom aparece só no ícone fino e no ponto. */
export function StatTile({ icon, label, value, tone = 'default' }: StatTileProps) {
  const c = toneColor[tone];
  return (
    <View style={styles.tile}>
      <View style={styles.head}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <Ionicons name={icon} size={16} color={c} />
      </View>
      <Text
        style={[styles.value, { fontSize: valueSize(value) }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.6}
      >
        {value}
      </Text>
      <View style={[styles.rule, { backgroundColor: c }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.lg + 2,
    gap: spacing.sm,
    boxShadow: shadows.card,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    flex: 1,
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: 10.5,
    letterSpacing: tracking.label,
    textTransform: 'uppercase',
  },
  value: {
    fontFamily: fonts.sans,
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: tracking.tight,
    fontVariant: ['tabular-nums'],
  },
  rule: {
    position: 'absolute',
    left: spacing.lg,
    bottom: 0,
    width: 18,
    height: 2,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    opacity: 0.8,
  },
});
