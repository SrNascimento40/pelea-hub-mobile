import { Platform } from 'react-native';
import { colors } from '@/constants/theme';

const GRAIN_SVG =
  "data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";

const CSS = `
html, body, #root { background: ${colors.background}; }
/* Trava a página: só as listas rolam, a barra de menu fica sempre visível.
   100dvh = altura visível de verdade no celular (sem a área atrás da barra do navegador). */
html, body { height: 100%; overflow: hidden; overscroll-behavior: none; }
body { position: fixed; inset: 0; width: 100%; }
#root { height: 100%; height: 100dvh; max-height: 100dvh; overflow: hidden; }
body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
body::before {
  content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 9999;
  opacity: 0.04; mix-blend-mode: overlay; background-size: 128px;
  background-image: url("${GRAIN_SVG}");
}
::selection { background: ${colors.primaryGlow}; color: ${colors.text}; }
* { scrollbar-width: thin; scrollbar-color: ${colors.border} transparent; }
input:-webkit-autofill { -webkit-text-fill-color: ${colors.text}; transition: background-color 9999s ease-out; }
`;

/**
 * Só no navegador: carrega Inter + JetBrains Mono e aplica a textura de grão.
 * No celular as fontes do sistema são usadas (sem dependência extra).
 */
export function installWebTheme() {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  if (document.getElementById('pelea-web-theme')) return;

  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href =
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap';
  document.head.appendChild(fonts);

  const style = document.createElement('style');
  style.id = 'pelea-web-theme';
  style.textContent = CSS;
  document.head.appendChild(style);

  // safe-area (notch / barra de gestos) disponível para a barra de menu
  const viewport = document.querySelector('meta[name="viewport"]');
  viewport?.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');

  const meta = document.querySelector('meta[name="theme-color"]') ?? document.createElement('meta');
  meta.setAttribute('name', 'theme-color');
  meta.setAttribute('content', colors.background);
  document.head.appendChild(meta);
}
