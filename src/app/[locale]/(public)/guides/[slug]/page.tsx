import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getFormatter,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';

import { SignupCta } from '@/components/jobs/signup-cta';
import { GuideJsonLd } from '@/components/seo/guide-jsonld';
import {
  GUIDES,
  GUIDE_SLUGS,
  guideFromSlug,
  guideHref,
  guideLink,
} from '@/config/guides';
import { siteConfig } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getGuide } from '@/lib/guides';
import { listOpportunities } from '@/lib/opportunities';
import { absoluteUrl, seoMetadata } from '@/lib/seo';

/**
 * Una guía: `/es/guias/trabajar-en-alemania-sin-hablar-aleman`.
 *
 * Pública y estática como el resto de `(public)`: sin sesión, sin cookies, sin
 * `searchParams` (ADR-11, ADR-13). Las guías están en el código, así que un
 * segmento que no se ha generado es un 404.
 */
export const revalidate = 3600;
export const dynamicParams = false;

type Params = { locale: Locale; slug: string };

export function generateStaticParams({
  params,
}: {
  params: { locale: string };
}) {
  const locale = params.locale as Locale;
  return GUIDES.map((guide) => ({ slug: GUIDE_SLUGS[guide][locale] }));
}

async function resolve(params: Promise<Params>) {
  const { locale, slug } = await params;
  const guide = guideFromSlug(locale, slug);
  if (!guide) notFound();
  return { locale, guide };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { locale, guide } = await resolve(params);
  const body = await getGuide(locale, guide);

  const metadata = seoMetadata({
    locale,
    href: guideHref(guide),
    title: body.metaTitle,
    description: body.metaDescription,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      modifiedTime: body.updated,
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { locale, guide } = await resolve(params);
  setRequestLocale(locale);

  const [t, format, body, opportunities] = await Promise.all([
    getTranslations({ locale, namespace: 'Guides' }),
    getFormatter({ locale }),
    getGuide(locale, guide),
    listOpportunities(locale),
  ]);

  const related = await Promise.all(
    body.related.map(async (other) => ({
      guide: other,
      title: (await getGuide(locale, other)).title,
    })),
  );

  const sectors = opportunities.filter((profile) =>
    body.sectors.includes(profile.sector),
  );

  const updated = format.dateTime(new Date(body.updated), {
    dateStyle: 'long',
    timeZone: 'UTC',
  });

  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-10 sm:py-16">
      <GuideJsonLd
        locale={locale}
        url={absoluteUrl(locale, guideHref(guide))}
        indexUrl={absoluteUrl(locale, '/guides')}
        indexName={t('indexShort')}
        title={body.title}
        description={body.metaDescription}
        updated={body.updated}
        faq={body.faq}
      />

      <header className="flex flex-col gap-3">
        {/* Miga de pan visible: es la misma que el `BreadcrumbList` del
            JSON-LD, y Google no acepta el marcado de una miga que no se ve. */}
        <nav aria-label={t('breadcrumb')} className="type-meta">
          <ol className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <li className="shrink-0">
              <Link href="/" className="type-link">
                {siteConfig.name}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="shrink-0">
              <Link href="/guides" className="type-link">
                {t('indexShort')}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="min-w-0 truncate">
              {body.title}
            </li>
          </ol>
        </nav>

        <h1 className="type-h1 text-balance">{body.title}</h1>

        <p className="type-meta text-muted-foreground">
          {t('updated', { date: updated })}
        </p>
      </header>

      {/* La respuesta corta va antes de todo: quien llega desde Google viene
          con una pregunta, y es lo que Google saca como fragmento. */}
      <aside
        aria-label={t('answerLabel')}
        className="rounded-lg border-l-4 border-primary bg-muted/40 p-5"
      >
        <p className="text-pretty">{body.answer}</p>
      </aside>

      {body.sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="type-h2 text-balance">{section.heading}</h2>

          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-pretty text-muted-foreground">
              {paragraph}
            </p>
          ))}

          {section.items ? (
            <ul className="flex list-disc flex-col gap-2 pl-5 text-muted-foreground">
              {section.items.map((item) => (
                <li key={item} className="text-pretty">
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {sectors.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="type-h2">{t('sectorsTitle')}</h2>
          <ul className="flex flex-col gap-2">
            {sectors.map((profile) => (
              <li key={profile.sector}>
                <Link
                  href={{
                    pathname: '/work/[country]/[sector]',
                    params: profile.paramsByLocale[locale],
                  }}
                  className="type-link"
                >
                  {t('sectorLink', {
                    sector: profile.sectorName,
                    country: profile.countryName,
                  })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {body.faq.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="type-h2">{t('faqTitle')}</h2>
          {body.faq.map((item) => (
            <div key={item.question} className="flex flex-col gap-1">
              <h3 className="type-h4">{item.question}</h3>
              <p className="text-pretty text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </section>
      ) : null}

      <SignupCta variant="opportunities" />

      {body.sources.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="type-h4">{t('sourcesTitle')}</h2>
          <ul className="flex flex-col gap-2 type-meta">
            {body.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className="type-link"
                  rel="noopener"
                  target="_blank"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <nav
        aria-label={t('relatedTitle')}
        className="flex flex-col gap-2 border-t pt-6"
      >
        <h2 className="type-h4">{t('relatedTitle')}</h2>
        {related.map((item) => (
          <Link
            key={item.guide}
            href={guideLink(item.guide, locale)}
            className="type-link"
          >
            {item.title}
          </Link>
        ))}
        <Link href="/guides" className="type-link">
          {t('allGuides')}
        </Link>
      </nav>
    </article>
  );
}
