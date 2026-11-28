import { apiClient } from '@/services/apiClient';
import { AdminAcademyDetail, AdminAcademySummary, AdminUser, User } from '@/types';

export async function listAcademies(): Promise<AdminAcademySummary[]> {
  const { data } = await apiClient.get('/admin/academies');
  return data;
}

export async function getAcademy(academyId: string): Promise<AdminAcademyDetail> {
  const { data } = await apiClient.get(`/admin/academies/${academyId}`);
  return data;
}

export interface CreateAcademyInput {
  name: string;
  phone: string;
  address: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  ownerPassword: string;
}

export async function createAcademy(input: CreateAcademyInput): Promise<AdminAcademyDetail> {
  const { data } = await apiClient.post('/admin/academies', input);
  return data;
}

export interface UpdateAcademyInput {
  name?: string;
  phone?: string;
  address?: string;
  isActive?: boolean;
}

export async function updateAcademy(academyId: string, input: UpdateAcademyInput): Promise<AdminAcademyDetail> {
  const { data } = await apiClient.patch(`/admin/academies/${academyId}`, input);
  return data;
}

export async function getUser(userId: string): Promise<AdminUser> {
  const { data } = await apiClient.get(`/admin/users/${userId}`);
  return data;
}

export interface UpdateUserInput {
  fullName?: string;
  email?: string;
  phone?: string;
  isActive?: boolean;
}

export async function updateUser(userId: string, input: UpdateUserInput): Promise<AdminUser> {
  const { data } = await apiClient.patch(`/admin/users/${userId}`, input);
  return data;
}

export async function resetPassword(userId: string, newPassword: string): Promise<void> {
  await apiClient.post(`/admin/users/${userId}/password`, { newPassword });
}

export interface ImpersonationResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function impersonate(userId: string): Promise<ImpersonationResult> {
  const { data } = await apiClient.post(`/admin/users/${userId}/impersonate`);
  return { user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken };
}

export async function approveAcademy(academyId: string): Promise<AdminAcademyDetail> {
  const { data } = await apiClient.post(`/admin/academies/${academyId}/approve`);
  return data;
}

export async function rejectAcademy(academyId: string, reason: string): Promise<AdminAcademyDetail> {
  const { data } = await apiClient.post(`/admin/academies/${academyId}/reject`, { reason });
  return data;
}
