import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { RankingListItem } from '@/components/RankingListItem';
import { ScheduleFilter } from '@/components/ScheduleFilter';
import { TopBar } from '@/components/TopBar';
import { spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useMonthlyRanking, useOverallRanking } from '@/hooks/useRanking';
import { useSchedules } from '@/hooks/useSchedules';
import { useMyStudentProfile } from '@/hooks/useStudents';
import { ScheduleFilterValue } from '@/types';
import { formatMonthYear } from '@/utils/format';
import { studentProfileRoute } from '@/utils/navigation';

type Role = 'owner' | 'trainer' | 'student';

export function RankingScreen({ role }: { role: Role }) {
  const router = useRouter();
  const { user } = useAuth();
  const { data: myStudent } = useMyStudentProfile();
  const { data: schedules } = useSchedules();
  const now = new Date();
  const [period, setPeriod] = useState<'monthly' | 'overall'>('monthly');
  const [schedule, setSchedule] = useState<ScheduleFilterValue>('all');
  // Se o horário selecionado for excluído, volta para "todos".
  const scheduleFilter = schedule === 'all' || schedule === 'none' || schedules?.some((s) => s.id === schedule) ? schedule : 'all';

  const monthly = useMonthlyRanking(now.getMonth() + 1, now.getFullYear(), scheduleFilter);
  const overall = useOverallRanking(scheduleFilter);
  const { data: rows, isLoading } = period === 'monthly' ? monthly : overall;
  const canOpenProfile = role === 'owner' || role === 'trainer';
  const scheduleName = schedules?.find((s) => s.id === scheduleFilter)?.name;

  return (
    <Screen contentStyle={styles.content}>
      <TopBar
        title="Ranking"
        subtitle={[
          period === 'monthly' ? formatMonthYear(now.getMonth() + 1, now.getFullYear()) : 'Acumulado geral',
          scheduleFilter === 'none' ? 'Sem horário' : scheduleName,
        ]
          .filter(Boolean)
          .join(' · ')}
        notificationsHref={`/(${role})/notifications`}
      />

      <SegmentedControl
        options={[
          { key: 'monthly', label: 'Mensal' },
          { key: 'overall', label: 'Geral' },
        ]}
        value={period}
        onChange={setPeriod}
      />

      <ScheduleFilter schedules={schedules} value={scheduleFilter} onChange={setSchedule} showNone={canOpenProfile} />

      {isLoading ? (
        <LoadingView />
      ) : rows && rows.length > 0 ? (
        <Card>
          {rows.map((row) => (
            <RankingListItem
              key={row.studentId}
              row={row}
              highlighted={user?.role === 'student' && row.studentId === myStudent?.id}
              onPress={canOpenProfile ? () => router.push(studentProfileRoute(role, row.studentId)) : undefined}
            />
          ))}
        </Card>
      ) : (
        <EmptyState
          icon="trophy-outline"
          title={scheduleFilter === 'all' ? 'Ranking ainda vazio' : 'Ninguém pontuou neste horário'}
          description="Os pontos aparecem conforme os check-ins acontecem."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
});
