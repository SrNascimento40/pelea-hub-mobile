import React from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AmbientOrb } from '@/components/ui/AmbientOrb';
import { colors, spacing } from '@/constants/theme';

// react-native-web's RefreshControl renders a full-screen overlay that swallows
// all pointer events, so pull-to-refresh is native-only.
const SUPPORTS_REFRESH_CONTROL = Platform.OS !== 'web';

// No navegador o conteúdo fica centralizado numa coluna legível.
const MAX_CONTENT_WIDTH = 720;

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  contentStyle?: ViewStyle;
  /** Brilho ambiente âmbar atrás do topo (login, telas de entrada). */
  orb?: boolean;
}

export function Screen({ children, scroll = true, padded = true, onRefresh, refreshing, contentStyle, orb }: ScreenProps) {
  const content = <View style={[styles.column, padded && styles.padded, contentStyle]}>{children}</View>;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {orb ? <AmbientOrb /> : null}
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh && SUPPORTS_REFRESH_CONTROL ? (
              <RefreshControl
                refreshing={!!refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
                colors={[colors.primary]}
                progressBackgroundColor={colors.surface}
              />
            ) : undefined
          }
        >
          {content}
        </ScrollView>
      ) : (
        <View style={styles.flex}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxxl,
  },
  column: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  padded: {
    paddingHorizontal: 20,
    paddingTop: spacing.lg,
  },
});
