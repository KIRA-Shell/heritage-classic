import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { HeritageHero } from '../../../app/components/home/HeritageHero';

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

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings: {} } }),
}));

vi.mock('../../../app/hooks/useMotionAllowed', () => ({
  useMotionAllowed: () => true,
}));

const slides = [
  {
    'slides.title': 'The heritage coat',
    'slides.subtitle': 'Cut for winter',
    'slides.eyebrow': 'New season',
    'slides.image': 'hero-1.jpg',
    'slides.mobile_image': 'hero-1-mobile.jpg',
    'slides.button_text': 'Explore',
    'slides.button_url': '/products',
    'slides.align': 'start',
  },
  {
    'slides.title': 'Evening edit',
    'slides.image': 'hero-2.jpg',
    'slides.button_text': 'See more',
    'slides.button_url': 'https://example.com/edit',
    'slides.align': 'center',
  },
];

describe('HeritageHero', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn();
  });

  it('renders one slide per merchant row with an eager first image', () => {
    const { container, getByText } = render(<HeritageHero data={{ slides }} />);
    const images = container.querySelectorAll('.hc-hero__image');

    expect(getByText('The heritage coat')).toBeTruthy();
    expect(getByText('Evening edit')).toBeTruthy();
    expect(images).toHaveLength(2);
    expect(images[0].getAttribute('loading')).toBe('eager');
    expect(images[1].getAttribute('loading')).toBe('lazy');
    expect(container.querySelector('source')?.getAttribute('srcset')).toBe('hero-1-mobile.jpg');
  });

  it('falls back to three bilingual placeholders when nothing is saved', () => {
    const { getByText, getAllByRole } = render(<HeritageHero data={{}} />);
    expect(getByText('Timeless pieces, made to be kept')).toBeTruthy();
    expect(getByText('Quiet luxury, in every detail')).toBeTruthy();
    expect(getByText('An invitation to the exceptional')).toBeTruthy();
    expect(getAllByRole('group').length).toBeGreaterThanOrEqual(3);
  });

  it('moves between slides with the arrows and dots', () => {
    const { getByLabelText, container } = render(<HeritageHero data={{ slides }} />);
    const track = container.querySelector('.hc-hero__track') as HTMLElement;

    fireEvent.click(getByLabelText('Next slide'));
    expect(Element.prototype.scrollTo).toHaveBeenCalled();
    expect(track.scrollTo).toHaveBeenCalled();

    fireEvent.click(getByLabelText('Go to slide 1'));
    expect(track.scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: 'smooth' });
  });

  it('pauses and resumes autoplay', () => {
    const { getByLabelText } = render(<HeritageHero data={{ slides }} />);
    const pause = getByLabelText('Pause slideshow');
    expect(pause.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(pause);
    expect(getByLabelText('Play slideshow').getAttribute('aria-pressed')).toBe('true');
  });

  it('opens an external slide CTA in a new tab and keeps internal links local', () => {
    const { container } = render(<HeritageHero data={{ slides }} />);
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('.hc-hero__cta'));

    expect(links[0].getAttribute('href')).toBe('/products');
    expect(links[0].getAttribute('target')).toBeNull();
    expect(links[1].getAttribute('href')).toBe('https://example.com/edit');
    expect(links[1].getAttribute('target')).toBe('_blank');
    expect(links[1].getAttribute('rel')).toContain('noopener');
  });

  it('applies alignment and overlay choices', () => {
    const { container } = render(
      <HeritageHero data={{ slides, overlay: 'strong' }} />
    );
    expect(container.querySelector('.hc-hero')?.className).toContain('hc-hero--overlay-strong');
    expect(container.querySelectorAll('.hc-hero__slide--start')).toHaveLength(1);
    expect(container.querySelectorAll('.hc-hero__slide--center')).toHaveLength(1);
  });

  it('applies the chosen banner height, and no height class by default', () => {
    for (const height of ['full', '70', '50']) {
      const { container, unmount } = render(<HeritageHero data={{ slides, height }} />);
      expect(container.querySelector('.hc-hero')?.className).toContain(`hc-hero--h-${height}`);
      unmount();
    }

    const { container } = render(<HeritageHero data={{ slides }} />);
    expect(container.querySelector('.hc-hero')?.className).not.toContain('hc-hero--h-');
  });
});
