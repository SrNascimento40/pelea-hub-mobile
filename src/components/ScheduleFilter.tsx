import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { spacing } from '@/constants/theme';
import { ScheduleFilterValue, TrainingSchedule } from '@/types';

interface ScheduleFilterProps {
  schedules: TrainingSchedule[] | undefined;
  value: ScheduleFilterValue;
  onChange: (value: ScheduleFilterValue) => void;
  /** Mostra o chip "Sem horário" (útil para quem gerencia; no ranking do aluno não faz sentido). */
  showNone?: boolean;
}

/** Chips de horário de treino. Não aparece enquanto a academia não tiver horários. */
export function ScheduleFilter({ schedules, value, onChange, showNone = true }: ScheduleFilterProps) {
  if (!schedules || schedules.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      <Chip label="Todos os horários" active={value === 'all'} onPress={() => onChange('all')} />
      {schedules.map((s) => (
        <Chip key={s.id} label={s.name} active={value === s.id} onPress={() => onChange(s.id)} />
      ))}
      {showNone ? <Chip label="Sem horário" active={value === 'none'} onPress={() => onChange('none')} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
  },
});
