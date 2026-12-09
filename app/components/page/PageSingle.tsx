import { useMemo } from 'react';
import { SallaComments } from '@salla.sa/twilight-components-react/comments';
import type { StaticPage } from '@salla.sa/twilight-theme-engine/routes/page';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Breadcrumb } from '@salla.sa/twilight-theme-engine/common';
import { useComments } from '@salla.sa/twilight-theme-engine/hooks/useComments';
import { BlockHookSlot } from '../common';
import { OrnamentDivider } from '../common/OrnamentDivider';
import { bool, localized } from '../../lib/heritageBlocks';

/** Engine `StaticPage` plus the `type` our forked loader threads through. */
export type PageWithType = StaticPage & { type?: string };

export interface PageSingleProps {
  page: PageWithType;
}

/** Theme settings read by the editorial page shell. */
interface PageSettings {
  hc_pages_eyebrow?: unknown;
  hc_pages_show_comments?: unknown;
  hc_pages_show_breadcrumb?: unknown;
}

/**
 * Theme fork of the engine `PageSingle` (rendered by `app/routes/$slug.page-$id.tsx`).
 *
 * Adds the classic-storefront `information_page.information_page` app hook: on a
 * `customised` page the whole body IS the app-injected block, so we render only
 * the hook — exactly like `page-single.twig`. Every other page type keeps the
 * engine's comments, keyed by the page id so moving from one page to another
 * loads the new page's comments, but gets the Heritage editorial shell: a fine
 * gold rule, a serif title on the page's own paper, and a comfortable reading
 * measure for policies, about, contact and FAQ pages.
 *
 * Upgrade notes: `FORKS.md`.
 */
export function PageSingle({ page }: PageSingleProps) {
  const { t, locale } = useTranslation();
  const { commentsKey } = useComments();
  const { theme } = useTwilight();
  const settings = (theme?.settings || {}) as PageSettings;

  // Matches the engine: strip `&nbsp;` from the merchant-authored HTML.
  const cleanContent = useMemo(
    () => (page.content ? page.content.replace(/&nbsp;/g, ' ') : ''),
    [page.content]
  );

  if (page.type === 'customised') {
    return (
      <BlockHookSlot
        name="information_page.information_page"
        wrapper="s-information-page"
        className="!mt-0"
        scope={page.id != null ? { page_id: page.id } : undefined}
      />
    );
  }

  const showBreadcrumb = bool(settings.hc_pages_show_breadcrumb, true);
  const showComments = bool(settings.hc_pages_show_comments, true) && page.id != null;
  const eyebrow =
    localized(settings.hc_pages_eyebrow, locale) || t('blocks.page.eyebrow', 'The house');

  return (
    // Keyed by the page id: the loader gives every page the same `slug` (the route
    // id), and TanStack keeps the route mounted between two pages, so the comments
    // list would otherwise keep the page it first loaded for.
    <div key={page.id ?? page.slug} className="hc-page">
      {showBreadcrumb ? (
        <div className="hc-page__crumbs">
          <Breadcrumb page={page} />
        </div>
      ) : null}

      <div className="container hc-page__container">
        <header className="hc-page__head">
          <p className="hc-eyebrow">{eyebrow}</p>
          <h1 className="hc-page__title">{page.title}</h1>
          <OrnamentDivider className="hc-page__ornament" />
        </header>

        <article className="hc-page__paper">
          {cleanContent ? (
            <div
              className="hc-content content-entry"
              dangerouslySetInnerHTML={{ __html: cleanContent }}
            />
          ) : (
            <p className="hc-page__empty">
              {t('blocks.page.empty', 'This page has no content yet.')}
            </p>
          )}
        </article>

        {showComments ? (
          <section className="hc-page__comments" aria-labelledby="hc-page-comments-title">
            <div className="hc-page__comments-head">
              <h2 id="hc-page-comments-title" className="hc-page__comments-title">
                {t('blocks.page.comments', 'Comments')}
              </h2>
              <OrnamentDivider className="hc-page__comments-ornament" />
            </div>
            <SallaComments key={commentsKey} itemId={Number(page.id)} type={'page' as never} />
          </section>
        ) : null}
      </div>
    </div>
  );
}
