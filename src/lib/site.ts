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
export type Need = keyof typeof NEEDS;
