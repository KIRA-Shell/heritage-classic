import { lazy, Suspense } from 'react';
import { Scripts, Outlet } from '@tanstack/react-router';
import { TwilightProvider } from '@salla.sa/twilight-theme-engine';
import {
  createTwilightRootRoute,
  getTwilightContext,
  ThemeHeadContent,
  ThemeStylesheet,
} from '@salla.sa/twilight-theme-engine/tanstack';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import themeTranslations from 'virtual:twilight/theme-translations';
import devSchema from 'virtual:twilight/schema';
import { ThemeLayout } from '../components/layout/ThemeLayout';
import { ThemeTokens } from '../components/theme/ThemeTokens';
import { HOME_ROUTE_ID, PRODUCT_ROUTE_ID } from '../lib/routeIds';
import { heritageAttributes, readHeritageTokens } from '../lib/themeTokens';
import appCssUrl from '../styles/app.css?url';
import fontsCssUrl from '../styles/fonts.scss?url';
import homeCriticalCss from '../styles/critical.scss?inline';
import productCriticalCss from '../styles/critical-product.scss?inline';

// Preload only the two faces the current language actually paints with.
import amiriArabic400 from '../styles/fonts/amiri-arabic-400-normal.woff2?url';
import arefArabic400 from '../styles/fonts/aref-ruqaa-arabic-400-normal.woff2?url';
import cormorantLatin500 from '../styles/fonts/cormorant-garamond-latin-500-normal.woff2?url';
import playfairLatin500 from '../styles/fonts/playfair-display-latin-500-normal.woff2?url';
import plexArabic400 from '../styles/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2?url';
import plexLatin400 from '../styles/fonts/ibm-plex-sans-arabic-latin-400-normal.woff2?url';
import tajawalArabic400 from '../styles/fonts/tajawal-arabic-400-normal.woff2?url';
import tajawalLatin400 from '../styles/fonts/tajawal-latin-400-normal.woff2?url';

// Dev-only: reads the theme's local twilight.json (settings + components),
// fills defaults, and lets you edit them live. Imported from the engine's `/dev`
// subpath under an import.meta.env.DEV gate so it is tree-shaken from prod builds.
const DevSettingsWidget = import.meta.env.DEV
  ? lazy(() =>
      import('@salla.sa/twilight-theme-engine/dev').then((m) => ({ default: m.DevSettingsWidget }))
    )
  : null;

export const Route = createTwilightRootRoute()({
  shellComponent: RootComponent,
});

// Server-only strings: the client bundle skips them; hydration adopts the inlined <style> by its href.
const CRITICAL_CSS = {
  [HOME_ROUTE_ID]: import.meta.env.SSR ? homeCriticalCss : '',
  [PRODUCT_ROUTE_ID]: import.meta.env.SSR ? productCriticalCss : '',
};

function RootComponent() {
  const ctx = getTwilightContext();
  // The settings getter throws when the store API is unavailable; a theme
  // choice must never take the whole storefront down with it. Fall back to the
  // default Heritage tokens and let the engine render its own settings error.
  const settings = (() => {
    try {
      return ctx.settings?.theme?.settings;
    } catch {
      return undefined;
    }
  })();
  const heritage = readHeritageTokens(settings);
  const rtl = ctx.dir === 'rtl';

  const bodyFont =
    heritage.body === 'tajawal'
      ? rtl
        ? tajawalArabic400
        : tajawalLatin400
      : rtl
        ? plexArabic400
        : plexLatin400;

  const headingFont =
    heritage.heading === 'calligraphic'
      ? rtl
        ? arefArabic400
        : playfairLatin500
      : rtl
        ? amiriArabic400
        : cormorantLatin500;

  return (
    <html lang={ctx.locale} dir={ctx.dir} suppressHydrationWarning {...heritageAttributes(heritage)}>
      <head>
        <meta charSet="UTF-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Font faces live in their own tiny stylesheet: it is safe to inline
            critical CSS, but relative font URLs would resolve against the page. */}
        <link rel="stylesheet" href={fontsCssUrl} />
        <link rel="preload" as="font" type="font/woff2" href={bodyFont} crossOrigin="anonymous" />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={headingFont}
          crossOrigin="anonymous"
        />
        {/* Home and product paint from inline critical CSS; `bootClient` adds the full sheet once
            their first screen has painted. Other routes: the full sheet blocks, as before. */}
        <ThemeStylesheet href={appCssUrl} critical={CRITICAL_CSS} />
        <ThemeHeadContent />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          To get full functionality of this site you need to enable JavaScript.
          <a href="https://www.enable-javascript.com/" rel="noreferrer" target="_blank">
            To enable JavaScript on webpage
          </a>
          .
        </noscript>
        <TwilightProvider
          translations={themeTranslations}
          layout={ThemeLayout}
          toastMobilePosition="top-center"
        >
          <ThemeTokens />
          <Outlet />
        </TwilightProvider>
        {import.meta.env.DEV && <TanStackRouterDevtools position="bottom-right" />}
        {DevSettingsWidget && (
          <Suspense fallback={null}>
            <DevSettingsWidget schema={devSchema} />
          </Suspense>
        )}
        <Scripts />
      </body>
    </html>
  );
}
