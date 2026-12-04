import { useTheme } from '@salla.sa/twilight-theme-engine/hooks/useTheme';
import { useDocumentClass } from '@salla.sa/twilight-theme-engine/hooks/useDocumentClass';
import { heritageAttributes, heritageTokenCss, readHeritageTokens } from '../../lib/themeTokens';

/**
 * Keeps the <html> token attributes and the merchant colour overrides in sync.
 * The root route renders the same attributes during SSR; this component makes
 * the dev settings panel (and a dashboard preview) update them live.
 */
export function ThemeTokens() {
  const { settings } = useTheme();
  const tokens = readHeritageTokens(settings);
  const css = heritageTokenCss(tokens);

  useDocumentClass({ html: heritageAttributes(tokens) });

  return css ? <style data-hc-tokens>{css}</style> : null;
}
