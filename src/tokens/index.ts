import tokens from './tokens.json';

/** Temas disponibles. Cada uno tiene su archivo en `themes/`. */
export const themeNames = ['neon-grid', 'aurora-glass', 'solar-mono', 'graphite', 'graphite-sand', 'eclipse', 'atlas', 'cobre'] as const;
export type ThemeName = (typeof themeNames)[number];

export const colorModes = ['light', 'dark', 'system'] as const;
export type ColorMode = (typeof colorModes)[number];

export const motionLevels = ['full', 'lite', 'static'] as const;
export type MotionLevel = (typeof motionLevels)[number];

export type Tokens = typeof tokens;
export type ThemeTokens = Tokens['themes'][ThemeName];
export type ColorTokenName = keyof ThemeTokens['dark'];

export { tokens };

/** Da un color de un tema para usarlo fuera de los estilos (por ejemplo, en un correo). */
export function themeColor(theme: ThemeName, mode: 'light' | 'dark', name: ColorTokenName): string {
  return tokens.themes[theme][mode][name];
}

/** Nombre de la variable de estilo de un color (p. ej. --ui-color-primary). */
export function cssVar(name: ColorTokenName): `--ui-color-${ColorTokenName}` {
  return `--ui-color-${name}`;
}
