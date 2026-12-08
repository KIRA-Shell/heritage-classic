import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';

/**
 * The route's pending state. It mirrors the final two-column product layout and
 * reserves the gallery's aspect ratio, the title/price block and the buy button,
 * so the real product replaces it without moving the page (no CLS).
 */
export function ProductPageSkeleton() {
  const { t } = useTranslation();

  return (
    <div className="container hc-product-skeleton" aria-busy="true">
      <span className="sr-only">{t('blocks.product_page.loading', 'Loading product')}</span>
      <div className="hc-product-hero" aria-hidden="true">
        <div className="hc-product-skeleton__gallery" />
        <div className="hc-product-skeleton__info">
          <span className="hc-product-skeleton__line hc-product-skeleton__line--brand" />
          <span className="hc-product-skeleton__line hc-product-skeleton__line--title" />
          <span className="hc-product-skeleton__line hc-product-skeleton__line--title-short" />
          <span className="hc-product-skeleton__line hc-product-skeleton__line--price" />
          <span className="hc-product-skeleton__line hc-product-skeleton__line--stock" />
          <span className="hc-product-skeleton__line" />
          <span className="hc-product-skeleton__line" />
          <span className="hc-product-skeleton__line hc-product-skeleton__line--short" />
          <span className="hc-product-skeleton__button" />
        </div>
      </div>
    </div>
  );
}
