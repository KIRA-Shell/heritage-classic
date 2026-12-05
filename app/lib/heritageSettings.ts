/**
 * Heritage Classic — layout settings.
 *
 * `twilight.json` is the source of truth for what a merchant can change. The
 * shapes that reach a component depend on the widget (a switch is a boolean, a
 * collection is an array of rows, a multilingual field may be a string or an
 * object keyed by language), so every reader here normalises first and only
 * then hands the component a small, predictable object.
 */

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const SAFE_URL = /^(?:https?:\/\/|\/|#|mailto:|tel:)/i;

/** First item of a dropdown value, whether it is a string or `[{ value }]`. */
function firstValue(raw: unknown): unknown {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first && typeof first === 'object' && 'value' in first) {
    return (first as { value?: unknown }).value;
  }
  return first;
}

function text(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim() : '';
}

function color(raw: unknown): string | undefined {
  const value = text(firstValue(raw));
  return HEX_COLOR.test(value) ? value : undefined;
}

/**
 * A multilingual text value. The dashboard can send either the resolved string
 * for the current language or an object such as `{ ar, en }`; both are handled.
 */
function localized(raw: unknown, locale: string): string {
  if (typeof raw === 'string') return raw.trim();
  if (!raw || typeof raw !== 'object') return '';
  const source = raw as Record<string, unknown>;
  const candidates = [source[locale], source.ar, source.en, source.value, source.text];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }
  return '';
}

function rowField(row: Record<string, unknown>, key: string, prefix: string): unknown {
  return row[key] ?? row[`${prefix}.${key}`];
}

export type AnnouncementSpeed = 'slow' | 'normal' | 'fast';

export interface AnnouncementMessage {
  text: string;
  url?: string;
}

export interface AnnouncementSettings {
  enabled: boolean;
  dismissible: boolean;
  autoplay: boolean;
  interval: number;
  background?: string;
  color?: string;
  messages: AnnouncementMessage[];
}

export const DEFAULT_ANNOUNCEMENT_INTERVAL = 6000;

const SPEED_INTERVALS: Record<AnnouncementSpeed, number> = {
  slow: 9000,
  normal: 6000,
  fast: 4000,
};

function safeUrl(raw: unknown): string | undefined {
  const value = text(raw);
  return value && SAFE_URL.test(value) ? value : undefined;
}

export function readAnnouncementSettings(
  settings: unknown,
  locale = 'en'
): AnnouncementSettings {
  const source = (settings ?? {}) as Record<string, unknown>;
  const speed = text(firstValue(source.hc_announcement_speed));
  const interval =
    speed in SPEED_INTERVALS
      ? SPEED_INTERVALS[speed as AnnouncementSpeed]
      : DEFAULT_ANNOUNCEMENT_INTERVAL;

  const rawMessages = Array.isArray(source.hc_announcement_messages)
    ? source.hc_announcement_messages
    : [];

  const messages = rawMessages
    .map((raw): AnnouncementMessage | null => {
      if (!raw || typeof raw !== 'object') return null;
      const row = raw as Record<string, unknown>;
      const prefix = 'hc_announcement_messages';
      const textAr = text(rowField(row, 'text_ar', prefix));
      const textEn = text(rowField(row, 'text_en', prefix));
      const fallback = localized(rowField(row, 'text', prefix), locale);
      const resolved =
        locale === 'ar' ? textAr || textEn || fallback : textEn || textAr || fallback;
      if (!resolved) return null;
      const url = safeUrl(rowField(row, 'url', prefix));
      return url ? { text: resolved, url } : { text: resolved };
    })
    .filter((message): message is AnnouncementMessage => message !== null);

  return {
    enabled: source.hc_announcement_enabled !== false,
    dismissible: source.hc_announcement_dismissible !== false,
    autoplay: source.hc_announcement_autoplay !== false,
    interval,
    background: color(source.hc_announcement_bg),
    color: color(source.hc_announcement_color),
    messages,
  };
}

export interface FooterSettings {
  showNewsletter: boolean;
  showBusiness: boolean;
  showSocial: boolean;
  showApps: boolean;
  showPayments: boolean;
}

export function readFooterSettings(settings: unknown): FooterSettings {
  const source = (settings ?? {}) as Record<string, unknown>;
  return {
    showNewsletter: source.hc_footer_show_newsletter !== false,
    showBusiness: source.hc_footer_show_business !== false,
    showSocial: source.hc_footer_show_social !== false,
    showApps: source.hc_footer_show_apps !== false,
    showPayments: source.hc_footer_show_payments !== false,
  };
}

/** Stable dismissal key: a new message set should be seen again. */
export function announcementDismissKey(messages: AnnouncementMessage[]): string {
  const value = messages.map((message) => message.text).join('|');
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return `hc-announcement:${(hash >>> 0).toString(36)}`;
}
