import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { CartItem } from '@salla.sa/twilight-theme-engine/types';
import { ScrollCarousel } from '../common/ScrollCarousel';
import { OrnamentDivider } from '../common/OrnamentDivider';
import { HeritageProductCard } from '../home/HeritageProductCard';
import { localized } from '../../lib/heritageBlocks';

interface CartUpsellProps {
  items: CartItem[];
}

const LIMIT = 6;

const SKELETON_COUNT = 3;

/**
 * "Complete the look" under the cart lines.
 *
 * Related products for the first real line come from the platform's own related
 * source, so the suggestions follow the store's catalogue. The merchant can
 * turn the block off and replace its heading from the theme settings. It never
 * blocks the cart: an error or an empty result simply hides the section.
 */
export function CartUpsell({ items }: CartUpsellProps) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const settings = theme?.settings as
    | { hc_cart_show_upsell?: unknown; hc_cart_upsell_title?: unknown }
    | undefined;

  const productId = Number(
    items.find((item) => item.type !== 'donating' && Number(item.product_id) > 0)?.product_id
  );
  const enabled = Boolean(theme) && settings?.hc_cart_show_upsell !== false && productId > 0;

  const { data, isSuccess, isError } = useQuery({
    ...productApi.queries.list({
      source: 'related',
      sourceValue: productId,
      perPage: LIMIT,
    }),
    enabled,
  });

  if (!enabled || isError) return null;

  const products = (data?.items ?? []).filter((item) => Number(item.id) !== productId).slice(0, LIMIT);
  if (isSuccess && products.length === 0) return null;

  const title =
    localized(settings?.hc_cart_upsell_title, locale) ||
    t('blocks.cart.upsell_title', 'Complete the look');

  return (
    <section className="hc-cart-upsell" aria-labelledby="hc-cart-upsell-title">
      <header className="hc-cart-upsell__head">
        <p className="hc-eyebrow">{t('blocks.cart.upsell_eyebrow', 'Selected for you')}</p>
        <h2 id="hc-cart-upsell-title" className="hc-cart-upsell__title">
          {title}
        </h2>
        <OrnamentDivider className="hc-cart-upsell__ornament" />
      </header>

      {!isSuccess ? (
        <div className="hc-products__grid" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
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
          prevLabel={t('blocks.home.reviews_prev', 'Previous')}
          nextLabel={t('blocks.home.reviews_next', 'Next')}
          className="hc-products__track"
        >
          {products.map((item, index) => (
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
    </section>
  );
}
