export const SITE = {
  name: 'Berea',
  description: 'What Christian apps cost, what they collect and who they suit, with a source and date for every fact.',
};

export const NEEDS = {
  study: { short: 'Study', verb: 'study the Bible' },
  listen: { short: 'Listen', verb: 'listen to Scripture' },
  pray: { short: 'Pray', verb: 'pray' },
  memorize: { short: 'Memorize', verb: 'memorize verses' },
  kids: { short: 'Kids', verb: 'find something for my kids' },
  office: { short: 'Daily office', verb: 'pray the daily office' },
} as const;

/** Extra words people type for each need. Search matches the start of a word, so "pray" also finds "prayer". */
export const WORDS: Record<keyof typeof NEEDS, string> = {
  study: 'study bible reading commentary translation',
  listen: 'listen audio bible spoken podcast',
  pray: 'prayer praying quiet time',
  memorize: 'memorize memorise memory verses scripture',
  kids: 'kids children child family parents toddler sunday school',
  office: 'daily office liturgy anglican episcopal prayer book bcp',
};
/** What people type, and the word our own text uses for it. */
export const ALSO: Record<string, string> = {
  bedtime: 'sleep', Spanish: 'español', Portuguese: 'português', French: 'français', German: 'deutsch', Catholic: 'mass', Hebrew: 'original languages',
};
export type Need = keyof typeof NEEDS;
