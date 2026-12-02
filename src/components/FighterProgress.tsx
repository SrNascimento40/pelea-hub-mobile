import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { TextField } from '@/components/ui/TextField';
import { colors, fonts, fontSize, radius, spacing, tracking } from '@/constants/theme';
import { useStudentAttendance } from '@/hooks/useAttendance';
import { useCreateCriterion, useCreateProgressCheckin, useCriteria } from '@/hooks/useProfiles';
import { AssessmentCriterion, CriterionGroup, ProgressCheckin, ProgressScoreKey, ProgressScores } from '@/types';
import { formatDate } from '@/utils/format';
import { maskDate, parseBrDate } from '@/utils/masks';

export const MAX_SCORE = 10;
const SCALE = Array.from({ length: MAX_SCORE }, (_, i) => i + 1);

// Colunas do "Fighter Progress & Stats" (Boxing Kids Group Classes), na mesma ordem.
export const PROGRESS_SKILLS: { key: ProgressScoreKey; label: string; group: CriterionGroup }[] = [
  { key: 'stanceGuard', label: 'Base e guarda', group: 'technique' },
  { key: 'footwork', label: 'Deslocamento', group: 'technique' },
  { key: 'jab', label: 'Jab', group: 'technique' },
  { key: 'crossPunch', label: 'Direto', group: 'technique' },
  { key: 'hook', label: 'Cruzado', group: 'technique' },
  { key: 'uppercut', label: 'Gancho', group: 'technique' },
  { key: 'defense', label: 'Defesa', group: 'technique' },
  { key: 'strength', label: 'Força', group: 'physical' },
  { key: 'speed', label: 'Velocidade', group: 'physical' },
  { key: 'endurance', label: 'Resistência', group: 'physical' },
];

export const CRITERION_GROUPS: { key: CriterionGroup; label: string }[] = [
  { key: 'technique', label: 'Técnica' },
  { key: 'physical', label: 'Físico' },
  { key: 'behavior', label: 'Comportamento' },
];

// Escala da página do Notion, esticada para 1–10: cada nível ocupa duas notas.
const SCORE_BANDS = [
  { min: 1, max: 2, name: 'Aprendendo', description: 'Precisa de lembretes e demonstrações frequentes.' },
  { min: 3, max: 4, name: 'Desenvolvendo', description: 'Executa medianamente o fundamento.' },
  { min: 5, max: 6, name: 'Praticando', description: 'Executa corretamente o fundamento/técnica, mas precisa desenvolver a prática.' },
  { min: 7, max: 8, name: 'Consistente', description: 'Executa corretamente fundamento/técnica e prática, mas pode melhorar.' },
  { min: 9, max: 10, name: 'Forte', description: 'Domina o fundamento; 10 é perfeito.' },
];

export function scoreLevel(score: number): string {
  return SCORE_BANDS.find((b) => score >= b.min && score <= b.max)?.name ?? '';
}

/** Uma linha avaliável: critério fixo (coluna própria) ou criado pela academia (em customScores). */
interface Row {
  id: string;
  label: string;
  group: CriterionGroup;
  value: (scores: ProgressScores) => number | null;
}

function buildRows(criteria: AssessmentCriterion[]): Row[] {
  const fixed: Row[] = PROGRESS_SKILLS.map((s) => ({ id: s.key, label: s.label, group: s.group, value: (c) => c[s.key] }));
  const custom: Row[] = criteria.map((c) => ({
    id: c.id,
    label: c.name,
    group: c.category,
    value: (scores) => scores.customScores?.[c.id] ?? null,
  }));
  return [...fixed, ...custom];
}

const EMPTY_SCORES: ProgressScores = {
  ...(Object.fromEntries(PROGRESS_SKILLS.map((s) => [s.key, null])) as Record<ProgressScoreKey, null>),
  customScores: {},
};

function todayBr(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Média das notas preenchidas (fixas e da academia), ou null se nenhuma foi dada. */
export function averageScore(checkin: ProgressScores): number | null {
  const values = [
    ...PROGRESS_SKILLS.map((s) => checkin[s.key]),
    ...Object.values(checkin.customScores ?? {}),
  ].filter((v): v is number => v != null);
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function ScoreBar({ value }: { value: number | null }) {
  return (
    <View style={styles.bar}>
      {SCALE.map((n) => (
        <View key={n} style={[styles.barSegment, value != null && n <= value && styles.barSegmentFilled]} />
      ))}
    </View>
  );
}

function Delta({ current, previous }: { current: number | null; previous: number | null | undefined }) {
  if (current == null || previous == null || current === previous) return <Text style={styles.delta} />;
  const up = current > previous;
  return (
    <Text style={[styles.delta, { color: up ? colors.success : colors.danger }]}>
      {up ? '▲' : '▼'} {Math.abs(current - previous)}
    </Text>
  );
}

/** Uma avaliação datada; com `previous`, mostra quanto cada nota subiu ou desceu. */
export function ProgressCheckinCard({ checkin, previous }: { checkin: ProgressCheckin; previous?: ProgressCheckin }) {
  const { data: criteria } = useCriteria();
  // Critérios da academia só aparecem se foram avaliados nesta data (inclusive os já arquivados).
  const rows = useMemo(
    () => buildRows(criteria ?? []).filter((r) => PROGRESS_SKILLS.some((s) => s.key === r.id) || r.value(checkin) != null),
    [criteria, checkin]
  );
  const notes = [
    { label: 'Foco de desenvolvimento', value: checkin.developmentFocus },
    { label: 'Pontos fortes', value: checkin.strengths },
    { label: 'Pontos fracos', value: checkin.weaknesses },
  ].filter((n) => n.value);

  return (
    <Card style={styles.card}>
      <View>
        <Text style={styles.cardTitle}>Avaliação de {formatDate(checkin.checkinDate)}</Text>
        <Text style={styles.meta}>
          {checkin.frequency ? `Frequência: ${checkin.frequency} · ` : ''}por {checkin.createdByName}
          {previous ? ` · comparado a ${formatDate(previous.checkinDate)}` : ''}
        </Text>
      </View>

      {CRITERION_GROUPS.map((group) => {
        const groupRows = rows.filter((r) => r.group === group.key);
        if (groupRows.length === 0) return null;
        return (
          <View key={group.key} style={styles.group}>
            <Text style={styles.groupLabel}>{group.label}</Text>
            {groupRows.map((row) => {
              const value = row.value(checkin);
              return (
                <View key={row.id} style={styles.scoreRow}>
                  <Text style={styles.scoreLabel} numberOfLines={1}>{row.label}</Text>
                  <ScoreBar value={value} />
                  <Text style={styles.scoreValue}>{value ?? '—'}</Text>
                  <Delta current={value} previous={previous ? row.value(previous) : undefined} />
                </View>
              );
            })}
          </View>
        );
      })}

      {notes.map((n) => (
        <View key={n.label} style={styles.noteBlock}>
          <Text style={styles.groupLabel}>{n.label}</Text>
          <Text style={styles.noteText}>{n.value}</Text>
        </View>
      ))}
    </Card>
  );
}

function ScorePicker({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <View style={styles.pickerRow}>
      <View style={styles.pickerHead}>
        <Text style={styles.scoreLabel} numberOfLines={1}>{label}</Text>
        <Text style={styles.pickerLevel}>{value ? `${value} · ${scoreLevel(value)}` : 'Não avaliado'}</Text>
      </View>
      <View style={styles.picker}>
        {SCALE.map((n) => {
          const active = value === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`${label}: nota ${n}, ${scoreLevel(n)}`}
              onPress={() => onChange(active ? null : n)}
              style={[styles.pickerOption, active && styles.pickerOptionActive]}
            >
              <Text style={[styles.pickerText, active && styles.pickerTextActive]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Cria um critério da academia sem sair da avaliação; ele já entra no formulário. */
function NewCriterionInline() {
  const create = useCreateCriterion();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [group, setGroup] = useState<CriterionGroup>('technique');
  const [error, setError] = useState('');

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={styles.addLink} hitSlop={6}>
        <Text style={styles.addLinkText}>+ Criar outro critério</Text>
      </Pressable>
    );
  }

  async function handleCreate() {
    setError('');
    if (name.trim().length < 2) {
      setError('Dê um nome ao critério.');
      return;
    }
    try {
      await create.mutateAsync({ name: name.trim(), category: group });
      setName('');
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível criar o critério.');
    }
  }

  return (
    <View style={styles.newCriterion}>
      <Text style={styles.groupLabel}>Novo critério da academia</Text>
      <TextField label="Nome" value={name} onChangeText={setName} placeholder="Ex.: Disciplina, Esquiva, Pular corda" maxLength={60} />
      <View style={styles.chips}>
        {CRITERION_GROUPS.map((g) => (
          <Chip key={g.key} label={g.label} active={group === g.key} onPress={() => setGroup(g.key)} />
        ))}
      </View>
      <Text style={styles.legendHint}>Fica disponível para todas as avaliações da academia.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <Button label="Cancelar" variant="secondary" onPress={() => { setOpen(false); setError(''); }} style={styles.flex1} />
        <Button label="Criar critério" onPress={handleCreate} loading={create.isPending} style={styles.flex1} />
      </View>
    </View>
  );
}

export function ProgressCheckinForm({ studentId, onClose }: { studentId: string; onClose: () => void }) {
  const create = useCreateProgressCheckin(studentId);
  const { data: attendance } = useStudentAttendance(studentId);
  const { data: criteria } = useCriteria();

  const [date, setDate] = useState(todayBr);
  const [frequency, setFrequency] = useState('');
  const [scores, setScores] = useState<ProgressScores>(EMPTY_SCORES);
  const [developmentFocus, setDevelopmentFocus] = useState('');
  const [strengths, setStrengths] = useState('');
  const [weaknesses, setWeaknesses] = useState('');
  const [error, setError] = useState('');

  const activeCriteria = useMemo(() => (criteria ?? []).filter((c) => c.isActive), [criteria]);
  const rows = useMemo(() => buildRows(activeCriteria), [activeCriteria]);

  function setScore(row: Row, value: number | null) {
    setScores((prev) => {
      if (PROGRESS_SKILLS.some((s) => s.key === row.id)) return { ...prev, [row.id]: value };
      const customScores = { ...prev.customScores };
      if (value == null) delete customScores[row.id];
      else customScores[row.id] = value;
      return { ...prev, customScores };
    });
  }

  // Sugestão para o campo Frequência: presenças registradas nos 30 dias até a data da avaliação.
  const attendanceSuggestion = useMemo(() => {
    const iso = parseBrDate(date);
    if (!attendance || !iso) return null;
    const end = new Date(iso).getTime() + 24 * 60 * 60 * 1000;
    const start = end - 30 * 24 * 60 * 60 * 1000;
    const count = attendance.filter((a) => {
      const t = new Date(a.checkedInAt).getTime();
      return t >= start && t < end;
    }).length;
    return `${count} ${count === 1 ? 'aula' : 'aulas'} em 30 dias`;
  }, [attendance, date]);

  async function handleSave() {
    setError('');
    const checkinDate = parseBrDate(date);
    if (!checkinDate) {
      setError('Informe uma data de avaliação válida (DD/MM/AAAA), que não esteja no futuro.');
      return;
    }
    // Só envia notas de critérios ainda ativos (um pode ter sido arquivado com o formulário aberto).
    const activeIds = new Set(activeCriteria.map((c) => c.id));
    const customScores = Object.fromEntries(Object.entries(scores.customScores).filter(([id]) => activeIds.has(id)));
    const hasContent =
      rows.some((r) => r.value({ ...scores, customScores }) != null) ||
      developmentFocus.trim() ||
      strengths.trim() ||
      weaknesses.trim();
    if (!hasContent) {
      setError('Dê nota a pelo menos um item ou escreva uma observação.');
      return;
    }
    try {
      await create.mutateAsync({
        checkinDate,
        frequency: frequency.trim(),
        ...scores,
        customScores,
        developmentFocus,
        strengths,
        weaknesses,
      });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar a avaliação.');
    }
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.cardTitle}>Nova avaliação</Text>
      <TextField
        label="Data da avaliação"
        value={date}
        onChangeText={(t) => setDate(maskDate(t))}
        keyboardType="number-pad"
        placeholder="DD/MM/AAAA"
        maxLength={10}
      />
      <TextField label="Frequência" value={frequency} onChangeText={setFrequency} placeholder="Ex.: 8 de 10 aulas" maxLength={60} />
      {attendanceSuggestion ? (
        <Pressable onPress={() => setFrequency(attendanceSuggestion)} hitSlop={6}>
          <Text style={styles.suggestion}>
            Presenças registradas: {attendanceSuggestion} · <Text style={styles.suggestionAction}>usar</Text>
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.legend}>
        <Text style={styles.groupLabel}>Escala de 1 a 10</Text>
        {SCORE_BANDS.map((b) => (
          <Text key={b.min} style={styles.legendText}>
            <Text style={styles.legendNumber}>{b.min}–{b.max} {b.name}:</Text> {b.description}
          </Text>
        ))}
        <Text style={styles.legendHint}>Toque de novo na nota para deixar o item sem avaliação.</Text>
      </View>

      {CRITERION_GROUPS.map((group) => {
        const groupRows = rows.filter((r) => r.group === group.key);
        if (groupRows.length === 0) return null;
        return (
          <View key={group.key} style={styles.group}>
            <Text style={styles.groupLabel}>{group.label}</Text>
            {groupRows.map((row) => (
              <ScorePicker key={row.id} label={row.label} value={row.value(scores)} onChange={(v) => setScore(row, v)} />
            ))}
          </View>
        );
      })}
      <NewCriterionInline />

      <TextField label="Foco de desenvolvimento" value={developmentFocus} onChangeText={setDevelopmentFocus} multiline style={styles.textarea} />
      <TextField label="Pontos fortes" value={strengths} onChangeText={setStrengths} multiline style={styles.textarea} />
      <TextField label="Pontos fracos" value={weaknesses} onChangeText={setWeaknesses} multiline style={styles.textarea} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <Button label="Cancelar" variant="secondary" onPress={onClose} style={styles.flex1} />
        <Button label="Salvar avaliação" loading={create.isPending} onPress={handleSave} style={styles.flex1} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  cardTitle: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: tracking.label,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scoreLabel: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
    flex: 1,
  },
  bar: {
    flexDirection: 'row',
    gap: 2,
  },
  barSegment: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: colors.surfaceAlt,
  },
  barSegmentFilled: {
    backgroundColor: colors.primary,
  },
  scoreValue: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '700',
    width: 20,
    textAlign: 'right',
  },
  delta: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    width: 30,
    textAlign: 'right',
  },
  noteBlock: {
    gap: 2,
  },
  noteText: {
    color: colors.text,
    fontSize: fontSize.sm,
  },
  suggestion: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
    marginTop: -spacing.xs,
  },
  suggestionAction: {
    color: colors.primary,
    fontWeight: '700',
  },
  legend: {
    gap: 2,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  legendText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  legendNumber: {
    color: colors.text,
    fontWeight: '700',
  },
  legendHint: {
    color: colors.textFaint,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  pickerRow: {
    gap: 6,
  },
  pickerHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  pickerLevel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  picker: {
    flexDirection: 'row',
    gap: 3,
  },
  pickerOption: {
    flex: 1,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerOptionActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  pickerText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  pickerTextActive: {
    color: colors.primary,
  },
  addLink: {
    alignSelf: 'flex-start',
  },
  addLinkText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  newCriterion: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  textarea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex1: {
    flex: 1,
  },
});
