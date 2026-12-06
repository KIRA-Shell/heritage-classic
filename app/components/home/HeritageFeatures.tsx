import { memo, useMemo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { OrnamentDivider } from '../common';
import {
  CheckCircleIcon,
  CrownIcon,
  Mail01Icon,
  Money01Icon,
  ShoppingBagIcon,
} from '../icons';
import { collectionRows, localized, rowField, str } from '../../lib/heritageBlocks';

interface FeatureItem {
  id: string;
  icon: string;
  title: string;
  text: string;
}

const ICONS = {
  delivery: ShoppingBagIcon,
  payment: Money01Icon,
  warranty: CheckCircleIcon,
  packaging: CrownIcon,
  service: Mail01Icon,
  support: Mail01Icon,
} as const;

function FeatureIcon({ name }: { name: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? ICONS.packaging;
  return <Icon className="hc-feature__icon" aria-hidden="true" />;
}

function readItem(row: Record<string, unknown>, locale: string): FeatureItem | null {
  const prefix = 'items';
  const title = localized(rowField(row, 'title', prefix), locale);
  if (!title) return null;
  return {
    id: str(rowField(row, 'id', prefix)) || title,
    icon: str(rowField(row, 'icon', prefix)) || 'packaging',
    title,
    text: localized(rowField(row, 'text', prefix), locale),
  };
}

/**
 * `hc-features` — three or four service promise items under gold line icons.
 * The merchant edits every row; the locale defaults keep the band complete
 * before anything is saved.
 */
export const HeritageFeatures = memo(function HeritageFeatures({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();

  const items = useMemo<FeatureItem[]>(() => {
    const merchant = collectionRows(data.items)
      .map((row) => readItem(row, locale))
      .filter((item): item is FeatureItem => item !== null);
    if (merchant.length) return merchant.slice(0, 4);

    return [
      {
        id: 'delivery',
        icon: 'delivery',
        title: t('blocks.home.hc_features.delivery_title', 'Complimentary delivery'),
        text: t('blocks.home.hc_features.delivery_text', 'On orders over SAR 300, delivered with care.'),
      },
      {
        id: 'payment',
        icon: 'payment',
        title: t('blocks.home.hc_features.payment_title', 'Secure payment'),
        text: t('blocks.home.hc_features.payment_text', 'Encrypted checkout with the methods you trust.'),
      },
      {
        id: 'warranty',
        icon: 'warranty',
        title: t('blocks.home.hc_features.warranty_title', 'Lifetime care'),
        text: t(
          'blocks.home.hc_features.warranty_text',
          'Repairs and refinishing at the atelier, for as long as you own it.'
        ),
      },
      {
        id: 'packaging',
        icon: 'packaging',
        title: t('blocks.home.hc_features.packaging_title', 'Signature packaging'),
        text: t('blocks.home.hc_features.packaging_text', 'Wrapped by hand in recycled linen and gold foil.'),
      },
    ];
  }, [data.items, locale, t]);

  if (!items.length) return null;

  const eyebrow = localized(data.eyebrow, locale);
  const title = localized(data.title, locale) || t('blocks.home.hc_features.title', 'Considered from every angle');
  const subtitle = localized(data.subtitle, locale);

  return (
    <section className="hc-block hc-features" aria-labelledby="hc-features-title">
      <div className="container">
        <header className="hc-block__head hc-block__head--center">
          {eyebrow ? <p className="hc-eyebrow">{eyebrow}</p> : null}
          <h2 id="hc-features-title" className="hc-block__title">
            {title}
          </h2>
          {subtitle ? <p className="hc-block__lead">{subtitle}</p> : null}
          <OrnamentDivider className="hc-block__ornament" />
        </header>

        <ul className="hc-features__grid">
          {items.map((item) => (
            <li className="hc-feature" key={item.id}>
              <span className="hc-feature__badge">
                <FeatureIcon name={item.icon} />
              </span>
              <h3 className="hc-feature__title">{item.title}</h3>
              {item.text ? <p className="hc-feature__text">{item.text}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});
