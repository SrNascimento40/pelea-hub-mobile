import type { ComponentProps } from 'react';
import type { Tabs } from 'expo-router';
import { colors, fonts } from '@/constants/theme';

/** Barra inferior discreta: fundo um tom acima do preto, ícones de traço fino, acento só no ativo. */
type TabOptions = Exclude<NonNullable<ComponentProps<typeof Tabs>['screenOptions']>, (...args: never[]) => unknown>;

export const tabBarOptions: TabOptions = {
  // nunca esconder a barra (nem com o teclado aberto)
  tabBarHideOnKeyboard: false,
  tabBarPosition: 'bottom',
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textFaint,
  tabBarStyle: {
    backgroundColor: colors.tabBar,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    elevation: 0,
  },
  tabBarLabelStyle: {
    fontFamily: fonts.sans,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  tabBarIconStyle: { marginBottom: -2 },
};
