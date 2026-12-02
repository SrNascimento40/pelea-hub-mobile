import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, roleLabels, spacing, tracking } from '@/constants/theme';
import { useAdminUser, useResetPassword, useUpdateUser } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/utils/format';
import { maskPhone } from '@/utils/masks';
import { homeRouteForRole } from '@/utils/navigation';

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export function AdminUserScreen({ userId }: { userId: string }) {
  const router = useRouter();
  const { impersonate } = useAuth();
  const { data: person, isLoading, isError, refetch } = useAdminUser(userId);
  const updateUser = useUpdateUser(userId);
  const resetPassword = useResetPassword(userId);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dataMessage, setDataMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [confirmBlock, setConfirmBlock] = useState(false);
  const [confirmImpersonate, setConfirmImpersonate] = useState(false);
  const [impersonating, setImpersonating] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!person) return;
    setFullName(person.fullName);
    setEmail(person.email);
    setPhone(maskPhone(person.phone));
  }, [person]);

  if (isLoading) return <Screen><LoadingView /></Screen>;
  if (isError || !person) return <Screen><ErrorState onRetry={refetch} /></Screen>;

  const changed =
    fullName.trim() !== person.fullName || email.trim().toLowerCase() !== person.email || phone !== maskPhone(person.phone);

  async function saveData() {
    setDataMessage(null);
    if (fullName.trim().length < 2 || !email.includes('@')) {
      setDataMessage({ ok: false, text: 'Informe um nome e um email válidos.' });
      return;
    }
    try {
      await updateUser.mutateAsync({ fullName: fullName.trim(), email: email.trim(), phone });
      setDataMessage({ ok: true, text: 'Dados salvos.' });
    } catch (e) {
      setDataMessage({ ok: false, text: errorText(e, 'Não foi possível salvar os dados.') });
    }
  }

  async function savePassword() {
    setPasswordMessage(null);
    if (newPassword.length < 8) {
      setPasswordMessage({ ok: false, text: 'A nova senha precisa ter ao menos 8 caracteres.' });
      return;
    }
    try {
      await resetPassword.mutateAsync(newPassword);
      setNewPassword('');
      setPasswordMessage({ ok: true, text: 'Senha redefinida. Passe a nova senha ao usuário por um canal seguro.' });
    } catch (e) {
      setPasswordMessage({ ok: false, text: errorText(e, 'Não foi possível redefinir a senha.') });
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>{person.academyName ?? 'Voltar'}</Text>
      </Pressable>

      <View style={styles.header}>
        <Avatar name={person.fullName} size={64} />
        <View style={styles.headerTexts}>
          <Text style={styles.name}>{person.fullName}</Text>
          <Text style={styles.meta}>{roleLabels[person.role]} · {person.academyName ?? 'Sem academia'}</Text>
          <View style={styles.badges}>
            <Badge label={person.isActive ? 'Acesso liberado' : 'Acesso bloqueado'} tone={person.isActive ? 'success' : 'danger'} />
            {person.role === 'student' && person.studentStatus ? (
              <Badge label={person.studentStatus === 'active' ? 'Aluno ativo' : 'Aluno inativo'} tone={person.studentStatus === 'active' ? 'info' : 'neutral'} />
            ) : null}
          </View>
        </View>
      </View>
      <Text style={styles.since}>Conta criada em {formatDate(person.createdAt)}</Text>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>[Ver o que o usuário vê]</Text>
        <Text style={styles.hint}>
          Abre o app exatamente como {person.fullName.split(' ')[0]} enxerga, para reproduzir e resolver o problema. Uma faixa no topo leva você de volta ao suporte.
        </Text>
        <Button
          label={`Acessar como ${person.fullName.split(' ')[0]}`}
          onPress={() => setConfirmImpersonate(true)}
          disabled={!person.isActive}
          fullWidth
        />
        {!person.isActive ? <Text style={styles.hint}>Libere o acesso do usuário antes de entrar como ele.</Text> : null}
        {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>[Dados de acesso]</Text>
        <TextField label="Nome completo" value={fullName} onChangeText={setFullName} />
        <TextField label="Email (login)" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Telefone" value={phone} onChangeText={(t) => setPhone(maskPhone(t))} keyboardType="phone-pad" placeholder="(11) 99999-9999" />
        {dataMessage ? <Text style={dataMessage.ok ? styles.success : styles.error}>{dataMessage.text}</Text> : null}
        <Button label="Salvar dados" onPress={saveData} loading={updateUser.isPending} disabled={!changed} fullWidth />
      </Card>

      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>[Redefinir senha]</Text>
        <Text style={styles.hint}>Use quando o usuário esqueceu a senha. A senha antiga deixa de funcionar na hora.</Text>
        <TextField label="Nova senha" value={newPassword} onChangeText={setNewPassword} secureTextEntry placeholder="Mínimo 8 caracteres" autoCapitalize="none" />
        {passwordMessage ? <Text style={passwordMessage.ok ? styles.success : styles.error}>{passwordMessage.text}</Text> : null}
        <Button label="Redefinir senha" variant="secondary" onPress={savePassword} loading={resetPassword.isPending} fullWidth />
      </Card>

      <Button
        label={person.isActive ? 'Bloquear acesso deste usuário' : 'Liberar acesso deste usuário'}
        variant={person.isActive ? 'danger' : 'secondary'}
        onPress={() => setConfirmBlock(true)}
        fullWidth
        style={styles.block}
      />

      <ConfirmDialog
        visible={confirmBlock}
        title={person.isActive ? 'Bloquear o acesso?' : 'Liberar o acesso?'}
        description={
          person.isActive
            ? `${person.fullName} não conseguirá mais entrar no app. Os dados continuam salvos e o acesso pode ser liberado depois.`
            : `${person.fullName} volta a conseguir entrar com o email e a senha atuais.`
        }
        confirmLabel={person.isActive ? 'Bloquear' : 'Liberar'}
        destructive={person.isActive}
        loading={updateUser.isPending}
        onConfirm={async () => {
          setActionError('');
          try {
            await updateUser.mutateAsync({ isActive: !person.isActive });
          } catch (e) {
            setActionError(errorText(e, 'Não foi possível alterar o acesso.'));
          }
          setConfirmBlock(false);
        }}
        onCancel={() => setConfirmBlock(false)}
      />

      <ConfirmDialog
        visible={confirmImpersonate}
        title={`Acessar como ${person.fullName}?`}
        description="Tudo o que você fizer será feito em nome deste usuário e fica registrado no log de suporte."
        confirmLabel="Acessar"
        loading={impersonating}
        onConfirm={async () => {
          setActionError('');
          setImpersonating(true);
          try {
            const target = await impersonate(person.id);
            setConfirmImpersonate(false);
            router.replace(homeRouteForRole(target.role));
          } catch (e) {
            setActionError(errorText(e, 'Não foi possível acessar como este usuário.'));
            setConfirmImpersonate(false);
          } finally {
            setImpersonating(false);
          }
        }}
        onCancel={() => setConfirmImpersonate(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginBottom: spacing.md,
  },
  backLabel: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerTexts: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  since: {
    color: colors.textFaint,
    fontSize: fontSize.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: tracking.label,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  success: {
    color: colors.success,
    fontSize: fontSize.sm,
  },
  block: {
    marginTop: spacing.sm,
  },
});
