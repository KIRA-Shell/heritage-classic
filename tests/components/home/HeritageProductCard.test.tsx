import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { HeritageProductCard } from '../../../app/components/home/HeritageProductCard';

const mocks = vi.hoisted(() => ({
  detail: vi.fn((id: string) => ({ queryKey: ['products', 'detail', id], queryFn: async () => ({}) })),
  wishlist: { has: vi.fn(() => false), toggle: vi.fn() },
}));

vi.mock('@tanstack/react-query', () => ({
  useQuery: (options: { enabled?: boolean }) =>
    options.enabled
      ? {
          data: {
            images: [
              { url: 'primary.jpg' },
              { url: 'secondary.jpg' },
            ],
          },
        }
      : { data: undefined },
}));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { queries: { detail: mocks.detail } },
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (amount: number | string) => `SAR ${amount}` }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => mocks.wishlist,
}));

vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: ({
    children,
    productStatus,
    productType,
  }: {
    children?: React.ReactNode;
    productStatus?: string;
    productType?: string;
  }) => (
    <button type="button" data-status={productStatus} data-type={productType}>
      {children}
    </button>
  ),
}));

const product = {
  id: '123',
  name: 'Camel coat',
  subtitle: 'Brushed wool',
  url: '/p/camel-coat',
  price: 120,
  sale_price: 120,
  regular_price: 160,
  is_on_sale: true,
  is_out_of_stock: false,
  is_available: true,
  type: 'product',
  image: { url: 'primary.jpg', alt: 'Camel coat' },
};

describe('HeritageProductCard', () => {
  beforeEach(() => {
    mocks.wishlist.has.mockReturnValue(false);
    mocks.wishlist.toggle.mockClear();
  });

  it('renders the name, prices and a computed sale badge', () => {
    const { getByText, container } = render(
      <HeritageProductCard product={product as never} showWishlist showAddToCart />
    );

    expect(getByText('Camel coat')).toBeTruthy();
    expect(getByText('Brushed wool')).toBeTruthy();
    expect(getByText('SAR 120')).toBeTruthy();
    expect(getByText('SAR 160').tagName).toBe('S');
    expect(container.querySelector('.hc-product__badge')?.textContent).toBe('-25%');
  });

  it('keeps the one list image until the card is hovered, then shows the second', () => {
    const { container } = render(
      <HeritageProductCard product={product as never} showWishlist showAddToCart />
    );

    expect(container.querySelectorAll('.hc-product__image')).toHaveLength(1);

    fireEvent.pointerEnter(container.querySelector('.hc-product') as HTMLElement);

    const images = container.querySelectorAll('.hc-product__image');
    expect(images).toHaveLength(2);
    expect(images[1].getAttribute('src')).toBe('secondary.jpg');
    expect(mocks.detail).toHaveBeenCalledWith('123');
  });

  it('marks the wishlist button and toggles the numeric product id', () => {
    mocks.wishlist.has.mockReturnValue(true);
    const { getByRole } = render(
      <HeritageProductCard product={product as never} showWishlist showAddToCart />
    );

    const heart = getByRole('button', { name: 'Add or remove from wishlist' });
    expect(heart.getAttribute('aria-pressed')).toBe('true');
    expect(heart.getAttribute('data-id')).toBe('123');

    fireEvent.click(heart);
    expect(mocks.wishlist.toggle).toHaveBeenCalledWith(123);
  });

  it('shows the out-of-stock badge and disables the add button for it', () => {
    const { getByText, container } = render(
      <HeritageProductCard
        product={{ ...product, is_out_of_stock: true, is_available: false } as never}
        showWishlist={false}
        showAddToCart
      />
    );

    expect(getByText('Out of stock')).toBeTruthy();
    expect(container.querySelector('[data-status]')?.getAttribute('data-status')).toBe('out');
  });

  it('uses the theme placeholder when the list item has no photo', () => {
    const { container } = render(
      <HeritageProductCard
        product={{ ...product, image: {} } as never}
        showWishlist={false}
        showAddToCart={false}
      />
    );

    expect(container.querySelector('.hc-product')?.getAttribute('data-image-placeholder')).toBe(
      'true'
    );
    expect(container.querySelector('.hc-product__image')?.getAttribute('src')).toContain(
      'placeholder.png'
    );
  });
});
