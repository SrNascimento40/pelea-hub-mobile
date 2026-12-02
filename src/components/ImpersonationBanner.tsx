import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fontSize, roleLabels, spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

/** Faixa fixa no topo enquanto o admin navega como outro usuário. */
export function ImpersonationBanner() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isImpersonating, stopImpersonation } = useAuth();
  if (!isImpersonating || !user) return null;

  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing.sm }]}>
      <Ionicons name="eye-outline" size={16} color={colors.info} />
      <Text style={styles.text} numberOfLines={2}>
        Acessando como <Text style={styles.strong}>{user.fullName}</Text> ({roleLabels[user.role]})
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          stopImpersonation();
          router.replace('/(admin)');
        }}
        style={styles.button}
        hitSlop={8}
      >
        <Text style={styles.buttonText}>Voltar ao suporte</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(125,147,173,0.35)',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  text: {
    flex: 1,
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  strong: {
    color: colors.text,
    fontWeight: '700',
  },
  button: {
    borderWidth: 1,
    borderColor: 'rgba(125,147,173,0.45)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
  },
  buttonText: {
    color: colors.info,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
});
