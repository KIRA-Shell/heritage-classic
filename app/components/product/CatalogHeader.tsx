import type { ProductListLoaderData } from '@salla.sa/twilight-theme-engine/routes/product-listing';
import type { Brand } from '@salla.sa/twilight-theme-engine/routes/brands';
import type { Category } from '@salla.sa/twilight-theme-engine/types';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { OrnamentDivider } from '../common/OrnamentDivider';
import { bool, localized } from '../../lib/heritageBlocks';

interface CatalogHeaderProps {
  page: ProductListLoaderData['page'];
  source: ProductListLoaderData['source'];
}

/** Theme settings read by the catalogue header. */
interface CatalogHeaderSettings {
  hc_catalog_header_eyebrow?: unknown;
  hc_catalog_show_banner?: unknown;
  hc_catalog_show_description?: unknown;
}

interface HeaderCopy {
  eyebrow: string;
  title: string;
  description: string;
  banner: string;
  logo: string;
  modifier: string;
}

function categoryCopy(
  category: Category,
  page: ProductListLoaderData['page'],
  eyebrow: string
): HeaderCopy {
  return {
    eyebrow,
    title: category.name || page.title,
    description: category.description || '',
    banner: category.image || '',
    logo: '',
    modifier: 'category',
  };
}

function brandCopy(
  brand: Brand,
  page: ProductListLoaderData['page'],
  eyebrow: string
): HeaderCopy {
  return {
    eyebrow,
    title: brand.name || page.title,
    description: brand.description || '',
    banner: brand.banner || '',
    logo: brand.logo || '',
    modifier: 'brand',
  };
}

/**
 * Editorial header above a product listing.
 *
 * Categories get their name, description and image as a full-width banner with
 * the title in a paper panel over it; brands get their banner, logo and story.
 * Every other list (search, tags, offers, latest/sales) gets a compact heading.
 * The merchant can hide the banner or the description from the theme settings.
 */
export function CatalogHeader({ page, source }: CatalogHeaderProps) {
  const { t, locale } = useTranslation();
  const { theme } = useTwilight();
  const settings = (theme?.settings || {}) as CatalogHeaderSettings;

  const showBanner = bool(settings.hc_catalog_show_banner, true);
  const showDescription = bool(settings.hc_catalog_show_description, true);
  const eyebrowOverride = localized(settings.hc_catalog_header_eyebrow, locale);

  const entity = source.entity;
  let copy: HeaderCopy;

  if (source.type === 'categories' && entity && 'name' in entity) {
    copy = categoryCopy(
      entity as Category,
      page,
      eyebrowOverride || t('blocks.catalog.collection_eyebrow', 'The collection')
    );
  } else if (source.type === 'brands' && entity && 'name' in entity) {
    copy = brandCopy(
      entity as Brand,
      page,
      eyebrowOverride || t('blocks.catalog.brand_eyebrow', 'The house of')
    );
  } else {
    copy = {
      eyebrow: eyebrowOverride || t('blocks.catalog.listing_eyebrow', 'Browse the collection'),
      title: page.title,
      description: '',
      banner: '',
      logo: '',
      modifier: 'listing',
    };
  }

  const banner = showBanner ? copy.banner : '';
  const description = showDescription ? copy.description : '';
  const hasBanner = Boolean(banner);

  return (
    <header
      className={`hc-catalog-head hc-catalog-head--${copy.modifier}${
        hasBanner ? ' has-banner' : ''
      }`}
    >
      {hasBanner ? (
        <div className="hc-catalog-head__banner">
          <Image
            src={banner}
            alt={copy.title}
            width={1600}
            height={520}
            priority
            className="hc-catalog-head__banner-img"
          />
          <span className="hc-catalog-head__veil" aria-hidden="true" />
        </div>
      ) : null}

      <div className="hc-catalog-head__inner">
        {copy.logo ? (
          <span className="hc-catalog-head__logo">
            <Image
              src={copy.logo}
              alt={copy.title}
              width={240}
              height={160}
              className="hc-catalog-head__logo-img"
            />
          </span>
        ) : null}

        <p className="hc-eyebrow">{copy.eyebrow}</p>
        <h1 id="page-main-title" className="hc-catalog-head__title">
          {copy.title}
        </h1>

        {description ? (
          <div
            className="hc-catalog-head__description"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        ) : null}

        <OrnamentDivider className="hc-catalog-head__ornament" />
      </div>
    </header>
  );
}
