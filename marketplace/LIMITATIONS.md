# Heritage Classic — known limitations

Honest notes for merchants, reviewers and future maintainers. None of these
are bugs in the theme; they are boundaries of the platform or deliberate
trade-offs.

## Platform behaviour

- **Locale URLs.** Every page lives under a locale (`/ar/...` or `/en/...`).
  The bare `/` redirects according to the store’s language settings.
- **No category index route.** Salla has no `/categories` page; category
  browsing uses `/$slug/c{id}`. The brand directory is available at `/brands`.
- **Reviews and comments are platform widgets.** Their inner markup, sorting
  and moderation are owned by Salla; the theme styles their surface only.
- **Short product links.** Unknown URLs that look like short links are resolved
  by the engine before the 404 is shown. The theme does not replace that logic.
- **Theme settings API limits.** During development the store settings endpoint
  can return `429 Too Many Requests`; this is an external rate limit, not a
  theme error. Wait and reload.

## Theme scope

- **Arabic-first copy direction.** The layout is optimised for Arabic reading
  order and long Arabic headings. English works fully but is the secondary
  composition.
- **Fonts are self-hosted.** Changing the family means adding font files and
  updating the token stack; the dashboard font dropdown offers the shipped
  families only.
- **Custom colours are not auto-corrected.** The three presets are checked for
  AA contrast. If a merchant overrides ink/gold/background, they are
  responsible for keeping body text readable.
- **Blog, testimonials and account pages are restyled, not forked.** They use
  the engine’s markup and classes. A future engine upgrade could rename a class
  and require a CSS follow-up. Functionality itself comes from the engine.
- **Static-page comments depend on the store.** When Salla comments are
  disabled for the store, the comments section is empty even if the theme
  setting is on. The section is hidden when the page has no id.
- **FAQ is content, not a block.** There is no separate FAQ page type in the
  engine. Merchants write `<details>` + `<summary>` pairs in a static page; the
  theme styles them as an accordion.
- **Home blocks need imagery.** The Heritage hero, categories, story and promo
  blocks are image-led. Empty or low-resolution images make the page look
  unfinished; use at least 1600 px on the long edge.
- **Ornaments can be switched off globally.** Individual blocks cannot hide
  only their own ornament through the dashboard.
- **No custom checkout.** Checkout is a platform page; the theme only styles
  the cart and the thank-you page it receives.

## Accessibility notes

- Body text meets WCAG AA in all three presets. Large decorative gold rules are
  intentionally low-contrast and are hidden from assistive technology.
- Motion is reduced automatically under `prefers-reduced-motion`. The hero
  slider still changes slides but without animated transitions.
- Keyboard users get a skip link, visible focus rings and logical focus order.
  Third-party Salla widgets keep their own accessibility behaviour.

## Performance notes

- The theme ships self-hosted WOFF2 fonts with `font-display: swap` and
  language-specific preloads.
- Product and editorial images are lazy-loaded below the fold with reserved
  dimensions. Above-the-fold images are intentionally eager.
- The engine and Salla SDK add their own JavaScript. Theme code is split per
  route; measured production sizes are recorded in the stage report.

## Publish blockers (must be cleared by the owner)

These are account/repository items, not theme code:

1. `repository` in `twilight.json` is intentionally empty. Create the theme’s
   GitHub repository with `salla theme create` (or the Partners portal), then
   set the folder remote and the repository value.
2. The partner account must be linked to GitHub before `salla theme publish`.
3. The listing needs at least four screenshots, one category and a price.
4. A bilingual change log is required for every published version.
5. Support email (`qwzml321@gmail.com`) and support URL should be confirmed by
   the owner before submission.
