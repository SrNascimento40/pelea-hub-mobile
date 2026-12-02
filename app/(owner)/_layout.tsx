import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { tabBarOptions } from '@/constants/tabBar';

export default function OwnerLayout() {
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
        name="students"
        options={{ title: 'Alunos', tabBarIcon: ({ color }) => <Ionicons name="people-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="finance"
        options={{ title: 'Financeiro', tabBarIcon: ({ color }) => <Ionicons name="cash-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="ranking"
        options={{ title: 'Ranking', tabBarIcon: ({ color }) => <Ionicons name="trophy-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Ionicons name="settings-outline" size={21} color={color} /> }}
      />
      <Tabs.Screen name="notifications" options={{ href: null }} />
    </Tabs>
  );
}
