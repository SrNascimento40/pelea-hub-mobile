import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { tabBarOptions } from '@/constants/tabBar';

export default function StudentLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Ao sair de uma aba, a pilha dela volta para a tela inicial (ex.: Alunos volta para a lista).
        popToTopOnBlur: true,
        ...tabBarOptions,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Início', tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="finance"
        options={{ title: 'Financeiro', tabBarIcon: ({ color }) => <Ionicons name="cash-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="attendance"
        options={{ title: 'Presença', tabBarIcon: ({ color }) => <Ionicons name="checkmark-done-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="ranking"
        options={{ title: 'Ranking', tabBarIcon: ({ color }) => <Ionicons name="trophy-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Perfil', tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}
