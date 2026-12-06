import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { OrnamentDivider } from '../common';
import { choice, HERITAGE_PHOTOS, localized, safeUrl, str } from '../../lib/heritageBlocks';

/**
 * `hc-story` — an editorial image-and-text band with an ornamental divider and
 * a single CTA. The image can sit on the start or end edge in either language.
 */
export const HeritageStory = memo(function HeritageStory({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();
  const image = str(data.image) || HERITAGE_PHOTOS.story;
  const eyebrow = localized(data.eyebrow, locale) || t('blocks.home.hc_story.eyebrow', 'Our story');
  const title =
    localized(data.title, locale) || t('blocks.home.hc_story.title', 'Made slowly. Kept for years.');
  const text =
    localized(data.text, locale) ||
    t(
      'blocks.home.hc_story.text',
      'We work with a small circle of craftspeople who share our belief in patience.'
    );
  const signature = localized(data.signature, locale) || t('blocks.home.hc_story.signature', 'The atelier');
  const cta = localized(data.button_text, locale) || t('blocks.home.hc_story.cta', 'Read our story');
  const url = safeUrl(data.button_url) || '/pages/about-us';
  const side = choice(data.image_side) === 'end' ? 'end' : 'start';

  return (
    <section
      className={`hc-block hc-story hc-story--image-${side}`}
      aria-labelledby="hc-story-title"
    >
      <div className="container hc-story__inner">
        <figure className="hc-story__media">
          <img
            className="hc-story__image"
            src={image}
            alt=""
            width={1200}
            height={1400}
            loading="lazy"
            decoding="async"
          />
          <span className="hc-story__frame" aria-hidden="true" />
        </figure>

        <div className="hc-story__content">
          <p className="hc-eyebrow">{eyebrow}</p>
          <h2 id="hc-story-title" className="hc-story__title">
            {title}
          </h2>
          <OrnamentDivider className="hc-story__ornament" />
          <p className="hc-story__text">{text}</p>
          <p className="hc-story__signature">{signature}</p>
          <Link className="hc-btn hc-btn--gold hc-story__cta" to={url}>
            {cta}
          </Link>
        </div>
      </div>
    </section>
  );
});
