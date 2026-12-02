import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { deepRgb } from '@/constants/theme';

/**
 * Um único brilho elíptico, difuso, atrás do conteúdo. Feito com boxShadow
 * (sem gradientes nativos) para funcionar igual no iOS, Android e web.
 */
export function AmbientOrb({ position = 'top', style }: { position?: 'top' | 'bottom'; style?: ViewStyle }) {
  return (
    <View pointerEvents="none" style={[styles.wrap, position === 'top' ? styles.top : styles.bottom, style]}>
      <View style={styles.orb} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 0,
  },
  top: { top: -40 },
  bottom: { bottom: -40 },
  orb: {
    width: 280,
    height: 120,
    borderRadius: 140,
    backgroundColor: `rgba(${deepRgb},0.22)`, // mesma cor da sombra: sem borda visível
    boxShadow: `0px 0px 160px 110px rgba(${deepRgb},0.22)`,
    transform: [{ scaleX: 1.4 }],
  },
});
