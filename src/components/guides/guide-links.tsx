import { getTranslations } from 'next-intl/server';

import { guideLink, type Guide } from '@/config/guides';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { listGuideCards } from '@/lib/guides';

/**
 * Bloque de enlaces a las guías, para las páginas de ofertas y de sector.
 *
 * Las guías enlazan a las landings de sector; esto cierra el sentido
 * contrario. Sin él solo se llegaba a ellas desde el pie, y Google reparte la
 * relevancia según cuánto y desde dónde se enlaza una página.
 *
 * `only` limita y ordena las guías que se muestran; sin él salen todas.
 */
export async function GuideLinks({
  locale,
  only,
}: {
  locale: Locale;
  only?: Guide[];
}) {
  const [t, cards] = await Promise.all([
    getTranslations({ locale, namespace: 'Guides' }),
    listGuideCards(locale),
  ]);

  const shown = only
    ? only.flatMap((guide) => cards.filter((card) => card.guide === guide))
    : cards;

  return (
    <nav aria-labelledby="guide-links" className="flex flex-col gap-3">
      <h2 id="guide-links" className="type-h4">
        {t('linksTitle')}
      </h2>
      <ul className="flex flex-col gap-2">
        {shown.map((card) => (
          <li key={card.guide}>
            <Link href={guideLink(card.guide, locale)} className="type-link">
              {card.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
