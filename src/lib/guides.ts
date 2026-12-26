import type { App } from './format';
import type { Need } from './site';

/** Hand-written picks. Each reason must rest on a fact in that app's JSON file. */
/** "Prayer apps" becomes "Other prayer apps"; proper names keep their capital. */
export const others = (title: string) => `Other ${/^(Bible|Scripture)/.test(title) ? title : title[0].toLowerCase() + title.slice(1)}`;

interface Guide {
  title: string;
  intro: string;
  picks: { when: string; app: string; why: string }[];
  /** Which other apps to list under the picks. Guides named after a need list the rest of that need. */
  also?: (app: App['data']) => boolean;
}
export const GUIDES: Record<Need | 'new-believers' | 'catholics' | 'spanish', Guide> = {
  study: {
    title: 'Bible study apps',
    intro: 'You can do serious study without paying. Money buys bigger libraries and AI features, not access to the text.',
    picks: [
      { when: 'You want the Greek and Hebrew', app: 'blue-letter-bible', why: 'Lexicons, concordances and commentaries cost nothing, and the maker links no data to you.' },
      { when: 'You want context before you read', app: 'bibleproject', why: 'Its videos, podcasts and classes are all free, with no subscription.' },
      { when: 'You prepare sermons or lessons', app: 'logos', why: 'It starts with over 40 free Bibles and books. Pay only if you outgrow them.' },
      { when: 'You are Catholic', app: 'ascension', why: 'The full Bible and Catechism are free. It does declare tracking, so weigh that.' },
    ],
  },
  listen: {
    title: 'Audio Bible apps',
    intro: 'The free options cover most people. A subscription makes sense only if you listen most days.',
    picks: [
      { when: 'You want it free', app: 'bible-is', why: 'A nonprofit makes it, and audio can be downloaded.' },
      { when: 'You already read in one app', app: 'youversion', why: 'Audio sits beside the text and plans. Audio Bibles cannot be downloaded, though.' },
      { when: 'You listen every day and will pay', app: 'dwell', why: 'It does nothing but audio. It costs $59.99 a year and declares tracking.' },
    ],
  },
  pray: {
    title: 'Prayer apps',
    intro: 'Decide first whether you want to be led through a prayer or helped to remember who to pray for. Different apps do each.',
    picks: [
      { when: 'You want to be led', app: 'lectio-365', why: 'Morning, noon and night prayers are free, and nothing is linked to you on iPhone.' },
      { when: 'You forget who you promised to pray for', app: 'prayermate', why: 'It picks a few people and causes from your lists each day.' },
      { when: 'You want the rosary, read aloud', app: 'hallow', why: 'The rosary is in the free part. The app declares tracking.' },
      { when: 'You pray from a prayer book', app: 'the-daily-office', why: 'The readings are in place each day, with no account needed.' },
    ],
  },
  memorize: {
    title: 'Scripture memory apps',
    intro: 'Both of these bring verses back on a schedule. The difference is price and structure.',
    picks: [
      { when: 'You want it free', app: 'verselocker', why: 'All five practice modes and the audio loop are free, from a nonprofit.' },
      { when: 'You want a plan and company', app: 'bible-memory-app', why: 'It adds groups, partners and 17 app languages. The free version is limited.' },
    ],
  },
  kids: {
    title: 'Bible apps for kids',
    intro: 'Two of the three are free. All three link some data to the user, so set up the account with a parent’s email.',
    picks: [
      { when: 'Your child is about 6 to 8', app: 'bible-app-for-kids', why: 'Apple lists it as made for that age, and it is free.' },
      { when: 'They need another language', app: 'superbook', why: 'It has 23 app languages and 68 free episodes. It also links seven kinds of data.' },
      { when: 'You want shows on the TV', app: 'minno', why: 'It runs on Apple TV and downloads for trips. It is the only one that costs money.' },
    ],
  },
  office: {
    title: 'Daily office apps',
    intro: 'Pick by prayer book. Both are free and Anglican, and both are made by very small teams.',
    picks: [
      { when: 'You use the 2019 prayer book', app: 'the-daily-office', why: 'It follows the Anglican Church in North America and works offline.' },
      { when: 'You use the 1979 book', app: 'venite', why: 'It covers Rite I, Rite II and Enriching Our Worship, and exports services to Word.' },
    ],
  },
  'new-believers': {
    title: 'Apps for new believers',
    intro: 'Start with one app for reading and add another only when you miss something. All three of these are free.',
    picks: [
      { when: 'You want one app to start with', app: 'youversion', why: 'Reading, audio and reading plans sit in one place, and you can use it without an account.' },
      { when: 'The Bible feels hard to follow', app: 'bibleproject', why: 'Its videos explain how each part fits together, so you can watch one before you read.' },
      { when: 'You don’t know what to say when you pray', app: 'lectio-365', why: 'It leads you through a short prayer in the morning, at noon and at night.' },
    ],
  },
  catholics: {
    title: 'Apps for Catholics',
    intro: 'Both of these have a useful free part. Both also tell Apple they track you, so weigh that first.',
    picks: [
      { when: 'You want the Bible and Catechism', app: 'ascension', why: 'Both are free, along with the daily Mass readings and the rosary.' },
      { when: 'You want prayer read aloud', app: 'hallow', why: 'Daily prayers and the rosary are free. Most of the library costs $69.99 a year.' },
    ],
    also: (d) => d.tradition === 'Catholic',
  },
  spanish: {
    title: 'Apps in Spanish',
    intro: 'The menus of these apps are in Spanish, not only the Bible text. All four are free.',
    picks: [
      { when: 'You want to read', app: 'youversion', why: 'It has reading, audio and plans in one app.' },
      { when: 'You want to listen', app: 'bible-is', why: 'Its audio Bibles are free and can be downloaded.' },
      { when: 'You want to be led in prayer', app: 'lectio-365', why: 'Prayers for morning, noon and night can be downloaded a week ahead.' },
      { when: 'It is for your children', app: 'superbook', why: 'All 68 episodes are free. It links seven kinds of data, and Google Play says data is not encrypted in transit.' },
    ],
    also: (d) => d.languages.includes('Spanish'),
  },
};
