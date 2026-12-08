import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { ProductTabs } from '../../../app/components/product/ProductTabs';

const tabs = [
  { id: 'description', label: 'Description', content: <p>Long copy</p> },
  { id: 'specs', label: 'Specifications', content: <p>Spec copy</p> },
  { id: 'reviews', label: 'Reviews', content: <p>Review copy</p> },
];

describe('ProductTabs', () => {
  it('renders an accessible tab list with the first panel open', () => {
    const { container, getByRole } = render(<ProductTabs tabs={tabs} label="Product info" />);

    expect(getByRole('tablist').getAttribute('aria-label')).toBe('Product info');
    expect(container.querySelectorAll('[role="tab"]')).toHaveLength(3);
    expect(getByRole('tab', { name: 'Description' }).getAttribute('aria-selected')).toBe('true');
    expect(getByRole('tab', { name: 'Specifications' }).getAttribute('aria-selected')).toBe(
      'false'
    );
    expect(container.textContent).toContain('Long copy');
  });

  it('keeps every panel mounted and toggles them on click', () => {
    const { container, getByRole } = render(<ProductTabs tabs={tabs} label="Product info" />);

    fireEvent.click(getByRole('tab', { name: 'Specifications' }));

    const specs = getByRole('tab', { name: 'Specifications' });
    expect(specs.getAttribute('aria-selected')).toBe('true');
    expect(container.textContent).toContain('Long copy');
    expect(container.textContent).toContain('Spec copy');
    expect(container.textContent).toContain('Review copy');

    const panels = [...container.querySelectorAll('[role="tabpanel"]')];
    expect(panels.map((panel) => panel.hasAttribute('hidden'))).toEqual([true, false, true]);
    expect(panels[1].id).toBe(specs.getAttribute('aria-controls'));
  });

  it('moves selection with the arrow keys, Home and End', () => {
    const { container, getByRole } = render(<ProductTabs tabs={tabs} label="Product info" />);
    const list = getByRole('tablist');

    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(container.querySelectorAll('[role="tab"]')[1].getAttribute('aria-selected')).toBe(
      'true'
    );

    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(container.querySelectorAll('[role="tab"]')[0].getAttribute('aria-selected')).toBe(
      'true'
    );

    fireEvent.keyDown(list, { key: 'End' });
    expect(container.querySelectorAll('[role="tab"]')[2].getAttribute('aria-selected')).toBe(
      'true'
    );

    fireEvent.keyDown(list, { key: 'Home' });
    expect(container.querySelectorAll('[role="tab"]')[0].getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('wraps around at both ends', () => {
    const { container } = render(<ProductTabs tabs={tabs} label="Product info" />);
    const list = container.querySelector('[role="tablist"]') as HTMLElement;

    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(container.querySelectorAll('[role="tab"]')[2].getAttribute('aria-selected')).toBe(
      'true'
    );

    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(container.querySelectorAll('[role="tab"]')[0].getAttribute('aria-selected')).toBe(
      'true'
    );
  });

  it('renders nothing without tabs', () => {
    const { container } = render(<ProductTabs tabs={[]} label="Product info" />);
    expect(container.innerHTML).toBe('');
  });
});
