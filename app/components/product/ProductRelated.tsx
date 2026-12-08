import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { ScrollCarousel, OrnamentDivider } from '../common';
import { HeritageProductCard } from '../home/HeritageProductCard';
import { localized } from '../../lib/heritageBlocks';

interface ProductRelatedProps {
  productId: number;
}

const LIMIT = 8;

/**
 * "Complete the collection" — the platform's related-products source rendered
 * with the same card as the home page. It stays out of the loader (the product
 * response does not include related items) and reserves the row while the
 * first page arrives, so the page below it never jumps.
 */
export function ProductRelated({ productId }: ProductRelatedProps) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as
    | { hc_product_related_title?: unknown; hc_product_related_eyebrow?: unknown }
    | undefined;

  const eyebrow =
    localized(settings?.hc_product_related_eyebrow, locale) ||
    t('blocks.product_page.related_eyebrow', 'Curated for you');
  const title =
    localized(settings?.hc_product_related_title, locale) ||
    t('blocks.product_page.related_title', 'Complete the collection');

  const { data, isSuccess, isError } = useQuery({
    ...productApi.queries.list({
      source: 'related',
      sourceValue: productId,
      perPage: LIMIT,
    }),
    enabled: Boolean(productId),
  });

  const items = data?.items?.slice(0, LIMIT) ?? [];
  if (isError || (isSuccess && items.length === 0)) return null;

  return (
    <section className="hc-block hc-products hc-product-related" aria-labelledby="hc-related-title">
      <div className="container">
        <header className="hc-block__head hc-block__head--center">
          <p className="hc-eyebrow">{eyebrow}</p>
          <h2 id="hc-related-title" className="hc-block__title">
            {title}
          </h2>
          <OrnamentDivider className="hc-block__ornament" />
        </header>

        {!isSuccess ? (
          <div className="hc-products__grid" aria-hidden="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div className="hc-product hc-product--skeleton" key={index}>
                <div className="hc-product__media" />
                <div className="hc-product__body">
                  <span className="hc-product__skeleton-line" />
                  <span className="hc-product__skeleton-line hc-product__skeleton-line--short" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ScrollCarousel
            heading={
              <span className="hc-product-related__count">
                {t('blocks.product_page.related_count', '{{count}} pieces').replace(
                  '{{count}}',
                  String(items.length)
                )}
              </span>
            }
            prevLabel={t('blocks.home.reviews_prev', 'Previous')}
            nextLabel={t('blocks.home.reviews_next', 'Next')}
            className="hc-products__track"
          >
            {items.map((item, index) => (
              <div className="hc-products__slide" key={item.id}>
                <HeritageProductCard
                  product={item}
                  showWishlist
                  showAddToCart
                  priority={index < 2}
                />
              </div>
            ))}
          </ScrollCarousel>
        )}
      </div>
    </section>
  );
}
