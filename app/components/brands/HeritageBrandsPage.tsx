import { useMemo, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Breadcrumb, Image, Link, NoContent } from '@salla.sa/twilight-theme-engine/common';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { brand } from '@salla.sa/twilight-theme-engine/api/brands';
import type { Brand, BrandsPageProps } from '@salla.sa/twilight-theme-engine/routes/brands';
import { OrnamentDivider } from '../common/OrnamentDivider';
import { choice, localized } from '../../lib/heritageBlocks';

/** Page number embedded in the API's `next` link, or the fallback. */
function pageNumber(next: string | null | undefined, fallback: number): number {
  const match = String(next ?? '').match(/[?&]page=(\d+)/);
  return match ? Number(match[1]) : fallback;
}

/** First letter per locale; brands without one go under `#`. */
function groupByLetter(brands: Brand[], locale: string): Array<[string, Brand[]]> {
  const groups: Record<string, Brand[]> = {};
  for (const item of brands) {
    const letter = (locale === 'ar' ? item.ar_char : item.en_char) || '#';
    (groups[letter] ??= []).push(item);
  }
  return Object.entries(groups).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

/**
 * Theme fork of the engine brands directory.
 *
 * Same loader data and hook slots as upstream, with the engine's plain grid
 * replaced by an editorial header, a sticky letter rail and framed logo cards.
 * The remaining pages load on demand behind a "load more" button, so the first
 * paint stays small; the letter rail fills in as they arrive.
 */
export function HeritageBrandsPage({ page, brands, pagination }: BrandsPageProps) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as
    | {
        hc_catalog_header_eyebrow?: unknown;
        hc_brands_desktop_columns?: unknown;
      }
    | undefined;

  const startPage = pageNumber(pagination?.next, 0);
  // The extra pages are button-driven: `enabled` stays false until the visitor
  // asks for more, so a first paint never fires a second request.
  const [started, setStarted] = useState(false);
  const {
    data: extraPages,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['hc-brands', 'after-first-page', locale, startPage],
    queryFn: ({ pageParam }) => brand.list(pageParam),
    initialPageParam: startPage,
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.next ? pageNumber(lastPage.next, lastPageParam + 1) : undefined,
    enabled: startPage > 0 && started,
    // The loader already fetched the first page; this must match it, not persist.
    gcTime: 0,
  });

  const allBrands = useMemo(() => {
    const extra = extraPages?.pages.flatMap((result) => result.items) ?? [];
    return extra.length ? [...brands, ...extra] : brands;
  }, [brands, extraPages]);

  const entries = useMemo(() => groupByLetter(allBrands, locale), [allBrands, locale]);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [selectedChar, setSelectedChar] = useState<string | null>(null);

  const eyebrow =
    localized(settings?.hc_catalog_header_eyebrow, locale) ||
    t('blocks.catalog.brand_eyebrow', 'The houses we keep');
  const columns = choice(settings?.hc_brands_desktop_columns) === '3' ? 3 : 4;
  const countLabel = t('blocks.catalog.brands_count', '{{count}} brands').replace(
    '{{count}}',
    String(allBrands.length)
  );

  const jumpTo = (event: React.MouseEvent<HTMLAnchorElement>, letter: string) => {
    event.preventDefault();
    setSelectedChar(letter);
    sectionRefs.current[letter]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className={`container hc-brands hc-brands--cols-${columns}`}>
      <Breadcrumb page={page} />

      <header className="hc-brands__head">
        <p className="hc-eyebrow">{eyebrow}</p>
        <h1 className="hc-brands__title">{page.title}</h1>
        <p className="hc-brands__lead">
          {t(
            'blocks.catalog.brands_lead',
            'A curated directory of the houses and ateliers we carry.'
          )}
        </p>
        <OrnamentDivider className="hc-brands__ornament" />
        <p className="hc-brands__count" aria-live="polite">
          {countLabel}
        </p>
      </header>

      {entries.length === 0 ? (
        <NoContent
          icon="sicon-award-ribbon"
          message={t('pages.brands.non_brands', 'No brands yet')}
          actionLabel={t('common.elements.back_home', 'Back to Home')}
          actionUrl="/"
        />
      ) : (
        <>
          <nav
            className="hc-brands__letters"
            aria-label={t('blocks.catalog.brands_letter_nav', 'Jump to a letter')}
          >
            {entries.map(([letter]) => (
              <a
                key={letter}
                href={`#hc-brand-${letter}`}
                className={`hc-brands__letter${selectedChar === letter ? ' is-selected' : ''}`}
                aria-current={selectedChar === letter ? 'true' : undefined}
                onClick={(event) => jumpTo(event, letter)}
              >
                {letter}
              </a>
            ))}
          </nav>

          <HookSlot name="brands:index.items.start" />

          <div className="hc-brands__groups">
            {entries.map(([letter, group]) => (
              <section
                key={letter}
                id={`hc-brand-${letter}`}
                className="hc-brands__group"
                ref={(element) => {
                  sectionRefs.current[letter] = element;
                }}
                aria-labelledby={`hc-brand-letter-${letter}`}
              >
                <div className="hc-brands__group-head">
                  <span id={`hc-brand-letter-${letter}`} className="hc-brands__group-letter">
                    {letter}
                  </span>
                  <span className="hc-brands__rule" aria-hidden="true" />
                </div>

                <ul className="hc-brands__grid">
                  {group.map((item) => (
                    <li key={item.id} className="hc-brand">
                      <Link
                        to={item.url || `/brands/${item.id}`}
                        className="hc-brand__link"
                        preload={false}
                      >
                        <span className="hc-brand__logo">
                          <Image
                            src={item.logo}
                            alt={item.name}
                            width={320}
                            height={200}
                            className="hc-brand__logo-img"
                          />
                        </span>
                        <span className="hc-brand__name">{item.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <HookSlot name="brands:index.items.end" />

          {(isError || !started || hasNextPage) && startPage > 0 && (
            <div className="hc-brands__more">
              {isError ? (
                <button
                  type="button"
                  className="btn btn--outline-primary btn--rounded-full"
                  onClick={() => refetch()}
                >
                  {t('common.elements.try_again', 'Try again')}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--outline-primary btn--rounded-full"
                  onClick={() => {
                    if (!started) setStarted(true);
                    else fetchNextPage();
                  }}
                  disabled={isFetching || isFetchingNextPage}
                  aria-busy={isFetching || isFetchingNextPage}
                >
                  {isFetching || isFetchingNextPage
                    ? t('blocks.catalog.loading', 'Loading…')
                    : t('blocks.catalog.load_more', 'Load more brands')}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
