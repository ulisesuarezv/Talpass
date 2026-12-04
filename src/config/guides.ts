import type { Locale } from '@/i18n/routing';
import type { LocalizedHref } from '@/lib/seo';

/**
 * Las guías publicadas (bloque B de SEO, 2026-12-04), en el orden en que se
 * listan en `/guias`.
 *
 * Son páginas informativas para búsquedas reales de quien se plantea irse a
 * trabajar a Alemania —«sin hablar alemán», «con alojamiento», «sueldo neto»—,
 * no vacantes: no emiten `JobPosting` ni hablan de puestos concretos.
 *
 * Añadir una guía es: su clave aquí, su slug por idioma en `GUIDE_SLUGS` y su
 * cuerpo en `messages/guides/<locale>.json`. La ruta, el sitemap y el índice
 * salen solos.
 */
export const GUIDES = [
  'without-german',
  'with-housing',
  'salary',
  'temp-agencies',
  'first-steps',
  'job-scams',
] as const;

export type Guide = (typeof GUIDES)[number];

/**
 * El segmento de URL de cada guía, por idioma. Cambia entero de idioma, como
 * las landings y los legales: la URL es la búsqueda, y la búsqueda en español
 * se escribe en español.
 */
export const GUIDE_SLUGS: Record<Guide, Record<Locale, string>> = {
  'without-german': {
    es: 'trabajar-en-alemania-sin-hablar-aleman',
    en: 'work-in-germany-without-german',
  },
  'with-housing': {
    es: 'trabajo-en-alemania-con-alojamiento',
    en: 'jobs-in-germany-with-accommodation',
  },
  salary: {
    es: 'sueldo-en-alemania-bruto-neto',
    en: 'salary-in-germany-gross-net',
  },
  'temp-agencies': {
    es: 'ett-en-alemania-zeitarbeit-derechos',
    en: 'temp-agencies-in-germany-zeitarbeit-rights',
  },
  'first-steps': {
    es: 'primeros-pasos-en-alemania-anmeldung-steuer-id',
    en: 'first-steps-in-germany-anmeldung-tax-id',
  },
  'job-scams': {
    es: 'ofertas-de-trabajo-falsas-en-alemania',
    en: 'fake-job-offers-in-germany',
  },
};

/** La guía a la que apunta un segmento, o `null` si no existe ninguna. */
export function guideFromSlug(locale: Locale, slug: string): Guide | null {
  return GUIDES.find((guide) => GUIDE_SLUGS[guide][locale] === slug) ?? null;
}

/**
 * La dirección de una guía para `seoMetadata` y el sitemap. Es una función de
 * idioma porque el segmento también se traduce (ver `legalHref`).
 */
export function guideHref(guide: Guide): LocalizedHref {
  return (locale: Locale) => guideLink(guide, locale);
}

/** La misma dirección resuelta para un idioma, que es lo que acepta `Link`. */
export function guideLink(guide: Guide, locale: Locale) {
  return {
    pathname: '/guides/[slug]' as const,
    params: { slug: GUIDE_SLUGS[guide][locale] },
  };
}
