import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { CheckCircleIcon, Money01Icon, ShoppingBagIcon } from '../icons';

interface ProductTrustRowProps {
  /** A digital product does not need the delivery promise. */
  requiresShipping?: boolean;
}

/**
 * The three service promises under the buy box: secure payment, careful
 * delivery and after-sales care. The merchant turns the whole row off from the
 * theme settings; the copy is translated by the theme's locale files.
 */
export function ProductTrustRow({ requiresShipping = true }: ProductTrustRowProps) {
  const { t } = useTranslation();
  const { theme } = useTwilight();
  const enabled = (theme?.settings as { hc_product_show_trust?: boolean })?.hc_product_show_trust;

  if (enabled === false) return null;

  return (
    <ul
      className="hc-product-trust"
      aria-label={t('blocks.product_page.trust_label', 'Shopping guarantees')}
    >
      <li className="hc-product-trust__item">
        <Money01Icon className="hc-product-trust__icon" aria-hidden="true" />
        <div>
          <strong>{t('blocks.product_page.trust_payment_title', 'Secure payment')}</strong>
          <span>
            {t('blocks.product_page.trust_payment_text', 'Encrypted checkout with trusted methods.')}
          </span>
        </div>
      </li>
      {requiresShipping ? (
        <li className="hc-product-trust__item">
          <ShoppingBagIcon className="hc-product-trust__icon" aria-hidden="true" />
          <div>
            <strong>{t('blocks.product_page.trust_delivery_title', 'Careful delivery')}</strong>
            <span>
              {t(
                'blocks.product_page.trust_delivery_text',
                'Packed by hand and tracked to your door.'
              )}
            </span>
          </div>
        </li>
      ) : null}
      <li className="hc-product-trust__item">
        <CheckCircleIcon className="hc-product-trust__icon" aria-hidden="true" />
        <div>
          <strong>{t('blocks.product_page.trust_warranty_title', 'After-sales care')}</strong>
          <span>
            {t('blocks.product_page.trust_warranty_text', 'Help and repairs long after checkout.')}
          </span>
        </div>
      </li>
    </ul>
  );
}
