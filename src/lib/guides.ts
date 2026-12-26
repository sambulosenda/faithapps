import type { Need } from './site';

/** Hand-written picks. Each reason must rest on a fact in that app's JSON file. */
/** "Prayer apps" becomes "Other prayer apps"; proper names keep their capital. */
export const others = (title: string) => `Other ${/^(Bible|Scripture)/.test(title) ? title : title[0].toLowerCase() + title.slice(1)}`;

export const GUIDES: Record<Need, { title: string; intro: string; picks: { when: string; app: string; why: string }[] }> = {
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
};
