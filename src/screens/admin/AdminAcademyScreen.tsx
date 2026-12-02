import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ListRow } from '@/components/ui/ListRow';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { colors, fontSize, spacing, tracking } from '@/constants/theme';
import { useAdminAcademy, useUpdateAcademy } from '@/hooks/useAdmin';
import { AdminUser } from '@/types';
import { formatDate } from '@/utils/format';

type TabKey = 'owners' | 'trainers' | 'students';

export function AdminAcademyScreen({ academyId }: { academyId: string }) {
  const router = useRouter();
  const { data: academy, isLoading, isError, refetch, isRefetching } = useAdminAcademy(academyId);
  const updateAcademy = useUpdateAcademy(academyId);
  const [tab, setTab] = useState<TabKey>('students');
  const [search, setSearch] = useState('');
  const [confirmToggle, setConfirmToggle] = useState(false);
  const [error, setError] = useState('');

  const people = useMemo(() => {
    if (!academy) return [];
    const list = academy[tab];
    const term = search.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (u) => u.fullName.toLowerCase().includes(term) || u.email.toLowerCase().includes(term) || u.phone.includes(term)
    );
  }, [academy, tab, search]);

  if (isLoading) return <Screen><LoadingView /></Screen>;
  if (isError || !academy) return <Screen><ErrorState onRetry={refetch} /></Screen>;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'students', label: `Alunos (${academy.students.length})` },
    { key: 'trainers', label: `Treinadores (${academy.trainers.length})` },
    { key: 'owners', label: `Donos (${academy.owners.length})` },
  ];

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={20} color={colors.textMuted} />
        <Text style={styles.backLabel}>Academias</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>{academy.name}</Text>
        {academy.status === 'approved' ? (
          <Badge label={academy.isActive ? 'Acesso ativo' : 'Acesso suspenso'} tone={academy.isActive ? 'success' : 'danger'} />
        ) : (
          <Pressable onPress={() => router.push('/(admin)/approvals')} accessibilityRole="link">
            <Badge label={academy.status === 'pending' ? 'Aguardando aprovação' : 'Cadastro recusado'} tone="warning" />
          </Pressable>
        )}
      </View>

      <Card style={styles.infoCard}>
        <Info label="Telefone" value={academy.phone || '—'} />
        <Info label="Endereço" value={academy.address || '—'} />
        <Info label="Cadastrada em" value={formatDate(academy.createdAt)} />
        <Info label="Alunos ativos" value={`${academy.activeStudentCount} de ${academy.studentCount}`} />
      </Card>

      <Button
        label={academy.isActive ? 'Suspender acesso da academia' : 'Reativar acesso da academia'}
        variant={academy.isActive ? 'danger' : 'secondary'}
        onPress={() => setConfirmToggle(true)}
        fullWidth
        style={styles.toggle}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <SegmentedControl options={tabs} value={tab} onChange={(key) => { setTab(key); setSearch(''); }} />
      <TextField label="Buscar" value={search} onChangeText={setSearch} placeholder="Nome, email ou telefone" autoCapitalize="none" />

      <Card style={styles.listCard}>
        {people.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={search ? 'Ninguém encontrado' : 'Ninguém cadastrado aqui'}
            description={search ? 'Confira o termo da busca.' : undefined}
          />
        ) : (
          people.map((person, index) => (
            <View key={person.id} style={index < people.length - 1 ? styles.rowBorder : undefined}>
              <ListRow
                leading={<Avatar name={person.fullName} size={40} />}
                title={person.fullName}
                subtitle={subtitleFor(person)}
                trailing={<StatusBadge person={person} />}
                showChevron
                onPress={() => router.push({ pathname: '/(admin)/users/[id]', params: { id: person.id } })}
              />
            </View>
          ))
        )}
      </Card>

      <ConfirmDialog
        visible={confirmToggle}
        title={academy.isActive ? 'Suspender a academia?' : 'Reativar a academia?'}
        description={
          academy.isActive
            ? 'Donos, treinadores e alunos desta academia não conseguirão entrar no app até você reativar. Nenhum dado é apagado.'
            : 'Todos os usuários ativos desta academia voltam a conseguir entrar.'
        }
        confirmLabel={academy.isActive ? 'Suspender' : 'Reativar'}
        destructive={academy.isActive}
        loading={updateAcademy.isPending}
        onConfirm={async () => {
          setError('');
          try {
            await updateAcademy.mutateAsync({ isActive: !academy.isActive });
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Não foi possível alterar o acesso da academia.');
          }
          setConfirmToggle(false);
        }}
        onCancel={() => setConfirmToggle(false)}
      />
    </Screen>
  );
}

function subtitleFor(person: AdminUser): string {
  const parts = [person.email];
  if (person.role === 'trainer' && person.modalities.length) parts.push(person.modalities.join(', '));
  if (person.phone) parts.push(person.phone);
  return parts.join(' · ');
}

function StatusBadge({ person }: { person: AdminUser }) {
  if (!person.isActive) return <Badge label="Bloqueado" tone="danger" />;
  if (person.role === 'student' && person.studentStatus === 'inactive') return <Badge label="Inativo" tone="neutral" />;
  return null;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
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
  header: {
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '800',
    letterSpacing: tracking.tight,
  },
  infoCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  info: {
    minWidth: 140,
    flexGrow: 1,
    gap: 2,
  },
  infoLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  infoValue: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  toggle: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  error: {
    color: colors.danger,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  listCard: {
    marginTop: spacing.md,
    paddingVertical: 0,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
