import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { monthly } from '../src/lib/giving.ts';

const dir = new URL('../src/content/apps/', import.meta.url);
const apps = fs.readdirSync(dir).map((f) => ({ id: f.replace('.json', ''), ...JSON.parse(fs.readFileSync(new URL(f, dir))) }));
const slop = /seamless|robust|comprehensive|elevate|empower|unlock|dive (in|deep)|game.chang|look no further|whether you('|’)re|journey|best app|must-have|—/i;
const prose = (a) => [a.verdict, a.goodFor, a.skipIf, a.cost.summary, a.offline.note].join(' ');

for (const a of apps) {
  test(a.id, () => {
    assert.match(a.apple.url, /^https:\/\/apps\.apple\.com\/us\/app\/[\w-]+\/id\d+$/);
    assert.match(a.play.url, /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[\w.]+$/);
    assert.ok(fs.existsSync(new URL(`../public/icons/${a.id}.webp`, import.meta.url)), 'missing icon');
    const today = new Date().toISOString().slice(0, 10);
    assert.ok(a.apple.checked <= today && a.play.checked <= today, 'checked date is in the future');
    assert.ok(a.play.updated <= a.play.checked, 'Play update is later than the check');
    assert.equal(a.cost.model === 'free', a.cost.yearly === 0, 'free apps cost 0, others do not');
    assert.equal(new Set(a.languages).size, a.languages.length, 'duplicate language');
    // Unusual enough to be a misreading. Jesus Calling was read twice and really does declare this.
    if (a.apple.tracks.length && a.id !== 'jesus-calling') assert.ok(a.apple.linked.length, 'tracks but links nothing');
    if (a.play.encrypted === null) assert.ok(!a.play.collects && !a.play.shares, 'encryption may be null only when nothing is collected');
    // Stock phrases that say nothing. Rewrite the sentence instead of removing the word.
    assert.doesNotMatch(prose(a), slop);
  });
}

const toolDir = new URL('../src/content/tools/', import.meta.url);
for (const f of fs.readdirSync(toolDir)) {
  test(`tool ${f}`, () => {
    const t = JSON.parse(fs.readFileSync(new URL(f, toolDir)));
    const today = new Date().toISOString().slice(0, 10);
    assert.ok(!apps.some((a) => a.id === f.replace('.json', '')), 'an app has the same address');
    for (const s of t.sources) assert.ok(s.checked <= today && s.url.startsWith('https://'), 'bad source');
    assert.doesNotMatch([t.verdict, t.goodFor, t.skipIf, t.cost, ...t.facts.flat()].join(' '), slop);
  });
}

test('names and store links are unique', () => {
  for (const key of [(a) => a.name, (a) => a.apple.url, (a) => a.play.url]) assert.equal(new Set(apps.map(key)).size, apps.length);
});

test('giving cost', () => {
  const pc = JSON.parse(fs.readFileSync(new URL('planning-center.json', toolDir))).fees;
  const c = monthly(pc, 'card', 80, 100);
  assert.equal(c.plan, 32);
  assert.equal(c.total.toFixed(2), '228.00');
  assert.equal(monthly(pc, 'bank', 10, 50).total, 3);
  assert.equal(monthly(pc, 'card', 5000, 10).plan, 239);
  assert.equal(monthly({ card: [2.9, 0.3], bank: null, tiers: [[null, 0]] }, 'bank', 1, 1), null);
});
