import { createFileRoute, notFound } from '@tanstack/react-router';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTheme } from '@salla.sa/twilight-theme-engine/hooks/useTheme';
import { OrnamentDivider } from '../components/common/OrnamentDivider';
import { readHeritageTokens } from '../lib/themeTokens';

/**
 * Development-only visual reference for the Heritage Classic identity layer.
 * It never ships to merchants: in a production build `beforeLoad` throws a
 * 404, so the route cannot be reached from the published storefront.
 *
 * The route is registered only in development, so a production-generated
 * route tree has no key for it. The path must stay a literal here — TanStack's
 * route generator rejects variables and casts — and `@ts-ignore` (rather than
 * `@ts-expect-error`, which would fail once the dev tree does contain the key)
 * keeps `tsc` green in both modes.
 */
export const Route =
  // @ts-ignore -- dev-only route; absent from the production route tree.
  createFileRoute('/{-$locale}/style-guide')({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  head: () => ({
    meta: [{ title: 'Heritage Classic — Style guide' }, { name: 'robots', content: 'noindex' }],
  }),
  component: StyleGuidePage,
});

const PRESETS = [
  { id: 'royal-gold', ink: '#111111', accent: '#C9A24B', bg: '#FAF7F0' },
  { id: 'navy-heritage', ink: '#0B1F3A', accent: '#B8963E', bg: '#F6F1E7' },
  { id: 'emerald-classic', ink: '#0F3D33', accent: '#C8A96A', bg: '#F8F6F0' },
] as const;

function StyleGuidePage() {
  const { t, locale } = useTranslation();
  const { settings } = useTheme();
  const activePreset = readHeritageTokens(settings).preset;
  const presetLabels: Record<string, string> = {
    'royal-gold': t('style_guide.preset_royal_gold', 'Royal Gold'),
    'navy-heritage': t('style_guide.preset_navy_heritage', 'Navy Heritage'),
    'emerald-classic': t('style_guide.preset_emerald_classic', 'Emerald Classic'),
  };

  return (
    <div className="hc-section">
      <div className="container space-y-16">
        <header className="max-w-3xl">
          <span className="hc-eyebrow">{t('style_guide.eyebrow', 'Development only')}</span>
          <h1 className="mt-4">{t('style_guide.title', 'Brand style guide')}</h1>
          <p className="hc-lead mt-5">{t('style_guide.intro')}</p>
          <p className="hc-hint mt-4">{t('style_guide.dev_note')}</p>
        </header>

        <OrnamentDivider />

        <section aria-labelledby="sg-palette">
          <h2 id="sg-palette">{t('style_guide.palette', 'Palette')}</h2>
          <p className="hc-muted mt-2 text-sm">{t('style_guide.palette_hint')}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {PRESETS.map((preset) => {
              const active = preset.id === activePreset;
              return (
                <div
                  key={preset.id}
                  className="hc-card overflow-hidden"
                  style={{ borderColor: active ? 'var(--hc-accent)' : undefined }}
                >
                  <div className="flex h-20">
                    <span className="flex-1" style={{ backgroundColor: preset.ink }} />
                    <span className="flex-1" style={{ backgroundColor: preset.accent }} />
                    <span className="flex-1" style={{ backgroundColor: preset.bg }} />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <span className="text-sm font-semibold">{presetLabels[preset.id]}</span>
                    {active ? (
                      <span className="hc-eyebrow !text-[0.625rem]">
                        {t('style_guide.current_preset')}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <Swatch label={t('style_guide.ink')} value="var(--hc-ink)" />
            <Swatch label={t('style_guide.accent')} value="var(--hc-accent)" />
            <Swatch label={t('style_guide.background')} value="var(--hc-bg)" />
            <Swatch label={t('style_guide.surface')} value="var(--hc-surface)" />
            <Swatch label={t('style_guide.muted')} value="var(--hc-muted)" />
          </dl>
        </section>

        <OrnamentDivider label={t('style_guide.typography', 'Type scale')} />

        <section aria-labelledby="sg-type" className="grid gap-12 lg:grid-cols-2">
          <h2 id="sg-type" className="sr-only">
            {t('style_guide.typography', 'Type scale')}
          </h2>

          <div lang="ar" dir="rtl" className="space-y-5">
            <span className="hc-eyebrow">{t('style_guide.arabic')}</span>
            <p className="hc-display">{t('style_guide.display')}</p>
            <p className="text-3xl font-medium" style={{ fontFamily: 'var(--hc-font-heading)' }}>
              {t('style_guide.heading')}
            </p>
            <p className="text-xl" style={{ fontFamily: 'var(--hc-font-heading)' }}>
              {t('style_guide.subheading')}
            </p>
            <p className="hc-lead">{t('style_guide.sample_ar')}</p>
            <p className="hc-hint">{t('style_guide.caption')}</p>
          </div>

          <div lang="en" dir="ltr" className="space-y-5">
            <span className="hc-eyebrow">{t('style_guide.english')}</span>
            <p className="hc-display">{t('style_guide.display')}</p>
            <p className="text-3xl font-medium" style={{ fontFamily: 'var(--hc-font-heading)' }}>
              {t('style_guide.heading')}
            </p>
            <p className="text-xl" style={{ fontFamily: 'var(--hc-font-heading)' }}>
              {t('style_guide.subheading')}
            </p>
            <p className="hc-lead">{t('style_guide.sample_en')}</p>
            <p className="hc-hint">{t('style_guide.caption')}</p>
          </div>
        </section>

        <OrnamentDivider label={t('style_guide.buttons', 'Buttons')} />

        <section aria-labelledby="sg-buttons">
          <h2 id="sg-buttons" className="sr-only">
            {t('style_guide.buttons')}
          </h2>
          <p className="hc-muted text-sm">{t('style_guide.buttons_hint')}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" className="hc-btn hc-btn--primary">
              {t('style_guide.solid')}
            </button>
            <button type="button" className="hc-btn hc-btn--gold">
              {t('style_guide.gold')}
            </button>
            <button type="button" className="hc-btn hc-btn--text">
              {t('style_guide.text')}
            </button>
            <button type="button" className="hc-btn hc-btn--primary" disabled>
              {t('style_guide.disabled')}
            </button>
            <button type="button" className="hc-btn hc-btn--primary hc-btn--small">
              {t('style_guide.small')}
            </button>
          </div>
        </section>

        <OrnamentDivider label={t('style_guide.forms', 'Fields')} />

        <section aria-labelledby="sg-forms" className="grid gap-6 lg:grid-cols-2">
          <h2 id="sg-forms" className="sr-only">
            {t('style_guide.forms')}
          </h2>
          <div className="hc-field">
            <label className="hc-label" htmlFor="sg-name">
              {t('style_guide.name')} <span className="hc-accent">*</span>
            </label>
            <input id="sg-name" className="hc-input" placeholder={t('style_guide.name')} />
            <span className="hc-hint">{t('style_guide.field_required')}</span>
          </div>
          <div className="hc-field">
            <label className="hc-label" htmlFor="sg-email">
              {t('style_guide.email')}
            </label>
            <input id="sg-email" type="email" className="hc-input" placeholder="name@store.com" />
          </div>
          <div className="hc-field">
            <label className="hc-label" htmlFor="sg-city">
              {t('style_guide.city')}
            </label>
            <select id="sg-city" className="hc-select" defaultValue="">
              <option value="" disabled>
                {t('style_guide.city_placeholder')}
              </option>
              <option value="riyadh">{t('style_guide.riyadh')}</option>
              <option value="jeddah">{t('style_guide.jeddah')}</option>
            </select>
          </div>
          <div className="hc-field">
            <label className="hc-label" htmlFor="sg-message">
              {t('style_guide.message')}
            </label>
            <textarea id="sg-message" className="hc-textarea" rows={3} />
          </div>
          <div className="lg:col-span-2">
            <button type="button" className="hc-btn hc-btn--primary">
              {t('style_guide.send')}
            </button>
          </div>
        </section>

        <OrnamentDivider label={t('style_guide.shape', 'Shape and depth')} />

        <section aria-labelledby="sg-shape" className="grid gap-6 md:grid-cols-2">
          <h2 id="sg-shape" className="sr-only">
            {t('style_guide.shape')}
          </h2>
          <div className="hc-card p-8">
            <h3>{t('style_guide.card')}</h3>
            <p className="hc-muted mt-3 text-sm">{t('style_guide.card_text')}</p>
          </div>
          <dl className="hc-panel grid grid-cols-2 gap-6 p-8 text-sm">
            <div>
              <dt className="hc-eyebrow !text-[0.625rem]">{t('style_guide.radius_label')}</dt>
              <dd className="mt-2 font-semibold" style={{ fontFamily: 'var(--hc-font-heading)' }}>
                var(--hc-radius)
              </dd>
            </div>
            <div>
              <dt className="hc-eyebrow !text-[0.625rem]">{t('style_guide.shadow_label')}</dt>
              <dd className="mt-2 font-semibold" style={{ fontFamily: 'var(--hc-font-heading)' }}>
                var(--hc-shadow-sm)
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="sg-ornaments" className="space-y-8">
          <h2 id="sg-ornaments" className="hc-eyebrow">
            {t('style_guide.ornaments')}
          </h2>
          <OrnamentDivider label={t('style_guide.ornament_label')} />
          <OrnamentDivider />
        </section>

        <p className="hc-hint border-t pt-6" style={{ borderColor: 'var(--hc-line-soft)' }}>
          {locale} · {t('style_guide.dev_note')}
        </p>
      </div>
    </div>
  );
}

function Swatch({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div
        className="h-16 w-full border"
        style={{
          backgroundColor: value,
          borderColor: 'var(--hc-line-soft)',
          borderRadius: 'var(--hc-radius)',
        }}
      />
      <dt className="mt-2 text-xs font-semibold">{label}</dt>
      <dd className="hc-hint font-mono text-[0.625rem]">{value}</dd>
    </div>
  );
}
