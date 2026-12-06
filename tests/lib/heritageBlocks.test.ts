import { describe, it, expect } from 'vitest';
import {
  bool,
  choice,
  collectionRows,
  localized,
  numberIn,
  readCategories,
  rowField,
  safeUrl,
  str,
} from '../../app/lib/heritageBlocks';

describe('heritageBlocks', () => {
  it('trims plain strings and ignores non-strings', () => {
    expect(str('  hi  ')).toBe('hi');
    expect(str(12)).toBe('');
    expect(str(null)).toBe('');
  });

  it('resolves a localized value for the active locale, then falls back', () => {
    const value = { ar: 'مرحبا', en: 'Hello' };
    expect(localized(value, 'en')).toBe('Hello');
    expect(localized(value, 'ar')).toBe('مرحبا');
    expect(localized(value, 'fr')).toBe('مرحبا');
    expect(localized({ en: 'Hello' }, 'ar')).toBe('Hello');
    expect(localized({ value: 'Plain' }, 'en')).toBe('Plain');
    expect(localized('', 'en')).toBe('');
  });

  it('reads a row field by bare key and by collection prefix', () => {
    expect(rowField({ title: 'A' }, 'title', 'items')).toBe('A');
    expect(rowField({ 'items.title': 'B' }, 'title', 'items')).toBe('B');
  });

  it('keeps only object rows', () => {
    expect(collectionRows([{ a: 1 }, null, 'x', [1]])).toEqual([{ a: 1 }]);
    expect(collectionRows('nope')).toEqual([]);
  });

  it('accepts safe links and rejects scriptable ones', () => {
    expect(safeUrl('/products')).toBe('/products');
    expect(safeUrl('https://example.com')).toBe('https://example.com');
    expect(safeUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(safeUrl('javascript:alert(1)')).toBe('');
    expect(safeUrl('  /offers  ')).toBe('/offers');
  });

  it('keeps booleans and clamps numbers', () => {
    expect(bool(true, false)).toBe(true);
    expect(bool('true', false)).toBe(false);
    expect(numberIn(8, 4, 2, 12)).toBe(8);
    expect(numberIn(1, 4, 2, 12)).toBe(2);
    expect(numberIn(99, 4, 2, 12)).toBe(12);
    expect(numberIn('bad', 4, 2, 12)).toBe(4);
  });

  it('reads the value of a dropdown selection in either shape', () => {
    expect(choice('offers')).toBe('offers');
    expect(choice([{ value: 'sales', label: 'Sales' }])).toBe('sales');
    expect(choice(undefined)).toBe('');
  });

  it('normalises store category picker values and drops unusable entries', () => {
    const categories = readCategories([
      { id: 12, name: 'Jewellery', image: { url: 'j.jpg' }, url: '/c/12' },
      { value: '13', label: 'Leather', image: 'l.jpg' },
      { id: 14 },
      'not a category',
    ]);

    expect(categories).toHaveLength(2);
    expect(categories[0]).toEqual({
      id: '12',
      name: 'Jewellery',
      url: '/c/12',
      image: 'j.jpg',
      description: '',
    });
    expect(categories[1]).toMatchObject({ id: '13', name: 'Leather', image: 'l.jpg' });
  });
});
