import 'server-only';

import { GUIDES, type Guide } from '@/config/guides';
import { siteConfig } from '@/config/site';
import type { Locale } from '@/i18n/routing';

/**
 * El cuerpo de las guías: se carga aquí y no desde `messages/`, por lo mismo
 * que los legales (ver `lib/legal.ts`). `NextIntlClientProvider` serializa el
 * fichero de mensajes entero en todas las páginas, y miles de palabras de
 * guías no pueden ir en el camino crítico de la home. Lo importa solo la ruta
 * de guías, que es un Server Component.
 *
 * Lo corto —etiquetas comunes, título del índice— sí va en `messages/`, en el
 * namespace `Guides`.
 */

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

export type GuideBody = {
  /** El `h1`. */
  title: string;
  /** El `<title>`: lleva la búsqueda, no tiene por qué ser igual que el `h1`. */
  metaTitle: string;
  /** Menos de 155 caracteres, para que Google no la corte. */
  metaDescription: string;
  /** Una línea para la tarjeta del índice. */
  teaser: string;
  /**
   * La respuesta corta, arriba del todo. Es lo que Google suele sacar como
   * fragmento destacado, así que responde a la búsqueda en dos o tres frases.
   */
  answer: string;
  /** Fecha ISO de la última revisión de los datos. */
  updated: string;
  sections: GuideSection[];
  faq: { question: string; answer: string }[];
  sources: { label: string; url: string }[];
  /** Guías hermanas que se enlazan al final. */
  related: Guide[];
  /** Sectores del catálogo cuyas landings se enlazan (ADR-07). */
  sectors: string[];
};

type GuideContent = { guides: Record<Guide, GuideBody> };

function fill(text: string): string {
  return text.replace(/\{brand\}/g, siteConfig.name);
}

async function load(locale: Locale): Promise<GuideContent> {
  return (await import(`../../messages/guides/${locale}.json`))
    .default as GuideContent;
}

/** Una guía, con la marca ya interpolada. */
export async function getGuide(
  locale: Locale,
  guide: Guide,
): Promise<GuideBody> {
  const source = (await load(locale)).guides[guide];

  return {
    ...source,
    title: fill(source.title),
    metaTitle: fill(source.metaTitle),
    metaDescription: fill(source.metaDescription),
    teaser: fill(source.teaser),
    answer: fill(source.answer),
    sections: source.sections.map((section) => ({
      heading: fill(section.heading),
      paragraphs: section.paragraphs?.map(fill),
      items: section.items?.map(fill),
    })),
    faq: source.faq.map((item) => ({
      question: fill(item.question),
      answer: fill(item.answer),
    })),
  };
}

/** Lo que pinta la tarjeta del índice: título, entradilla y fecha. */
export async function listGuideCards(locale: Locale) {
  const content = await load(locale);
  return GUIDES.map((guide) => ({
    guide,
    title: fill(content.guides[guide].title),
    teaser: fill(content.guides[guide].teaser),
    updated: content.guides[guide].updated,
  }));
}
