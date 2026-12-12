import { memo, useId } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { choice, HERITAGE_PHOTOS, localized, safeUrl, str } from '../../lib/heritageBlocks';

const EXTERNAL_URL = /^https?:\/\//i;
const HEIGHTS = new Set(['compact', 'medium', 'tall', 'full']);

/**
 * `hc-wide-banner` — one full-bleed banner with its own height scale, overlay
 * and alignment. The merchant can place it between any two sections and give
 * it a different role from the hero: a seasonal image, a gift edit, a single
 * campaign, or a quiet quote.
 *
 * It reuses the promotional banner's surface styles so the two blocks share
 * one visual language; only the height modifiers are new.
 */
export const HeritageWideBanner = memo(function HeritageWideBanner({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();
  const titleId = useId();
  const image = str(data.image) || HERITAGE_PHOTOS.coats;
  const mobileImage = str(data.mobile_image);
  const eyebrow =
    localized(data.eyebrow, locale) || t('blocks.home.hc_wide_banner.eyebrow', 'The collection');
  const title =
    localized(data.title, locale) || t('blocks.home.hc_wide_banner.title', 'Pieces chosen to stay');
  const subtitle =
    localized(data.subtitle, locale) ||
    t(
      'blocks.home.hc_wide_banner.subtitle',
      'Fashion, jewellery, accessories and gifts, considered under one roof.'
    );
  const cta =
    localized(data.button_text, locale) || t('blocks.home.hc_wide_banner.cta', 'Shop the edit');
  const url = safeUrl(data.button_url) || '/products';

  const rawAlign = choice(data.align);
  const align = rawAlign === 'center' || rawAlign === 'end' ? rawAlign : 'start';
  const rawOverlay = choice(data.overlay);
  const overlay = rawOverlay === 'none' || rawOverlay === 'strong' ? rawOverlay : 'soft';
  const rawHeight = choice(data.height);
  const height = HEIGHTS.has(rawHeight) ? rawHeight : 'medium';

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
      className={`hc-promo hc-wide-banner hc-promo--${align} hc-promo--${overlay} hc-promo--h-${height}`}
      aria-labelledby={titleId}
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
          {eyebrow ? <p className="hc-eyebrow">{eyebrow}</p> : null}
          {title ? (
            <h2 id={titleId} className="hc-promo__title">
              {title}
            </h2>
          ) : null}
          {subtitle ? <p className="hc-promo__subtitle">{subtitle}</p> : null}
          {cta ? link : null}
        </div>
      </div>
    </section>
  );
});
