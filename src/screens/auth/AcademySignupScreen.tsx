import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, radius, spacing, tracking } from '@/constants/theme';
import { signupAcademy } from '@/services/api/signup';
import { maskPhone } from '@/utils/masks';

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function AcademySignupScreen() {
  const router = useRouter();
  const [academyName, setAcademyName] = useState('');
  const [city, setCity] = useState('');
  const [academyPhone, setAcademyPhone] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit() {
    setError('');
    if (academyName.trim().length < 2 || ownerName.trim().length < 2) {
      setError('Informe o nome da academia e o nome do responsável.');
      return;
    }
    if (!EMAIL_PATTERN.test(ownerEmail.trim())) {
      setError('Informe um email válido. Ele será o seu login.');
      return;
    }
    if (ownerPhone.replace(/\D/g, '').length < 10) {
      setError('Informe um telefone com DDD para entrarmos em contato.');
      return;
    }
    if (password.length < 8) {
      setError('A senha precisa ter ao menos 8 caracteres.');
      return;
    }
    if (password !== passwordConfirm) {
      setError('As senhas não conferem.');
      return;
    }
    setSending(true);
    try {
      await signupAcademy({
        academyName: academyName.trim(),
        city: city.trim(),
        academyPhone,
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerPhone,
        password,
        note: note.trim(),
        website,
      });
      setSentTo(ownerEmail.trim().toLowerCase());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível enviar o cadastro. Tente de novo.');
    } finally {
      setSending(false);
    }
  }

  if (sentTo) {
    return (
      <Screen>
        <View style={styles.done}>
          <View style={styles.doneIcon}>
            <Ionicons name="hourglass-outline" size={30} color={colors.warning} />
          </View>
          <Text style={styles.title}>Cadastro enviado</Text>
          <Text style={styles.doneText}>
            Recebemos o pedido da <Text style={styles.strong}>{academyName.trim()}</Text>. A nossa equipe vai analisar e liberar o acesso em breve.
          </Text>
          <Card style={styles.doneCard}>
            <Text style={styles.doneStep}>Assim que for aprovado, entre com:</Text>
            <Text style={styles.doneEmail}>{sentTo}</Text>
            <Text style={styles.doneStep}>e a senha que você acabou de criar. Se tentar antes, o app avisa que o cadastro ainda está em análise.</Text>
          </Card>
          <Button label="Voltar para o login" onPress={() => router.replace('/(auth)/login')} fullWidth />
        </View>
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
          <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
          <Text style={styles.backLabel}>Login</Text>
        </Pressable>

        <Text style={styles.title}>Cadastre sua academia</Text>
        <Text style={styles.subtitle}>
          Preencha os dados abaixo. Cada cadastro é revisado pela equipe do Pelea Hub antes de liberar o acesso.
        </Text>

        <View style={styles.form}>
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>[Academia]</Text>
            <TextField label="Nome da academia" value={academyName} onChangeText={setAcademyName} placeholder="Ex.: Boxe Kids Centro" />
            <TextField label="Cidade (opcional)" value={city} onChangeText={setCity} placeholder="Ex.: Campinas, SP" />
            <TextField
              label="Telefone da academia (opcional)"
              value={academyPhone}
              onChangeText={(t) => setAcademyPhone(maskPhone(t))}
              keyboardType="phone-pad"
              placeholder="(11) 3333-4444"
            />
          </Card>

          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>[Responsável]</Text>
            <TextField label="Seu nome completo" value={ownerName} onChangeText={setOwnerName} />
            <TextField
              label="Email (será o seu login)"
              value={ownerEmail}
              onChangeText={setOwnerEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="voce@email.com"
            />
            <TextField
              label="Celular / WhatsApp"
              value={ownerPhone}
              onChangeText={(t) => setOwnerPhone(maskPhone(t))}
              keyboardType="phone-pad"
              placeholder="(11) 99999-9999"
            />
            <TextField label="Senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Mínimo 8 caracteres" />
            <TextField label="Confirme a senha" value={passwordConfirm} onChangeText={setPasswordConfirm} secureTextEntry autoCapitalize="none" />
          </Card>

          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>[Conte um pouco sobre a academia (opcional)]</Text>
            <TextField
              label="Mensagem"
              value={note}
              onChangeText={setNote}
              multiline
              placeholder="Modalidades, quantos alunos, como conheceu o Pelea Hub..."
              style={styles.textarea}
              maxLength={1000}
            />
          </Card>

          {/* Campo isca: invisível para pessoas; robôs que preenchem todo input são descartados pela API. */}
          <View style={styles.honeypot} aria-hidden importantForAccessibility="no-hide-descendants">
            <TextInput value={website} onChangeText={setWebsite} autoComplete="off" tabIndex={-1} />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Enviar cadastro" onPress={handleSubmit} loading={sending} fullWidth />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  textarea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  honeypot: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
    left: -1000,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  done: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  doneIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: colors.warningMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    color: colors.textMuted,
    fontSize: fontSize.md,
    textAlign: 'center',
  },
  strong: {
    color: colors.text,
    fontWeight: '700',
  },
  doneCard: {
    alignSelf: 'stretch',
    gap: spacing.xs,
  },
  doneStep: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  doneEmail: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
