import type { ElementType, ReactNode } from 'react';
import type { ColorMode, MotionLevel, ThemeName } from '../tokens';
import { cx, type PolymorphicProps } from '../utils';

export type ThemeSettings = {
  theme: ThemeName;
  mode?: ColorMode;
  motion?: MotionLevel;
};

/**
 * Atributos que activan un tema. Se ponen en <html> para que la página cargue ya con su estilo:
 *   <html {...themeAttributes(config.theme)}>
 */
export function themeAttributes({ theme, mode = 'system', motion = 'full' }: ThemeSettings) {
  return {
    'data-theme': theme,
    'data-mode': mode,
    'data-motion': motion,
  } as const;
}

export type ThemeProviderProps<E extends ElementType = 'div'> = PolymorphicProps<E, ThemeSettings & { children?: ReactNode }>;

/**
 * Aplica un tema solo a una parte de la página. Para cambiar de tema basta con cambiar `theme`;
 * los componentes no se tocan. Se puede usar uno dentro de otro (como en la página /themes).
 */
export function ThemeProvider<E extends ElementType = 'div'>({
  as,
  theme,
  mode,
  motion,
  className,
  ...rest
}: ThemeProviderProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx('ui-theme', className)} {...themeAttributes({ theme, mode, motion })} {...rest} />;
}
