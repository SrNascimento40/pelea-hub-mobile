import { useLocalSearchParams } from 'expo-router';
import { AdminUserScreen } from '@/screens/admin/AdminUserScreen';

export default function AdminUserRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AdminUserScreen userId={id} />;
}
