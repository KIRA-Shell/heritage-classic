import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HeritageBrandsPage } from '../../../app/components/brands/HeritageBrandsPage';

const list = vi.fn();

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
  Breadcrumb: () => null,
  NoContent: ({ message }: { message: string }) => <p data-testid="brands-empty">{message}</p>,
  Image: ({ src, alt }: { src?: string; alt?: string }) => <img src={src} alt={alt} />,
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-testid={name} />,
}));

vi.mock('@salla.sa/twilight-theme-engine/api/brands', () => ({
  brand: { list: (...args: unknown[]) => list(...args) },
}));

const firstPage = [
  {
    id: 1,
    name: 'Atelier Nord',
    url: '/brands/1',
    logo: 'nord.png',
    en_char: 'A',
    ar_char: 'أ',
  },
  {
    id: 2,
    name: 'Bonn & Co',
    url: '/brands/2',
    logo: 'bonn.png',
    en_char: 'B',
    ar_char: 'ب',
  },
];

function renderPage(props: Partial<React.ComponentProps<typeof HeritageBrandsPage>> = {}) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <HeritageBrandsPage
        page={{ title: 'Brands' } as never}
        brands={firstPage as never}
        {...props}
      />
    </QueryClientProvider>
  );
}

describe('HeritageBrandsPage', () => {
  beforeEach(() => {
    list.mockReset();
    for (const key of Object.keys(settings)) delete settings[key];
  });

  it('groups brands by letter and links to each brand page', () => {
    const { container } = renderPage();

    expect(container.querySelector('h1')?.textContent).toBe('Brands');
    expect(container.querySelector('.hc-brands__count')?.textContent).toBe('2 brands');
    expect(
      Array.from(container.querySelectorAll('.hc-brands__letter')).map((node) => node.textContent)
    ).toEqual(['A', 'B']);

    const links = Array.from(container.querySelectorAll('.hc-brand__link'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/brands/1', '/brands/2']);
  });

  it('loads the following pages behind the "load more" button', async () => {
    list.mockResolvedValue({
      items: [
        {
          id: 3,
          name: 'Casa Luz',
          url: '/brands/3',
          logo: 'luz.png',
          en_char: 'C',
          ar_char: 'ج',
        },
      ],
      next: null,
    });

    const { container, getByRole } = renderPage({ pagination: { next: '?page=2' } as never });

    fireEvent.click(getByRole('button', { name: 'Load more brands' }));

    await waitFor(() => {
      expect(container.querySelectorAll('.hc-brand__link').length).toBe(3);
    });
    expect(list).toHaveBeenCalledWith(2);
    expect(container.querySelectorAll('.hc-brands__letter').length).toBe(3);
  });

  it('shows the empty state when no brands exist', () => {
    const { getByTestId } = renderPage({ brands: [] as never });
    expect(getByTestId('brands-empty').textContent).toBe('No brands yet');
  });
});
