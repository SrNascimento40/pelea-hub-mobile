import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { colors, fonts, fontSize, radius, spacing } from '@/constants/theme';
import { RankingRow } from '@/types';


export function RankingListItem({ row, highlighted }: { row: RankingRow; highlighted?: boolean }) {
  return (
    <View style={[styles.row, highlighted && styles.highlighted]}>
      <Text style={[styles.position, row.position <= 3 && styles.podium]}>{String(row.position).padStart(2, '0')}</Text>
      <Avatar name={row.studentName} photoUrl={row.studentPhotoUrl} size={38} />
      <Text style={styles.name} numberOfLines={1}>
        {row.studentName}
      </Text>
      <Text style={styles.points}>{row.points} pts</Text>
    </View>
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
