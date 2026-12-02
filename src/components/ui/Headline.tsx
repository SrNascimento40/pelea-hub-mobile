import React from 'react';
import { StyleSheet, Text, TextStyle } from 'react-native';
import { colors, fonts, fontSize, tracking } from '@/constants/theme';

interface HeadlineProps {
  /** Palavras de apoio — mesmo peso, cor apagada. */
  dim?: string;
  /** Palavras-chave — branco quente. */
  bright: string;
  size?: number;
  style?: TextStyle;
}

/** Contraste por COR, não por peso: tudo em 700–800, o apoio fica quase invisível. */
export function Headline({ dim, bright, size = fontSize.xxl, style }: HeadlineProps) {
  return (
    <Text
      accessibilityRole="header"
      style={[styles.base, { fontSize: size, lineHeight: Math.round(size * 1.12) }, style]}
    >
      {dim ? <Text style={styles.dim}>{dim} </Text> : null}
      <Text style={styles.bright}>{bright}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    fontFamily: fonts.sans,
    fontWeight: '800',
    letterSpacing: tracking.tight,
  },
  dim: { color: colors.textDim },
  bright: { color: colors.text },
});
