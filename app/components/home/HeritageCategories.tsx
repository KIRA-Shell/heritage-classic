import { memo, useMemo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { OrnamentDivider } from '../common';
import {
  choice,
  collectionRows,
  HERITAGE_PHOTOS,
  localized,
  readCategories,
  rowField,
  safeUrl,
  str,
  type PickedCategory,
} from '../../lib/heritageBlocks';

interface CategoryCard {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  url: string;
}

function readManual(row: Record<string, unknown>, locale: string): CategoryCard | null {
  const prefix = 'items';
  const name = localized(rowField(row, 'title', prefix), locale);
  const image = str(rowField(row, 'image', prefix));
  if (!name && !image) return null;
  return {
    id: str(rowField(row, 'id', prefix)) || `${name}-${image}`,
    name,
    subtitle: localized(rowField(row, 'subtitle', prefix), locale),
    image,
    url: safeUrl(rowField(row, 'url', prefix)),
  };
}

function CategoryTile({ category, index }: { category: CategoryCard; index: number }) {
  const body = (
    <>
      {category.image ? (
        <img
          className="hc-category__image"
          src={category.image}
          alt=""
          width={900}
          height={1125}
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
        />
      ) : (
        <span className="hc-category__monogram" aria-hidden="true">
          {category.name.charAt(0)}
        </span>
      )}
      <span className="hc-category__shade" aria-hidden="true" />
      <span className="hc-category__frame" aria-hidden="true" />
      <span className="hc-category__caption">
        {category.name ? <span className="hc-category__name">{category.name}</span> : null}
        {category.subtitle ? <span className="hc-category__subtitle">{category.subtitle}</span> : null}
      </span>
    </>
  );

  return category.url ? (
    <Link className="hc-category" to={category.url} aria-label={category.name || undefined}>
      {body}
    </Link>
  ) : (
    <div className="hc-category">{body}</div>
  );
}

/**
 * `hc-categories` — large editorial category cards with a gold hairline frame
 * and a caption that reveals its supporting line on hover/focus.
 *
 * Categories picked from the store win; otherwise the merchant's own cards are
 * used, and a store that has saved neither still gets four localized
 * placeholders.
 */
export const HeritageCategories = memo(function HeritageCategories({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();

  const categories = useMemo<CategoryCard[]>(() => {
    const picked = readCategories(data.categories).map(
      (category: PickedCategory, index): CategoryCard => ({
        id: category.id || `picked-${index}`,
        name: category.name,
        subtitle: category.description,
        image: category.image,
        url: category.url,
      })
    );
    if (picked.some((category) => category.image || category.name)) return picked;

    const manual = collectionRows(data.items)
      .map((row) => readManual(row, locale))
      .filter((card): card is CategoryCard => card !== null);
    if (manual.length) return manual;

    const photos = [
      HERITAGE_PHOTOS.tailoring,
      HERITAGE_PHOTOS.jewelry,
      HERITAGE_PHOTOS.fragrance,
      HERITAGE_PHOTOS.leather,
    ];
    const fallbackNames = ['Tailoring', 'Jewellery', 'Fragrance', 'Leather'];
    const fallbackSubtitles = [
      'Camel coats, fluid trousers',
      'Fine gold, quiet stones',
      'Amber, oud, orange blossom',
      'Hand-finished bags and belts',
    ];
    return photos.map((image, index) => ({
      id: `default-${index}`,
      name: t(
        `blocks.home.hc_categories.default_title_${index + 1}`,
        fallbackNames[index]
      ),
      subtitle: t(
        `blocks.home.hc_categories.default_subtitle_${index + 1}`,
        fallbackSubtitles[index]
      ),
      image,
      url: '/products',
    }));
  }, [data.categories, data.items, locale, t]);

  if (!categories.length) return null;

  const columns = choice(data.columns) === '3' ? 3 : 4;
  const eyebrow = localized(data.eyebrow, locale);
  const title = localized(data.title, locale) || t('blocks.home.hc_categories.title', 'A world of considered craft');
  const description = localized(data.description, locale);
  const allUrl = safeUrl(data.display_all_url);

  return (
    <section className="hc-block hc-categories" aria-labelledby="hc-categories-title">
      <div className="container">
        <header className="hc-block__head">
          {eyebrow ? <p className="hc-eyebrow">{eyebrow}</p> : null}
          <h2 id="hc-categories-title" className="hc-block__title">
            {title}
          </h2>
          {description ? <p className="hc-block__lead">{description}</p> : null}
          <OrnamentDivider className="hc-block__ornament" />
        </header>

        <div className={`hc-categories__grid hc-categories__grid--${columns}`}>
          {categories.map((category, index) => (
            <CategoryTile key={category.id} category={category} index={index} />
          ))}
        </div>

        {allUrl ? (
          <div className="hc-block__foot">
            <Link className="hc-link" to={allUrl}>
              {t('blocks.home.hc_categories.view_all', 'View all categories')}
              <span aria-hidden="true"> →</span>
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
});
