import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageFeatures } from '../../../app/components/home/HeritageFeatures';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}));

vi.mock('../../../app/components/common', async () => ({
  OrnamentDivider: (
    await vi.importActual<typeof import('../../../app/components/common/OrnamentDivider')>(
      '../../../app/components/common/OrnamentDivider'
    )
  ).OrnamentDivider,
}));

describe('HeritageFeatures', () => {
  it('renders merchant promise items', () => {
    const { container, getByText } = render(
      <HeritageFeatures
        data={{
          items: [
            { 'items.icon': 'delivery', 'items.title': 'Fast delivery', 'items.text': 'In two days' },
            { 'items.icon': 'payment', 'items.title': 'Secure payment', 'items.text': 'Encrypted' },
          ],
        }}
      />
    );

    expect(getByText('Fast delivery')).toBeTruthy();
    expect(getByText('In two days')).toBeTruthy();
    expect(container.querySelectorAll('.hc-feature')).toHaveLength(2);
    expect(container.querySelectorAll('.hc-feature__icon')).toHaveLength(2);
  });

  it('shows the four ready-made promises when empty', () => {
    const { container, getByText } = render(<HeritageFeatures data={{}} />);
    expect(container.querySelectorAll('.hc-feature')).toHaveLength(4);
    expect(getByText('Complimentary delivery')).toBeTruthy();
    expect(getByText('Secure payment')).toBeTruthy();
    expect(getByText('Lifetime care')).toBeTruthy();
    expect(getByText('Signature packaging')).toBeTruthy();
  });

  it('never renders more than four items', () => {
    const items = Array.from({ length: 6 }, (_, index) => ({
      'items.title': `Promise ${index + 1}`,
    }));
    const { container } = render(<HeritageFeatures data={{ items }} />);
    expect(container.querySelectorAll('.hc-feature')).toHaveLength(4);
  });

  it('skips rows without a title', () => {
    const { container } = render(
      <HeritageFeatures data={{ items: [{ 'items.text': 'No title' }] }} />
    );
    expect(container.querySelector('.hc-features')).toBeTruthy();
    expect(container.querySelectorAll('.hc-feature')).toHaveLength(4);
  });
});
