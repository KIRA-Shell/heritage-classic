import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritagePromo } from '../../../app/components/home/HeritagePromo';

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

describe('HeritagePromo', () => {
  it('renders the banner copy and internal CTA', () => {
    const { container, getByText } = render(
      <HeritagePromo
        data={{
          image: 'promo.jpg',
          eyebrow: 'Private event',
          title: 'An evening of craft',
          subtitle: 'Join the makers.',
          button_text: 'Reserve',
          button_url: '/pages/contact',
          align: 'center',
          overlay: 'strong',
        }}
      />
    );

    expect(getByText('An evening of craft')).toBeTruthy();
    expect(getByText('Join the makers.')).toBeTruthy();
    expect(container.querySelector('.hc-promo')?.className).toContain('hc-promo--center');
    expect(container.querySelector('.hc-promo')?.className).toContain('hc-promo--strong');
    expect(container.querySelector('.hc-promo__image')?.getAttribute('src')).toBe('promo.jpg');
    expect(getByText('Reserve').closest('a')?.getAttribute('href')).toBe('/pages/contact');
  });

  it('serves a separate mobile image when supplied', () => {
    const { container } = render(
      <HeritagePromo data={{ image: 'wide.jpg', mobile_image: 'portrait.jpg' }} />
    );
    expect(container.querySelector('source')?.getAttribute('srcset')).toBe('portrait.jpg');
  });

  it('opens an external CTA safely', () => {
    const { getByText } = render(
      <HeritagePromo data={{ title: 'Event', button_text: 'Book', button_url: 'https://example.com' }} />
    );
    const link = getByText('Book');
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('falls back to bilingual defaults', () => {
    const { getByText } = render(<HeritagePromo data={{}} />);
    expect(getByText('An evening of craft')).toBeTruthy();
    expect(getByText('Reserve your place')).toBeTruthy();
  });
});
