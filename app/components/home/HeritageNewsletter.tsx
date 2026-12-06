import { memo, useId, useState, type FormEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { useStore } from '@salla.sa/twilight-theme-engine/hooks/useStore';
import { OrnamentDivider } from '../common';
import { choice, localized } from '../../lib/heritageBlocks';

function NewsletterFallback({
  eyebrow,
  title,
  note,
  placeholder,
  cta,
  consent,
  emailLabel,
}: {
  eyebrow: string;
  title: string;
  note: string;
  placeholder: string;
  cta: string;
  consent: string;
  emailLabel: string;
}) {
  const { t } = useTranslation();
  const store = useStore();
  const [email, setEmail] = useState('');
  const [opened, setOpened] = useState(false);
  const id = useId();
  const storeEmail = store.contacts?.email || '';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !storeEmail) return;
    const subject = encodeURIComponent(t('blocks.home.hc_newsletter.mail_subject', 'Newsletter signup'));
    const body = encodeURIComponent(
      `${t('blocks.home.hc_newsletter.mail_body', 'Please add this address to the newsletter list:')}\n\n${email.trim()}`
    );
    window.location.href = `mailto:${storeEmail}?subject=${subject}&body=${body}`;
    setOpened(true);
  };

  return (
    <div className="hc-newsletter__inner container">
      <div className="hc-newsletter__copy">
        <p className="hc-eyebrow">{eyebrow}</p>
        <h2 className="hc-newsletter__title">{title}</h2>
        <OrnamentDivider className="hc-newsletter__ornament" />
        <p className="hc-newsletter__note">{note}</p>
      </div>

      <form className="hc-newsletter__form" onSubmit={submit}>
        <label className="sr-only" htmlFor={id}>
          {emailLabel}
        </label>
        <div className="hc-newsletter__row">
          <input
            id={id}
            className="hc-newsletter__input"
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder={placeholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setOpened(false);
            }}
          />
          <button type="submit" className="hc-btn hc-btn--gold hc-newsletter__submit">
            {cta}
          </button>
        </div>
        <p className="hc-newsletter__consent">{opened ? t('blocks.home.hc_newsletter.opened', 'Your email app should now be open.') : consent}</p>
      </form>
    </div>
  );
}

/**
 * `hc-newsletter` — the newsletter invitation band.
 *
 * Salla documents no newsletter subscription endpoint, so this block never
 * pretends to save an address: it exposes a `home:newsletter` hook slot for an
 * installed newsletter app, and its fallback composes a `mailto:` to the
 * store's contact address. That keeps the section useful and honest out of the
 * box, and apps can take over the same spot without a theme edit.
 */
export const HeritageNewsletter = memo(function HeritageNewsletter({
  data,
}: {
  data: Record<string, unknown>;
}) {
  const { t, locale } = useTranslation();
  const tone = choice(data.tone) === 'soft' ? 'soft' : 'ink';
  const title =
    localized(data.title, locale) || t('blocks.home.hc_newsletter.title', 'Letters from the atelier');

  return (
    <section className={`hc-newsletter hc-newsletter--${tone}`} aria-label={title}>
      <HookSlot
        name="home:newsletter"
        fallback={
          <NewsletterFallback
            eyebrow={localized(data.eyebrow, locale) || t('blocks.home.hc_newsletter.eyebrow', 'The private list')}
            title={title}
            note={
              localized(data.note, locale) ||
              t(
                'blocks.home.hc_newsletter.note',
                'New arrivals, private offers and stories about the craft.'
              )
            }
            placeholder={
              localized(data.placeholder, locale) ||
              t('blocks.home.hc_newsletter.placeholder', 'Your email address')
            }
            cta={localized(data.button_text, locale) || t('blocks.home.hc_newsletter.cta', 'Join the list')}
            consent={
              localized(data.consent, locale) ||
              t(
                'blocks.home.hc_newsletter.consent',
                'This opens your email app to send us a request. The theme does not store your address.'
              )
            }
            emailLabel={t('blocks.home.hc_newsletter.email_label', 'Email address')}
          />
        }
      />
    </section>
  );
});
