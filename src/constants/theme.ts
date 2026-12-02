import { Platform } from 'react-native';

/**
 * Pelea Hub — Dark Luxury, preto com detalhes em vermelho
 * Preto dominante; o vermelho aparece só em poucos pontos: botão principal,
 * aba ativa, filtro ativo, notificações e links. Cards sem borda, elevados
 * por sombra + brilho interno no topo.
 *
 * Para trocar o vermelho, altere só o bloco ACCENT.
 */

// ACCENT ────────────────────────────────────────────────
const ACCENT = '#c9302c';
const ACCENT_BRIGHT = '#e2443f';
const ACCENT_DEEP = '#5a1212';
const ACCENT_RGB = '201,48,44';
const DEEP_RGB = '90,18,18';
// ────────────────────────────────────────────────────────

export const colors = {
  // superfícies (preto neutro)
  background: '#0a0a0a',
  surface: '#151515', // cards e painéis
  surfaceAlt: '#0f0f0f', // áreas rebaixadas: inputs, trilhos, placeholders
  surfaceRaised: '#1e1e1e', // segmento ativo, pressionado
  surfaceAccent: '#151515', // card em destaque (mesmo preto; destaque vem do contorno)
  tabBar: '#0d0d0d',

  // bordas (quase invisíveis — a elevação vem da sombra)
  border: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.12)',
  borderHover: 'rgba(255,255,255,0.24)',

  // vermelho (só em detalhes)
  primary: ACCENT,
  primaryBright: ACCENT_BRIGHT,
  primaryDeep: ACCENT_DEEP,
  primaryBorder: `rgba(${ACCENT_RGB},0.65)`,
  primarySoftBorder: `rgba(${ACCENT_RGB},0.30)`,
  primaryGlow: `rgba(${ACCENT_RGB},0.20)`,
  primaryMuted: `rgba(${ACCENT_RGB},0.10)`,

  // texto
  text: '#f2f0ed',
  textDim: '#4d4a47', // palavras de apoio em títulos (mesmo peso, só mais escuras)
  textMuted: '#8d8883', // corpo
  textFaint: '#55514d', // legendas, metadados
  onPrimary: '#ffffff',

  // estados
  success: '#3fa465',
  successMuted: 'rgba(63,164,101,0.10)',
  successBorder: 'rgba(63,164,101,0.30)',
  warning: '#d6a24a',
  warningMuted: 'rgba(214,162,74,0.10)',
  warningBorder: 'rgba(214,162,74,0.30)',
  danger: '#ff6b5e',
  dangerMuted: 'rgba(255,107,94,0.10)',
  dangerBorder: 'rgba(255,107,94,0.38)',
  info: '#8a9bb3',
  infoMuted: 'rgba(138,155,179,0.10)',
  infoBorder: 'rgba(138,155,179,0.35)',

  white: '#FFFFFF',
};

export const accentRgb = ACCENT_RGB;
export const deepRgb = DEEP_RGB;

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
  card: 'inset 0px 1px 0px rgba(255,255,255,0.07), 0px 4px 24px rgba(0,0,0,0.5)',
  cardPressed: 'inset 0px 1px 0px rgba(255,255,255,0.09), 0px 8px 32px rgba(0,0,0,0.6)',
  cardFeatured: `inset 0px 1px 0px rgba(255,255,255,0.10), 0px 4px 24px rgba(0,0,0,0.5), 0px 0px 0px 1px rgba(${ACCENT_RGB},0.35), 0px 0px 28px rgba(${ACCENT_RGB},0.08)`,
  raised: 'inset 0px 1px 0px rgba(255,255,255,0.07), 0px 2px 8px rgba(0,0,0,0.45)',
  glow: `0px 0px 6px rgba(${ACCENT_RGB},0.35), 0px 0px 18px rgba(${ACCENT_RGB},0.14)`,
  glowStrong: `0px 0px 10px rgba(${ACCENT_RGB},0.70), 0px 0px 28px rgba(${ACCENT_RGB},0.36), 0px 0px 56px rgba(${ACCENT_RGB},0.16)`,
  dialog: 'inset 0px 1px 0px rgba(255,255,255,0.08), 0px 24px 64px rgba(0,0,0,0.75)',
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
