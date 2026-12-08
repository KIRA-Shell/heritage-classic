import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductRelated } from '../../../app/components/product/ProductRelated';

const mocks = vi.hoisted(() => ({
  useQuery: vi.fn(),
  list: vi.fn((params: unknown) => ({ queryKey: ['products', params] })),
  settings: {} as Record<string, unknown>,
}));

vi.mock('@tanstack/react-query', () => ({ useQuery: mocks.useQuery }));

vi.mock('@salla.sa/twilight-theme-engine/api/product', () => ({
  product: { queries: { list: mocks.list } },
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (key: string, fallback?: string) => fallback ?? key,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: mocks.settings } }),
}));

vi.mock('../../../app/components/common', () => ({
  ScrollCarousel: ({ heading, children }: { heading?: React.ReactNode; children?: React.ReactNode }) => (
    <div data-testid="rail">
      {heading}
      {children}
    </div>
  ),
  OrnamentDivider: () => <span data-testid="ornament" />,
}));

vi.mock('../../../app/components/home/HeritageProductCard', () => ({
  HeritageProductCard: ({ product }: { product: Product }) => (
    <div data-testid="hc-card">{product.name}</div>
  ),
}));

const items = [
  { id: 1, name: 'Vase' },
  { id: 2, name: 'Bowl' },
] as unknown as Product[];

beforeEach(() => {
  mocks.useQuery.mockReset();
  mocks.list.mockClear();
  mocks.settings = {};
});

describe('ProductRelated', () => {
  it('reserves the row while related products load', () => {
    mocks.useQuery.mockReturnValue({ data: undefined, isSuccess: false, isError: false });
    const { container } = render(<ProductRelated productId={7} />);

    expect(container.querySelectorAll('.hc-product--skeleton')).toHaveLength(4);
    expect(container.querySelector('[data-testid="rail"]')).toBeNull();
    expect(mocks.list).toHaveBeenCalledWith({
      source: 'related',
      sourceValue: 7,
      perPage: 8,
    });
    expect(mocks.useQuery.mock.calls[0][0].enabled).toBe(true);
  });

  it('renders the home-page card for every related product', () => {
    mocks.useQuery.mockReturnValue({
      data: { items, next: null },
      isSuccess: true,
      isError: false,
    });
    const { container, getAllByTestId, getByText } = render(<ProductRelated productId={7} />);

    expect(getAllByTestId('hc-card')).toHaveLength(2);
    expect(getByText('Vase')).toBeTruthy();
    expect(getByText('Curated for you')).toBeTruthy();
    expect(getByText('Complete the collection')).toBeTruthy();
    expect(getByText('2 pieces')).toBeTruthy();
    expect(container.querySelectorAll('.hc-product--skeleton')).toHaveLength(0);
  });

  it('uses the merchant copy when set', () => {
    mocks.settings = {
      hc_product_related_eyebrow: 'From the atelier',
      hc_product_related_title: 'Pairs well with',
    };
    mocks.useQuery.mockReturnValue({
      data: { items, next: null },
      isSuccess: true,
      isError: false,
    });
    const { getByText } = render(<ProductRelated productId={7} />);

    expect(getByText('From the atelier')).toBeTruthy();
    expect(getByText('Pairs well with')).toBeTruthy();
  });

  it('drops the whole section when there is nothing to show', () => {
    mocks.useQuery.mockReturnValue({ data: { items: [], next: null }, isSuccess: true, isError: false });
    const { container } = render(<ProductRelated productId={7} />);
    expect(container.innerHTML).toBe('');
  });

  it('drops the whole section on error', () => {
    mocks.useQuery.mockReturnValue({ data: undefined, isSuccess: false, isError: true });
    const { container } = render(<ProductRelated productId={7} />);
    expect(container.innerHTML).toBe('');
  });
});
