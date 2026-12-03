import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, spacing, tracking } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useCreateSchedule, useDeleteSchedule, useSchedules, useUpdateSchedule } from '@/hooks/useSchedules';
import { TrainingSchedule } from '@/types';
import { permissions } from '@/utils/permissions';

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

const studentsLabel = (n: number) => (n === 1 ? '1 aluno' : `${n} alunos`);

export function SchedulesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: schedules, isLoading, isError, refetch } = useSchedules();
  const create = useCreateSchedule();
  const [name, setName] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (!user) return null;
  const canEdit = permissions.manageSchedules(user.role);

  async function handleCreate() {
    setMessage(null);
    if (!name.trim()) {
      setMessage({ ok: false, text: 'Dê um nome ao horário.' });
      return;
    }
    try {
      const created = await create.mutateAsync({ name: name.trim() });
      setName('');
      setMessage({ ok: true, text: `“${created.name}” criado. Já dá para escolher no cadastro dos alunos.` });
    } catch (e) {
      setMessage({ ok: false, text: errorText(e, 'Não foi possível criar o horário.') });
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>Voltar</Text>
      </Pressable>
      <Text style={styles.title}>Horários de treino</Text>
      <Text style={styles.subtitle}>
        Crie as turmas da academia e escolha a de cada aluno no cadastro dele. A lista de alunos e o ranking podem ser filtrados por horário.
      </Text>

      {canEdit ? (
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>[Novo horário]</Text>
          <TextField
            label="Nome"
            value={name}
            onChangeText={setName}
            placeholder="Ex.: 7h, 19h, Seg/Qua/Sex 18h30"
            maxLength={60}
            onSubmitEditing={handleCreate}
            returnKeyType="done"
          />
          {message ? <Text style={message.ok ? styles.success : styles.error}>{message.text}</Text> : null}
          <Button label="Criar horário" onPress={handleCreate} loading={create.isPending} fullWidth />
        </Card>
      ) : null}

      {isLoading ? <LoadingView /> : null}
      {isError ? <ErrorState onRetry={refetch} /> : null}

      {schedules && schedules.length > 0 ? (
        <Card style={styles.list}>
          {schedules.map((s, i) => (
            <ScheduleRow key={s.id} schedule={s} canEdit={canEdit} last={i === schedules.length - 1} />
          ))}
        </Card>
      ) : !isLoading && !isError ? (
        <EmptyState icon="time-outline" title="Nenhum horário criado" description="Crie o primeiro horário acima." />
      ) : null}
    </Screen>
  );
}

function ScheduleRow({ schedule, canEdit, last }: { schedule: TrainingSchedule; canEdit: boolean; last: boolean }) {
  const update = useUpdateSchedule();
  const remove = useDeleteSchedule();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState(schedule.name);
  const [error, setError] = useState('');

  async function save() {
    setError('');
    if (!name.trim()) {
      setError('Dê um nome ao horário.');
      return;
    }
    try {
      await update.mutateAsync({ id: schedule.id, name: name.trim() });
      setEditing(false);
    } catch (e) {
      setError(errorText(e, 'Não foi possível salvar o horário.'));
    }
  }

  async function handleDelete() {
    try {
      await remove.mutateAsync(schedule.id);
      setConfirmDelete(false);
    } catch (e) {
      setConfirmDelete(false);
      setError(errorText(e, 'Não foi possível excluir o horário.'));
    }
  }

  if (editing) {
    return (
      <View style={[styles.editBox, !last && styles.rowBorder]}>
        <TextField label="Nome" value={name} onChangeText={setName} maxLength={60} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.actions}>
          <Button
            label="Cancelar"
            variant="secondary"
            size="sm"
            onPress={() => {
              setEditing(false);
              setName(schedule.name);
              setError('');
            }}
            style={styles.flex1}
          />
          <Button label="Salvar" size="sm" onPress={save} loading={update.isPending} style={styles.flex1} />
        </View>
      </View>
    );
  }

  return (
    <View style={!last && styles.rowBorder}>
      <View style={styles.row}>
        <Ionicons name="time-outline" size={18} color={colors.textMuted} />
        <View style={styles.rowTexts}>
          <Text style={styles.rowName}>{schedule.name}</Text>
          <Text style={styles.rowMeta}>{studentsLabel(schedule.studentCount)}</Text>
        </View>
        {canEdit ? (
          <View style={styles.rowActions}>
            <Pressable onPress={() => setEditing(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Renomear ${schedule.name}`}>
              <Ionicons name="create-outline" size={20} color={colors.primary} />
            </Pressable>
            <Pressable onPress={() => setConfirmDelete(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Excluir ${schedule.name}`}>
              <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
            </Pressable>
          </View>
        ) : null}
      </View>
      {error ? <Text style={[styles.error, styles.rowError]}>{error}</Text> : null}

      <ConfirmDialog
        visible={confirmDelete}
        title={`Excluir “${schedule.name}”?`}
        description={
          schedule.studentCount > 0
            ? `${studentsLabel(schedule.studentCount)} ${schedule.studentCount === 1 ? 'ficará' : 'ficarão'} sem horário. Nenhum aluno é apagado.`
            : 'Nenhum aluno está neste horário.'
        }
        confirmLabel="Excluir"
        destructive
        loading={remove.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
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
    marginBottom: spacing.lg,
  },
  section: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: tracking.label,
  },
  list: {
    paddingVertical: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowTexts: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  rowMeta: {
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: fontSize.xs,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  rowError: {
    paddingBottom: spacing.sm,
  },
  editBox: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex1: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  success: {
    color: colors.success,
    fontSize: fontSize.sm,
  },
});
