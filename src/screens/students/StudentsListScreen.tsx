import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FAB } from '@/components/ui/FAB';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { Chip } from '@/components/ui/Chip';
import { ScheduleFilter } from '@/components/ScheduleFilter';
import { StudentListItem } from '@/components/StudentListItem';
import { TopBar } from '@/components/TopBar';
import { colors, fonts, fontSize, spacing, tracking } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useSchedules } from '@/hooks/useSchedules';
import { useStudents } from '@/hooks/useStudents';
import { ScheduleFilterValue, Student, StudentStatus } from '@/types';
import { permissions } from '@/utils/permissions';

type Role = 'owner' | 'trainer';

const FILTERS: { key: StudentStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'active', label: 'Ativos' },
  { key: 'inactive', label: 'Inativos' },
];

interface StudentGroup {
  key: string;
  title: string;
  students: Student[];
}

export function StudentsListScreen({ role }: { role: Role }) {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StudentStatus | 'all'>('all');
  const [schedule, setSchedule] = useState<ScheduleFilterValue>('all');
  const { data: schedules } = useSchedules();
  // Se o horário selecionado for excluído, volta para "todos".
  const scheduleFilter = schedule === 'all' || schedule === 'none' || schedules?.some((s) => s.id === schedule) ? schedule : 'all';
  const { data: students, isLoading, isError, refetch, isRefetching } = useStudents({ search, status, schedule: scheduleFilter });

  const canCreate = user ? permissions.createStudent(user.role) : false;
  const hasSchedules = !!schedules && schedules.length > 0;

  // Com "todos os horários", a lista vem agrupada por horário (na ordem dos horários) e os sem horário no fim.
  const groups = useMemo<StudentGroup[] | null>(() => {
    if (!students || !hasSchedules || scheduleFilter !== 'all') return null;
    const result: StudentGroup[] = schedules!.map((s) => ({
      key: s.id,
      title: s.name,
      students: students.filter((st) => st.scheduleId === s.id),
    }));
    result.push({ key: 'none', title: 'Sem horário', students: students.filter((st) => !st.scheduleId) });
    return result.filter((g) => g.students.length > 0);
  }, [students, schedules, hasSchedules, scheduleFilter]);

  const openStudent = (student: Student) =>
    router.push({ pathname: `/(${role})/students/[id]`, params: { id: student.id } });

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching} contentStyle={styles.content}>
      <TopBar title="Alunos" subtitle="Gestão de matrículas" notificationsHref={`/(${role})/notifications`} />

      <TextField label="Buscar" placeholder="Nome ou email do aluno" value={search} onChangeText={setSearch} />

      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.key} label={f.label} active={f.key === status} onPress={() => setStatus(f.key)} />
        ))}
      </View>

      <ScheduleFilter schedules={schedules} value={scheduleFilter} onChange={setSchedule} />

      <Pressable onPress={() => router.push(`/(${role})/students/schedules`)} style={styles.schedulesLink} accessibilityRole="link">
        <Ionicons name="time-outline" size={16} color={colors.primary} />
        <Text style={styles.schedulesLinkText}>{hasSchedules ? 'Gerenciar horários' : 'Criar horários de treino'}</Text>
      </Pressable>

      {isLoading ? (
        <LoadingView />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : students && students.length > 0 ? (
        groups ? (
          groups.map((group) => (
            <View key={group.key} style={styles.group}>
              <Text style={styles.groupLabel}>
                {group.title} · {group.students.length}
              </Text>
              <View style={styles.list}>
                {group.students.map((student) => (
                  <StudentListItem key={student.id} student={student} onPress={() => openStudent(student)} hideSchedule />
                ))}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.list}>
            {students.map((student) => (
              <StudentListItem
                key={student.id}
                student={student}
                onPress={() => openStudent(student)}
                hideSchedule={scheduleFilter !== 'all'}
              />
            ))}
          </View>
        )
      ) : (
        <EmptyState
          icon="people-outline"
          title="Nenhum aluno encontrado"
          description="Ajuste os filtros ou cadastre um novo aluno."
        />
      )}

      {canCreate ? <FAB onPress={() => router.push(`/(${role})/students/new`)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  schedulesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  schedulesLinkText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  group: {
    gap: spacing.xs,
  },
  groupLabel: {
    fontFamily: fonts.mono,
    color: colors.textMuted,
    fontSize: fontSize.xs,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: tracking.label,
    marginTop: spacing.sm,
  },
  list: {
    gap: 2,
  },
});
