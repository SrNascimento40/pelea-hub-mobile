import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'sm';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

/**
 * Botões nunca são preenchidos com o acento: fundo escuro + borda.
 * O primário tem borda âmbar e um brilho sempre visível.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  disabled,
  fullWidth,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const fg = textColor[variant];
  // setas de avanço vão depois do texto; demais ícones, antes
  const trailingIcon = icon === 'arrow-forward' || icon === 'chevron-forward';
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        size === 'sm' && styles.sm,
        variantStyles[variant],
        pressed && !isDisabled && pressedStyles[variant],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'danger' ? colors.danger : colors.primary} />
      ) : (
        <View style={styles.inner}>
          {icon && !trailingIcon ? <Ionicons name={icon} size={size === 'sm' ? 15 : 17} color={fg} /> : null}
          <Text style={[styles.label, size === 'sm' && styles.labelSm, { color: fg }]}>{label}</Text>
          {icon && trailingIcon ? <Ionicons name={icon} size={size === 'sm' ? 14 : 16} color={fg} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  sm: {
    minHeight: 36,
    paddingVertical: spacing.sm,
    paddingHorizontal: 18,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.sans,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  labelSm: {
    fontSize: fontSize.sm,
  },
});

const variantStyles: Record<Variant, ViewStyle> = {
  primary: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    boxShadow: shadows.glow,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
  },
  danger: {
    backgroundColor: colors.surface,
    borderColor: 'rgba(184,60,56,0.55)',
  },
};

const pressedStyles: Record<Variant, ViewStyle> = {
  primary: { borderColor: colors.primaryBright, boxShadow: shadows.glowStrong, transform: [{ translateY: 1 }] },
  secondary: { borderColor: 'rgba(255,248,230,0.28)', backgroundColor: colors.surfaceRaised },
  ghost: { opacity: 0.6 },
  danger: { borderColor: colors.danger, backgroundColor: colors.dangerMuted },
};

const textColor: Record<Variant, string> = {
  primary: colors.text,
  secondary: colors.text,
  ghost: colors.primary,
  danger: colors.danger,
};
