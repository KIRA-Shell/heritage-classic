import { memo, useMemo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { TestimonialsCarousel, type TestimonialItem } from '../common';
import {
  bool,
  collectionRows,
  localized,
  numberIn,
  rowField,
  str,
} from '../../lib/heritageBlocks';

function readItem(row: Record<string, unknown>, locale: string): TestimonialItem | null {
  const prefix = 'items';
  const name = localized(rowField(row, 'name', prefix), locale);
  const text = localized(rowField(row, 'text', prefix), locale);
  if (!name && !text) return null;
  return {
    name,
    role: localized(rowField(row, 'role', prefix), locale),
    avatar: str(rowField(row, 'avatar', prefix)),
    text,
    stars: numberIn(rowField(row, 'stars', prefix), 5, 1, 5),
  };
}

/**
 * `hc-testimonials` — customer notes in the shared testimonial rail. The
 * merchant edits each row (name, city, stars, quote, optional avatar), and the
 * locale defaults keep the section warm before content is saved.
 */
export const HeritageTestimonials = memo(function HeritageTestimonials({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();

  const items = useMemo<TestimonialItem[]>(() => {
    const merchant = collectionRows(data.items)
      .map((row) => readItem(row, locale))
      .filter((item): item is TestimonialItem => item !== null);
    if (merchant.length) return merchant;

    const defaults = [
      {
        name: 'Layla A.',
        role: 'Riyadh',
        text: 'The coat arrived wrapped like a gift. Three winters on, it still feels like the first day.',
      },
      {
        name: 'Omar S.',
        role: 'Jeddah',
        text: 'Quiet quality you notice in the details — the stitching, the weight, the way it falls.',
      },
      {
        name: 'Noura M.',
        role: 'Dammam',
        text: 'A rare shop that lets the pieces speak. The gold chain has become part of me.',
      },
    ];
    return defaults.map((fallback, index) => {
      const number = index + 1;
      return {
        name: t(`blocks.home.hc_testimonials.default_name_${number}`, fallback.name),
        role: t(`blocks.home.hc_testimonials.default_role_${number}`, fallback.role),
        text: t(`blocks.home.hc_testimonials.default_text_${number}`, fallback.text),
        stars: 5,
      };
    });
  }, [data.items, locale, t]);

  if (!items.length) return null;

  const eyebrow = localized(data.eyebrow, locale);
  const title =
    localized(data.title, locale) || t('blocks.home.hc_testimonials.title', 'Kept, worn, loved');
  const description = localized(data.description, locale);

  return (
    <section className="hc-block hc-testimonials-band" aria-label={title}>
      <TestimonialsCarousel
        items={items}
        title={title}
        description={description}
        eyebrow={eyebrow}
        autoPlay={bool(data.autoplay, true)}
      />
    </section>
  );
});
