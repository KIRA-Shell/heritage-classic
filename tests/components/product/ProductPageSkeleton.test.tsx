import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { ProductPageSkeleton } from '../../../app/components/product/ProductPageSkeleton';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

describe('ProductPageSkeleton', () => {
  it('announces the loading state', () => {
    const { container, getByText } = render(<ProductPageSkeleton />);

    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(getByText('Loading product')).toBeTruthy();
  });

  it('mirrors the gallery and buy-box grid without generic spacing', () => {
    const { container } = render(<ProductPageSkeleton />);
    const hero = container.querySelector('.hc-product-hero');

    expect(hero?.querySelector('.hc-product-skeleton__gallery')).toBeTruthy();
    expect(hero?.querySelector('.hc-product-skeleton__info')).toBeTruthy();
    expect(container.querySelectorAll('.hc-product-skeleton__line').length).toBeGreaterThan(3);
    expect(container.querySelector('.hc-product-skeleton__button')).toBeTruthy();
  });
});
