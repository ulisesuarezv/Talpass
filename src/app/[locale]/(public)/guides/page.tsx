import type { Metadata } from 'next';
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';

import { siteConfig } from '@/config/site';
import { guideLink } from '@/config/guides';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { listGuideCards } from '@/lib/guides';
import { seoMetadata } from '@/lib/seo';

/**
 * Índice de guías: `/es/guias`. Estático, sin sesión (ADR-11).
 *
 * Es el centro del grupo: enlaza a todas las guías, y todas vuelven aquí, que
 * es lo que le dice a Google que forman un tema y no páginas sueltas.
 */
export const revalidate = 3600;

type Params = { locale: Locale };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Guides' });

  return seoMetadata({
    locale,
    href: '/guides',
    title: t('index.metaTitle', { brand: siteConfig.name }),
    description: t('index.metaDescription'),
  });
}

export default async function GuidesIndexPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, format, cards] = await Promise.all([
    getTranslations({ locale, namespace: 'Guides' }),
    getFormatter({ locale }),
    listGuideCards(locale),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 sm:py-16">
      <header className="flex flex-col gap-3">
        <h1 className="type-h1 text-balance">{t('index.title')}</h1>
        <p className="text-pretty text-muted-foreground">{t('index.intro')}</p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.guide}>
            <Link
              href={guideLink(card.guide, locale)}
              className="flex h-full flex-col gap-2 rounded-lg border p-5 transition-colors hover:bg-muted/40"
            >
              <h2 className="type-h4 text-balance">{card.title}</h2>
              <p className="text-pretty text-muted-foreground">{card.teaser}</p>
              <p className="mt-auto type-meta text-muted-foreground">
                {t('updated', {
                  date: format.dateTime(new Date(card.updated), {
                    dateStyle: 'long',
                    timeZone: 'UTC',
                  }),
                })}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
