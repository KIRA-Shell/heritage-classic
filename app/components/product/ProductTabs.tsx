import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface ProductTab {
  id: string;
  label: string;
  content: ReactNode;
}

interface ProductTabsProps {
  tabs: ProductTab[];
  /** Accessible name for the tab list. */
  label: string;
  className?: string;
}

/**
 * Accessible product-information tabs.
 *
 * Every panel stays mounted (hidden with the `hidden` attribute) so the
 * description HTML, specs fetch and comments component keep their state when
 * the shopper moves between tabs. Arrow keys, Home and End move focus through
 * the tab list, as the WAI-ARIA tabs pattern asks.
 */
export function ProductTabs({ tabs, label, className = '' }: ProductTabsProps) {
  const uid = useId().replace(/:/g, '');
  const [active, setActive] = useState(tabs[0]?.id ?? '');
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);

  if (!tabs.length) return null;

  // Keep a valid selection if the tab set changes (for example once the store
  // settings arrive and the reviews tab appears or disappears).
  const selectedId = tabs.some((tab) => tab.id === active) ? active : tabs[0].id;

  const activate = (id: string) => {
    setActive(id);
    const index = tabs.findIndex((tab) => tab.id === id);
    buttons.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = tabs.findIndex((tab) => tab.id === selectedId);
    if (current < 0) return;
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    activate(tabs[next].id);
  };

  return (
    <div className={`hc-product-tabs${className ? ` ${className}` : ''}`}>
      <div
        className="hc-product-tabs__list"
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab, index) => {
          const selected = tab.id === selectedId;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                buttons.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`hc-tab-${uid}-${tab.id}`}
              aria-selected={selected}
              aria-controls={`hc-panel-${uid}-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              className={`hc-product-tabs__tab${selected ? ' is-active' : ''}`}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const selected = tab.id === selectedId;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={`hc-panel-${uid}-${tab.id}`}
            aria-labelledby={`hc-tab-${uid}-${tab.id}`}
            hidden={!selected}
            tabIndex={0}
            className="hc-product-tabs__panel"
          >
            <h2 className="sr-only">{tab.label}</h2>
            {tab.content}
          </div>
        );
      })}
    </div>
  );
}
