import type { ElementType, ReactNode } from 'react';
import { cx, flag, type PolymorphicProps } from '../utils';
import { NavbarMenu } from './navbar-menu';

export { NavbarMenu, type NavbarMenuProps } from './navbar-menu';

/* ------------------------------------------------------------- Navbar */

export type NavbarOwnProps = {
  /** floating = barra redondeada que flota separada del borde. */
  variant?: 'solid' | 'glass' | 'transparent' | 'floating';
  sticky?: boolean;
  children?: ReactNode;
};
export type NavbarProps<E extends ElementType = 'header'> = PolymorphicProps<E, NavbarOwnProps>;

/**
 * Barra de menú. En pantallas angostas los enlaces se esconden detrás de un botón;
 * en pantallas anchas se ven en línea.
 */
export function Navbar<E extends ElementType = 'header'>({ as, variant, sticky, className, children, ...rest }: NavbarProps<E>) {
  const Comp: ElementType = as ?? 'header';
  return (
    <Comp className={cx('ui-navbar', className)} data-variant={variant} data-sticky={flag(sticky)} {...rest}>
      <div className="ui-navbar-inner">{children}</div>
    </Comp>
  );
}

export type NavbarBrandProps<E extends ElementType = 'a'> = PolymorphicProps<E>;

export function NavbarBrand<E extends ElementType = 'a'>({ as, className, ...rest }: NavbarBrandProps<E>) {
  const Comp: ElementType = as ?? 'a';
  return <Comp className={cx('ui-navbar-brand', className)} {...rest} />;
}

export type NavbarLinkProps<E extends ElementType = 'a'> = PolymorphicProps<E, { current?: boolean }>;

export function NavbarLink<E extends ElementType = 'a'>({ as, current, className, ...rest }: NavbarLinkProps<E>) {
  const Comp: ElementType = as ?? 'a';
  return (
    <li className="ui-navbar-item">
      <Comp className={cx('ui-navbar-link', className)} aria-current={current ? 'page' : undefined} {...rest} />
    </li>
  );
}

export type NavbarActionsProps<E extends ElementType = 'div'> = PolymorphicProps<E>;

export function NavbarActions<E extends ElementType = 'div'>({ as, className, ...rest }: NavbarActionsProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx('ui-navbar-actions', className)} {...rest} />;
}

Navbar.Brand = NavbarBrand;
Navbar.Menu = NavbarMenu;
Navbar.Link = NavbarLink;
Navbar.Actions = NavbarActions;

/* ------------------------------------------------------------- Footer */

export type FooterProps<E extends ElementType = 'footer'> = PolymorphicProps<E, { children?: ReactNode }>;

export function Footer<E extends ElementType = 'footer'>({ as, className, children, ...rest }: FooterProps<E>) {
  const Comp: ElementType = as ?? 'footer';
  return (
    <Comp className={cx('ui-footer', className)} {...rest}>
      <div className="ui-footer-inner">{children}</div>
    </Comp>
  );
}

export type FooterSectionProps<E extends ElementType = 'section'> = PolymorphicProps<
  E,
  { title?: ReactNode; titleAs?: ElementType; children?: ReactNode }
>;

export function FooterSection<E extends ElementType = 'section'>({
  as,
  title,
  titleAs = 'h2',
  className,
  children,
  ...rest
}: FooterSectionProps<E>) {
  const Comp: ElementType = as ?? 'section';
  const Title = titleAs;
  return (
    <Comp className={cx('ui-footer-section', className)} {...rest}>
      {title ? <Title className="ui-footer-title">{title}</Title> : null}
      {children}
    </Comp>
  );
}

export type FooterBottomProps<E extends ElementType = 'div'> = PolymorphicProps<E>;

export function FooterBottom<E extends ElementType = 'div'>({ as, className, ...rest }: FooterBottomProps<E>) {
  const Comp: ElementType = as ?? 'div';
  return <Comp className={cx('ui-footer-bottom', className)} {...rest} />;
}

Footer.Section = FooterSection;
Footer.Bottom = FooterBottom;

/* --------------------------------------------------- LanguageSwitcher */

export type LocaleOption = {
  code: string;
  /** Nombre del idioma en su propio idioma ("Español", "English"), nunca solo banderas. */
  label: string;
  /** Código corto para espacios chicos ("ES"); los lectores de pantalla leen el nombre completo. */
  shortLabel?: string;
  href: string;
};

export type LanguageSwitcherProps<E extends ElementType = 'nav'> = PolymorphicProps<
  E,
  {
    locales: LocaleOption[];
    current: string;
    /** Nombre del menú para lectores de pantalla (traducido). */
    label: string;
    variant?: 'inline' | 'segmented';
    /** Qué tipo de enlace usar (por defecto, uno normal). */
    linkAs?: ElementType;
  }
>;

export function LanguageSwitcher<E extends ElementType = 'nav'>({
  as,
  locales,
  current,
  label,
  variant,
  linkAs = 'a',
  className,
  ...rest
}: LanguageSwitcherProps<E>) {
  const Comp: ElementType = as ?? 'nav';
  const Link = linkAs;
  return (
    <Comp className={cx('ui-lang', className)} aria-label={label} data-variant={variant} {...rest}>
      <ul className="ui-lang-list" role="list">
        {locales.map((locale) => {
          const isCurrent = locale.code === current;
          return (
            <li key={locale.code}>
              <Link
                className="ui-lang-link"
                href={locale.href}
                hrefLang={locale.code}
                lang={locale.code}
                aria-current={isCurrent ? 'true' : undefined}
              >
                {locale.shortLabel ? (
                  <>
                    <span className="ui-lang-short" aria-hidden="true">
                      {locale.shortLabel}
                    </span>
                    <span className="ui-lang-full">{locale.label}</span>
                  </>
                ) : (
                  locale.label
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </Comp>
  );
}

/* ---------------------------------------------------------- StickyBar */

export type StickyBarProps<E extends ElementType = 'aside'> = PolymorphicProps<
  E,
  {
    /** Nombre de la barra para lectores de pantalla (traducido). */
    label: string;
    /** Aparece al empezar a bajar (arriba del todo está oculta). Por defecto, sí. */
    reveal?: boolean;
    children?: ReactNode;
  }
>;

/**
 * Barra fija abajo en celulares con un botón siempre a mano. Al llegar al final de la página
 * se queda en su lugar, así nunca tapa el pie. Respeta la zona de la barra del teléfono
 * y no aparece en pantallas grandes. Se puede ajustar: --ui-sticky-bar-bg y --ui-sticky-bar-border-color.
 */
export function StickyBar<E extends ElementType = 'aside'>({ as, label, reveal = true, className, children, ...rest }: StickyBarProps<E>) {
  const Comp: ElementType = as ?? 'aside';
  return (
    <Comp className={cx('ui-sticky-bar', className)} aria-label={label} data-reveal={flag(reveal)} {...rest}>
      <div className="ui-sticky-bar-inner">{children}</div>
    </Comp>
  );
}
