import { siteConfig } from '@/config/site';
import type { Locale } from '@/i18n/routing';

/**
 * `Article`, `BreadcrumbList` y `FAQPage` de una guía.
 *
 * - `Article` con `dateModified`: le dice a Google de cuándo son las cifras,
 *   que en una guía de sueldos es la mitad de su valor.
 * - `BreadcrumbList`: sustituye la URL larga por «Talpass › Guías › …» en el
 *   resultado de búsqueda.
 * - `FAQPage`: Google ya solo pinta el desplegable a webs oficiales y de
 *   salud, pero el marcado sigue ayudando a que entienda qué pregunta responde
 *   cada bloque, y lo leen otros buscadores y asistentes.
 *
 * **No es marcado de empleo**: ni `JobPosting` ni nada que nombre un puesto.
 */
export function GuideJsonLd({
  locale,
  url,
  indexUrl,
  indexName,
  title,
  description,
  updated,
  faq,
}: {
  locale: Locale;
  url: string;
  indexUrl: string;
  indexName: string;
  title: string;
  description: string;
  updated: string;
  faq: { question: string; answer: string }[];
}) {
  const home = new URL('/', siteConfig.url).toString();

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: title,
      description,
      inLanguage: locale,
      mainEntityOfPage: url,
      dateModified: updated,
      image: new URL('/brand/og.jpg', siteConfig.url).toString(),
      author: { '@type': 'Organization', name: siteConfig.name, url: home },
      publisher: {
        '@type': 'Organization',
        name: siteConfig.name,
        url: home,
        logo: {
          '@type': 'ImageObject',
          url: new URL(
            '/brand/talpass-logo-512.png',
            siteConfig.url,
          ).toString(),
        },
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: siteConfig.name, item: home },
        { '@type': 'ListItem', position: 2, name: indexName, item: indexUrl },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ],
    },
  ];

  if (faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graph,
        }).replace(/</g, '\\u003c'),
      }}
    />
  );
}
