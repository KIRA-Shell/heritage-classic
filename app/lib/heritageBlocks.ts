/**
 * Heritage Classic — home block data.
 *
 * Every reader here turns the loose shapes `twilight.json` collections arrive in
 * (flat `prefix.field` keys, multilingual strings or `{ ar, en }` objects, stale
 * values after a merchant changes a block) into the small objects the block
 * components render. Placeholder copy and imagery live in the components via
 * locale keys, so an empty block still looks intentional in both languages.
 */

export type BlockRow = Record<string, unknown>;

export function str(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim() : '';
}

/** A multilanguage value, resolved for the current locale with a safe fallback. */
export function localized(raw: unknown, locale: string): string {
  if (typeof raw === 'string') return raw.trim();
  if (!raw || typeof raw !== 'object') return '';
  const source = raw as Record<string, unknown>;
  const candidates = [source[locale], source.ar, source.en, source.value, source.text];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate.trim();
  }
  return '';
}

/** A collection row field, accepting both `field` and `prefix.field`. */
export function rowField(row: BlockRow, key: string, prefix: string): unknown {
  return row[key] ?? row[`${prefix}.${key}`];
}

export function collectionRows(raw: unknown): BlockRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (row): row is BlockRow => Boolean(row) && typeof row === 'object' && !Array.isArray(row)
  );
}

const SAFE_URL = /^(?:https?:\/\/|\/|#|mailto:|tel:)/i;

export function safeUrl(raw: unknown): string {
  const value = str(raw);
  return value && SAFE_URL.test(value) ? value : '';
}

export function bool(raw: unknown, fallback: boolean): boolean {
  return typeof raw === 'boolean' ? raw : fallback;
}

export function numberIn(raw: unknown, fallback: number, min: number, max: number): number {
  const numeric = typeof raw === 'number' ? raw : str(raw) ? Number(str(raw)) : Number.NaN;
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, Math.round(numeric)));
}

/** The value of a dropdown item, whether it arrives as a string or an option object. */
export function choice(raw: unknown): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (first && typeof first === 'object' && 'value' in first) {
    return str((first as { value?: unknown }).value);
  }
  return str(first);
}

/** A category-shaped picker value: id, name, image and url from Salla's store data. */
export interface PickedCategory {
  id: string;
  name: string;
  url: string;
  image: string;
  description: string;
}

function categoryImage(raw: unknown): string {
  if (typeof raw === 'string') return raw;
  if (raw && typeof raw === 'object') {
    const image = raw as { url?: unknown; image?: unknown };
    return str(image.url) || str(image.image);
  }
  return '';
}

export function readCategories(raw: unknown): PickedCategory[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): PickedCategory | null => {
      if (!item || typeof item !== 'object') return null;
      const category = item as Record<string, unknown>;
      const rawId = category.id ?? category.value ?? category.key;
      const id =
        typeof rawId === 'number' && Number.isFinite(rawId) ? String(rawId) : str(rawId);
      const name = str(category.name) || str(category.label) || str(category.title);
      const url = safeUrl(category.url);
      const image = categoryImage(category.image);
      if (!name && !image) return null;
      return { id, name, url, image, description: str(category.description) };
    })
    .filter((category): category is PickedCategory => category !== null);
}

/**
 * Numeric ids from a category picker, whether the saved value is a bare id, a
 * numeric string or Salla's expanded option object. Used to query products by
 * category; unlike {@link readCategories} it needs no name or image.
 */
export function readCategoryIds(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const ids = raw
    .map((item): number => {
      if (typeof item === 'number') return item;
      if (typeof item === 'string') return Number(item);
      if (item && typeof item === 'object') {
        const value =
          (item as Record<string, unknown>).id ??
          (item as Record<string, unknown>).value ??
          (item as Record<string, unknown>).key;
        return typeof value === 'number' ? value : Number(str(value));
      }
      return Number.NaN;
    })
    .filter((id) => Number.isFinite(id) && id > 0);
  return [...new Set(ids)];
}

/**
 * Remote demo photography used until the merchant uploads their own imagery.
 * All URLs take Unsplash's resize parameters, so each block asks for the size it
 * actually paints instead of downloading a full-resolution original.
 */
function photo(id: string, width: number): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const HERITAGE_PHOTOS = {
  atelier: photo('1445205170230-053b83016050', 1920),
  editorial: photo('1490481651871-ab68de25d43d', 1920),
  coats: photo('1469334031218-e382a71b716b', 1920),
  tailoring: photo('1483985988355-763728e1935b', 900),
  bridal: photo('1515372039744-b8f02a3ae446', 900),
  fragrance: photo('1595777457583-95e059d581b8', 900),
  jewelry: photo('1611652022419-a9419f74343d', 900),
  leather: photo('1548036328-c9fa89d128fa', 900),
  story: photo('1584917865442-de89df76afd3', 1200),
} as const;
