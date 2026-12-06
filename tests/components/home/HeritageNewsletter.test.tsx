import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { HeritageNewsletter } from '../../../app/components/home/HeritageNewsletter';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
    locale: 'en',
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name, fallback }: { name: string; fallback?: React.ReactNode }) => (
    <div data-hook-slot={name}>{fallback}</div>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks/useStore', () => ({
  useStore: () => ({ contacts: { email: 'hello@example.com' } }),
}));

vi.mock('../../../app/components/common', async () => ({
  OrnamentDivider: (
    await vi.importActual<typeof import('../../../app/components/common/OrnamentDivider')>(
      '../../../app/components/common/OrnamentDivider'
    )
  ).OrnamentDivider,
}));

const originalLocation = window.location;

beforeEach(() => {
  const location = { href: '' } as Location;
  Object.defineProperty(window, 'location', { configurable: true, value: location });
});

afterEach(() => {
  Object.defineProperty(window, 'location', { configurable: true, value: originalLocation });
});

describe('HeritageNewsletter', () => {
  it('exposes the home:newsletter hook slot with a working fallback', () => {
    const { container, getByText } = render(<HeritageNewsletter data={{}} />);
    expect(container.querySelector('[data-hook-slot]')?.getAttribute('data-hook-slot')).toBe(
      'home:newsletter'
    );
    expect(getByText('Letters from the atelier')).toBeTruthy();
    expect(getByText('Join the list')).toBeTruthy();
  });

  it('renders merchant copy and the chosen tone', () => {
    const { container, getByText } = render(
      <HeritageNewsletter
        data={{
          tone: 'soft',
          eyebrow: 'Private list',
          title: 'Notes from us',
          note: 'One letter a month.',
          button_text: 'Subscribe',
        }}
      />
    );

    expect(container.querySelector('.hc-newsletter')?.className).toContain('hc-newsletter--soft');
    expect(getByText('Notes from us')).toBeTruthy();
    expect(getByText('One letter a month.')).toBeTruthy();
    expect(getByText('Subscribe')).toBeTruthy();
  });

  it('opens a prefilled mailto to the store contact address', () => {
    const { container, getByLabelText, getByText } = render(
      <HeritageNewsletter data={{ cta: 'Join' }} />
    );
    const input = getByLabelText('Email address');

    fireEvent.change(input, { target: { value: 'reader@example.com' } });
    fireEvent.submit(container.querySelector('form') as HTMLFormElement);

    expect(window.location.href).toContain('mailto:hello@example.com');
    expect(window.location.href).toContain('reader%40example.com');
    expect(getByText('Your email app should now be open.')).toBeTruthy();
  });
});
