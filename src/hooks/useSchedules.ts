import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as schedulesApi from '@/services/api/schedules';
import { useAuth } from '@/hooks/useAuth';

/** Horários de treino da academia, já ordenados (7h antes de 19h). */
export function useSchedules() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['schedules', user?.academyId],
    queryFn: schedulesApi.listSchedules,
    enabled: !!user?.academyId,
  });
}

export function useCreateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: schedulesApi.createSchedule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['schedules'] }),
  });
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => schedulesApi.updateSchedule(id, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      // O nome do horário aparece na lista e no perfil dos alunos.
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: schedulesApi.deleteSchedule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student'] });
      queryClient.invalidateQueries({ queryKey: ['ranking'] });
    },
  });
}
