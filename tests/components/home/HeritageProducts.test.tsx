import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageProducts } from '../../../app/components/home/HeritageProducts';

const mocks = vi.hoisted(() => ({
  useQuery: vi.fn(),
  list: vi.fn((params: unknown) => ({ queryKey: ['products', params], queryFn: async () => ({}) })),
}));

vi.mock('@tanstack/react-query', () => ({ useQuery: mocks.useQuery }));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { queries: { list: mocks.list } },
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

vi.mock('../../../app/components/common', async () => ({
  ScrollCarousel: (
    await vi.importActual<typeof import('../../../app/components/common/ScrollCarousel')>(
      '../../../app/components/common/ScrollCarousel'
    )
  ).ScrollCarousel,
}));

vi.mock('../../../app/components/home/HeritageProductCard', () => ({
  HeritageProductCard: ({ product }: { product: { name: string } }) => (
    <div className="stub-product-card">{product.name}</div>
  ),
}));

const items = [
  { id: '1', name: 'Camel coat' },
  { id: '2', name: 'Gold chain' },
  { id: '3', name: 'Leather bag' },
];

describe('HeritageProducts', () => {
  beforeEach(() => {
    mocks.useQuery.mockReturnValue({ data: { items }, isSuccess: true, isError: false });
    mocks.list.mockClear();
  });

  it('renders a card per product and the view-all link', () => {
    const { container, getByText } = render(
      <HeritageProducts data={{ title: 'The edit', display_all_url: '/products' }} />
    );

    expect(getByText('The edit')).toBeTruthy();
    expect(container.querySelectorAll('.stub-product-card')).toHaveLength(3);
    expect(getByText('View all products').closest('a')?.getAttribute('href')).toBe('/products');
  });

  it('requests the chosen source, limit and columns', () => {
    const { container } = render(
      <HeritageProducts data={{ source: 'offers', limit: 4, columns: '3' }} />
    );

    expect(mocks.list).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'offers', perPage: 4 })
    );
    expect(container.querySelector('.hc-products--columns-3')).toBeTruthy();
  });

  it('uses the picked categories as the source when asked', () => {
    render(<HeritageProducts data={{ source: 'categories', categories: [{ id: 12 }] }} />);
    expect(mocks.list).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'categories', sourceValue: [12] })
    );
  });

  it('shows a reserved skeleton while the first page loads', () => {
    mocks.useQuery.mockReturnValue({ data: undefined, isSuccess: false, isError: false });
    const { container } = render(<HeritageProducts data={{ limit: 4 }} />);

    expect(container.querySelectorAll('.hc-product--skeleton')).toHaveLength(4);
    expect(container.querySelector('.scroll-carousel')).toBeNull();
  });

  it('renders nothing when the source returns no products or fails', () => {
    mocks.useQuery.mockReturnValue({ data: { items: [] }, isSuccess: true, isError: false });
    const { container } = render(<HeritageProducts data={{}} />);
    expect(container.firstChild).toBeNull();

    mocks.useQuery.mockReturnValue({ data: undefined, isSuccess: false, isError: true });
    const failed = render(<HeritageProducts data={{}} />);
    expect(failed.container.firstChild).toBeNull();
  });
});
