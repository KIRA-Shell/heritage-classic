import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { choice, HERITAGE_PHOTOS, localized, safeUrl, str } from '../../lib/heritageBlocks';

const EXTERNAL_URL = /^https?:\/\//i;

/**
 * `hc-promo` — one large, full-bleed promotional banner with a short message
 * and a single CTA. Unlike the hero it never rotates, so it stays calm between
 * moving sections.
 */
export const HeritagePromo = memo(function HeritagePromo({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();
  const image = str(data.image) || HERITAGE_PHOTOS.coats;
  const mobileImage = str(data.mobile_image);
  const eyebrow = localized(data.eyebrow, locale) || t('blocks.home.hc_promo.eyebrow', 'Private event');
  const title = localized(data.title, locale) || t('blocks.home.hc_promo.title', 'An evening of craft');
  const subtitle =
    localized(data.subtitle, locale) ||
    t(
      'blocks.home.hc_promo.subtitle',
      'Join us for a quiet evening of leatherwork, fine jewellery and conversation with the makers.'
    );
  const cta = localized(data.button_text, locale) || t('blocks.home.hc_promo.cta', 'Reserve your place');
  const url = safeUrl(data.button_url) || '/products';
  const align = choice(data.align) === 'center' || choice(data.align) === 'end' ? choice(data.align) : 'start';
  const overlay = choice(data.overlay) === 'strong' ? 'strong' : 'soft';

  const link = EXTERNAL_URL.test(url) ? (
    <a className="hc-btn hc-btn--gold" href={url} target="_blank" rel="noopener noreferrer">
      {cta}
    </a>
  ) : (
    <Link className="hc-btn hc-btn--gold" to={url}>
      {cta}
    </Link>
  );

  return (
    <section
      className={`hc-promo hc-promo--${align} hc-promo--${overlay}`}
      aria-labelledby="hc-promo-title"
    >
      <picture className="hc-promo__media">
        {mobileImage ? <source media="(max-width: 767px)" srcSet={mobileImage} /> : null}
        <img
          className="hc-promo__image"
          src={image}
          alt=""
          width={1920}
          height={800}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <span className="hc-promo__shade" aria-hidden="true" />
      <div className="hc-promo__content container">
        <div className="hc-promo__copy">
          <p className="hc-eyebrow">{eyebrow}</p>
          <h2 id="hc-promo-title" className="hc-promo__title">
            {title}
          </h2>
          <p className="hc-promo__subtitle">{subtitle}</p>
          {cta ? link : null}
        </div>
      </div>
    </section>
  );
});
