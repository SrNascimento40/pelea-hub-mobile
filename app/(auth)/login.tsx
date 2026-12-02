import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Headline } from '@/components/ui/Headline';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, radius, shadows, spacing, tracking } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit() {
    clearError();
    try {
      await login(email, password);
    } catch {
      // error is surfaced via store; (auth)/_layout redirects automatically on success
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen orb contentStyle={styles.content}>
        <View style={styles.brand}>
          <View style={styles.mark}>
            <Ionicons name="flame-outline" size={18} color={colors.primary} />
          </View>
          <Text style={styles.brandName}>Pelea Hub</Text>
        </View>

        <View style={styles.hero}>
          <View style={styles.pill}>
            <View style={styles.pillDot} />
            <Text style={styles.pillText}>Gestão para academias de luta</Text>
          </View>
          <Headline dim="Seu tatame," bright="sob controle." size={fontSize.display} />
          <Text style={styles.lede}>Alunos, presença, ranking e mensalidades num só lugar.</Text>
        </View>

        <Card style={styles.formCard}>
          <Text style={styles.formLabel}>[Entrar]</Text>
          <View style={styles.form}>
            <TextField
              label="E-mail"
              placeholder="seu@email.com"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextField
              label="Senha"
              placeholder="••••••••"
              secureTextEntry
              autoComplete="password"
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={handleSubmit}
            />
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={15} color={colors.danger} />
                <Text style={styles.error}>{error}</Text>
              </View>
            ) : null}
            <Button label="Entrar" icon="arrow-forward" onPress={handleSubmit} loading={isLoading} fullWidth style={styles.submit} />
          </View>
        </Card>

        <View style={styles.signup}>
          <Text style={styles.signupText}>Ainda não usa o Pelea Hub?</Text>
          <Pressable
            onPress={() => router.push('/(auth)/signup')}
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.signupLinkRow, pressed && styles.pressed]}
          >
            <Text style={styles.signupLink}>Cadastrar minha academia</Text>
            <Ionicons name="arrow-forward" size={14} color={colors.primary} />
          </Pressable>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: {
    maxWidth: 440,
    paddingTop: spacing.xl,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mark: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.raised,
  },
  brandName: {
    fontFamily: fonts.sans,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  hero: {
    marginTop: spacing.xxxl,
    marginBottom: spacing.xxl,
    gap: spacing.lg,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    boxShadow: `0px 0px 8px ${colors.primary}`,
  },
  pillText: {
    fontFamily: fonts.sans,
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  lede: {
    fontFamily: fonts.sans,
    color: colors.textMuted,
    fontSize: fontSize.md,
    lineHeight: 24,
    maxWidth: 340,
  },
  formCard: {
    padding: spacing.xl,
  },
  formLabel: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: 12.5,
    letterSpacing: tracking.label,
    marginBottom: spacing.lg,
  },
  form: {
    gap: spacing.lg,
  },
  submit: {
    marginTop: spacing.xs,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.dangerMuted,
  },
  error: {
    flex: 1,
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  signup: {
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xxl,
  },
  signupText: {
    fontFamily: fonts.sans,
    color: colors.textFaint,
    fontSize: fontSize.sm,
  },
  signupLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  signupLink: {
    fontFamily: fonts.sans,
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.6,
  },
});
