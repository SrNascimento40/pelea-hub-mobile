import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingView } from '@/components/ui/LoadingView';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { colors, fontSize, spacing } from '@/constants/theme';
import { useAdminAcademies } from '@/hooks/useAdmin';
import { useAuth } from '@/hooks/useAuth';
import { formatDate } from '@/utils/format';

export function AdminAcademiesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: academies, isLoading, isError, refetch, isRefetching } = useAdminAcademies();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!academies) return [];
    if (!term) return academies;
    return academies.filter(
      (a) => a.name.toLowerCase().includes(term) || a.ownerNames.some((n) => n.toLowerCase().includes(term))
    );
  }, [academies, search]);

  const totals = useMemo(() => {
    const list = academies ?? [];
    return {
      academies: list.length,
      active: list.filter((a) => a.isActive).length,
      students: list.reduce((sum, a) => sum + a.activeStudentCount, 0),
    };
  }, [academies]);

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <View style={styles.header}>
        <View style={styles.flex1}>
          <Text style={styles.eyebrow}>Painel de suporte</Text>
          <Text style={styles.title}>Academias</Text>
          {user ? <Text style={styles.subtitle}>{user.fullName} · {user.email}</Text> : null}
        </View>
        <Pressable onPress={() => router.push('/logout')} style={styles.logout} hitSlop={8} accessibilityRole="button">
          <Ionicons name="log-out-outline" size={20} color={colors.text} />
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      </View>

      {academies ? (
        <View style={styles.stats}>
          <Stat label="Academias" value={totals.academies} />
          <Stat label="Com acesso ativo" value={totals.active} />
          <Stat label="Alunos ativos" value={totals.students} />
        </View>
      ) : null}

      <Button label="Nova academia" onPress={() => router.push('/(admin)/academies/new')} fullWidth style={styles.newButton} />
      <TextField label="Buscar" value={search} onChangeText={setSearch} placeholder="Nome da academia ou do dono" autoCapitalize="none" />

      {isLoading ? <LoadingView /> : null}
      {isError ? <ErrorState onRetry={refetch} /> : null}
      {academies && filtered.length === 0 ? (
        <EmptyState
          icon="business-outline"
          title={search ? 'Nenhuma academia encontrada' : 'Nenhuma academia cadastrada'}
          description={search ? 'Confira o nome digitado.' : 'Cadastre a primeira academia com o botão acima.'}
        />
      ) : null}

      <View style={styles.list}>
        {filtered.map((academy) => (
          <Pressable
            key={academy.id}
            onPress={() => router.push({ pathname: '/(admin)/academies/[id]', params: { id: academy.id } })}
            accessibilityRole="button"
          >
            <Card style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>{academy.name}</Text>
                <Badge label={academy.isActive ? 'Ativa' : 'Suspensa'} tone={academy.isActive ? 'success' : 'danger'} />
              </View>
              <Text style={styles.meta} numberOfLines={1}>
                {academy.ownerNames.length ? `Dono: ${academy.ownerNames.join(', ')}` : 'Sem dono cadastrado'}
              </Text>
              <View style={styles.counts}>
                <Count icon="person-outline" label={`${academy.trainerCount} ${academy.trainerCount === 1 ? 'treinador' : 'treinadores'}`} />
                <Count icon="people-outline" label={`${academy.activeStudentCount} de ${academy.studentCount} alunos ativos`} />
                <Count icon="calendar-outline" label={`Desde ${formatDate(academy.createdAt)}`} />
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Count({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.count}>
      <Ionicons name={icon} size={14} color={colors.textMuted} />
      <Text style={styles.countText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  flex1: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    color: colors.info,
    fontSize: fontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    color: colors.text,
    fontSize: fontSize.xxl,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutText: {
    color: colors.text,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  statValue: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
  newButton: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  card: {
    gap: spacing.xs,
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
    fontSize: fontSize.sm,
  },
  counts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  count: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  countText: {
    color: colors.textMuted,
    fontSize: fontSize.xs,
  },
});
