import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageWideBanner } from '../../../app/components/home/HeritageWideBanner';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
    isRTL: false,
    direction: 'ltr',
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children?: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe('HeritageWideBanner', () => {
  it('renders the bilingual defaults when nothing is saved', () => {
    const { getByText, container } = render(<HeritageWideBanner data={{}} />);
    expect(getByText('The collection')).toBeTruthy();
    expect(getByText('Pieces chosen to stay')).toBeTruthy();
    expect(getByText('Shop the edit')).toBeTruthy();
    expect(container.querySelector('.hc-promo--h-medium')).toBeTruthy();
  });

  it('renders merchant copy, image and mobile source', () => {
    const { getByText, container } = render(
      <HeritageWideBanner
        data={{
          image: 'desktop.jpg',
          mobile_image: 'mobile.jpg',
          eyebrow: 'Gift edit',
          title: 'For the season',
          subtitle: 'Small things, thoughtfully chosen.',
          button_text: 'Discover',
          button_url: '/gifts',
        }}
      />
    );
    expect(getByText('Gift edit')).toBeTruthy();
    expect(getByText('For the season')).toBeTruthy();
    expect(getByText('Small things, thoughtfully chosen.')).toBeTruthy();
    expect(container.querySelector('img')?.getAttribute('src')).toBe('desktop.jpg');
    expect(container.querySelector('source')?.getAttribute('srcset')).toBe('mobile.jpg');
    expect(container.querySelector('.hc-promo__content a')?.getAttribute('href')).toBe('/gifts');
  });

  it('opens an external button in a new tab', () => {
    const { container } = render(
      <HeritageWideBanner data={{ button_text: 'Visit', button_url: 'https://example.com' }} />
    );
    const link = container.querySelector('.hc-promo__content a') as HTMLAnchorElement;
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('applies alignment, overlay and height choices', () => {
    const { container } = render(
      <HeritageWideBanner
        data={{ align: 'center', overlay: 'none', height: 'full' }}
      />
    );
    const section = container.querySelector('.hc-promo') as HTMLElement;
    expect(section.className).toContain('hc-promo--center');
    expect(section.className).toContain('hc-promo--none');
    expect(section.className).toContain('hc-promo--h-full');
  });

  it('falls back to safe defaults for unknown choices', () => {
    const { container } = render(
      <HeritageWideBanner data={{ align: 'sideways', overlay: 'weird', height: 'huge' }} />
    );
    const section = container.querySelector('.hc-promo') as HTMLElement;
    expect(section.className).toContain('hc-promo--start');
    expect(section.className).toContain('hc-promo--soft');
    expect(section.className).toContain('hc-promo--h-medium');
  });
});
