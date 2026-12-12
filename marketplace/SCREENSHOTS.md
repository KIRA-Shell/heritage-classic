# Heritage Classic — preview screenshots checklist

Salla requires **at least four screenshots** before a theme can be published.
Use this checklist to capture a consistent set for the marketplace listing.

## Capture rules

- The Partners portal requires **at least four images at 1600 × 1200** (landscape).
  Capture at that exact viewport; the field may reject other sizes.
- Use a clean development store with realistic products, categories and
  Arabic content. Avoid placeholder logos or empty sections.
- Use Chrome DevTools: `F12` → `Ctrl + Shift + M` → Responsive →
  **1600 × 1200**, device pixel ratio **1**, then reload.
- Capture with `Ctrl + Shift + P` → **Capture screenshot** (viewport only, no
  browser chrome, no cursor). Do not use *Capture full size screenshot*.
- Use the **Royal Gold** preset for the main set. Add one Navy Heritage and one
  Emerald Classic shot if you want to show the presets.
- Keep the same product imagery and announcement copy across shots.
- Arabic screenshots are the primary listing set; include at least two English
  shots to prove the bilingual layout.
- Compress to under 1 MB per file (`pngquant` or similar) without visible
  banding; the portal also accepts JPG/WEBP.
- Name files `01-home-ar.png`, `02-product-ar.png`, `03-category-ar.png`,
  `04-cart-ar.png`.
- If you add a phone shot, place the raw phone capture on a 1600 × 1200 canvas
  in the theme’s background colour, with no added text or logos.

## Step by step (Chrome on Windows)

1. Open the preview storefront directly (not the theme editor iframe), for
   example `https://your-store.salla.sa/ar`.
2. Press `F12` (or `Ctrl + Shift + I`) to open DevTools.
3. Press `Ctrl + Shift + M` to toggle the device toolbar.
4. At the top, choose **Responsive**, set width `1600`, height `1200`, and set
   **DPR** to `1`. Reload with `Ctrl + R`.
5. Scroll to the position you want to show and move the mouse pointer away.
6. Press `Ctrl + Shift + P`, type `screenshot`, and choose
   **Capture screenshot** (not *Capture full size screenshot*).
7. Chrome saves a PNG to `Downloads`. Rename it to the file in the table above.
8. Repeat for the product, category and cart pages.
9. Put the files in `marketplace/screenshots/` and verify each is exactly
   1600 × 1200:

   ```powershell
   Add-Type -AssemblyName System.Drawing
   Get-ChildItem marketplace\screenshots\*.png, marketplace\screenshots\*.jpg |
     ForEach-Object {
       $img = [System.Drawing.Image]::FromFile($_.FullName)
       "{0}: {1}x{2} — {3:N0} KB" -f $_.Name, $img.Width, $img.Height, ($_.Length / 1KB)
       $img.Dispose()
     }
   ```

10. Upload in the portal with **+ إضافة لقطة شاشة**, keeping the order above
    (the first image is the listing cover), then press **التالي**.

## Required set (minimum four)

| # | File | Page | Viewport | Must show |
| --- | --- | --- | --- | --- |
| 1 | `01-home-ar.png` | Home `/ar` | 1600 × 1200 | Hero, category row and the start of the featured products. |
| 2 | `02-product-ar.png` | Product `/ar/...` | 1600 × 1200 | Gallery, title, price, options and trust row. |
| 3 | `03-category-ar.png` | Category `/ar/...` | 1600 × 1200 | Category banner/title, filters and the product grid. |
| 4 | `04-cart-ar.png` | Cart `/ar/cart` | 1600 × 1200 | Line items, upsell row and order summary. |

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
