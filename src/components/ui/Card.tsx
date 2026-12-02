import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, shadows } from '@/constants/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  /** Destaque com contorno vermelho fino (fundo continua preto). */
  featured?: boolean;
  style?: ViewStyle | ViewStyle[];
}

/** Card sem borda: a elevação vem do contraste de fundo + brilho interno no topo. */
export function Card({ children, onPress, featured, style }: CardProps) {
  const base = [styles.card, featured && styles.featured];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [...base, pressed && styles.pressed, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[...base, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 20,
    boxShadow: shadows.card,
  },
  featured: {
    backgroundColor: colors.surfaceAccent,
    boxShadow: shadows.cardFeatured,
  },
  pressed: {
    boxShadow: shadows.cardPressed,
    backgroundColor: colors.surfaceRaised,
  },
});
