import type { ElementType } from 'react';
import { cx, withVars, type PolymorphicProps } from '../utils';

/**
 * Una pieza del producto. Todas las piezas son imágenes del mismo tamaño con fondo transparente,
 * así que una encima de otra forman el producto armado.
 * Cuánto se mueve cada una: x/y en %, giro en grados.
 */
export type ExplodedPart = {
  src: string;
  /** Cuánto se aleja cuando el producto está desarmado (p. ej. "-28%"). */
  x: string;
  y: string;
  rotate?: number;
  /** Qué pieza va delante (número mayor = más adelante). */
  z?: number;
  /** Etiqueta que aparece junto a la pieza cuando se separa (y la lee el lector de pantalla). */
  label?: string;
  /** Posición de la etiqueta dentro del lienzo de la pieza (en %). */
  labelX?: string;
  labelY?: string;
};

/**
 * Formas de mostrar el despiece. Hoy solo existe `layers` (piezas que se separan).
 * `sequence` queda reservado para una versión futura por fotogramas; mientras tanto
 * se muestra la imagen fija `poster`.
 */
export type ExplodedSource =
  | { renderer: 'layers'; parts: ExplodedPart[] }
  | {
      renderer: 'sequence';
      /** Nombre de los fotogramas con {i} en lugar del número (p. ej. "/k2/frame-{i}.webp"). */
      frames: string;
      frameCount: number;
      /** Imagen del producto armado: se ve cuando el movimiento está apagado. */
      poster: string;
    };

export type ExplodedProductOwnProps = {
  source: ExplodedSource;
  /** Descripción del producto completo (la leen los lectores de pantalla). */
  label: string;
  /** Proporción del recuadro, p. ej. "1" (cuadrado) o "4 / 5". */
  ratio?: string;
  /** Cargar primero (si está en la portada). */
  priority?: boolean;
};
export type ExplodedProductProps<E extends ElementType = 'div'> = PolymorphicProps<E, ExplodedProductOwnProps>;

/**
 * Producto que se desarma y se vuelve a armar mientras la persona baja por la página.
 *
 * - Si el navegador no lo permite o el movimiento está apagado, se ve el producto armado.
 * - Si lo permite, el producto se queda fijo en pantalla un rato y cada pieza se aleja y regresa.
 * - Se puede ajustar: --ui-exploded-length (cuánto dura), --ui-exploded-ratio (proporción)
 *   y --ui-exploded-top (distancia desde arriba).
 */
export function ExplodedProduct<E extends ElementType = 'div'>({
  as,
  source,
  label,
  ratio,
  priority,
  className,
  style,
  ...rest
}: ExplodedProductProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return (
    <Comp
      className={cx('ui-exploded', className)}
      data-renderer={source.renderer}
      style={withVars({ '--ui-exploded-ratio': ratio }, style)}
      {...rest}
    >
      <figure className="ui-exploded-stage">
        {source.renderer === 'layers' ? (
          <ul className="ui-exploded-parts" role="list">
            {source.parts.map((part, index) => (
              <li
                key={index}
                className="ui-exploded-part"
                style={withVars({
                  '--ui-part-x': part.x,
                  '--ui-part-y': part.y,
                  '--ui-part-rotate': `${part.rotate ?? 0}deg`,
                  '--ui-part-z': part.z,
                  '--ui-part-label-x': part.labelX,
                  '--ui-part-label-y': part.labelY,
                })}
              >
                <img src={part.src} alt="" decoding="async" loading={priority ? 'eager' : 'lazy'} />
                {part.label ? <span className="ui-exploded-label">{part.label}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          // Pendiente: versión por fotogramas.
          <img className="ui-exploded-poster" src={source.poster} alt="" loading={priority ? 'eager' : 'lazy'} />
        )}
        <figcaption className="ui-visually-hidden">{label}</figcaption>
      </figure>
    </Comp>
  );
}
