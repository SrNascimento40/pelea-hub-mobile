import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, spacing, tracking } from '@/constants/theme';
import { useCreateAcademy } from '@/hooks/useAdmin';
import { maskPhone } from '@/utils/masks';

export function AdminAcademyFormScreen() {
  const router = useRouter();
  const createAcademy = useCreateAcademy();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerPasswordConfirm, setOwnerPasswordConfirm] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    if (name.trim().length < 2 || ownerName.trim().length < 2 || !ownerEmail.includes('@')) {
      setError('Preencha o nome da academia, o nome e o email do dono.');
      return;
    }
    if (ownerPassword.length < 8) {
      setError('A senha do dono precisa ter ao menos 8 caracteres.');
      return;
    }
    if (ownerPassword !== ownerPasswordConfirm) {
      setError('As senhas não conferem. Digite a mesma senha nos dois campos.');
      return;
    }
    try {
      const academy = await createAcademy.mutateAsync({
        name: name.trim(),
        phone,
        address: address.trim(),
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone,
        ownerPassword,
      });
      router.replace({ pathname: '/(admin)/academies/[id]', params: { id: academy.id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível cadastrar a academia.');
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>Academias</Text>
      </Pressable>
      <Text style={styles.title}>Nova academia</Text>
      <Text style={styles.subtitle}>Cria a academia e a conta do dono. Depois é só passar o email e a senha para ele entrar.</Text>

      <View style={styles.form}>
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>[Academia]</Text>
          <TextField label="Nome da academia" value={name} onChangeText={setName} placeholder="Ex.: Boxe Kids Centro" />
          <TextField label="Telefone (opcional)" value={phone} onChangeText={(t) => setPhone(maskPhone(t))} keyboardType="phone-pad" placeholder="(11) 99999-9999" />
          <TextField label="Endereço (opcional)" value={address} onChangeText={setAddress} />
        </Card>

        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>[Dono]</Text>
          <TextField label="Nome completo" value={ownerName} onChangeText={setOwnerName} />
          <TextField label="Email (login)" value={ownerEmail} onChangeText={setOwnerEmail} autoCapitalize="none" keyboardType="email-address" placeholder="dono@email.com" />
          <TextField label="Telefone (opcional)" value={ownerPhone} onChangeText={(t) => setOwnerPhone(maskPhone(t))} keyboardType="phone-pad" placeholder="(11) 99999-9999" />
          <TextField label="Senha de acesso do dono" value={ownerPassword} onChangeText={setOwnerPassword} secureTextEntry autoCapitalize="none" placeholder="Mínimo 8 caracteres" />
          <TextField
            label="Confirme a senha"
            value={ownerPasswordConfirm}
            onChangeText={setOwnerPasswordConfirm}
            secureTextEntry
            autoCapitalize="none"
            placeholder="Digite a senha de novo"
            error={ownerPasswordConfirm && ownerPasswordConfirm !== ownerPassword ? 'As senhas não conferem.' : undefined}
          />
        </Card>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button label="Cadastrar academia" onPress={handleSubmit} loading={createAcademy.isPending} fullWidth />
      </View>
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
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: tracking.tight,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: tracking.label,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
});
