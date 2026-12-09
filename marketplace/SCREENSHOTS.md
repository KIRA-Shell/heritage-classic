# Heritage Classic — preview screenshots checklist

Salla requires **at least four screenshots** before a theme can be published.
Use this checklist to capture a consistent set for the marketplace listing.

## Capture rules

- Use a clean development store with realistic products, categories and
  Arabic content. Avoid placeholder logos or empty sections.
- Capture at **1440 × 900** (desktop) and **390 × 844** (phone), PNG, no
  browser chrome, no dev tools, no cursor.
- Use the **Royal Gold** preset for the main set. Add one Navy Heritage and one
  Emerald Classic shot if you want to show the presets.
- Keep the same product imagery and announcement copy across shots.
- Arabic screenshots are the primary listing set; include at least two English
  shots to prove the bilingual layout.
- Compress to under 1 MB per file (`pngquant` or similar) without visible
  banding.
- Name files `01-home-ar-desktop.png`, `02-home-en-desktop.png`, and so on.

## Required set (minimum four)

| # | File | Page | Viewport | Must show |
| --- | --- | --- | --- | --- |
| 1 | `01-home-ar-desktop.png` | Home `/ar` | Desktop | Hero, category row and the start of the featured products. |
| 2 | `02-product-ar-desktop.png` | Product `/ar/...` | Desktop | Gallery, title, price, options and trust row. |
| 3 | `03-category-ar-desktop.png` | Category `/ar/...` | Desktop | Category banner/title, filters and the product grid. |
| 4 | `04-cart-ar-desktop.png` | Cart `/ar/cart` | Desktop | Line items, upsell row and order summary. |

## Recommended set (listing quality)

| # | File | Page | Viewport | Must show |
| --- | --- | --- | --- | --- |
| 5 | `05-home-ar-mobile.png` | Home `/ar` | Phone | Hero, categories and mobile header/bottom bar. |
| 6 | `06-product-ar-mobile.png` | Product `/ar/...` | Phone | Gallery, options and the sticky add-to-cart bar. |
| 7 | `07-static-page-ar-desktop.png` | About `/ar/...` | Desktop | Editorial title, ornament and paper reading column. |
| 8 | `08-brand-directory-ar-desktop.png` | Brands `/ar/brands` | Desktop | Brand grid and heading. |
| 9 | `09-home-en-desktop.png` | Home `/en` | Desktop | English LTR layout with the same blocks. |
| 10 | `10-404-ar-desktop.png` | Unknown URL `/ar/does-not-exist` | Desktop | Themed 404 with catalogue and home actions. |

Optional: `11-preset-navy-ar-desktop.png` and
`12-preset-emerald-ar-desktop.png` to show the two alternate palettes.

## Per-shot checklist

- [ ] Logo and store name are the demo store’s own, not Salla’s default.
- [ ] Announcement bar shows a real message.
- [ ] Header navigation has enough items to show the menu treatment.
- [ ] Product images are sharp and above 1200 px on the long edge.
- [ ] Prices and Arabic numerals render correctly.
- [ ] Footer is visible in at least two shots (newsletter, links, payments).
- [ ] No lorem ipsum, missing image icon or browser error toast.
- [ ] No horizontal scrollbar, clipped text or overlapping bars.
- [ ] Focus ring not visible in screenshots (click elsewhere before capture).
- [ ] Screenshot does not include the Salla editor chrome or preview banner.
- [ ] Both `prefers-reduced-motion` and normal mode render without layout gaps.

## After capture

- [ ] Upload the four required images to the theme’s Partners portal listing.
- [ ] Use the first image as the card cover (home hero, arabic, desktop).
- [ ] Add the English shots after the Arabic set.
- [ ] Keep the source PNGs in the repository’s `marketplace/screenshots/`
  folder if the repository is public.
- [ ] Re-check the listing on a phone after upload; thumbnails crop to a square.
