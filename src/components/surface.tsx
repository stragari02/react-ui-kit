import type { ElementType, ReactNode } from 'react';
import { cx, flag, type PolymorphicProps, type Tone } from '../utils';

/* -------------------------------------------------------------- Badge */

export type BadgeOwnProps = {
  variant?: 'solid' | 'soft' | 'outline';
  tone?: Tone;
  /** Punto de estado antes del texto. */
  dot?: boolean;
};
export type BadgeProps<E extends ElementType = 'span'> = PolymorphicProps<E, BadgeOwnProps>;

export function Badge<E extends ElementType = 'span'>({ as, variant, tone, dot, className, ...rest }: BadgeProps<E>) {
  const Comp: ElementType = as ?? 'span';
  return <Comp className={cx('ui-badge', className)} data-variant={variant} data-tone={tone} data-dot={flag(dot)} {...rest} />;
}

/* --------------------------------------------------------------- Card */

export type CardOwnProps = {
  /** solid = fondo del tema; glass = fondo translúcido tipo vidrio. */
  variant?: 'solid' | 'glass' | 'outline' | 'glow';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Se levanta un poco al pasar el mouse. */
  interactive?: boolean;
};
export type CardProps<E extends ElementType = 'div'> = PolymorphicProps<E, CardOwnProps>;

/**
 * Tarjeta. Se acomoda según su propio ancho. Se puede ajustar: --ui-card-bg, --ui-card-border-color,
 * --ui-card-radius, --ui-card-pad, --ui-card-shadow y --ui-card-blur.
 */
export function Card<E extends ElementType = 'div'>({ as, variant, padding, interactive, className, ...rest }: CardProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return (
    <Comp
      className={cx('ui-card', className)}
      data-variant={variant}
      data-padding={padding}
      data-interactive={flag(interactive)}
      {...rest}
    />
  );
}

function makeSlot<D extends ElementType>(slotClass: string, defaultAs: D, displayName: string) {
  function Slot<E extends ElementType = D>({ as, className, ...rest }: PolymorphicProps<E>) {
    const Comp: ElementType = as ?? defaultAs;
    return <Comp className={cx(slotClass, className)} {...rest} />;
  }
  Slot.displayName = displayName;
  return Slot;
}

export const CardMedia = makeSlot('ui-card-media', 'div', 'Card.Media');
export const CardBody = makeSlot('ui-card-body', 'div', 'Card.Body');
export const CardFooter = makeSlot('ui-card-footer', 'div', 'Card.Footer');

Card.Media = CardMedia;
Card.Body = CardBody;
Card.Footer = CardFooter;

/* ----------------------------------------------------------- DataList */

export type DataListItem = { label: ReactNode; value: ReactNode };
export type DataListProps<E extends ElementType = 'dl'> = PolymorphicProps<E, { items: DataListItem[] }>;

/** Lista de dato y valor (especificaciones, horarios, precios). */
export function DataList<E extends ElementType = 'dl'>({ as, items, className, ...rest }: DataListProps<E>) {
  const Comp: ElementType = as ?? 'dl';
  return (
    <Comp className={cx('ui-datalist', className)} {...rest}>
      {items.map((item, index) => (
        <div className="ui-datalist-row" key={index}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </Comp>
  );
}

/* -------------------------------------------------------------- Frame */

export type FrameOwnProps = {
  /** Proporción del marco; reserva el espacio para que la página no salte al cargar. */
  ratio?: '1/1' | '4/3' | '3/2' | '16/9' | '3/4';
};
export type FrameProps<E extends ElementType = 'div'> = PolymorphicProps<E, FrameOwnProps>;

/**
 * Marco para imágenes con una proporción fija. Si está vacío, muestra un recuadro de adorno
 * (útil para demos sin fotos).
 */
export function Frame<E extends ElementType = 'div'>({ as, ratio, className, ...rest }: FrameProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx('ui-frame', className)} data-ratio={ratio} {...rest} />;
}
