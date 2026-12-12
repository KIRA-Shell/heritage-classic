import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { ArrowLeftIcon, ArrowRightIcon } from '../icons';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import {
  bool,
  choice,
  collectionRows,
  HERITAGE_PHOTOS,
  localized,
  rowField,
  safeUrl,
  str,
  type BlockRow,
} from '../../lib/heritageBlocks';

const EXTERNAL_URL = /^https?:\/\//i;

interface HeroSlide {
  image: string;
  mobileImage: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonUrl: string;
  align: 'start' | 'center' | 'end';
}

const SPEEDS: Record<string, number> = { slow: 9000, normal: 6500, fast: 4500 };

function readSlide(row: BlockRow, locale: string): HeroSlide | null {
  const prefix = 'slides';
  const title = localized(rowField(row, 'title', prefix), locale);
  const image = str(rowField(row, 'image', prefix));
  if (!title && !image) return null;
  const align = choice(rowField(row, 'align', prefix));
  return {
    image,
    mobileImage: str(rowField(row, 'mobile_image', prefix)),
    eyebrow: localized(rowField(row, 'eyebrow', prefix), locale),
    title,
    subtitle: localized(rowField(row, 'subtitle', prefix), locale),
    buttonText: localized(rowField(row, 'button_text', prefix), locale),
    buttonUrl: safeUrl(rowField(row, 'button_url', prefix)),
    align: align === 'center' || align === 'end' ? align : 'start',
  };
}

function Cta({ slide }: { slide: HeroSlide }) {
  if (!slide.buttonText || !slide.buttonUrl) return null;
  const className = 'hc-btn hc-btn--gold hc-hero__cta';
  return EXTERNAL_URL.test(slide.buttonUrl) ? (
    <a
      className={className}
      href={slide.buttonUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      {slide.buttonText}
    </a>
  ) : (
    <Link className={className} to={slide.buttonUrl}>
      {slide.buttonText}
    </Link>
  );
}

/**
 * `hc-hero` — a full-width, autoplaying image carousel with one headline,
 * subtitle and optional CTA per slide.
 *
 * The track is a native RTL-aware scroll container, so the first slide is in
 * the server HTML (good for LCP and SEO) and there is no third-party slider to
 * hydrate. Motion honours `prefers-reduced-motion`; a visible pause button keeps
 * the autoplay WCAG-conformant.
 */
export const HeritageHero = memo(function HeritageHero({ data }: { data: Record<string, unknown> }) {
  const { t, locale, isRTL } = useTranslation();
  const { theme } = useTwilight();
  // Height comes from the block, with a theme-wide default as a fallback.
  const heroHeight =
    choice(data.height) ||
    choice((theme?.settings as { hc_hero_height?: unknown } | undefined)?.hc_hero_height);
  const heightClass = ['full', '70', '50'].includes(heroHeight)
    ? ` hc-hero--h-${heroHeight}`
    : '';
  const motionAllowed = useMotionAllowed();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const slides = useMemo<HeroSlide[]>(() => {
    const merchant = collectionRows(data.slides)
      .map((row) => readSlide(row, locale))
      .filter((slide): slide is HeroSlide => slide !== null);
    if (merchant.length) return merchant;

    return [
      {
        image: HERITAGE_PHOTOS.atelier,
        mobileImage: '',
        eyebrow: t('blocks.home.hc_hero.default_eyebrow_1', 'The Heritage Collection'),
        title: t('blocks.home.hc_hero.default_title_1', 'Timeless pieces, made to be kept'),
        subtitle: t(
          'blocks.home.hc_hero.default_subtitle_1',
          'Considered silhouettes, natural materials and quiet details, crafted for a life well lived.'
        ),
        buttonText: t('blocks.home.hc_hero.default_cta', 'Explore the collection'),
        buttonUrl: '/products',
        align: 'start',
      },
      {
        image: HERITAGE_PHOTOS.editorial,
        mobileImage: '',
        eyebrow: t('blocks.home.hc_hero.default_eyebrow_2', 'The Atelier Edit'),
        title: t('blocks.home.hc_hero.default_title_2', 'Quiet luxury, in every detail'),
        subtitle: t(
          'blocks.home.hc_hero.default_subtitle_2',
          'A considered edit of tailored layers, fine leather and pieces that grow more beautiful with time.'
        ),
        buttonText: t('blocks.home.hc_hero.default_cta_2', 'Discover the edit'),
        buttonUrl: '/products?source=latest',
        align: 'center',
      },
      {
        image: HERITAGE_PHOTOS.coats,
        mobileImage: '',
        eyebrow: t('blocks.home.hc_hero.default_eyebrow_3', 'Private Offers'),
        title: t('blocks.home.hc_hero.default_title_3', 'An invitation to the exceptional'),
        subtitle: t(
          'blocks.home.hc_hero.default_subtitle_3',
          'Selected pieces, offered for a limited time. Discover them before they are gone.'
        ),
        buttonText: t('blocks.home.hc_hero.default_cta_3', 'View offers'),
        buttonUrl: '/offers',
        align: 'end',
      },
    ];
  }, [data.slides, locale, t]);

  const count = slides.length;
  const autoplay = bool(data.autoplay, true) && motionAllowed;
  const speed = SPEEDS[choice(data.autoplay_speed)] ?? SPEEDS.normal;
  const playing = autoplay && !userPaused && !hovered && !focused && count > 1;
  const overlay = choice(data.overlay) || 'soft';

  const goTo = useCallback(
    (next: number) => {
      const element = track.current;
      if (!element) return;
      const target = Math.max(0, Math.min(count - 1, next));
      element.scrollTo({
        left: (isRTL ? -1 : 1) * target * element.clientWidth,
        behavior: 'smooth',
      });
      setIndex(target);
    },
    [count, isRTL]
  );

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      goTo((index + 1) % count);
    }, speed);
    return () => window.clearInterval(timer);
  }, [playing, speed, index, count, goTo]);

  const onScroll = () => {
    const element = track.current;
    if (!element) return;
    const next = Math.round(Math.abs(element.scrollLeft) / Math.max(1, element.clientWidth));
    if (next !== index) setIndex(Math.max(0, Math.min(count - 1, next)));
  };

  if (!count) return null;

  const PreviousIcon = isRTL ? ArrowRightIcon : ArrowLeftIcon;
  const NextIcon = isRTL ? ArrowLeftIcon : ArrowRightIcon;

  return (
    <section
      className={`hc-hero hc-hero--overlay-${overlay}${heightClass}`}
      aria-roledescription={t('blocks.home.hc_hero.carousel', 'carousel')}
      aria-label={t('blocks.home.hc_hero.label', 'Featured collection')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
    >
      <div
        ref={track}
        className="hc-hero__track hide-scroll"
        onScroll={onScroll}
        aria-live={playing ? 'off' : 'polite'}
      >
        {slides.map((slide, slideIndex) => {
          return (
            <article
              key={`${slide.title}-${slideIndex}`}
              className={`hc-hero__slide hc-hero__slide--${slide.align}`}
              role="group"
              aria-roledescription={t('blocks.home.hc_hero.slide', 'slide')}
              aria-label={`${slideIndex + 1} ${t('blocks.home.count_of', 'of')} ${count}`}
            >
              <picture className="hc-hero__media">
                {slide.mobileImage ? (
                  <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                ) : null}
                <img
                  className="hc-hero__image"
                  src={slide.image}
                  alt=""
                  loading={slideIndex === 0 ? 'eager' : 'lazy'}
                  fetchPriority={slideIndex === 0 ? 'high' : 'auto'}
                  decoding={slideIndex === 0 ? 'sync' : 'async'}
                  width={1920}
                  height={960}
                />
              </picture>
              <div className="hc-hero__shade" aria-hidden="true" />
              <div className="hc-hero__content container">
                <div className="hc-hero__copy">
                  {slide.eyebrow ? <p className="hc-eyebrow">{slide.eyebrow}</p> : null}
                  {slide.title ? <h2 className="hc-hero__title">{slide.title}</h2> : null}
                  {slide.subtitle ? <p className="hc-hero__subtitle">{slide.subtitle}</p> : null}
                  <Cta slide={slide} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {count > 1 ? (
        <>
          <div className="hc-hero__arrows">
            <button
              type="button"
              className="hc-hero__arrow"
              aria-label={t('blocks.home.hc_hero.previous', 'Previous slide')}
              onClick={() => goTo((index - 1 + count) % count)}
            >
              <PreviousIcon aria-hidden="true" />
            </button>
            <button
              type="button"
              className="hc-hero__arrow"
              aria-label={t('blocks.home.hc_hero.next', 'Next slide')}
              onClick={() => goTo((index + 1) % count)}
            >
              <NextIcon aria-hidden="true" />
            </button>
          </div>

          <div className="hc-hero__dots" role="group" aria-label={t('blocks.home.hc_hero.pagination', 'Slides')}>
            {slides.map((slide, dotIndex) => (
              <button
                key={`dot-${dotIndex}`}
                type="button"
                className={`hc-hero__dot${dotIndex === index ? ' is-active' : ''}`}
                aria-label={`${t('blocks.home.hc_hero.go_to', 'Go to slide')} ${dotIndex + 1}`}
                aria-current={dotIndex === index ? 'true' : undefined}
                onClick={() => goTo(dotIndex)}
              />
            ))}
          </div>

          {autoplay ? (
            <button
              type="button"
              className="hc-hero__pause"
              aria-label={
                userPaused
                  ? t('blocks.home.hc_hero.play', 'Play slideshow')
                  : t('blocks.home.hc_hero.pause', 'Pause slideshow')
              }
              aria-pressed={userPaused}
              onClick={() => setUserPaused((paused) => !paused)}
            >
              {userPaused ? (
                <span className="hc-hero__pause-icon" aria-hidden="true">
                  ▶
                </span>
              ) : (
                <span className="hc-hero__pause-icon" aria-hidden="true">
                  ❚❚
                </span>
              )}
            </button>
          ) : null}
        </>
      ) : null}
    </section>
  );
});
