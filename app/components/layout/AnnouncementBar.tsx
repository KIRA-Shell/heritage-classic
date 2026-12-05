import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from '../icons';
import {
  announcementDismissKey,
  readAnnouncementSettings,
  type AnnouncementMessage,
} from '../../lib/heritageSettings';

const EXTERNAL_URL = /^https?:\/\//i;

function isExternal(url: string): boolean {
  return EXTERNAL_URL.test(url);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
}

/** The rotating announcement strip above the header. */
export function AnnouncementBar() {
  const { theme } = useTwilight();
  const { t, locale } = useTranslation();
  const settings = useMemo(
    () => readAnnouncementSettings(theme?.settings, locale),
    [theme?.settings, locale]
  );
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // A store that has not saved the collection yet still gets a complete strip:
  // the manifest's defaults live in the dashboard, not in the storefront
  // settings, so the theme supplies localized defaults of its own.
  const messages = useMemo<AnnouncementMessage[]>(() => {
    if (settings.messages.length) return settings.messages;
    return [
      {
        text: t(
          'blocks.announcement.default_message_1',
          'Complimentary shipping on orders over SAR 300'
        ),
      },
      {
        text: t(
          'blocks.announcement.default_message_2',
          'Discover the new season collection'
        ),
        url: '/offers',
      },
    ];
  }, [settings.messages, locale, t]);

  const lastLength = useRef(messages.length);

  const dismissKey = useMemo(() => announcementDismissKey(messages), [messages]);

  // A visitor who closed the bar should not see it again for the same messages.
  useEffect(() => {
    if (!settings.dismissible) {
      setDismissed(false);
      return;
    }
    try {
      setDismissed(window.localStorage.getItem(dismissKey) === '1');
    } catch {
      setDismissed(false);
    }
  }, [dismissKey, settings.dismissible]);

  // A new locale or a changed message list starts from the first message.
  useEffect(() => {
    if (lastLength.current !== messages.length) setIndex(0);
    lastLength.current = messages.length;
  }, [messages.length]);

  useEffect(() => {
    if (
      !settings.enabled ||
      !settings.autoplay ||
      paused ||
      dismissed ||
      messages.length < 2 ||
      prefersReducedMotion()
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % messages.length);
    }, settings.interval);
    return () => window.clearInterval(timer);
  }, [
    settings.enabled,
    settings.autoplay,
    settings.interval,
    messages.length,
    paused,
    dismissed,
  ]);

  if (!settings.enabled || dismissed || messages.length === 0) return null;

  const message: AnnouncementMessage = messages[index] ?? messages[0];
  const hasControls = messages.length > 1;
  const style = {
    '--hc-announcement-bg': settings.background,
    '--hc-announcement-color': settings.color,
  } as CSSProperties;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(dismissKey, '1');
    } catch {
      // Storage can be unavailable in private browsing; the bar still closes.
    }
  };

  const previous = () =>
    setIndex((current) =>
      current === 0 ? messages.length - 1 : current - 1
    );
  const next = () =>
    setIndex((current) => (current + 1) % messages.length);

  const content = <span className="hc-announcement__text">{message.text}</span>;
  const linked = message.url ? (
    isExternal(message.url) ? (
      <a
        className="hc-announcement__link"
        href={message.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </a>
    ) : (
      <Link className="hc-announcement__link" to={message.url}>
        {content}
      </Link>
    )
  ) : (
    content
  );

  return (
    <aside
      className="hc-announcement"
      aria-label={t('blocks.announcement.label', 'Announcements')}
      style={style}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hc-announcement__inner container">
        <div
          className="hc-announcement__message"
          key={index}
          aria-live={paused ? 'polite' : 'off'}
          aria-atomic="true"
        >
          {linked}
        </div>

        {hasControls && (
          <div className="hc-announcement__controls">
            <button
              type="button"
              className="hc-announcement__control hc-announcement__control--prev"
              aria-label={t('blocks.announcement.previous', 'Previous message')}
              onClick={previous}
            >
              <ArrowRightIcon aria-hidden="true" />
            </button>
            <button
              type="button"
              className="hc-announcement__control hc-announcement__control--next"
              aria-label={t('blocks.announcement.next', 'Next message')}
              onClick={next}
            >
              <ArrowLeftIcon aria-hidden="true" />
            </button>
          </div>
        )}

        {settings.dismissible && (
          <button
            type="button"
            className="hc-announcement__dismiss"
            aria-label={t('blocks.announcement.dismiss', 'Dismiss announcement')}
            onClick={dismiss}
          >
            <CloseIcon aria-hidden="true" />
          </button>
        )}
      </div>
    </aside>
  );
}
