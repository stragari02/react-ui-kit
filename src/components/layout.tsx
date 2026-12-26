import type { ElementType } from 'react';
import { cx, flag, withVars, type PolymorphicProps, type Space } from '../utils';

/* ---------------------------------------------------------------- Box */

/** Caja vacía, sin estilos propios. */
export type BoxProps<E extends ElementType = 'div'> = PolymorphicProps<E>;

export function Box<E extends ElementType = 'div'>({ as, ...rest }: BoxProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp {...rest} />;
}

/* ---------------------------------------------------------- Container */

export type ContainerSize = 'narrow' | 'default' | 'wide' | 'full';

export type ContainerProps<E extends ElementType = 'div'> = PolymorphicProps<E, { size?: ContainerSize }>;

/** Centra el contenido y limita su ancho. */
export function Container<E extends ElementType = 'div'>({ as, size, className, ...rest }: ContainerProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx('ui-container', className)} data-size={size} {...rest} />;
}

/* -------------------------------------------------------------- Stack */

export type StackOwnProps = {
  gap?: Space;
  direction?: 'column' | 'row';
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
};
export type StackProps<E extends ElementType = 'div'> = PolymorphicProps<E, StackOwnProps>;

/** Pone elementos uno tras otro (en fila o columna) con espacio entre ellos. */
export function Stack<E extends ElementType = 'div'>({
  as,
  gap,
  direction,
  align,
  justify,
  wrap,
  className,
  ...rest
}: StackProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return (
    <Comp
      className={cx('ui-stack', className)}
      data-gap={gap}
      data-direction={direction}
      data-align={align}
      data-justify={justify}
      data-wrap={flag(wrap)}
      {...rest}
    />
  );
}

/* --------------------------------------------------------------- Grid */

export type GridOwnProps = {
  /** Ancho mínimo de cada celda (p. ej. "16rem"). */
  min?: string;
  /** Máximo de columnas cuando sobra espacio (1–6). */
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: Space;
};
export type GridProps<E extends ElementType = 'div'> = PolymorphicProps<E, GridOwnProps>;

/** Cuadrícula que pone tantas columnas como entren según el ancho de la pantalla. */
export function Grid<E extends ElementType = 'div'>({ as, min, columns, gap, className, style, ...rest }: GridProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return (
    <Comp
      className={cx('ui-grid', className)}
      data-columns={columns}
      data-gap={gap}
      style={withVars({ '--ui-grid-min': min }, style)}
      {...rest}
    />
  );
}
