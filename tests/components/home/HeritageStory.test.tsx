import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageStory } from '../../../app/components/home/HeritageStory';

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
  OrnamentDivider: (
    await vi.importActual<typeof import('../../../app/components/common/OrnamentDivider')>(
      '../../../app/components/common/OrnamentDivider'
    )
  ).OrnamentDivider,
}));

describe('HeritageStory', () => {
  it('renders merchant copy, image, divider and CTA', () => {
    const { container, getByText } = render(
      <HeritageStory
        data={{
          image: 'atelier.jpg',
          eyebrow: 'Our craft',
          title: 'Made by hand',
          text: 'Slow work, kept for years.',
          signature: 'The atelier',
          button_text: 'Read more',
          button_url: '/pages/about-us',
        }}
      />
    );

    expect(getByText('Our craft')).toBeTruthy();
    expect(getByText('Made by hand')).toBeTruthy();
    expect(getByText('Slow work, kept for years.')).toBeTruthy();
    expect(getByText('The atelier')).toBeTruthy();
    expect(container.querySelector('.hc-ornament')).toBeTruthy();
    expect(container.querySelector('.hc-story__image')?.getAttribute('src')).toBe('atelier.jpg');
    expect(getByText('Read more').closest('a')?.getAttribute('href')).toBe('/pages/about-us');
  });

  it('places the image on the end edge when chosen', () => {
    const { container } = render(<HeritageStory data={{ image_side: 'end' }} />);
    expect(container.querySelector('.hc-story')?.className).toContain('hc-story--image-end');
  });

  it('falls back to bilingual defaults when empty', () => {
    const { getByText } = render(<HeritageStory data={{}} />);
    expect(getByText('Made slowly. Kept for years.')).toBeTruthy();
    expect(getByText('Read our story')).toBeTruthy();
  });
});
