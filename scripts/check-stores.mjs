// Compares src/content/apps with today's App Store and Google Play pages, privacy answers included.
//   npm run check:stores              report only
//   npm run check:stores -- --write   also save what changed and set the "checked" dates
// Prose is never rewritten: after --write, read each changed app and fix sentences that are no longer true.
import fs from 'node:fs';

const write = process.argv.includes('--write');
const dir = new URL('../src/content/apps/', import.meta.url);
const today = new Date().toISOString().slice(0, 10);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const agent = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36';

async function page(url, retry = true) {
  const res = await fetch(url, { headers: { 'user-agent': agent }, signal: AbortSignal.timeout(30000) });
  // Apple refuses requests that come too fast. Wait once, then report the page as not checked.
  if (res.status === 429 && retry) { await wait(45000); return page(url, false); }
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.text();
}

const sentence = (s) => s[0] + s.slice(1).toLowerCase();
const unique = (list) => [...new Set(list)];

function readApple(html) {
  const json = html.match(/id="serialized-server-data"[^>]*>(.*?)<\/script>/s);
  if (!json) throw new Error('App Store page has no data block');
  const shelf = JSON.parse(json[1]).data[0].data.shelfMapping;
  if (!shelf.privacyTypes) throw new Error('App Store page has no privacy section');
  const types = (shelf.privacyHeader?.seeAllAction?.pageData.shelves ?? []).filter((s) => s.contentType === 'privacyType').flatMap((s) => s.items);
  const kinds = (id) => unique(types.filter((t) => t.identifier === id).flatMap((t) => [...t.categories, ...t.purposes.flatMap((p) => p.categories)]).map((c) => sentence(c.title)));
  const info = Object.fromEntries(shelf.information.items.map((i) => [i.title, i]));
  const text = (key) => (info[key]?.items ?? []).map((i) => i.linkableText?.styledText.rawText ?? '').join('\n');
  const compat = `${text('Compatibility')}\n${info.Compatibility.summary}`;
  return {
    age: info['Age Rating'].summary,
    minIos: parseFloat(compat.match(/iOS\s*(\d+(\.\d+)?)/)[1]),
    sizeMb: parseFloat(info.Size.summary) * (info.Size.summary.includes('GB') ? 1000 : 1),
    tracks: kinds('DATA_USED_TO_TRACK_YOU'),
    linked: kinds('DATA_LINKED_TO_YOU'),
    marketing: types.some((t) => t.identifier === 'DATA_LINKED_TO_YOU' && t.purposes.some((p) => p.identifier === 'DEVELOPERS_ADVERTISING')),
    ads: /advertis/i.test(text('Age Rating')),
  };
}

const plain = (html) => html.replace(/<(script|style).*?<\/\1>/gs, '').replace(/<[^>]+>/g, '|').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/(\|\s*)+/g, '|');
const ORDER = ['Personal info', 'Financial info', 'Location', 'Messages', 'Contacts', 'Photos and videos', 'Audio', 'Files and docs', 'Web browsing', 'App activity', 'App info and performance', 'Device or other IDs'];
/** "Personal info, location, and device or other IDs". Unknown kinds stop the run, so nothing is dropped silently. */
function phrase(kinds) {
  for (const k of kinds) if (!ORDER.includes(k)) throw new Error(`Google Play lists a kind this script does not know: ${k}`);
  const l = ORDER.filter((k) => kinds.includes(k)).map((k, i) => (i ? k[0].toLowerCase() + k.slice(1) : k));
  return l.length === 0 ? null : l.length < 3 ? l.join(l.some((k) => / (and|or) /.test(k)) ? ', and ' : ' and ') : `${l.slice(0, -1).join(', ')}, and ${l.at(-1)}`;
}
const number = (s) => Math.round(parseFloat(s) * ({ K: 1e3, M: 1e6 }[s.at(-1)] ?? 1));

function readPlay(details, safety) {
  const d = plain(details);
  const s = plain(safety);
  const part = (from, to) => {
    const start = s.indexOf(`|${from}|`);
    if (start < 0) return [];
    const end = to.map((t) => s.indexOf(`|${t}|`, start)).find((i) => i > 0);
    const cells = s.slice(start, end).split('|');
    return cells.flatMap((c, i) => (c === 'expand_more' ? [cells[i - 2]] : []));
  };
  const shares = part('Data shared', ['Data collected', 'Security practices']);
  const collects = part('Data collected', ['Security practices']);
  if (!shares.length && !s.includes('No data shared')) throw new Error('could not read what Google Play says is shared');
  if (!collects.length && !s.includes('No data collected')) throw new Error('could not read what Google Play says is collected');
  const score = d.match(/\|(\d\.\d)\|(?:star\|)?([\d.]+[KM]?) reviews/);
  return {
    rating: parseFloat(score[1]),
    ratings: number(score[2]),
    installs: d.match(/\|([\d,.]+[KMB]?\+)\|Downloads/)[1],
    updated: new Date(`${d.match(/\|Updated on\|(\w+ \d+, \d+)/)[1]} UTC`).toISOString().slice(0, 10),
    shares: phrase(shares),
    collects: phrase(collects),
    encrypted: s.includes('Data is encrypted in transit') ? true : /isn['’]t encrypted/.test(s) ? false : null,
    deletable: s.includes('You can request that data be deleted') ? true : /Data can['’]t be deleted/.test(s) ? false : null,
    ads: d.includes('Contains ads'),
  };
}

const same = (a, b) => JSON.stringify(Array.isArray(a) ? [...a].sort() : a) === JSON.stringify(Array.isArray(b) ? [...b].sort() : b);
const files = fs.readdirSync(dir);
let changed = 0;
let failed = 0;
for (const f of files) {
  const app = JSON.parse(fs.readFileSync(new URL(f, dir)));
  const notes = [];
  for (const store of ['apple', 'play']) {
    try {
      const now = store === 'apple'
        ? readApple(await page(app.apple.url))
        : readPlay(...(await Promise.all([page(`${app.play.url}&hl=en_US&gl=US`), page(`${app.play.url.replace('/details', '/datasafety')}&hl=en_US&gl=US`)])));
      for (const [key, value] of Object.entries(now)) {
        if (same(app[store][key], value)) continue;
        // Review counts and sizes move daily. Save them, but do not report them.
        if (!['ratings', 'sizeMb', 'updated'].includes(key)) notes.push(`${store} ${key}: ${JSON.stringify(app[store][key])} is now ${JSON.stringify(value)}`);
        app[store][key] = value;
      }
      app[store].checked = today;
    } catch (e) {
      failed++;
      notes.push(`${store}: NOT CHECKED, ${e.message}`);
    }
  }
  if (notes.length) { changed++; console.log(`${f.slice(0, -5)}\n  ${notes.join('\n  ')}`); }
  if (write) fs.writeFileSync(new URL(f, dir), JSON.stringify(app, null, 2) + '\n');
  await wait(1500);
}

// App Store ratings come from Apple's lookup service, which has the full count.
const apps = files.map((f) => [f, JSON.parse(fs.readFileSync(new URL(f, dir)))]);
const id = (a) => a.apple.url.match(/id(\d+)$/)[1];
const res = await fetch(`https://itunes.apple.com/lookup?country=us&id=${apps.map(([, a]) => id(a)).join(',')}`);
if (!res.ok) throw new Error(`Apple lookup failed: ${res.status}`);
const found = new Map((await res.json()).results.map((r) => [String(r.trackId), r]));
for (const [f, a] of apps) {
  const r = found.get(id(a));
  if (!r) { console.log(`${f}: no longer in the US App Store`); continue; }
  const rating = Number(r.averageUserRating.toFixed(1));
  if (rating !== a.apple.rating) console.log(`${f.slice(0, -5)}\n  apple rating: ${a.apple.rating} is now ${rating}`);
  if (r.languageCodesISO2A.length !== a.languages.filter((l) => l !== 'Filipino').length) console.log(`${f.slice(0, -5)}\n  languages: ${a.languages.length} listed, Apple has ${r.languageCodesISO2A.length}`);
  if (r.price !== 0) console.log(`${f.slice(0, -5)}\n  now costs ${r.formattedPrice} to download`);
  if (!write) continue;
  a.apple.rating = rating;
  a.apple.ratings = r.userRatingCount;
  fs.writeFileSync(new URL(f, dir), JSON.stringify(a, null, 2) + '\n');
}
console.log(`${files.length} apps, ${changed} with changes, ${failed} pages not read.`);
