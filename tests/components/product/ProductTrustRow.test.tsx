import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { ProductTrustRow } from '../../../app/components/product/ProductTrustRow';

const mocks = vi.hoisted(() => ({
  settings: {} as Record<string, unknown>,
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: mocks.settings } }),
}));

beforeEach(() => {
  mocks.settings = {};
});

describe('ProductTrustRow', () => {
  it('renders the three promises by default', () => {
    const { container, getByText } = render(<ProductTrustRow />);

    expect(container.querySelectorAll('.hc-product-trust__item')).toHaveLength(3);
    expect(getByText('Secure payment')).toBeTruthy();
    expect(getByText('Careful delivery')).toBeTruthy();
    expect(getByText('After-sales care')).toBeTruthy();
  });

  it('drops the delivery promise for a product that does not ship', () => {
    const { container, getByText } = render(<ProductTrustRow requiresShipping={false} />);

    expect(container.querySelectorAll('.hc-product-trust__item')).toHaveLength(2);
    expect(getByText('Secure payment')).toBeTruthy();
    expect(getByText('After-sales care')).toBeTruthy();
    expect(container.textContent).not.toContain('Careful delivery');
  });

  it('renders nothing when the merchant turns it off', () => {
    mocks.settings = { hc_product_show_trust: false };
    const { container } = render(<ProductTrustRow />);
    expect(container.innerHTML).toBe('');
  });

  it('renders when the merchant leaves it on or unset', () => {
    mocks.settings = { hc_product_show_trust: true };
    const { container } = render(<ProductTrustRow />);
    expect(container.querySelector('.hc-product-trust')).toBeTruthy();
  });
});
