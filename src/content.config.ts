import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const kind = z.enum([
  'Contact info', 'Identifiers', 'User content', 'Purchases', 'Usage data',
  'Diagnostics', 'Search history', 'Location', 'Sensitive info', 'Other data',
]);

const apps = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/apps' }),
  schema: z.object({
    name: z.string(),
    maker: z.string(),
    needs: z.array(z.enum(['study', 'listen', 'pray', 'memorize', 'kids', 'office'])).min(1),
    verdict: z.string().max(140),
    goodFor: z.string(),
    skipIf: z.string(),
    cost: z.object({
      model: z.enum(['free', 'optional', 'subscription']),
      /** What you get without paying. "unclear" means the store page does not say. */
      free: z.enum(['all', 'some', 'trial', 'unclear']),
      /** Cheapest listed plan over a year, in US dollars. null means no period is stated. */
      yearly: z.number().nullable(),
      summary: z.string(),
    }),
    offline: z.object({ status: z.enum(['yes', 'partial', 'unknown']), note: z.string() }),
    account: z.string().nullable(),
    /** Only when the maker states it. */
    tradition: z.string().nullable(),
    adsClaim: z.string().nullable(),
    devices: z.array(z.string()).min(1),
    /** Languages of the app itself, not of the Bible texts inside it. */
    languages: z.array(z.string()).min(1),
    /** Date and notes of a real hands-on test. null until someone has used the app. */
    handsOn: z.object({ date: day, notes: z.string() }).nullable(),
    apple: z.object({
      url: z.url(), checked: day, rating: z.number(), ratings: z.number(), age: z.string(),
      minIos: z.number(), sizeMb: z.number(), tracks: z.array(kind), linked: z.array(kind),
      marketing: z.boolean(), ads: z.boolean(),
    }),
    play: z.object({
      url: z.url(), checked: day, rating: z.number(), ratings: z.number(), installs: z.string(),
      updated: day, shares: z.string().nullable(), collects: z.string().nullable(),
      encrypted: z.boolean(), deletable: z.boolean(), ads: z.boolean(),
    }),
  }),
});

export const collections = { apps };
