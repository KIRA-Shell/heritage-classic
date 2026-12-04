/**
 * Heritage Classic settings → design tokens.
 *
 * The merchant settings live in `twilight.json`; this module normalises their
 * shapes (a dropdown can arrive as a string or `[{ value }]`), validates the
 * free colour values, and produces the attributes + custom-property block the
 * root HTML uses. Keeping this pure makes it safe on the server and in tests.
 */

export const COLOR_PRESETS = ['royal-gold', 'navy-heritage', 'emerald-classic'] as const;
export const HEADING_STYLES = ['classic', 'calligraphic'] as const;
export const BODY_FONTS = ['plex', 'tajawal'] as const;
export const BUTTON_STYLES = ['solid', 'outline', 'text'] as const;
export const CORNER_STYLES = ['square', 'soft', 'rounded'] as const;
export const CARD_STYLES = ['bordered', 'shadow', 'flat'] as const;

export type ColorPreset = (typeof COLOR_PRESETS)[number];
export type HeadingStyle = (typeof HEADING_STYLES)[number];
export type BodyFont = (typeof BODY_FONTS)[number];
export type ButtonStyle = (typeof BUTTON_STYLES)[number];
export type CornerStyle = (typeof CORNER_STYLES)[number];
export type CardStyle = (typeof CARD_STYLES)[number];

export interface HeritageTokens {
  preset: ColorPreset;
  heading: HeadingStyle;
  body: BodyFont;
  buttons: ButtonStyle;
  corners: CornerStyle;
  card: CardStyle;
  ornaments: boolean;
  customInk?: string;
  customAccent?: string;
  customBg?: string;
}

export const DEFAULT_HERITAGE_TOKENS: HeritageTokens = {
  preset: 'royal-gold',
  heading: 'classic',
  body: 'plex',
  buttons: 'solid',
  corners: 'soft',
  card: 'bordered',
  ornaments: true,
};

/** First item of a dropdown value, whether it is a string or `[{ value }]`. */
function firstValue(raw: unknown): unknown {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first && typeof first === 'object' && 'value' in first) {
    return (first as { value?: unknown }).value;
  }
  return first;
}

function pick<T extends string>(raw: unknown, allowed: readonly T[], fallback: T): T {
  const value = firstValue(raw);
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** Accept only plain hex colours; an empty field means "use the preset". */
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function color(raw: unknown): string | undefined {
  const value = firstValue(raw);
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return HEX_COLOR.test(trimmed) ? trimmed : undefined;
}

export function readHeritageTokens(settings: unknown): HeritageTokens {
  const source = (settings ?? {}) as Record<string, unknown>;

  const preset = pick(source.color_preset, COLOR_PRESETS, DEFAULT_HERITAGE_TOKENS.preset);
  const heading = pick(source.heading_font, HEADING_STYLES, DEFAULT_HERITAGE_TOKENS.heading);
  const body = pick(source.body_font, BODY_FONTS, DEFAULT_HERITAGE_TOKENS.body);
  const buttons = pick(source.button_style, BUTTON_STYLES, DEFAULT_HERITAGE_TOKENS.buttons);
  const corners = pick(source.corner_radius, CORNER_STYLES, DEFAULT_HERITAGE_TOKENS.corners);
  const card = pick(source.card_style, CARD_STYLES, DEFAULT_HERITAGE_TOKENS.card);

  return {
    preset,
    heading,
    body,
    buttons,
    corners,
    card,
    ornaments: source.show_ornaments !== false,
    customInk: color(source.custom_primary),
    customAccent: color(source.custom_accent),
    customBg: color(source.custom_background),
  };
}

/** Attributes for <html>; React-friendly and safe to render during SSR. */
export function heritageAttributes(tokens: HeritageTokens): Record<string, string> {
  return {
    'data-hc-preset': tokens.preset,
    'data-hc-heading': tokens.heading,
    'data-hc-body': tokens.body,
    'data-hc-buttons': tokens.buttons,
    'data-hc-corners': tokens.corners,
    'data-hc-card': tokens.card,
    'data-hc-ornaments': tokens.ornaments ? 'on' : 'off',
  };
}

/**
 * `:root` declarations for merchant colour overrides. Values are validated
 * hex strings, so this cannot inject arbitrary CSS.
 */
export function heritageTokenCss(tokens: HeritageTokens): string {
  const declarations = [
    tokens.customInk ? `--hc-custom-ink:${tokens.customInk};` : '',
    tokens.customAccent ? `--hc-custom-accent:${tokens.customAccent};` : '',
    tokens.customBg ? `--hc-custom-bg:${tokens.customBg};` : '',
    // A custom canvas needs a card surface that belongs to it; otherwise the
    // preset's warm white would sit on an unrelated colour.
    tokens.customBg
      ? `--hc-surface:color-mix(in srgb, ${tokens.customBg} 8%, #ffffff);`
      : '',
  ].filter(Boolean);

  return declarations.length > 0 ? `:root{${declarations.join('')}}` : '';
}
