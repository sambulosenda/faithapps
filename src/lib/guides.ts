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
      { when: 'You want notes beside every page', app: 'macarthur-study-bible', why: 'About 25,000 study notes are free with an account. They all come from one teacher.' },
      { when: 'You want the whole Bible in a year', app: 'read-scripture', why: 'One free plan, with a BibleProject video for every book.' },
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
      { when: 'You want it explained', app: 'through-the-word', why: 'A teaching of about 10 minutes for every chapter, free. It declares tracking.' },
      { when: 'You listen every day and will pay', app: 'dwell', why: 'It does nothing but audio. It costs $59.99 a year and declares tracking.' },
    ],
  },
  pray: {
    title: 'Prayer apps',
    intro: 'Decide first whether you want to be led through a prayer or helped to remember who to pray for. Different apps do each.',
    picks: [
      { when: 'You want to be led', app: 'lectio-365', why: 'Morning, noon and night prayers are free, and nothing is linked to you on iPhone.' },
      { when: 'You only have a minute', app: 'pause', why: 'Guided pauses start at one minute and go up to ten. It is free.' },
      { when: 'You pray with headphones on', app: 'pray-as-you-go', why: 'One audio prayer of 10 to 13 minutes a day, free, with nothing linked to you.' },
      { when: 'You forget who you promised to pray for', app: 'prayermate', why: 'It picks a few people and causes from your lists each day.' },
      { when: 'You want the rosary, read aloud', app: 'hallow', why: 'The rosary is in the free part. The app declares tracking.' },
      { when: 'You pray from a prayer book', app: 'the-daily-office', why: 'The readings are in place each day, with no account needed.' },
    ],
  },
  memorize: {
    title: 'Scripture memory apps',
    intro: 'Three of these four are free. Choose by how you like to practice.',
    picks: [
      { when: 'You want it free', app: 'verselocker', why: 'All five practice modes and the audio loop are free, from a nonprofit.' },
      { when: 'You need another language', app: 'bible-memory-remember-me', why: 'It has 23 app languages and over 300 translations, with every feature free. It links five kinds of data.' },
      { when: 'You would rather play', app: 'versify', why: 'It turns verses into games. It needs iOS 18.' },
      { when: 'You want a plan and company', app: 'bible-memory-app', why: 'It adds groups, partners and 17 app languages. The free version is limited.' },
    ],
  },
  kids: {
    title: 'Bible apps for kids',
    intro: 'Two of these are free and three need a subscription. All five link some data to the user, so set up the account with a parent’s email.',
    picks: [
      { when: 'Your child is about 6 to 8', app: 'bible-app-for-kids', why: 'Apple lists it as made for that age, and it is free.' },
      { when: 'They need another language', app: 'superbook', why: 'It has 23 app languages and 68 free episodes. It also links seven kinds of data.' },
      { when: 'You want shows on the TV', app: 'minno', why: 'It runs on Apple TV and downloads for trips. Yippee TV has VeggieTales but declares tracking.' },
      { when: 'They are 8 to 12 and like stories', app: 'adventures-in-odyssey', why: 'Over 1,000 audio episodes that download for the car. It needs a membership.' },
    ],
  },
  devotion: {
    title: 'Daily devotional apps',
    intro: 'Most of the good ones are free. The real choice is whether you want a short thought, a book of the Bible or the whole Bible.',
    picks: [
      { when: 'You have five minutes', app: 'our-daily-bread', why: 'One reading, one question and one prayer, free and in 20 languages.' },
      { when: 'You want the whole Bible in a year', app: 'bible-daily', why: 'Commentary comes with every reading, and the shortest version takes 12 minutes.' },
      { when: 'You want to be quiet for five minutes', app: 'soulspace', why: 'One spoken meditation a day is free. The rest is paid.' },
      { when: 'You want one book at a time', app: 'first-5', why: 'It teaches through whole books in short daily pieces. It declares tracking and shows ads.' },
    ],
  },
  teens: {
    title: 'Devotional apps for teens',
    intro: 'All three are free. They differ most in how much they do and how much they collect.',
    picks: [
      { when: 'They would rather listen', app: 'unlocked', why: 'Every devotion can be read or heard, and downloaded. Google Play lists six types of shared data.' },
      { when: 'You want nothing collected', app: 'devotions4teens', why: 'It tells both stores it collects no data.' },
      { when: 'They are students who like music', app: 'd365', why: 'Original music comes with each devotional. It has not been updated since February 2025.' },
    ],
  },
  marriage: {
    title: 'Apps for married couples',
    intro: 'Two of these are mainly about sex and are rated 18+. The third is a library of shows, not a tool for couples to use together.',
    picks: [
      { when: 'You want advice to listen to', app: 'focus-on-the-family', why: 'Free shows on marriage and parenting. Google Play lists six types of shared data.' },
      { when: 'You want daily prompts', app: 'intimately-us', why: 'It mixes conversation starters and date ideas with games. It links your location to you.' },
      { when: 'You want to keep it private', app: 'ultimate-intimacy', why: 'It has a passcode, and tells Apple it links no data to you.' },
    ],
  },
  recover: {
    title: 'Apps for quitting porn',
    intro: 'Two of these let someone you trust see what you look at. The third teaches. For the first two, choose that person before you choose the app.',
    picks: [
      { when: 'You want blocking and screenshots', app: 'victory-shield', why: 'One plan covers up to 10 people. Check the website before you sign up, because Apple lists it at up to $274.99 a year against $209 there.' },
      { when: 'Your trouble is inside other apps', app: 'ever-accountable', why: 'It looks inside social apps as well as the browser. It needs iOS 18.' },
      { when: 'You want lessons and a group', app: 'freedom-fight', why: 'It starts with a free 30-day challenge. It does not mention blocking anything.' },
    ],
  },
  office: {
    title: 'Daily office apps',
    intro: 'Pick by prayer book. All four of these are free. Two are Anglican and two are Catholic.',
    picks: [
      { when: 'You use the 2019 prayer book', app: 'the-daily-office', why: 'It follows the Anglican Church in North America and works offline.' },
      { when: 'You use the 1979 book', app: 'venite', why: 'It covers Rite I, Rite II and Enriching Our Worship, and exports services to Word.' },
      { when: 'You are Catholic and want it read aloud', app: 'divine-office', why: 'It has text and audio of the Liturgy of the Hours, in the translation approved for the United States.' },
      { when: 'You are Catholic and want no data collected', app: 'laudate', why: 'It has the Hours, Mass readings and rosary, and tells both stores it collects nothing.' },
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
    intro: 'Most of these cost nothing. Three of our five picks tell Apple they track you, so weigh that first.',
    picks: [
      { when: 'You want the Bible and Catechism', app: 'ascension', why: 'Both are free, along with the daily Mass readings and the rosary.' },
      { when: 'You want it free with nothing collected', app: 'laudate', why: 'Mass readings, the Hours, the rosary and the Catechism, with no data collected.' },
      { when: 'You want audio prayer without paying', app: 'amen', why: 'It has no paid plan. It does declare tracking.' },
      { when: 'You want Catholic radio', app: 'relevant-radio', why: 'The daily rosary and talk radio are free, with ads and no tracking declared.' },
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
