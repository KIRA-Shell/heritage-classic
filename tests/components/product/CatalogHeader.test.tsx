import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { CatalogHeader } from '../../../app/components/product/CatalogHeader';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (key: string, fallback?: string) => fallback ?? key,
  }),
}));

const settings: Record<string, unknown> = {};
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt} />,
}));

const category = {
  id: 3,
  name: 'Silverware',
  description: '<p>Hand-finished pieces.</p>',
  image: 'https://cdn.example/cat.jpg',
  products_count: 12,
};

const page = { title: 'Silverware' } as never;

function renderCategory() {
  return render(
    <CatalogHeader
      page={page}
      source={{ type: 'categories', value: '3', entity: category } as never}
    />
  );
}

describe('CatalogHeader', () => {
  beforeEach(() => {
    for (const key of Object.keys(settings)) delete settings[key];
  });

  it('renders the category name, description and banner', () => {
    const { container, getByRole } = renderCategory();

    expect(getByRole('heading', { level: 1 }).textContent).toBe('Silverware');
    expect(container.querySelector('.hc-catalog-head__description')?.textContent).toContain(
      'Hand-finished pieces.'
    );
    expect(container.querySelector('.hc-catalog-head__banner img')?.getAttribute('src')).toBe(
      'https://cdn.example/cat.jpg'
    );
    expect(container.querySelector('.hc-catalog-head')?.className).toContain('has-banner');
  });

  it('drops the banner and description when the merchant hides them', () => {
    settings.hc_catalog_show_banner = false;
    settings.hc_catalog_show_description = false;

    const { container } = renderCategory();

    expect(container.querySelector('.hc-catalog-head__banner')).toBeNull();
    expect(container.querySelector('.hc-catalog-head__description')).toBeNull();
  });

  it('uses a merchant eyebrow override, and the listing eyebrow elsewhere', () => {
    settings.hc_catalog_header_eyebrow = 'The archive';

    const categoryRender = renderCategory();
    expect(categoryRender.container.querySelector('.hc-eyebrow')?.textContent).toBe('The archive');
    categoryRender.unmount();

    delete settings.hc_catalog_header_eyebrow;
    const listing = render(
      <CatalogHeader page={{ title: 'Search results' } as never} source={{ type: 'search' } as never} />
    );
    expect(listing.container.querySelector('.hc-eyebrow')?.textContent).toBe('Browse the collection');
  });
});
