'use client';

import type { MouseEvent, ReactNode } from 'react';
import { cx } from '../utils';

export type NavbarMenuProps = {
  /** id único del menú. */
  id: string;
  /** Texto del botón que abre el menú en móvil (traducido). */
  toggleLabel: string;
  /** Nombre del menú para lectores de pantalla. */
  label: string;
  className?: string;
  children?: ReactNode;
};

/** Cierra el menú al tocar un enlace (por ejemplo, uno que baja a otra sección). */
function closeOnLink(event: MouseEvent<HTMLElement>) {
  const nav = event.currentTarget;
  if (!(event.target as Element).closest('a')) return;
  if (nav.matches(':popover-open')) nav.hidePopover();
}

/**
 * Menú del celular: un botón que abre la lista de enlaces. Se cierra con Esc, tocando afuera
 * o al tocar un enlace. En pantallas grandes los enlaces se ven siempre y esto no hace nada.
 */
export function NavbarMenu({ id, toggleLabel, label, className, children }: NavbarMenuProps) {
  return (
    <>
      <button type="button" className="ui-navbar-toggle" popoverTarget={id} aria-controls={id}>
        <span className="ui-navbar-toggle-icon" aria-hidden="true" />
        <span>{toggleLabel}</span>
      </button>
      <nav id={id} popover="auto" aria-label={label} className={cx('ui-navbar-menu', className)} onClick={closeOnLink}>
        <ul className="ui-navbar-links" role="list">
          {children}
        </ul>
      </nav>
    </>
  );
}
