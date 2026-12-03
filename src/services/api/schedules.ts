import { apiClient } from '@/services/apiClient';
import { TrainingSchedule } from '@/types';

export async function listSchedules(): Promise<TrainingSchedule[]> {
  const { data } = await apiClient.get('/training-schedules');
  return data;
}

export async function createSchedule(input: { name: string }): Promise<TrainingSchedule> {
  const { data } = await apiClient.post('/training-schedules', input);
  return data;
}

export async function updateSchedule(scheduleId: string, input: { name: string }): Promise<TrainingSchedule> {
  const { data } = await apiClient.patch(`/training-schedules/${scheduleId}`, input);
  return data;
}

export async function deleteSchedule(scheduleId: string): Promise<void> {
  await apiClient.delete(`/training-schedules/${scheduleId}`);
}
