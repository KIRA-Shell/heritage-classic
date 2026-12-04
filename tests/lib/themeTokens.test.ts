import { describe, it, expect } from 'vitest';
import {
  DEFAULT_HERITAGE_TOKENS,
  heritageAttributes,
  heritageTokenCss,
  readHeritageTokens,
} from '../../app/lib/themeTokens';

describe('readHeritageTokens', () => {
  it('falls back to the Royal Gold defaults when settings are missing', () => {
    for (const settings of [undefined, null, {}, []]) {
      expect(readHeritageTokens(settings)).toEqual(DEFAULT_HERITAGE_TOKENS);
    }
  });

  it('reads a plain dropdown value', () => {
    const tokens = readHeritageTokens({
      color_preset: 'emerald-classic',
      heading_font: 'calligraphic',
      body_font: 'tajawal',
      button_style: 'outline',
      corner_radius: 'rounded',
      card_style: 'shadow',
      show_ornaments: false,
    });

    expect(tokens).toMatchObject({
      preset: 'emerald-classic',
      heading: 'calligraphic',
      body: 'tajawal',
      buttons: 'outline',
      corners: 'rounded',
      card: 'shadow',
      ornaments: false,
    });
  });

  it('reads the engine dropdown shape, `[{ value }]`', () => {
    const tokens = readHeritageTokens({
      color_preset: [{ value: 'navy-heritage', label: 'Navy' }],
      corner_radius: [{ value: 'square' }],
    });

    expect(tokens.preset).toBe('navy-heritage');
    expect(tokens.corners).toBe('square');
  });

  it('ignores values that are not offered, rather than emitting them', () => {
    const tokens = readHeritageTokens({
      color_preset: 'neon-pink',
      heading_font: 'comic-sans',
      button_style: '3d',
      corner_radius: 'pill',
      card_style: 'glass',
    });

    expect(tokens.preset).toBe(DEFAULT_HERITAGE_TOKENS.preset);
    expect(tokens.heading).toBe(DEFAULT_HERITAGE_TOKENS.heading);
    expect(tokens.buttons).toBe(DEFAULT_HERITAGE_TOKENS.buttons);
    expect(tokens.corners).toBe(DEFAULT_HERITAGE_TOKENS.corners);
    expect(tokens.card).toBe(DEFAULT_HERITAGE_TOKENS.card);
  });

  it('treats only an explicit false as "hide the ornaments"', () => {
    expect(readHeritageTokens({ show_ornaments: false }).ornaments).toBe(false);
    for (const value of [true, 'false', 0, undefined]) {
      expect(readHeritageTokens({ show_ornaments: value }).ornaments).toBe(true);
    }
  });

  it('accepts short, long and alpha hex colours', () => {
    expect(
      readHeritageTokens({
        custom_primary: ' #ABC ',
        custom_accent: '#123456',
        custom_background: '#abcdef80',
      })
    ).toMatchObject({
      customInk: '#ABC',
      customAccent: '#123456',
      customBg: '#abcdef80',
    });
  });

  it('rejects anything that is not a plain hex colour', () => {
    for (const value of ['red', 'rgb(0 0 0)', '#12345', 'url(x)', '#fff;}body{', 42]) {
      const tokens = readHeritageTokens({
        custom_primary: value,
        custom_accent: value,
        custom_background: value,
      });
      expect(tokens.customInk).toBeUndefined();
      expect(tokens.customAccent).toBeUndefined();
      expect(tokens.customBg).toBeUndefined();
    }
  });
});

describe('heritageAttributes', () => {
  it('describes every switch for the <html> element', () => {
    expect(heritageAttributes(readHeritageTokens({ show_ornaments: false }))).toEqual({
      'data-hc-preset': 'royal-gold',
      'data-hc-heading': 'classic',
      'data-hc-body': 'plex',
      'data-hc-buttons': 'solid',
      'data-hc-corners': 'soft',
      'data-hc-card': 'bordered',
      'data-hc-ornaments': 'off',
    });
  });
});

describe('heritageTokenCss', () => {
  it('emits nothing when the merchant keeps the preset colours', () => {
    expect(heritageTokenCss(DEFAULT_HERITAGE_TOKENS)).toBe('');
  });

  it('emits only the overrides that were set', () => {
    const css = heritageTokenCss(readHeritageTokens({ custom_accent: '#B8963E' }));

    expect(css).toBe(':root{--hc-custom-accent:#B8963E;}');
  });

  it('derives a matching surface when the canvas colour is customised', () => {
    const css = heritageTokenCss(readHeritageTokens({ custom_background: '#F6F1E7' }));

    expect(css).toContain('--hc-custom-bg:#F6F1E7;');
    expect(css).toContain('--hc-surface:color-mix(in srgb, #F6F1E7 8%, #ffffff);');
  });
});
