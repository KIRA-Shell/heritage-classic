import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { PageSingle, type PageWithType } from '../../../app/components/page/PageSingle';

vi.mock('@salla.sa/twilight-theme-engine/hooks/useComments', () => ({
  useComments: () => ({ commentsKey: 0, refresh: vi.fn() }),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'en',
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

const settings: Record<string, unknown> = {};
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ theme: { settings } }),
}));

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Breadcrumb: ({ page }: { page: { title: string } }) => (
    <nav className="breadcrumb">{page.title}</nav>
  ),
}));

// `<salla-comments>` loads its list once, when it is first attached, and does not
// reload when `item-id` changes. The mock records the item id of every mount.
// `vi.hoisted` shares the list with the hoisted factory.
const commentMounts = vi.hoisted<number[]>(() => []);

vi.mock('@salla.sa/twilight-components-react/comments', () => ({
  SallaComments: ({ itemId }: { itemId: number }) => {
    const [mountedFor] = React.useState(itemId);
    React.useEffect(() => void commentMounts.push(mountedFor), [mountedFor]);
    return <div className="salla-comments" data-item-id={itemId} />;
  },
}));

vi.mock('../../../app/components/common/BlockHookSlot', () => ({
  BlockHookSlot: ({
    name,
    wrapper,
    className,
    scope,
  }: {
    name: string;
    wrapper: string;
    className?: string;
    scope?: unknown;
  }) => (
    <div
      className="block-hook-slot"
      data-name={name}
      data-wrapper={wrapper}
      data-class={className}
      data-scope={JSON.stringify(scope)}
    />
  ),
}));

function makePage(overrides: Partial<PageWithType> = {}): PageWithType {
  return {
    slug: 'about-us',
    id: 42,
    title: 'About Us',
    url: '/about-us',
    content: '<p>Hello&nbsp;world</p>',
    metadata: undefined,
    created_at: { published_time: '2026-01-01T00:00:00Z' },
    ...overrides,
  };
}

describe('PageSingle', () => {
  beforeEach(() => {
    for (const key of Object.keys(settings)) delete settings[key];
  });

  describe('customised pages', () => {
    it('renders only the information_page app hook, nothing else', () => {
      const { container } = render(<PageSingle page={makePage({ type: 'customised' })} />);

      const hook = container.querySelector('.block-hook-slot');
      expect(hook).toBeTruthy();
      expect(hook?.getAttribute('data-name')).toBe('information_page.information_page');
      expect(hook?.getAttribute('data-wrapper')).toBe('s-information-page');
      expect(hook?.getAttribute('data-class')).toBe('!mt-0');
      expect(hook?.getAttribute('data-scope')).toBe('{"page_id":42}');

      expect(container.querySelector('.breadcrumb')).toBeNull();
      expect(container.querySelector('.content-entry')).toBeNull();
      expect(container.querySelector('.salla-comments')).toBeNull();
      expect(container.querySelector('h1')).toBeNull();
    });
  });

  describe('ordinary pages', () => {
    it('renders the breadcrumb, title, cleaned content and comments', () => {
      const { container } = render(<PageSingle page={makePage()} />);

      expect(container.querySelector('.block-hook-slot')).toBeNull();
      expect(container.querySelector('.breadcrumb')?.textContent).toBe('About Us');
      expect(container.querySelector('h1')?.textContent).toBe('About Us');
      expect(container.querySelector('.hc-page__title')?.textContent).toBe('About Us');
      expect(container.querySelector('.hc-page__paper')).toBeTruthy();
      expect(container.querySelector('.hc-eyebrow')?.textContent).toBe('The house');
      expect(container.querySelector('.hc-page__comments-title')?.textContent).toBe('Comments');

      const content = container.querySelector('.content-entry');
      expect(content?.innerHTML).toBe('<p>Hello world</p>');

      const comments = container.querySelector('.salla-comments');
      expect(comments?.getAttribute('data-item-id')).toBe('42');
    });

    it('honours the merchant settings for breadcrumb, comments and eyebrow', () => {
      settings.hc_pages_show_breadcrumb = false;
      settings.hc_pages_show_comments = false;
      settings.hc_pages_eyebrow = { ar: 'من الدار', en: 'From the house' };

      const { container } = render(<PageSingle page={makePage()} />);

      expect(container.querySelector('.hc-page__crumbs')).toBeNull();
      expect(container.querySelector('.salla-comments')).toBeNull();
      expect(container.querySelector('.hc-page__comments')).toBeNull();
      expect(container.querySelector('.hc-eyebrow')?.textContent).toBe('From the house');
    });

    it('shows a quiet empty state when the page has no content', () => {
      const { container } = render(<PageSingle page={makePage({ content: '' })} />);

      expect(container.querySelector('.content-entry')).toBeNull();
      expect(container.querySelector('.hc-page__empty')?.textContent).toBe(
        'This page has no content yet.'
      );
    });

    it('omits the content block when the page has no content', () => {
      const { container } = render(<PageSingle page={makePage({ content: undefined })} />);
      expect(container.querySelector('.content-entry')).toBeNull();
    });

    it('omits comments when the page has no id', () => {
      const { container } = render(<PageSingle page={makePage({ id: undefined })} />);
      expect(container.querySelector('.salla-comments')).toBeNull();
    });

    it('treats any non-customised type the same as the default layout', () => {
      const { container } = render(<PageSingle page={makePage({ type: 'faq' })} />);
      expect(container.querySelector('.block-hook-slot')).toBeNull();
      expect(container.querySelector('h1')?.textContent).toBe('About Us');
    });

    it("loads the next page's comments when the router moves between two pages", () => {
      commentMounts.length = 0;
      // The route's loader sets the same slug (the route id) for every page.
      const { rerender } = render(<PageSingle page={makePage({ slug: 'page-single', id: 1 })} />);
      rerender(<PageSingle page={makePage({ slug: 'page-single', id: 2, title: 'Privacy' })} />);

      expect(commentMounts).toEqual([1, 2]);
    });
  });
});
