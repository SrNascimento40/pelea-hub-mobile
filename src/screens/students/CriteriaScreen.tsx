import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { CRITERION_GROUPS, PROGRESS_SKILLS } from '@/components/FighterProgress';
import { colors, fonts, fontSize, spacing, tracking } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useCreateCriterion, useCriteria, useUpdateCriterion } from '@/hooks/useProfiles';
import { AssessmentCriterion, CriterionGroup } from '@/types';
import { permissions } from '@/utils/permissions';

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

export function CriteriaScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: criteria, isLoading, isError, refetch } = useCriteria();
  const create = useCreateCriterion();
  const [name, setName] = useState('');
  const [group, setGroup] = useState<CriterionGroup>('technique');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (!user) return null;
  const canEdit = permissions.registerProfile(user.role);
  const active = (criteria ?? []).filter((c) => c.isActive);
  const archived = (criteria ?? []).filter((c) => !c.isActive);

  async function handleCreate() {
    setMessage(null);
    if (name.trim().length < 2) {
      setMessage({ ok: false, text: 'Dê um nome ao critério.' });
      return;
    }
    try {
      const created = await create.mutateAsync({ name: name.trim(), category: group });
      setName('');
      setMessage({ ok: true, text: `“${created.name}” criado. Ele já aparece nas novas avaliações.` });
    } catch (e) {
      setMessage({ ok: false, text: errorText(e, 'Não foi possível criar o critério.') });
    }
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>Voltar</Text>
      </Pressable>
      <Text style={styles.title}>Critérios de avaliação</Text>
      <Text style={styles.subtitle}>
        Todos recebem nota de 1 a 10. Os critérios padrão valem para toda academia; os criados aqui aparecem nas avaliações de todos os seus alunos.
      </Text>

      {canEdit ? (
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>[Novo critério]</Text>
          <TextField label="Nome" value={name} onChangeText={setName} placeholder="Ex.: Disciplina, Esquiva, Pular corda" maxLength={60} />
          <View style={styles.chips}>
            {CRITERION_GROUPS.map((g) => (
              <Chip key={g.key} label={g.label} active={group === g.key} onPress={() => setGroup(g.key)} />
            ))}
          </View>
          {message ? <Text style={message.ok ? styles.success : styles.error}>{message.text}</Text> : null}
          <Button label="Criar critério" onPress={handleCreate} loading={create.isPending} fullWidth />
        </Card>
      ) : null}

      {isLoading ? <LoadingView /> : null}
      {isError ? <ErrorState onRetry={refetch} /> : null}

      {CRITERION_GROUPS.map((g) => {
        const defaults = PROGRESS_SKILLS.filter((s) => s.group === g.key);
        const custom = active.filter((c) => c.category === g.key);
        if (defaults.length === 0 && custom.length === 0) return null;
        return (
          <View key={g.key} style={styles.groupBlock}>
            <Text style={styles.groupLabel}>{g.label}</Text>
            <Card style={styles.list}>
              {defaults.map((s) => (
                <View key={s.key} style={[styles.row, styles.rowBorder]}>
                  <Text style={styles.rowName}>{s.label}</Text>
                  <Badge label="Padrão" />
                </View>
              ))}
              {custom.map((c, i) => (
                <CriterionRow key={c.id} criterion={c} canEdit={canEdit} last={i === custom.length - 1} />
              ))}
            </Card>
          </View>
        );
      })}

      {archived.length > 0 ? (
        <View style={styles.groupBlock}>
          <Text style={styles.groupLabel}>Arquivados</Text>
          <Text style={styles.hint}>Não aparecem em avaliações novas; as notas já dadas continuam no histórico.</Text>
          <Card style={styles.list}>
            {archived.map((c, i) => (
              <CriterionRow key={c.id} criterion={c} canEdit={canEdit} last={i === archived.length - 1} />
            ))}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

function CriterionRow({ criterion, canEdit, last }: { criterion: AssessmentCriterion; canEdit: boolean; last: boolean }) {
  const update = useUpdateCriterion();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(criterion.name);
  const [group, setGroup] = useState<CriterionGroup>(criterion.category);
  const [error, setError] = useState('');

  async function save(input: { name?: string; category?: CriterionGroup; isActive?: boolean }) {
    setError('');
    try {
      await update.mutateAsync({ id: criterion.id, ...input });
      setEditing(false);
    } catch (e) {
      setError(errorText(e, 'Não foi possível salvar o critério.'));
    }
  }

  if (editing) {
    return (
      <View style={[styles.editBox, !last && styles.rowBorder]}>
        <TextField label="Nome" value={name} onChangeText={setName} maxLength={60} />
        <View style={styles.chips}>
          {CRITERION_GROUPS.map((g) => (
            <Chip key={g.key} label={g.label} active={group === g.key} onPress={() => setGroup(g.key)} />
          ))}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.actions}>
          <Button label="Cancelar" variant="secondary" size="sm" onPress={() => { setEditing(false); setName(criterion.name); setGroup(criterion.category); setError(''); }} style={styles.flex1} />
          <Button label="Salvar" size="sm" onPress={() => save({ name: name.trim(), category: group })} loading={update.isPending} style={styles.flex1} />
        </View>
      </View>
    );
  }

  return (
    <View style={!last && styles.rowBorder}>
      <View style={styles.row}>
        <Text style={[styles.rowName, !criterion.isActive && styles.rowArchived]}>{criterion.name}</Text>
        {!criterion.isActive ? <Badge label={CRITERION_GROUPS.find((g) => g.key === criterion.category)?.label ?? ''} /> : null}
        {canEdit ? (
          criterion.isActive ? (
            <View style={styles.rowActions}>
              <Pressable onPress={() => setEditing(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Editar ${criterion.name}`}>
                <Ionicons name="create-outline" size={20} color={colors.primary} />
              </Pressable>
              <Pressable onPress={() => save({ isActive: false })} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Arquivar ${criterion.name}`}>
                <Ionicons name="archive-outline" size={20} color={colors.textMuted} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => save({ isActive: true })} hitSlop={8} accessibilityRole="button">
              <Text style={styles.restore}>Restaurar</Text>
            </Pressable>
          )
        ) : null}
      </View>
      {error ? <Text style={[styles.error, styles.rowError]}>{error}</Text> : null}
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
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  groupBlock: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  groupLabel: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: tracking.label,
  },
  hint: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  list: {
    paddingVertical: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowName: {
    flex: 1,
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  rowArchived: {
    color: colors.textMuted,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  rowError: {
    paddingBottom: spacing.sm,
  },
  restore: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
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
