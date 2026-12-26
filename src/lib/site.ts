export const SITE = {
  name: 'FaithApps',
  description: 'What Christian apps and church software cost, what they collect and who they suit, with a source and date for every fact.',
};

export const NEEDS = {
  study: { short: 'Study', verb: 'study the Bible' },
  listen: { short: 'Listen', verb: 'listen to Scripture' },
  pray: { short: 'Pray', verb: 'pray' },
  devotion: { short: 'Devotionals', verb: 'read a daily devotional' },
  memorize: { short: 'Memorize', verb: 'memorize verses' },
  kids: { short: 'Kids', verb: 'find something for my kids' },
  teens: { short: 'Teens', verb: 'find something for a teenager' },
  marriage: { short: 'Marriage', verb: 'strengthen a marriage' },
  recover: { short: 'Recovery', verb: 'quit porn' },
  office: { short: 'Daily office', verb: 'pray the daily office' },
} as const;

/** Extra words people type for each need. Search matches the start of a word, so "pray" also finds "prayer". */
export const WORDS: Record<keyof typeof NEEDS, string> = {
  study: 'study bible reading commentary translation',
  listen: 'listen audio bible spoken podcast',
  pray: 'prayer praying',
  memorize: 'memorize memorise memory verses scripture',
  kids: 'kids children child family parents toddler sunday school',
  devotion: 'devotional devotion daily reading quiet time',
  teens: 'teens teenager youth students young people',
  marriage: 'marriage married couples husband wife intimacy',
  recover: 'recovery porn pornography accountability addiction filter blocker lust purity',
  office: 'daily office liturgy hours breviary anglican episcopal catholic prayer book bcp',
};
/** What people type, and the word our own text uses for it. */
export const ALSO: Record<string, string> = {
  bedtime: 'sleep', Spanish: 'español', Portuguese: 'português', French: 'français', German: 'deutsch', Catholic: 'mass', Hebrew: 'original languages',
};
export type Need = keyof typeof NEEDS;
