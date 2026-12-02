import { Platform } from 'react-native';

/**
 * Pelea Hub — Dark Luxury
 * Preto quente, acento âmbar cirúrgico (bordas, labels, números), cards sem borda
 * elevados por sombra + brilho interno no topo. Ver DESIGN.md do projeto.
 *
 * Para trocar o acento (ex.: carmim), altere só o bloco ACCENT.
 */

// ACCENT ────────────────────────────────────────────────
const ACCENT = '#d4a03c';
const ACCENT_BRIGHT = '#e8b84e';
const ACCENT_RGB = '212,160,60';
// ────────────────────────────────────────────────────────

export const colors = {
  // superfícies
  background: '#0a0907',
  surface: '#161412', // cards e painéis
  surfaceAlt: '#100f0d', // áreas rebaixadas: inputs, trilhos, placeholders
  surfaceRaised: '#1c1a17', // segmento ativo, hover
  tabBar: '#0d0c0a',

  // bordas (quase invisíveis — a elevação vem da sombra)
  border: 'rgba(255,248,230,0.07)',
  borderStrong: 'rgba(255,248,230,0.13)',

  // acento
  primary: ACCENT,
  primaryBright: ACCENT_BRIGHT,
  primaryBorder: `rgba(${ACCENT_RGB},0.55)`,
  primaryGlow: `rgba(${ACCENT_RGB},0.18)`,
  primaryMuted: `rgba(${ACCENT_RGB},0.08)`,

  // texto
  text: '#f0ebe0',
  textDim: '#5a544a', // palavras de apoio em títulos (mesmo peso, só mais escuras)
  textMuted: '#8a8070', // corpo
  textFaint: '#524c42', // legendas, metadados

  // estados (dessaturados para não brigar com o acento)
  success: '#3d9e5c',
  successMuted: 'rgba(61,158,92,0.10)',
  warning: '#c98a2b',
  warningMuted: 'rgba(201,138,43,0.10)',
  danger: '#b83c38',
  dangerMuted: 'rgba(184,60,56,0.10)',
  info: '#7d93ad',
  infoMuted: 'rgba(125,147,173,0.10)',

  white: '#FFFFFF',
  onPrimary: '#0a0907', // texto sobre um ponto pequeno de acento (contadores)
};

export const accentRgb = ACCENT_RGB;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 10, // botões e inputs
  lg: 16, // cards
  xl: 20, // painéis grandes
  pill: 999,
};

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  display: 40,
};

export const fonts = {
  sans: Platform.select({
    web: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
    default: undefined, // fonte do sistema (SF / Roboto)
  }),
  mono: Platform.select({
    web: "'JetBrains Mono', ui-monospace, Menlo, monospace",
    ios: 'Menlo',
    default: 'monospace',
  }) as string,
};

export const tracking = {
  tight: -0.6, // títulos grandes
  snug: -0.3, // títulos de card
  label: 0.6, // labels mono
};

/** Elevação sem borda: brilho de 1px no topo + sombra suave. */
export const shadows = {
  card: 'inset 0px 1px 0px rgba(255,248,230,0.08), 0px 4px 24px rgba(0,0,0,0.45)',
  cardPressed: 'inset 0px 1px 0px rgba(255,248,230,0.10), 0px 8px 32px rgba(0,0,0,0.55)',
  cardFeatured: `inset 0px 1px 0px rgba(255,248,230,0.10), 0px 4px 24px rgba(0,0,0,0.45), 0px 0px 0px 1px rgba(${ACCENT_RGB},0.55), 0px 0px 30px rgba(${ACCENT_RGB},0.12)`,
  raised: 'inset 0px 1px 0px rgba(255,248,230,0.08), 0px 2px 8px rgba(0,0,0,0.4)',
  glow: `0px 0px 8px rgba(${ACCENT_RGB},0.45), 0px 0px 20px rgba(${ACCENT_RGB},0.20), 0px 0px 40px rgba(${ACCENT_RGB},0.08)`,
  glowStrong: `0px 0px 10px rgba(${ACCENT_RGB},0.70), 0px 0px 28px rgba(${ACCENT_RGB},0.35), 0px 0px 52px rgba(${ACCENT_RGB},0.14)`,
  dialog: 'inset 0px 1px 0px rgba(255,248,230,0.08), 0px 24px 64px rgba(0,0,0,0.7)',
};

export const roleLabels: Record<string, string> = {
  owner: 'Dono',
  trainer: 'Treinador',
  student: 'Aluno',
  admin: 'Suporte',
};

export const statusColors = {
  active: colors.success,
  inactive: colors.textFaint,
  paid: colors.success,
  pending: colors.warning,
  overdue: colors.danger,
};
