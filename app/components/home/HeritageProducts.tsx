import { memo, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { product, type ProductsListSource } from '@salla.sa/twilight-theme-engine/api/product';
import { ScrollCarousel } from '../common';
import { HeritageProductCard } from './HeritageProductCard';
import {
  bool,
  choice,
  numberIn,
  readCategoryIds,
  safeUrl,
  localized,
} from '../../lib/heritageBlocks';

const SOURCES: Record<string, ProductsListSource> = {
  latest: 'latest',
  offers: 'offers',
  sales: 'sales',
  'top-rated': 'top-rated',
  best_selling: 'best_selling',
};

/**
 * `hc-products` — a merchant-picked product edit.
 *
 * A native scroll rail on phones and a real grid from `md` up (the shared
 * `ScrollCarousel` supplies the accessible arrows and RTL-aware scrolling; CSS
 * turns its track into a grid at desktop widths and hides the arrows there).
 */
export const HeritageProducts = memo(function HeritageProducts({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();
  const pickedCategoryIds = useMemo(() => readCategoryIds(data.categories), [data.categories]);
  const sourceKey = choice(data.source) || 'latest';
  const categoryIds = sourceKey === 'categories' ? pickedCategoryIds : [];

  const limit = numberIn(data.limit, 8, 2, 12);
  const source: ProductsListSource = categoryIds.length ? 'categories' : (SOURCES[sourceKey] ?? 'latest');
  const sourceValue = categoryIds.length ? categoryIds : undefined;

  const {
    data: result,
    isSuccess,
    isError,
  } = useQuery({
    ...product.queries.list({ source, sourceValue, perPage: limit }),
    enabled: Boolean(source),
  });

  const items = result?.items?.slice(0, limit) ?? [];
  if (isError || (isSuccess && items.length === 0)) return null;

  const eyebrow = localized(data.eyebrow, locale);
  const title = localized(data.title, locale) || t('blocks.home.hc_products.title', 'Pieces to live in');
  const subtitle = localized(data.subtitle, locale);
  const allUrl = safeUrl(data.display_all_url);
  const columns = choice(data.columns) === '3' ? 3 : 4;
  const showWishlist = bool(data.show_wishlist, true);
  const showAddToCart = bool(data.show_add_to_cart, true);

  const heading = (
    <div className="hc-block__head hc-block__head--inline">
      <div>
        {eyebrow ? <p className="hc-eyebrow">{eyebrow}</p> : null}
        <h2 className="hc-block__title">{title}</h2>
        {subtitle ? <p className="hc-block__lead">{subtitle}</p> : null}
      </div>
      {allUrl ? (
        <Link className="hc-link hc-products__view-all" to={allUrl}>
          {t('blocks.home.hc_products.view_all', 'View all products')}
          <span aria-hidden="true"> →</span>
        </Link>
      ) : null}
    </div>
  );

  return (
    <section
      className={`hc-block hc-products hc-products--columns-${columns}`}
      aria-label={title}
    >
      <div className="container">
        {!isSuccess ? (
          <>
            {heading}
            <div className="hc-products__grid" aria-hidden="true">
              {Array.from({ length: limit }, (_, index) => (
                <div className="hc-product hc-product--skeleton" key={index}>
                  <div className="hc-product__media" />
                  <div className="hc-product__body">
                    <span className="hc-product__skeleton-line" />
                    <span className="hc-product__skeleton-line hc-product__skeleton-line--short" />
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <ScrollCarousel
            heading={heading}
            prevLabel={t('blocks.home.reviews_prev', 'Previous')}
            nextLabel={t('blocks.home.reviews_next', 'Next')}
            className="hc-products__track"
          >
            {items.map((item, index) => (
              <div className="hc-products__slide" key={item.id}>
                <HeritageProductCard
                  product={item}
                  showWishlist={showWishlist}
                  showAddToCart={showAddToCart}
                  priority={index < 2}
                />
              </div>
            ))}
          </ScrollCarousel>
        )}
      </div>
    </section>
  );
});
