import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const kind = z.enum([
  'Contact info', 'Identifiers', 'User content', 'Purchases', 'Usage data',
  'Diagnostics', 'Search history', 'Location', 'Browsing history', 'Sensitive info', 'Other data',
]);

const apps = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/apps' }),
  schema: z.object({
    name: z.string(),
    maker: z.string(),
    needs: z.array(z.enum(['study', 'listen', 'pray', 'memorize', 'kids', 'office', 'devotion', 'teens', 'marriage', 'recover'])).min(1),
    verdict: z.string().max(140),
    goodFor: z.string(),
    skipIf: z.string(),
    cost: z.object({
      model: z.enum(['free', 'optional', 'subscription']),
      /** What you get without paying. "unclear" means the store page does not say. */
      free: z.enum(['all', 'some', 'trial', 'unclear']),
      /** Cheapest listed plan over a year, in US dollars. null means no period is stated. */
      yearly: z.number().nullable(),
      /** True when `yearly` is really a one-time price. */
      once: z.boolean().default(false),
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
    /** The maker's own page, when a fact came from there and not from a store. */
    site: z.object({ url: z.url(), checked: day }).optional(),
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
      /** Both null when the maker says it collects nothing, so Google does not ask. `deletable` alone is null when the page does not say. */
      encrypted: z.boolean().nullable(), deletable: z.boolean().nullable(), ads: z.boolean(),
    }),
  }),
});

/** Things that are not phone apps: software for churches, and building blocks for app makers. */
const tools = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/tools' }),
  schema: z.object({
    name: z.string(),
    maker: z.string(),
    topic: z.enum(['giving', 'management', 'presentation', 'crypto', 'api', 'text', 'builder', 'web3']),
    /** A few words for lists. */
    price: z.string().max(26),
    verdict: z.string().max(140),
    goodFor: z.string(),
    skipIf: z.string(),
    cost: z.string(),
    /** One line shown in red on the page. Only for something that could catch a person out. */
    warn: z.string().nullable(),
    facts: z.array(z.tuple([z.string(), z.string()])).min(2),
    url: z.url(),
    sources: z.array(z.object({ label: z.string(), url: z.url(), checked: day })).min(1),
    /** For the giving cost table: [percent, dollars per gift], and monthly price by number of gifts. */
    fees: z.object({
      card: z.tuple([z.number(), z.number()]), bank: z.tuple([z.number(), z.number()]).nullable(),
      tiers: z.array(z.tuple([z.number().nullable(), z.number()])),
    }).optional(),
  }),
});

export const collections = { apps, tools };
