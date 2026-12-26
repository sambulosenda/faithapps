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

/** Two-part cost line for lists: the figure and what it means. */
export function cost(d: Data): [string, string] {
  if (d.cost.model === 'free') return ['Free', 'no paid version'];
  if (d.cost.model === 'optional') return ['Free', 'optional support plan'];
  const figure = d.cost.yearly === null ? 'Price unclear' : `$${d.cost.yearly.toFixed(2)} a year`;
  return [figure, { some: 'with a free version', trial: 'after a free trial', unclear: 'free part not stated', all: '' }[d.cost.free]];
}

export const tracking = (d: Data): [string, string] => [
  d.apple.tracks.length ? 'Declares tracking' : 'Declares no tracking',
  d.apple.linked.length ? `${d.apple.linked.length} ${d.apple.linked.length === 1 ? 'kind' : 'kinds'} of data linked` : 'no data linked to you',
];

export const languages = (d: Data) => (d.languages.length === 1 ? `${d.languages[0]} only` : `${d.languages.length} languages`);

export const byRatings = (a: App, b: App) => b.data.apple.ratings - a.data.apple.ratings;
