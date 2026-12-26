import type { CollectionEntry } from 'astro:content';
export type App = CollectionEntry<'apps'>;
type Data = App['data'];

export const day = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const count = (n: number) =>
  n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${+(n / 1e3).toFixed(1)}K` : String(n);

export const list = (xs: string[]) =>
  xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;

export const lower = (xs: string[]) => list(xs.map((x) => x.toLowerCase()));

/** One short cost line for lists. */
export function price({ cost: c }: Data): string {
  if (c.model !== 'subscription') return 'Free';
  if (c.yearly === null) return 'Price not stated';
  const year = `$${c.yearly.toFixed(2)} ${c.once ? 'once' : 'a year'}`;
  return { some: `Free, or ${year} for more`, trial: `${year} after a trial`, unclear: `${year}`, all: 'Free' }[c.free];
}

export const languages = (d: Data) => (d.languages.length === 1 ? `${d.languages[0]} only` : `${d.languages.length} languages`);

export const byRatings = (a: App, b: App) => b.data.apple.ratings - a.data.apple.ratings;
