import { Stack } from 'expo-router';
import { colors } from '@/constants/theme';

// Com a página recarregada ou aberta por link, a lista fica por baixo: o Voltar leva a ela, não a outra aba.
export const unstable_settings = { initialRouteName: 'index' };

export default function TrainerAttendanceLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
