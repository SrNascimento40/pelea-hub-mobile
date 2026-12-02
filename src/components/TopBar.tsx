import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Headline } from '@/components/ui/Headline';
import { colors, fonts, radius, shadows, spacing, tracking } from '@/constants/theme';
import { useUnreadCount } from '@/hooks/useNotifications';

interface TopBarProps {
  title: string;
  subtitle?: string;
  notificationsHref: string;
}

/** "Olá, João" → "Olá," apagado + "João" em destaque. Outros títulos ficam inteiros em destaque. */
function splitTitle(title: string): { dim?: string; bright: string } {
  const m = title.match(/^(Olá,)\s+(.+)$/);
  if (m) return { dim: m[1], bright: m[2] };
  const meu = title.match(/^(Meu|Minha)\s+(.+)$/);
  if (meu) return { dim: meu[1], bright: meu[2] };
  return { bright: title };
}

export function TopBar({ title, subtitle, notificationsHref }: TopBarProps) {
  const router = useRouter();
  const { data: unread } = useUnreadCount();
  const parts = splitTitle(title);
  const hasUnread = !!unread && unread > 0;

  return (
    <View style={styles.container}>
      <View style={styles.texts}>
        {subtitle ? <Text style={styles.eyebrow}>[{subtitle}]</Text> : null}
        <Headline dim={parts.dim} bright={parts.bright} />
      </View>
      <Pressable
        onPress={() => router.push(notificationsHref)}
        accessibilityRole="button"
        accessibilityLabel={hasUnread ? `Notificações, ${unread} não lidas` : 'Notificações'}
        style={({ pressed }) => [styles.bell, pressed && styles.bellPressed]}
      >
        <Ionicons name="notifications-outline" size={19} color={colors.text} />
        {hasUnread ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
          </View>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  texts: {
    flex: 1,
    gap: 6,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    color: colors.textFaint,
    fontSize: 12,
    letterSpacing: tracking.label,
  },
  bell: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.raised,
  },
  bellPressed: {
    backgroundColor: colors.surfaceRaised,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: fonts.mono,
    color: colors.onPrimary,
    fontSize: 9,
    fontWeight: '700',
  },
});
