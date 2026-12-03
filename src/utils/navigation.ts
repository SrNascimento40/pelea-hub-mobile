import { UserRole } from '@/types';

type HomeRoute = '/(owner)/dashboard' | '/(trainer)/dashboard' | '/(student)/dashboard' | '/(admin)';

export function homeRouteForRole(role: UserRole): HomeRoute {
  if (role === 'admin') return '/(admin)';
  if (role === 'owner') return '/(owner)/dashboard';
  if (role === 'trainer') return '/(trainer)/dashboard';
  return '/(student)/dashboard';
}

/** Abre o perfil do aluno na aba Alunos (a lista fica por baixo, então o Voltar leva a ela). */
export function studentProfileRoute(role: 'owner' | 'trainer', studentId: string) {
  return { pathname: `/(${role})/students/[id]` as const, params: { id: studentId } };
}
