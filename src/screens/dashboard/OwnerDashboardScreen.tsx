import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatTile } from '@/components/ui/StatTile';
import { FeeRow } from '@/components/FeeRow';
import { TopBar } from '@/components/TopBar';
import { colors, fonts, spacing, tracking } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useFinanceSummary, useOverdueFees } from '@/hooks/useFinance';
import { useTodayAttendance } from '@/hooks/useAttendance';
import { formatCurrency } from '@/utils/format';
import { studentProfileRoute } from '@/utils/navigation';

export function OwnerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: summary, isLoading } = useFinanceSummary();
  const { data: overdue } = useOverdueFees();
  const { data: today } = useTodayAttendance();

  return (
    <Screen contentStyle={styles.content}>
      <TopBar title={`Olá, ${user?.fullName.split(' ')[0]}`} subtitle="Visão geral da academia" notificationsHref="/(owner)/notifications" />

      {isLoading ? (
        <LoadingView />
      ) : summary ? (
        <>
          <Card featured style={styles.hero}>
            <View style={styles.heroHead}>
              <Text style={styles.heroLabel}>[Receita do mês]</Text>
              <Ionicons name="trending-up-outline" size={16} color={colors.textMuted} />
            </View>
            <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {formatCurrency(summary.revenueThisMonth)}
            </Text>
            <Text style={styles.heroMeta} numberOfLines={1}>
              {summary.totalStudents} ALUNOS // {summary.activeStudents} ATIVOS // {summary.overdueCount} EM ATRASO
            </Text>
          </Card>
          <View style={styles.stats}>
            <StatTile icon="people-outline" label="Ativos" value={String(summary.activeStudents)} />
            <StatTile icon="checkmark-done-outline" label="Check-ins hoje" value={String(today?.length ?? 0)} tone="success" />
          </View>
        </>
      ) : null}

      <SectionHeader title="Alunos em atraso" actionLabel="Ver financeiro" onAction={() => router.push('/(owner)/finance')} />
      {overdue && overdue.length > 0 ? (
        <Card>
          {overdue.slice(0, 5).map((entry) => (
            <FeeRow
              key={entry.fee.id}
              fee={entry.fee}
              studentName={entry.studentName}
              onPress={() => router.push(studentProfileRoute('owner', entry.fee.studentId))}
            />
          ))}
        </Card>
      ) : (
        <EmptyState icon="checkmark-circle-outline" title="Nenhuma mensalidade em atraso" />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },
  hero: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  heroHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroLabel: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: 12.5,
    letterSpacing: tracking.label,
  },
  heroValue: {
    fontFamily: fonts.sans,
    color: colors.text,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1.4,
    fontVariant: ['tabular-nums'],
  },
  heroMeta: {
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: 11,
    letterSpacing: 0.4,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
