import { useLocalSearchParams } from 'expo-router';
import { AdminAcademyScreen } from '@/screens/admin/AdminAcademyScreen';

export default function AdminAcademyRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AdminAcademyScreen academyId={id} />;
}
