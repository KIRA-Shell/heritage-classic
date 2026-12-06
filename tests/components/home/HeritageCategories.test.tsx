import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageCategories } from '../../../app/components/home/HeritageCategories';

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

// Only the divider, not the whole common barrel and its side effects.
vi.mock('../../../app/components/common', async () => ({
  OrnamentDivider: (
    await vi.importActual<typeof import('../../../app/components/common/OrnamentDivider')>(
      '../../../app/components/common/OrnamentDivider'
    )
  ).OrnamentDivider,
}));

describe('HeritageCategories', () => {
  it('renders picked store categories with their own names, images and links', () => {
    const { container, getByText } = render(
      <HeritageCategories
        data={{
          categories: [
            { id: 1, name: 'Jewellery', image: 'jewellery.jpg', url: '/c/jewellery' },
            { id: 2, name: 'Leather', image: 'leather.jpg', url: '/c/leather' },
          ],
        }}
      />
    );

    expect(container.querySelectorAll('.hc-category')).toHaveLength(2);
    expect(getByText('Jewellery')).toBeTruthy();
    expect(container.querySelector<HTMLAnchorElement>('.hc-category')?.getAttribute('href')).toBe(
      '/c/jewellery'
    );
    expect(container.querySelectorAll('.hc-category__image')).toHaveLength(2);
  });

  it('uses the merchant cards when no store categories are picked', () => {
    const { container, getByText } = render(
      <HeritageCategories
        data={{
          items: [
            {
              'items.title': 'Atelier tailoring',
              'items.subtitle': 'Camel and wool',
              'items.image': 'tailoring.jpg',
              'items.url': '/categories/tailoring',
            },
          ],
        }}
      />
    );

    expect(getByText('Atelier tailoring')).toBeTruthy();
    expect(getByText('Camel and wool')).toBeTruthy();
    expect(container.querySelectorAll('.hc-category')).toHaveLength(1);
  });

  it('shows four ready-made categories when nothing is configured', () => {
    const { container, getByText } = render(<HeritageCategories data={{}} />);
    expect(container.querySelectorAll('.hc-category')).toHaveLength(4);
    expect(getByText('Tailoring')).toBeTruthy();
    expect(getByText('Jewellery')).toBeTruthy();
    expect(getByText('Fragrance')).toBeTruthy();
    expect(getByText('Leather')).toBeTruthy();
  });

  it('renders a three-column grid and a view-all link when asked', () => {
    const { container, getByText } = render(
      <HeritageCategories data={{ columns: '3', display_all_url: '/categories' }} />
    );
    expect(container.querySelector('.hc-categories__grid--3')).toBeTruthy();
    expect(getByText('View all categories').closest('a')?.getAttribute('href')).toBe(
      '/categories'
    );
  });

  it('shows the monogram when a category has no image', () => {
    const { container } = render(
      <HeritageCategories data={{ items: [{ 'items.title': 'Leather' }] }} />
    );
    expect(container.querySelector('.hc-category__monogram')?.textContent).toBe('L');
  });
});
