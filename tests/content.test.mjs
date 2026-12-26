import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../src/content/apps/', import.meta.url);
const apps = fs.readdirSync(dir).map((f) => ({ id: f.replace('.json', ''), ...JSON.parse(fs.readFileSync(new URL(f, dir))) }));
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
    // An app that tracks must link at least the data it tracks with, or the record was misread.
    if (a.apple.tracks.length) assert.ok(a.apple.linked.length, 'tracks but links nothing');
    // Stock phrases that say nothing. Rewrite the sentence instead of removing the word.
    assert.doesNotMatch(prose(a), /seamless|robust|comprehensive|elevate|empower|unlock|dive (in|deep)|game.chang|look no further|whether you('|’)re|journey|best app|must-have|—/i);
  });
}

test('names and store links are unique', () => {
  for (const key of [(a) => a.name, (a) => a.apple.url, (a) => a.play.url]) assert.equal(new Set(apps.map(key)).size, apps.length);
});
