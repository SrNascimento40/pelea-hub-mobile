import { apiClient } from '@/services/apiClient';

export interface AcademySignupInput {
  academyName: string;
  city: string;
  academyPhone: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  password: string;
  note: string;
  /** Campo isca escondido; pessoas deixam vazio. */
  website: string;
}

export async function signupAcademy(input: AcademySignupInput): Promise<{ status: string; message: string }> {
  const { data } = await apiClient.post('/signup/academy', input);
  return data;
}
