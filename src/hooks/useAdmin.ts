import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '@/services/api/admin';
import { useAuth } from '@/hooks/useAuth';

export function useAdminAcademies() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin', 'academies'],
    queryFn: adminApi.listAcademies,
    enabled: user?.role === 'admin',
  });
}

export function useAdminAcademy(academyId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin', 'academy', academyId],
    queryFn: () => adminApi.getAcademy(academyId!),
    enabled: user?.role === 'admin' && !!academyId,
  });
}

export function useAdminUser(userId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => adminApi.getUser(userId!),
    enabled: user?.role === 'admin' && !!userId,
  });
}

function useInvalidateAdmin() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['admin'] });
}

/** Aprovar ou recusar também marca como lido o aviso do admin, então o sino precisa recarregar. */
function useInvalidateReview() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] }),
    ]);
}

export function useApproveAcademy() {
  const invalidate = useInvalidateReview();
  return useMutation({ mutationFn: adminApi.approveAcademy, onSuccess: invalidate });
}

export function useRejectAcademy() {
  const invalidate = useInvalidateReview();
  return useMutation({
    mutationFn: ({ academyId, reason }: { academyId: string; reason: string }) => adminApi.rejectAcademy(academyId, reason),
    onSuccess: invalidate,
  });
}

export function useCreateAcademy() {
  const invalidate = useInvalidateAdmin();
  return useMutation({ mutationFn: adminApi.createAcademy, onSuccess: invalidate });
}

export function useUpdateAcademy(academyId: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: (input: adminApi.UpdateAcademyInput) => adminApi.updateAcademy(academyId, input),
    onSuccess: invalidate,
  });
}

export function useUpdateUser(userId: string) {
  const invalidate = useInvalidateAdmin();
  return useMutation({
    mutationFn: (input: adminApi.UpdateUserInput) => adminApi.updateUser(userId, input),
    onSuccess: invalidate,
  });
}

export function useResetPassword(userId: string) {
  return useMutation({ mutationFn: (newPassword: string) => adminApi.resetPassword(userId, newPassword) });
}
