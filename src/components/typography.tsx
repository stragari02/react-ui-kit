import type { ElementType } from 'react';
import { cx, type PolymorphicProps } from '../utils';

/* ------------------------------------------------------------ Heading */

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | '4xl' | '3xl' | '2xl' | 'xl' | 'lg';

const defaultSize: Record<HeadingLevel, HeadingSize> = {
  1: '4xl',
  2: '3xl',
  3: '2xl',
  4: 'xl',
  5: 'lg',
  6: 'lg',
};

export type HeadingOwnProps = {
  /** Nivel del título (h1–h6). El tamaño en pantalla se elige aparte con `size`. */
  level?: HeadingLevel;
  size?: HeadingSize;
  variant?: 'default' | 'gradient';
  align?: 'start' | 'center' | 'end';
};
export type HeadingProps<E extends ElementType = 'h2'> = PolymorphicProps<E, HeadingOwnProps>;

export function Heading<E extends ElementType = 'h2'>({
  as,
  level = 2,
  size,
  variant,
  align,
  className,
  ...rest
}: HeadingProps<E>) {
  const Comp: ElementType = as ?? (`h${level}` as ElementType);
  return (
    <Comp
      className={cx('ui-heading', className)}
      data-size={size ?? defaultSize[level]}
      data-variant={variant}
      data-align={align}
      {...rest}
    />
  );
}

/* --------------------------------------------------------------- Text */

export type TextOwnProps = {
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
  tone?: 'default' | 'muted' | 'primary' | 'accent';
  /** body = párrafo; lead = introducción grande; eyebrow = etiqueta sobre títulos; mono = datos y precios. */
  variant?: 'body' | 'lead' | 'eyebrow' | 'mono';
  align?: 'start' | 'center' | 'end';
};
export type TextProps<E extends ElementType = 'p'> = PolymorphicProps<E, TextOwnProps>;

export function Text<E extends ElementType = 'p'>({ as, size, tone, variant, align, className, ...rest }: TextProps<E>) {
  const Comp: ElementType = as ?? 'p';
  return (
    <Comp
      className={cx('ui-text', className)}
      data-size={size}
      data-tone={tone}
      data-variant={variant}
      data-align={align}
      {...rest}
    />
  );
}
