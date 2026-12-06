import { useMemo, useState, type ComponentProps } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { WishlistHeartButton } from '../product/WishlistHeartButton';
import { withImageFallback } from '../../lib/productImage';

type AddButtonProps = ComponentProps<typeof SallaAddProductButton>;

export interface HeritageProductCardProps {
  product: Product;
  showWishlist: boolean;
  showAddToCart: boolean;
  /** The first card is above the fold on some layouts, so it loads eagerly. */
  priority?: boolean;
}

function discountPercent(product: Product): number {
  if (!product.is_on_sale || !product.regular_price || !product.price) return 0;
  const paid = Number(product.price);
  if (!Number.isFinite(paid)) return 0;
  return Math.max(0, Math.round((1 - paid / product.regular_price) * 100));
}

/**
 * The product tile used by the `hc-products` block.
 *
 * The theme's shared card is built on the engine `ProductCard`, which only knows
 * the single image a list response sends. This card adds the second image on
 * hover by asking for the product detail lazily, on first hover or focus, so a
 * grid never pays for eight detail requests up front. Name, price, sale badge,
 * wishlist and add-to-bag all render from the list item on the server, so the
 * grid has real content before hydration.
 */
export function HeritageProductCard({
  product,
  showWishlist,
  showAddToCart,
  priority = false,
}: HeritageProductCardProps) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const wishlist = useWishlist();
  const [previewing, setPreviewing] = useState(false);
  const { product: cardProduct } = useMemo(() => withImageFallback(product), [product]);

  const detail = useQuery({
    ...productApi.queries.detail(String(product.id)),
    enabled: previewing && Boolean(product.id),
    staleTime: 5 * 60 * 1000,
  });

  const primary = cardProduct.image?.url;
  const secondary =
    detail.data?.images?.find((image) => image.url && image.url !== primary)?.url ?? '';
  const percent = discountPercent(product);
  const badge =
    product.is_out_of_stock
      ? t('pages.products.out_of_stock', 'Out of stock')
      : percent > 0
        ? `-${percent}%`
        : product.promotion_title || '';
  const productId = Number(product.id);
  const inWishlist = Number.isFinite(productId) ? wishlist.has(productId) : false;
  const addStatus: AddButtonProps['productStatus'] =
    product.is_out_of_stock || product.is_available === false ? 'out' : 'sale';
  const addType = (product.type ?? 'product') as AddButtonProps['productType'];

  return (
    <article
      className="hc-product"
      data-image-placeholder={!product.image?.url ? 'true' : undefined}
      onPointerEnter={() => setPreviewing(true)}
      onFocusCapture={() => setPreviewing(true)}
    >
      <div className="hc-product__media">
        <Link className="hc-product__image-link" to={product.url} aria-label={product.name}>
          {primary ? (
            <img
              className="hc-product__image hc-product__image--primary"
              src={primary}
              alt={cardProduct.image?.alt || product.name}
              width={800}
              height={1000}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
            />
          ) : null}
          {secondary ? (
            <img
              className="hc-product__image hc-product__image--secondary"
              src={secondary}
              alt=""
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
            />
          ) : null}
        </Link>

        {badge ? (
          <span className={`hc-product__badge${product.is_on_sale ? ' is-sale' : ''}`}>{badge}</span>
        ) : null}

        {showWishlist ? (
          <WishlistHeartButton
            productId={productId}
            ariaLabel={t('blocks.home.hc_products.toggle_wishlist', 'Add or remove from wishlist')}
            pressed={inWishlist}
            className={`hc-product__wishlist${inWishlist ? ' is-active' : ''}`}
            onClick={() => {
              setPreviewing(true);
              wishlist.toggle(productId);
            }}
          />
        ) : null}
      </div>

      <div className="hc-product__body">
        <h3 className="hc-product__name">
          <Link to={product.url}>{product.name}</Link>
        </h3>
        {product.subtitle ? <p className="hc-product__subtitle">{product.subtitle}</p> : null}
        <p className="hc-product__price">
          <span className="hc-product__current">
            {format(product.is_on_sale ? (product.sale_price ?? product.price) : product.price)}
          </span>
          {product.is_on_sale && product.regular_price ? (
            <s className="hc-product__regular">{format(product.regular_price)}</s>
          ) : null}
        </p>
      </div>

      {showAddToCart ? (
        <div className="hc-product__actions">
          <SallaAddProductButton
            productId={productId}
            productStatus={addStatus}
            productType={addType}
            quantity={1}
          >
            {t('blocks.home.hc_products.add_to_cart', 'Add to bag')}
          </SallaAddProductButton>
        </div>
      ) : null}
    </article>
  );
}
