import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { colors, fontSize, spacing, tracking } from '@/constants/theme';
import { useAdminAcademies, useApproveAcademy, useRejectAcademy } from '@/hooks/useAdmin';
import { AdminAcademySummary } from '@/types';
import { formatDate, formatDateTime } from '@/utils/format';

type TabKey = 'pending' | 'rejected';

export function AdminApprovalsScreen() {
  const router = useRouter();
  const { data: academies, isLoading, isError, refetch, isRefetching } = useAdminAcademies();
  const [tab, setTab] = useState<TabKey>('pending');

  const { pending, rejected } = useMemo(() => {
    const list = academies ?? [];
    const byOldest = (a: AdminAcademySummary, b: AdminAcademySummary) => a.createdAt.localeCompare(b.createdAt);
    return {
      pending: list.filter((a) => a.status === 'pending').sort(byOldest),
      rejected: list.filter((a) => a.status === 'rejected').sort((a, b) => (b.reviewedAt ?? '').localeCompare(a.reviewedAt ?? '')),
    };
  }, [academies]);

  const shown = tab === 'pending' ? pending : rejected;

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>Academias</Text>
      </Pressable>
      <Text style={styles.title}>Aprovação de cadastros</Text>
      <Text style={styles.subtitle}>Academias que se cadastraram pelo app. Só entram depois de aprovadas.</Text>

      <View style={styles.tabs}>
        <SegmentedControl
          options={[
            { key: 'pending', label: `Aguardando (${pending.length})` },
            { key: 'rejected', label: `Recusadas (${rejected.length})` },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>

      {isLoading ? <LoadingView /> : null}
      {isError ? <ErrorState onRetry={refetch} /> : null}
      {academies && shown.length === 0 ? (
        <EmptyState
          icon={tab === 'pending' ? 'checkmark-done-outline' : 'close-circle-outline'}
          title={tab === 'pending' ? 'Nenhum cadastro aguardando' : 'Nenhum cadastro recusado'}
          description={tab === 'pending' ? 'Quando uma academia se cadastrar, ela aparece aqui e você recebe um aviso no sino.' : undefined}
        />
      ) : null}

      <View style={styles.list}>
        {shown.map((academy) => (
          <SignupCard key={academy.id} academy={academy} />
        ))}
      </View>
    </Screen>
  );
}

function SignupCard({ academy }: { academy: AdminAcademySummary }) {
  const approve = useApproveAcademy();
  const reject = useRejectAcademy();
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const isPending = academy.status === 'pending';

  async function handleReject() {
    setError('');
    if (reason.trim().length < 3) {
      setError('Escreva o motivo. O dono vai ver essa mensagem ao tentar entrar.');
      return;
    }
    try {
      await reject.mutateAsync({ academyId: academy.id, reason: reason.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível recusar o cadastro.');
    }
  }

  return (
    <Card style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle}>{academy.name}</Text>
        <Badge label={isPending ? 'Aguardando' : 'Recusada'} tone={isPending ? 'warning' : 'danger'} />
      </View>
      <Text style={styles.meta}>
        Enviado em {formatDateTime(academy.createdAt)}
        {academy.address ? ` · ${academy.address}` : ''}
      </Text>

      <View style={styles.contact}>
        <Row icon="person-outline" text={academy.ownerNames[0] ?? 'Sem responsável'} />
        {academy.ownerEmail ? <Row icon="mail-outline" text={academy.ownerEmail} selectable /> : null}
        {academy.ownerPhone ? <Row icon="logo-whatsapp" text={academy.ownerPhone} selectable /> : null}
        {academy.phone ? <Row icon="call-outline" text={`Academia: ${academy.phone}`} selectable /> : null}
      </View>

      {academy.signupNote ? (
        <View style={styles.note}>
          <Text style={styles.noteLabel}>Mensagem do responsável</Text>
          <Text style={styles.noteText}>{academy.signupNote}</Text>
        </View>
      ) : null}

      {!isPending ? (
        <View style={styles.note}>
          <Text style={styles.noteLabel}>Motivo da recusa{academy.reviewedAt ? ` · ${formatDate(academy.reviewedAt)}` : ''}</Text>
          <Text style={styles.noteText}>{academy.rejectionReason || '—'}</Text>
        </View>
      ) : null}

      {rejecting ? (
        <View style={styles.rejectBox}>
          <TextField
            label="Motivo da recusa"
            value={reason}
            onChangeText={setReason}
            multiline
            placeholder="Ex.: Não conseguimos confirmar os dados da academia."
            style={styles.textarea}
          />
          <View style={styles.actions}>
            <Button label="Cancelar" variant="secondary" onPress={() => { setRejecting(false); setError(''); }} style={styles.flex1} />
            <Button label="Confirmar recusa" variant="danger" onPress={handleReject} loading={reject.isPending} style={styles.flex1} />
          </View>
        </View>
      ) : (
        <View style={styles.actions}>
          {isPending ? <Button label="Recusar" variant="secondary" onPress={() => setRejecting(true)} style={styles.flex1} /> : null}
          <Button label={isPending ? 'Aprovar' : 'Aprovar mesmo assim'} onPress={() => setConfirmApprove(true)} style={styles.flex1} />
        </View>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <ConfirmDialog
        visible={confirmApprove}
        title={`Aprovar ${academy.name}?`}
        description={`${academy.ownerNames[0] ?? 'O responsável'} poderá entrar com ${academy.ownerEmail ?? 'o email cadastrado'} e começar a usar o Pelea Hub.`}
        confirmLabel="Aprovar"
        loading={approve.isPending}
        onConfirm={async () => {
          setError('');
          try {
            await approve.mutateAsync(academy.id);
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Não foi possível aprovar o cadastro.');
          }
          setConfirmApprove(false);
        }}
        onCancel={() => setConfirmApprove(false)}
      />
    </Card>
  );
}

function Row({ icon, text, selectable }: { icon: keyof typeof Ionicons.glyphMap; text: string; selectable?: boolean }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={15} color={colors.textMuted} />
      <Text style={styles.rowText} selectable={selectable}>{text}</Text>
    </View>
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
  tabs: {
    marginTop: spacing.lg,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  contact: {
    gap: 6,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowText: {
    color: colors.text,
    fontSize: fontSize.sm,
  },
  note: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    padding: spacing.sm,
    gap: 2,
  },
  noteLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  noteText: {
    color: colors.text,
    fontSize: fontSize.sm,
  },
  rejectBox: {
    gap: spacing.sm,
  },
  textarea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  flex1: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
});
