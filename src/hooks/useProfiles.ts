import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as profilesApi from '@/services/api/profiles';
import { useAuth } from '@/hooks/useAuth';
import { CriterionGroup } from '@/types';

export function usePhysicalProfiles(studentId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['physical', studentId],
    queryFn: () => profilesApi.listPhysicalProfiles(user!, studentId!),
    enabled: !!user && !!studentId,
  });
}

export function useTechnicalProfiles(studentId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['technical', studentId],
    queryFn: () => profilesApi.listTechnicalProfiles(user!, studentId!),
    enabled: !!user && !!studentId,
  });
}

export function useCreatePhysicalProfile(studentId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: profilesApi.PhysicalProfileInput) => profilesApi.createPhysicalProfile(user!, studentId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['physical', studentId] }),
  });
}

export function useCreateTechnicalProfile(studentId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: profilesApi.TechnicalProfileInput) =>
      profilesApi.createTechnicalProfile(user!, studentId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['technical', studentId] }),
  });
}

export function useProgressCheckins(studentId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['progress', studentId],
    queryFn: () => profilesApi.listProgressCheckins(user!, studentId!),
    enabled: !!user && !!studentId,
  });
}

export function useCreateProgressCheckin(studentId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: profilesApi.ProgressCheckinInput) => profilesApi.createProgressCheckin(user!, studentId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['progress', studentId] }),
  });
}

export function useDeleteProgressCheckin(studentId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (checkinId: string) => profilesApi.deleteProgressCheckin(user!, studentId, checkinId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['progress', studentId] }),
  });
}

/** Critérios criados pela academia, inclusive arquivados (o histórico precisa dos nomes). */
export function useCriteria() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['criteria', user?.academyId],
    queryFn: profilesApi.listCriteria,
    enabled: !!user?.academyId,
  });
}

export function useCreateCriterion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: profilesApi.createCriterion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['criteria'] }),
  });
}

export function useUpdateCriterion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; name?: string; category?: CriterionGroup; isActive?: boolean }) =>
      profilesApi.updateCriterion(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['criteria'] }),
  });
}
