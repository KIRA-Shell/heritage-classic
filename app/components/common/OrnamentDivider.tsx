import type { ReactNode } from 'react';

export interface OrnamentDividerProps {
  /** Optional visible label. Without one the divider is purely decorative. */
  label?: ReactNode;
  className?: string;
}

/**
 * Thin gold rule with a small diamond, used between sections and above
 * section headings. Renders as a separator only when it carries a label.
 */
export function OrnamentDivider({ label, className }: OrnamentDividerProps) {
  const classes = ['hc-ornament', className].filter(Boolean).join(' ');

  return (
    <div
      className={classes}
      role={label ? 'separator' : undefined}
      aria-label={typeof label === 'string' ? label : undefined}
      aria-hidden={label ? undefined : true}
    >
      <span className="hc-ornament__line" />
      <span className="hc-ornament__diamond" />
      {label ? <span className="hc-ornament__label">{label}</span> : null}
      <span className="hc-ornament__line" />
    </div>
  );
}
