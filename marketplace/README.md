# Heritage Classic — merchant guide

Heritage Classic is a luxury Salla storefront with the soul of a heritage
jewellery house: quiet space, large imagery, deep ink and fine gold details.
It is built Arabic-first with a complete English experience, self-hosted
fonts, and three ready-made colour presets.

- Theme type: React (`@salla.sa/twilight-theme-engine`)
- Languages: Arabic (RTL, default) and English (LTR)
- Presets: Royal Gold, Navy Heritage, Emerald Classic
- Storefront scope: home, catalog, brand directory, product, cart, static
  pages, blog, testimonials, account area, 404 and error states

---

## 1. Install

### From the Salla marketplace

1. Open your store dashboard → **Themes** → **Theme store**.
2. Find **Heritage Classic** and choose **Install**.
3. Open the theme editor and set your logo, colours and home blocks.
4. Preview in Arabic and English before publishing.

### Local development (theme developer)

```bash
pnpm install
pnpm dev
```

Open the preview at `/ar` or `/en` — never at `/`, which has no locale.
Useful checks before shipping a change:

```bash
pnpm check:manifest   # twilight.json is valid
pnpm typecheck        # TypeScript
pnpm test             # unit tests
pnpm build            # production build
```

### Requirements

- Node.js 20 or newer and pnpm.
- A Salla partner account and a development store for the theme preview.
- Product, category and brand images on the store CDN.

---

## 2. First setup

1. **Brand identity** — choose a preset, then optionally override the primary,
   gold and background colours. Pick heading and body fonts and the button,
   corner and card styles.
2. **Announcement bar** — add one or more messages with optional links.
3. **Header** — choose the centred logo layout, sticky behaviour, dark top bar
   and whether store information and important links appear.
4. **Footer** — toggle the newsletter band, business registration, social
   links, app-store links and payment logos.
5. **Home page** — add the Heritage blocks you want (see §4).
6. **Product page** — set the trust row, shipping/returns note and related
   products heading.
7. **Listing and cart** — set the catalog eyebrow, banner/description display,
   desktop columns, card style, brand columns and cart upsell.
8. **Static pages** — set the page eyebrow, breadcrumb and comments display.

All settings are optional: every one has a sensible default, so the theme looks
complete before you touch anything.

---

## 3. Every setting

Defaults are what the theme ships with. Setting labels and descriptions in the
dashboard are bilingual (Arabic — English) and come from `twilight.json`.

### 3.1 Brand identity

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `color_preset` | dropdown | Royal Gold | Base palette: Royal Gold, Navy Heritage or Emerald Classic. |
| `custom_primary` | colour | empty | Overrides the preset ink colour. Keep it dark enough for body text. |
| `custom_accent` | colour | empty | Overrides the preset gold. Used for rules, ornaments and accents. |
| `custom_background` | colour | empty | Overrides the preset paper colour. |
| `heading_font` | dropdown | Classic | Heading family: Classic (Amiri / Cormorant) or Calligraphic (Aref Ruqaa / Playfair). |
| `body_font` | dropdown | IBM Plex Sans Arabic | Body family: IBM Plex Sans Arabic or Tajawal. |
| `button_style` | dropdown | Solid | Solid, outline or text buttons. |
| `corner_radius` | dropdown | Soft (2px) | Square, soft or rounded corners. |
| `card_style` | dropdown | Bordered | Bordered, shadow or flat cards. |
| `show_ornaments` | switch | On | Shows the gold diamond dividers. |

### 3.2 Product card (engine)

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `product_card_layout` | dropdown | Vertical | Card layout used by engine product lists. |
| `product_card_img_ratio` | dropdown | Auto | Product image ratio inside cards. |

### 3.3 Announcement bar

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `hc_announcement_enabled` | switch | On | Shows the bar above the header. |
| `hc_announcement_messages` | collection | Two samples | Messages, each with optional link text and URL. |
| `hc_announcement_autoplay` | switch | On | Rotates messages automatically. |
| `hc_announcement_speed` | dropdown | Normal | Rotation speed: slow, normal or fast. |
| `hc_announcement_dismissible` | switch | On | Lets the customer close the bar; the choice is remembered. |
| `hc_announcement_bg` | colour | empty | Bar background; empty uses the preset. |
| `hc_announcement_color` | colour | empty | Bar text colour; empty uses the preset. |

### 3.4 Header

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `header_layout` | dropdown | Logo centred | Header layout. |
| `enable_more_menu` | switch | On | Keeps the main menu on one line and moves overflow into “More”. |
| `header_show_store_info` | switch | Off | Shows the store information strip under the header. |
| `header_store_info_home_only` | switch | On | Restricts the store information strip to the home page. |
| `header_is_sticky` | switch | Off | Keeps the header at the top while scrolling. |
| `topnav_is_dark` | switch | On | Dark treatment for the utility bar. |
| `important_links` | switch | On | Shows the important page links in the utility bar. |

### 3.5 Home utilities (engine)

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `squar_photo_bg_image_size` | dropdown | Contain | Image fit in the square-photo block. |
| `vertical_fixed_products` | switch | Off | Vertical layout for the fixed-products block. |
| `is_more_button_enabled` | switch | Off | Shows the “View all” button on the home page. |

### 3.6 Footer

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `footer_is_dark` | switch | On | Dark footer ground. |
| `hc_footer_show_newsletter` | switch | On | Newsletter signup band at the top of the footer. |
| `hc_footer_show_business` | switch | On | Business registration / VAT details. |
| `hc_footer_show_social` | switch | On | Social network links from the store settings. |
| `hc_footer_show_apps` | switch | On | App Store / Google Play links. |
| `hc_footer_show_payments` | switch | On | Payment method logos. |

### 3.7 Product page (engine)

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `product_show_breadcrumbs` | switch | On | Breadcrumb on the product page. |
| `product_index_show_breadcrumbs` | switch | On | Breadcrumb on product listing pages. |
| `enable_add_product_toast` | switch | On | Enhanced “added to cart” toast with product details. |
| `notify_when_available_in_card` | switch | On | “Notify me when available” on sold-out cards. |
| `sticky_add_to_cart` | switch | On | Sticky add-to-cart bar on phones. |
| `product_options_collapsible` | switch | On | Collapsible product options panel. |
| `show_tags` | switch | On | Product tags. |
| `slider_background_size` | dropdown | Contain | Image fit in the product gallery. |
| `imageZoom` | switch | On | Zoom on gallery images. |

### 3.8 Heritage product page

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `hc_product_show_trust` | switch | On | Trust row under the add-to-cart area. |
| `hc_product_shipping_text` | textarea | empty | Shipping and returns note; empty uses the theme default. |
| `hc_product_related_eyebrow` | text | empty | Small line above the related products title. |
| `hc_product_related_title` | text | empty | Related products title; empty uses “You may also like”. |

### 3.9 Listing and cart

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `hc_catalog_header_eyebrow` | text | empty | Small line above category and listing titles. |
| `hc_catalog_show_banner` | switch | On | Category banner image. |
| `hc_catalog_show_description` | switch | On | Category description under the title. |
| `hc_catalog_desktop_columns` | dropdown | 4 | Product grid columns on desktop (3 or 4). Mobile always uses 2. |
| `hc_catalog_card_style` | dropdown | Classic bordered | Listing card style: classic, minimal or elevated. |
| `hc_brands_desktop_columns` | dropdown | 4 | Brand logo columns on desktop (3 or 4). |
| `hc_cart_show_upsell` | switch | On | Product suggestions under the cart. |
| `hc_cart_upsell_title` | text | empty | Cart upsell heading; empty uses the theme default. |

### 3.10 Static pages

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| `hc_pages_eyebrow` | multilingual text | empty | Small line above About, Contact and policy titles. |
| `hc_pages_show_breadcrumb` | switch | On | Breadcrumb above static pages. |
| `hc_pages_show_comments` | switch | On | Comments section on static pages (when the page has an id). |

---

## 4. Home blocks

Add these from the dashboard’s home-page editor. Each is a native Heritage
block and is styled by the theme.

| Path | Arabic name | English name |
| --- | --- | --- |
| `home.hc-hero` | بانر رئيسي — هيريتاج | Heritage hero |
| `home.hc-categories` | فئات مميزة | Featured categories |
| `home.hc-products` | منتجات مميزة | Featured products |
| `home.hc-story` | حكاية العلامة | Brand story |
| `home.hc-promo` | بانر ترويجي | Promotional banner |
| `home.hc-features` | لماذا تختارنا | Why choose us |
| `home.hc-testimonials` | آراء العملاء | Testimonials |
| `home.hc-newsletter` | الاشتراك في النشرة | Newsletter signup |

The theme also keeps the engine blocks merchants are used to: enhanced slider,
photos with text, quick links, featured products, special offers, product
sliders, square banners, brands, custom testimonials and blog.

---

## 5. Customize

### Colours and fonts

Pick a preset and override only what you need. Type “custom” values over an
existing preset are applied on top of it. Text colours are derived
automatically (`--hc-muted`, `--hc-accent-text`) so contrast stays readable.

For a custom palette, keep the ink colour very dark (or very light if you also
change the background) and keep the gold lighter than the ink. The three
shipped presets are contrast-checked against WCAG AA for body text.

### Ornaments

`show_ornaments` hides every gold diamond rule. Individual blocks keep their
spacing, so the layout still reads well without them.

### Static pages, About, Contact and policies

Create the page in the dashboard and write the content with the editor. The
theme supplies the editorial header, paper background and reading measure. The
content supports headings, lists, tables, images, blockquotes and `<details>`
elements. For an FAQ, write each question as a `<details>` + `<summary>` pair
inside the page content — the theme turns it into a gold accordion.

### Cart

The cart keeps the engine’s functional components (items, summary, coupons,
shipping) and adds the Heritage heading and an optional upsell row.

### Blog, testimonials and account area

These pages are re-skinned through theme CSS on top of the engine components,
so all engine functionality (comments, likes, sorting, wishlist, orders) keeps
working. No engine route is forked for them.

---

## 6. Localization

- Arabic is the primary design target; English mirrors every surface.
- All theme strings live in `locales/ar.json` and `locales/en.json`.
- Arabic and Latin font faces are self-hosted with `font-display: swap` and
  script-specific subsets. Only the current language’s faces are preloaded.
- Layout uses logical properties, so RTL and LTR share one stylesheet.

---

## 7. Support

- Support: <mailto:qwzml321@gmail.com>
- Include the store URL, the theme version and a screenshot when reporting an
  issue.
