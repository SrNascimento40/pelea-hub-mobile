import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { RankingRow } from '@/types';


interface RankingListItemProps {
  row: RankingRow;
  highlighted?: boolean;
  /** Abre o perfil do aluno (só para owner/treinador). */
  onPress?: () => void;
}

export function RankingListItem({ row, highlighted, onPress }: RankingListItemProps) {
  const content = (
    <View style={[styles.row, highlighted && styles.highlighted]}>
      <Text style={[styles.position, row.position <= 3 && styles.podium]}>{String(row.position).padStart(2, '0')}</Text>
      <Avatar name={row.studentName} photoUrl={row.studentPhotoUrl} size={38} />
      <Text style={styles.name} numberOfLines={1}>
        {row.studentName}
      </Text>
      <Text style={styles.points}>{row.points} pts</Text>
      {onPress ? <Ionicons name="chevron-forward" size={16} color={colors.textFaint} /> : null}
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Abrir perfil de ${row.studentName}`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  highlighted: {
    backgroundColor: colors.primaryMuted,
    boxShadow: `inset 0px 0px 0px 1px ${colors.primarySoftBorder}`,
  },
  position: {
    width: 24,
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
  podium: {
    color: colors.primary,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  points: {
    fontFamily: fonts.mono,
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
