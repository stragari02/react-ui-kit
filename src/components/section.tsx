import type { ElementType, ReactNode } from 'react';
import { cx, flag, type PolymorphicProps } from '../utils';
import type { ContainerSize } from './layout';

export type SectionLayout = 'stack' | 'centered' | 'split' | 'split-reverse' | 'banner';
export type SectionTone = 'plain' | 'elevated' | 'gradient' | 'pattern';
export type SectionSize = 'sm' | 'md' | 'lg' | 'screen';

export type SectionOwnProps = {
  /** Cómo se acomodan las partes: encabezado, contenido, imagen y botones. */
  layout?: SectionLayout;
  /** Fondo de la sección (con los colores del tema). */
  tone?: SectionTone;
  /** Espacio arriba y abajo. */
  size?: SectionSize;
  /** Ancho máximo del contenido. */
  container?: ContainerSize;
  /** Aparece suavemente al llegar a ella (salvo que el movimiento esté apagado). */
  reveal?: boolean;
  children?: ReactNode;
};
export type SectionProps<E extends ElementType = 'section'> = PolymorphicProps<E, SectionOwnProps>;

/**
 * Sección de página. Se arma con las partes que hagan falta, en el orden que se quiera;
 * los estilos se encargan de acomodarlas según el espacio disponible.
 */
export function Section<E extends ElementType = 'section'>({
  as,
  layout,
  tone,
  size,
  container,
  reveal,
  className,
  children,
  ...rest
}: SectionProps<E>) {
  const Comp: ElementType = as ?? 'section';
  return (
    <Comp className={cx('ui-section', className)} data-layout={layout} data-tone={tone} data-size={size} {...rest}>
      <div className="ui-section-inner" data-container={container} data-reveal={flag(reveal)}>
        {children}
      </div>
    </Comp>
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

/** Encabezado de sección (eyebrow, título, intro). */
export const SectionHeader = makeSlot('ui-section-header', 'header', 'Section.Header');
/** Contenido principal. */
export const SectionBody = makeSlot('ui-section-body', 'div', 'Section.Body');
/** Imagen o elemento visual. */
export const SectionMedia = makeSlot('ui-section-media', 'div', 'Section.Media');
/** Grupo de botones. */
export const SectionActions = makeSlot('ui-section-actions', 'div', 'Section.Actions');

Section.Header = SectionHeader;
Section.Body = SectionBody;
Section.Media = SectionMedia;
Section.Actions = SectionActions;
