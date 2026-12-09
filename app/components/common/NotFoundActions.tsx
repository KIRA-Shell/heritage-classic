import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { OrnamentDivider } from './OrnamentDivider';

/**
 * Extra action under the engine's 404 message.
 *
 * Registered on the `notfound:content` hook slot, which the engine's
 * `NotFoundPage` renders inside its own `ErrorPage`. That keeps the engine's
 * short-link resolution and locale redirects intact while giving the page a
 * second, merchandising action: a link back into the catalogue.
 */
export function NotFoundActions() {
  const { t } = useTranslation();

  return (
    <div className="hc-notfound">
      <OrnamentDivider className="hc-notfound__ornament" />
      <Link className="hc-btn hc-btn--gold hc-notfound__browse" to="/products">
        {t('blocks.error.browse', 'Browse the collection')}
      </Link>
    </div>
  );
}
