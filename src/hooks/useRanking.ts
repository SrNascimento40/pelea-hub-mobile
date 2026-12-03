import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as rankingApi from '@/services/api/ranking';
import { useAuth } from '@/hooks/useAuth';
import { ScheduleFilterValue } from '@/types';

export function useMonthlyRanking(month: number, year: number, schedule: ScheduleFilterValue = 'all') {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['ranking', 'monthly', user?.academyId, month, year, schedule],
    queryFn: () => rankingApi.monthlyRanking(user!, month, year, schedule),
    enabled: !!user,
  });
}

export function useOverallRanking(schedule: ScheduleFilterValue = 'all') {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['ranking', 'overall', user?.academyId, schedule],
    queryFn: () => rankingApi.overallRanking(user!, schedule),
    enabled: !!user,
  });
}

export function useStudentRanking(studentId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['ranking', 'student', studentId],
    queryFn: () => rankingApi.studentRanking(user!, studentId!),
    enabled: !!user && !!studentId,
  });
}

export function useAdjustRankingPoints() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, points }: { studentId: string; points: number }) =>
      rankingApi.adjustPointsManually(user!, studentId, points),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ranking'] });
    },
  });
}
