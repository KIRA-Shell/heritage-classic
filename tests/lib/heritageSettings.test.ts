import { describe, it, expect } from 'vitest';
import {
  announcementDismissKey,
  readAnnouncementSettings,
  readFooterSettings,
} from '../../app/lib/heritageSettings';

const rows = [
  {
    'hc_announcement_messages.text': { ar: 'شحن مجاني', en: 'Free shipping' },
    'hc_announcement_messages.url': '/offers',
  },
  {
    'hc_announcement_messages.text': 'A second message',
  },
];

describe('readAnnouncementSettings', () => {
  it('falls back to sensible defaults when nothing is configured', () => {
    const settings = readAnnouncementSettings(undefined, 'en');
    expect(settings.enabled).toBe(true);
    expect(settings.dismissible).toBe(true);
    expect(settings.autoplay).toBe(true);
    expect(settings.interval).toBe(6000);
    expect(settings.background).toBeUndefined();
    expect(settings.color).toBeUndefined();
    expect(settings.messages).toEqual([]);
  });

  it('reads prefixed collection rows and resolves the current language', () => {
    const settings = readAnnouncementSettings(
      { hc_announcement_messages: rows },
      'ar'
    );
    expect(settings.messages).toHaveLength(2);
    expect(settings.messages[0]).toEqual({ text: 'شحن مجاني', url: '/offers' });
    expect(settings.messages[1]).toEqual({ text: 'A second message' });
  });

  it('falls back to the other language when one side is empty', () => {
    const settings = readAnnouncementSettings(
      {
        hc_announcement_messages: [
          { text: { ar: '', en: 'Only English' } },
          { text: { ar: 'العربية فقط', en: '' } },
        ],
      },
      'ar'
    );
    expect(settings.messages.map((message) => message.text)).toEqual([
      'Only English',
      'العربية فقط',
    ]);
  });

  it('accepts rows whose prefix the engine already stripped', () => {
    const settings = readAnnouncementSettings(
      { hc_announcement_messages: [{ text: 'Stripped', url: '/about' }] },
      'en'
    );
    expect(settings.messages).toEqual([{ text: 'Stripped', url: '/about' }]);
  });

  it('drops empty messages and unsafe links', () => {
    const settings = readAnnouncementSettings(
      {
        hc_announcement_messages: [
          { text: '   ' },
          { text: 'Safe', url: 'https://example.com/sale' },
          { text: 'Unsafe', url: 'javascript:alert(1)' },
        ],
      },
      'en'
    );
    expect(settings.messages).toEqual([
      { text: 'Safe', url: 'https://example.com/sale' },
      { text: 'Unsafe' },
    ]);
  });

  it('maps the speed dropdown to an interval', () => {
    expect(
      readAnnouncementSettings({ hc_announcement_speed: 'slow' }).interval
    ).toBe(9000);
    expect(
      readAnnouncementSettings({ hc_announcement_speed: [{ value: 'fast' }] }).interval
    ).toBe(4000);
    expect(readAnnouncementSettings({ hc_announcement_speed: 'normal' }).interval).toBe(
      6000
    );
    expect(readAnnouncementSettings({ hc_announcement_speed: 'bogus' }).interval).toBe(
      6000
    );
  });

  it('honours the switches and validates merchant colours', () => {
    const settings = readAnnouncementSettings({
      hc_announcement_enabled: false,
      hc_announcement_dismissible: false,
      hc_announcement_autoplay: false,
      hc_announcement_bg: '#0B1F3A',
      hc_announcement_color: 'not-a-colour',
    });
    expect(settings.enabled).toBe(false);
    expect(settings.dismissible).toBe(false);
    expect(settings.autoplay).toBe(false);
    expect(settings.background).toBe('#0B1F3A');
    expect(settings.color).toBeUndefined();
  });
});

describe('announcementDismissKey', () => {
  it('is stable for the same messages and changes with the copy', () => {
    const first = announcementDismissKey([{ text: 'Hello' }]);
    expect(announcementDismissKey([{ text: 'Hello' }])).toBe(first);
    expect(announcementDismissKey([{ text: 'Hello again' }])).not.toBe(first);
  });
});

describe('readFooterSettings', () => {
  it('shows every widget by default', () => {
    expect(readFooterSettings(undefined)).toEqual({
      showNewsletter: true,
      showBusiness: true,
      showSocial: true,
      showApps: true,
      showPayments: true,
    });
  });

  it('turns individual widgets off', () => {
    expect(
      readFooterSettings({
        hc_footer_show_newsletter: false,
        hc_footer_show_business: false,
        hc_footer_show_social: false,
        hc_footer_show_apps: false,
        hc_footer_show_payments: false,
      })
    ).toEqual({
      showNewsletter: false,
      showBusiness: false,
      showSocial: false,
      showApps: false,
      showPayments: false,
    });
  });
});
