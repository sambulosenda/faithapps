import type { CollectionEntry } from 'astro:content';
export type Tool = CollectionEntry<'tools'>;
type Topic = Tool['data']['topic'];

export const SECTIONS: Record<'churches' | 'app-makers', { title: string; short: string; intro: string; topics: Partial<Record<Topic, { title: string; intro: string }>> }> = {
  churches: {
    title: 'Software for churches',
    short: 'Churches',
    intro: 'What it costs to take gifts, keep records and put words on a screen, with every fee written out.',
    topics: {
      giving: { title: 'Giving', intro: 'None of these charge a monthly fee to start. The fee on each gift is where they differ.' },
      management: { title: 'Management', intro: 'Member records, groups, check-in and scheduling. Three of these four take gifts too.' },
      presentation: { title: 'Presentation', intro: 'Lyrics, verses and video on the big screen. Both of these are free.' },
      crypto: { title: 'Crypto and shares', intro: 'For gifts that are not cash. The fees are higher, so compare before you agree.' },
    },
  },
  'app-makers': {
    title: 'Tools for app makers',
    short: 'App makers',
    intro: 'Bible text, data and builders, with the license rules that decide what you can ship.',
    topics: {
      api: { title: 'Bible APIs', intro: 'The translation you need usually makes this choice for you.' },
      text: { title: 'Bible text and data', intro: 'Files you download and keep, so nothing can be switched off later.' },
      builder: { title: 'App builders', intro: 'For putting Scripture on phones without writing code.' },
      web3: { title: 'Web3', intro: 'We found very little here that is finished. We list what we could check.' },
    },
  },
};
export const sectionOf = (t: Tool) => (Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).find((k) => t.data.topic in SECTIONS[k].topics)!;

/** Extra words people type when they want one of these. */
export const TOOL_WORDS: Partial<Record<Topic, string[]>> = {
  giving: ['tithe tithing tithes donations donate offering online giving'],
  management: ['chms management software members database check-in volunteers giving tithe tithes donations'],
  presentation: ['projection projector slides lyrics worship'],
  crypto: ['cryptocurrency bitcoin web3 giving donations stock'],
  api: ['bible sdk'],
  web3: ['blockchain crypto ethereum'],
};
