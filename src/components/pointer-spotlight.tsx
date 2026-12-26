'use client';

import { useEffect } from 'react';

export type PointerSpotlightProps = {
  /** Qué elementos siguen la posición del mouse. */
  selector?: string;
};

/**
 * Hace que las tarjetas tengan un brillo suave que sigue al mouse.
 * Esto solo avisa dónde está el mouse; el brillo lo dibujan los estilos, con el color del tema.
 * No funciona en pantallas táctiles ni si la persona prefiere menos movimiento.
 * Va una sola vez por página.
 */
export function PointerSpotlight({ selector = '.ui-card' }: PointerSpotlightProps) {
  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
    if (!canHover.matches) return;

    let frame = 0;
    let target: HTMLElement | null = null;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--ui-pointer-x', `${Math.round(x - rect.left)}px`);
      target.style.setProperty('--ui-pointer-y', `${Math.round(y - rect.top)}px`);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      target = (event.target as Element | null)?.closest<HTMLElement>(selector) ?? null;
      if (!target) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [selector]);

  return null;
}
