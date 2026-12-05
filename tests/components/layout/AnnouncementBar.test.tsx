import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AnnouncementBar } from '../../../app/components/layout/AnnouncementBar';
import { announcementDismissKey } from '../../../app/lib/heritageSettings';

const state = {
  theme: {
    settings: {
      hc_announcement_messages: [
        { text: 'First message', url: '/offers' },
        { text: 'Second message', url: 'https://example.com/sale' },
      ],
    },
  } as Record<string, unknown>,
};

vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: state.theme }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    ...rest
  }: {
    to: string;
    children: ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

const messages = [
  { text: 'First message', url: '/offers' },
  { text: 'Second message', url: 'https://example.com/sale' },
];

function setSettings(settings: Record<string, unknown>) {
  state.theme = { settings };
}

beforeEach(() => {
  window.localStorage.clear();
  setSettings({ hc_announcement_messages: messages });
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn(() => ({
      matches: false,
      media: '',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AnnouncementBar', () => {
  it('renders the first message with an internal link', () => {
    render(<AnnouncementBar />);
    const bar = screen.getByRole('complementary', { name: 'Announcements' });
    expect(bar).toBeTruthy();
    const link = screen.getByText('First message').closest('a')!;
    expect(link.getAttribute('href')).toBe('/offers');
  });

  it('moves between messages with the arrow controls', () => {
    render(<AnnouncementBar />);

    fireEvent.click(screen.getByLabelText('Next message'));
    expect(screen.getByText('Second message')).toBeTruthy();
    const external = screen.getByText('Second message').closest('a')!;
    expect(external.getAttribute('target')).toBe('_blank');
    expect(external.getAttribute('rel')).toBe('noopener noreferrer');

    fireEvent.click(screen.getByLabelText('Previous message'));
    expect(screen.getByText('First message')).toBeTruthy();
  });

  it('dismisses and remembers the dismissal for the same messages', async () => {
    const { unmount } = render(<AnnouncementBar />);
    fireEvent.click(screen.getByLabelText('Dismiss announcement'));

    expect(
      screen.queryByRole('complementary', { name: 'Announcements' })
    ).toBeNull();
    expect(window.localStorage.getItem(announcementDismissKey(messages))).toBe('1');

    unmount();
    render(<AnnouncementBar />);
    await waitFor(() =>
      expect(
        screen.queryByRole('complementary', { name: 'Announcements' })
      ).toBeNull()
    );
  });

  it('renders nothing when the merchant disables it', () => {
    setSettings({
      hc_announcement_enabled: false,
      hc_announcement_messages: messages,
    });
    render(<AnnouncementBar />);
    expect(
      screen.queryByRole('complementary', { name: 'Announcements' })
    ).toBeNull();
  });

  it('falls back to localized default messages when the merchant has none', () => {
    setSettings({ hc_announcement_messages: [] });
    render(<AnnouncementBar />);
    expect(
      screen.getByText('Complimentary shipping on orders over SAR 300')
    ).toBeTruthy();
    expect(screen.getByLabelText('Next message')).toBeTruthy();
  });

  it('keeps the message when there is only one and hides the arrows', () => {
    setSettings({ hc_announcement_messages: [{ text: 'Only message' }] });
    render(<AnnouncementBar />);
    expect(screen.getByText('Only message')).toBeTruthy();
    expect(screen.queryByLabelText('Next message')).toBeNull();
  });

  it('applies merchant colours as custom properties', () => {
    setSettings({
      hc_announcement_messages: messages,
      hc_announcement_bg: '#0B1F3A',
      hc_announcement_color: '#C9A24B',
    });
    render(<AnnouncementBar />);
    const bar = screen.getByRole('complementary', { name: 'Announcements' });
    expect(bar.style.getPropertyValue('--hc-announcement-bg')).toBe('#0B1F3A');
    expect(bar.style.getPropertyValue('--hc-announcement-color')).toBe('#C9A24B');
  });
});
