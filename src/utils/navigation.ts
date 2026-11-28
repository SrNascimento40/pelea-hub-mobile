import { UserRole } from '@/types';

type HomeRoute = '/(owner)/dashboard' | '/(trainer)/dashboard' | '/(student)/dashboard' | '/(admin)';

export function homeRouteForRole(role: UserRole): HomeRoute {
  if (role === 'admin') return '/(admin)';
  if (role === 'owner') return '/(owner)/dashboard';
  if (role === 'trainer') return '/(trainer)/dashboard';
  return '/(student)/dashboard';
}
