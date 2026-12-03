import { apiClient } from '@/services/apiClient';
import { RankingRow, ScheduleFilterValue, User } from '@/types';

export async function monthlyRanking(
  _actingUser: User,
  month: number,
  year: number,
  schedule: ScheduleFilterValue = 'all'
): Promise<RankingRow[]> {
  const { data } = await apiClient.get('/ranking/monthly', { params: { month, year, schedule } });
  return data;
}

export async function overallRanking(_actingUser: User, schedule: ScheduleFilterValue = 'all'): Promise<RankingRow[]> {
  const { data } = await apiClient.get('/ranking/overall', { params: { schedule } });
  return data;
}

export async function studentRanking(
  _actingUser: User,
  studentId: string
): Promise<{ position: number; points: number; total: number }> {
  const { data } = await apiClient.get(`/students/${studentId}/ranking`);
  return data;
}

export async function adjustPointsManually(_actingUser: User, studentId: string, points: number): Promise<void> {
  await apiClient.patch(`/students/${studentId}/ranking/points`, { points });
}
