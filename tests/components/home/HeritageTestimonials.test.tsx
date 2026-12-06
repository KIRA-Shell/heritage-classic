import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeritageTestimonials } from '../../../app/components/home/HeritageTestimonials';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}));

vi.mock('../../../app/components/common', async () => ({
  TestimonialsCarousel: (
    await vi.importActual<typeof import('../../../app/components/common/TestimonialsCarousel')>(
      '../../../app/components/common/TestimonialsCarousel'
    )
  ).TestimonialsCarousel,
}));

describe('HeritageTestimonials', () => {
  it('renders merchant quotes with a city and stars', () => {
    const { container, getByText } = render(
      <HeritageTestimonials
        data={{
          eyebrow: 'In their words',
          items: [
            {
              'items.name': 'Layla',
              'items.role': 'Riyadh',
              'items.text': 'Kept like new.',
              'items.stars': 5,
            },
          ],
        }}
      />
    );

    expect(getByText('In their words')).toBeTruthy();
    expect(getByText('Layla')).toBeTruthy();
    expect(getByText('Riyadh')).toBeTruthy();
    expect(getByText('Kept like new.')).toBeTruthy();
    expect(container.querySelectorAll('.testimonial-card')).toHaveLength(1);
    expect(container.querySelectorAll('.testimonial-card__stars svg.is-on')).toHaveLength(5);
  });

  it('falls back to three bilingual quotes', () => {
    const { container, getByText } = render(<HeritageTestimonials data={{}} />);
    expect(container.querySelectorAll('.testimonial-card')).toHaveLength(3);
    expect(getByText('Layla A.')).toBeTruthy();
    expect(getByText('Omar S.')).toBeTruthy();
    expect(getByText('Noura M.')).toBeTruthy();
  });

  it('uses the merchant heading and description', () => {
    const { getByText } = render(
      <HeritageTestimonials
        data={{ title: 'Loved for years', description: 'Notes from customers.' }}
      />
    );
    expect(getByText('Loved for years')).toBeTruthy();
    expect(getByText('Notes from customers.')).toBeTruthy();
  });
});
