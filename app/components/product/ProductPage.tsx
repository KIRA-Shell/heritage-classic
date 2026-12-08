import { Fragment, useEffect, useMemo, useState } from 'react';
import { SallaQuickOrder } from '@salla.sa/twilight-components-react/quick-order';
import { SallaOffer } from '@salla.sa/twilight-components-react/offer';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useProduct } from '@salla.sa/twilight-theme-engine/hooks/useProduct';
import { useComments } from '@salla.sa/twilight-theme-engine/hooks/useComments';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { PageBlocks } from '@salla.sa/twilight-theme-engine/home';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { ProductPageProps } from '@salla.sa/twilight-theme-engine/routes/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductGallery } from './ProductGallery';
import { ProductDetails, ProductDescription } from './ProductDetails';
import { AddToCartForm } from './AddToCartForm';
import { ProductMetadata } from './ProductMetadata';
import { ProductTabs, type ProductTab } from './ProductTabs';
import { ProductTrustRow } from './ProductTrustRow';
import { ProductRelated } from './ProductRelated';
import { BlockHookSlot } from '../common';
import { localized } from '../../lib/heritageBlocks';

/** The theme's own product-page settings, outside the engine's typed settings. */
interface HeritageProductSettings {
  hc_product_show_trust?: boolean;
  hc_product_shipping_text?: unknown;
}

/**
 * Product information below the buy box.
 *
 * Description, specifications, the shipping/returns policy and reviews each get
 * their own tab; a tab is only rendered when the product or store actually has
 * that content. Shipping copy defaults to the theme's own policy sentence and
 * can be replaced by the merchant from the theme settings (Arabic + English).
 */
function ProductInformation({ product }: { product: Product }) {
  const { t, locale } = useTranslation();
  const { store, theme } = useTwilight();
  const { commentsKey } = useComments();
  const settings = (theme?.settings || {}) as HeritageProductSettings;
  const shippingOverride = localized(settings.hc_product_shipping_text, locale);
  const reviewsEnabled = Boolean(store.settings?.rating?.show_on_product);

  const tabs: ProductTab[] = [];

  if (product.description) {
    tabs.push({
      id: 'description',
      label: t('blocks.product_page.description', 'Description'),
      content: <ProductDescription product={product} />,
    });
  }

  if (product.has_metadata) {
    tabs.push({
      id: 'specifications',
      label: t('blocks.product_page.specifications', 'Specifications'),
      content: <ProductMetadata className="hc-product-tabs__metadata" />,
    });
  }

  tabs.push({
    id: 'shipping',
    label: t('blocks.product_page.shipping_returns', 'Shipping & returns'),
    content: shippingOverride ? (
      <div className="hc-product-copy">
        {shippingOverride.split(/\n{2,}/).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    ) : (
      <div className="hc-product-copy">
        <h3>{t('blocks.product_page.shipping_title', 'Shipping')}</h3>
        <p>
          {t(
            'blocks.product_page.shipping_text',
            'Orders are prepared within one working day and delivered with a tracked courier.'
          )}
        </p>
        <h3>{t('blocks.product_page.returns_title', 'Returns')}</h3>
        <p>
          {t(
            'blocks.product_page.returns_text',
            'Unused pieces can be returned within 14 days in their original packaging.'
          )}
        </p>
      </div>
    ),
  });

  if (reviewsEnabled) {
    tabs.push({
      id: 'reviews',
      label: t('blocks.product_page.reviews', 'Reviews'),
      content: (
        <div id="reviews" className="hc-product-reviews">
          <SallaComments key={commentsKey} itemId={product.id} type={'product' as never} />
        </div>
      ),
    });
  }

  return (
    <ProductTabs
      tabs={tabs}
      label={t('blocks.product_page.tabs_label', 'Product information')}
      className="hc-product-info-tabs"
    />
  );
}

/**
 * Theme product page wired from `app/routes/$slug.p$id.tsx`.
 *
 * The gallery and buy box sit in a two-column grid (one column on phones). The
 * page keeps every engine hook slot from upstream so Salla apps continue to see
 * their insertion points, while the presentation is the theme's own: a larger
 * gallery with hover zoom, a sticky mobile buy bar and tabbed product details.
 */
export function ProductPage({ product: initialProduct, page }: ProductPageProps) {
  const { theme } = useTwilight();
  const { product } = useProduct(initialProduct);
  const blockScope = useMemo(() => ({ product_id: product.id }), [product.id]);

  // The Twig storefront bootstraps `salla.config` with `user.can_comment`; the
  // React SDK init doesn't, so it's `null` and `<salla-comment-form>` (and the
  // `<salla-comments>` container gate) render empty even for eligible buyers.
  // The engine *does* expose the same flag as `store.settings.product
  // .user_can_comment` — copy it across before the lazy comments block mounts.
  useEffect(() => {
    const salla = window.salla;
    if (!salla?.config?.set) return;
    if (salla.config.get('user.can_comment') != null) return;
    const canComment = salla.config.get('store.settings.product.user_can_comment');
    if (typeof canComment !== 'boolean') return;
    salla.config.set('user', { ...(salla.config.get('user') || {}), can_comment: canComment });
  }, []);

  // The engine breadcrumb replaces the product's category crumb with the page
  // you came from (a stored "referrer"). Drop it — synchronously, before
  // `<Breadcrumb>` mounts and reads it — so the real Home → Category → Product
  // trail shows. Guarded: `window` doesn't exist during SSR.
  useState(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage?.removeItem('breadcrumb-referrer');
    } catch {
      /* sessionStorage unavailable (private mode) */
    }
  });

  return (
    // Keyed Fragment (not a wrapper <div>): remounts the whole subtree on a
    // product → product navigation so gallery / form / tab state resets,
    // without adding a node between `#main-content` and the page's sections.
    <Fragment key={product.id}>
      {/* App-block hook `product.single.before_product_info` — above the gallery / info grid */}
      <BlockHookSlot
        name="product.single.before_product_info"
        wrapper="s-before-product-info"
        className="!mt-0"
        scope={blockScope}
      />

      <div className="container hc-product-single">
        {theme?.settings?.product_show_breadcrumbs !== false && <Breadcrumb page={page} />}

        <HookSlot name="product:start" />

        <div className="hc-product-hero" id={`product-${product.id}`}>
          <ProductGallery product={product} showMetadata={false} />

          <div className="hc-product-info main-content">
            <HookSlot name="product:details.start" />
            {/* Loader product: like Twig, the header price stays the unit price; only the SKU and barcode are live */}
            <ProductDetails
              product={initialProduct}
              sku={product.sku}
              barcode={product.barcode}
              showTags={theme.settings.show_tags}
              showDescription={false}
              showMetadata={false}
            />
            <HookSlot name="product:details.end" />

            <HookSlot name="product:single.form.start" />
            <AddToCartForm product={product} stickyAddToCart={theme.settings.sticky_add_to_cart} />
            <HookSlot name="product:single.form.end" />

            <ProductTrustRow requiresShipping={product.is_require_shipping !== false} />

            <SallaQuickOrder className="hc-product-quick-order" />
          </div>
        </div>

        <ProductInformation product={product} />

        {/* Twig renders this hook and its merchant blocks after the form */}
        <HookSlot name="product:single.description.end" context={{ product }} />
        <PageBlocks hook="product:single.description.end" scope={blockScope} />

        <SallaOffer />
      </div>

      {/* App-block hook `product.single.before_customer_reviews` — between the info and the reviews */}
      <BlockHookSlot
        name="product.single.before_customer_reviews"
        wrapper="s-before-reviews"
        scope={blockScope}
      />

      {/* App-block hook `product.single.before_product_recommendations` — between the reviews and related */}
      <BlockHookSlot
        name="product.single.before_product_recommendations"
        wrapper="s-before-related"
        scope={blockScope}
      />

      <HookSlot name="product:related.start" />
      <ProductRelated productId={product.id} />
      <HookSlot name="product:related.end" />

      {/* App-block hook `product.single.after_product_recommendations` — end of the product page */}
      <BlockHookSlot
        name="product.single.after_product_recommendations"
        wrapper="s-after-related"
        scope={blockScope}
      />

      <HookSlot name="product:end" />
    </Fragment>
  );
}
