import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../public/_worker.js';

/** The few D1 calls the worker makes, on an in-memory SQLite database with the real schema. */
function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async () => db.prepare(sql).get(...args),
    run: async () => db.prepare(sql).run(...args),
  });
  const env = { DB: { prepare: (sql) => statement(sql) }, ASSETS: { fetch: async () => new Response('page') } };
  const rows = () => db.prepare('SELECT kind, app, message, email FROM messages').all().map((r) => ({ ...r }));
  const send = (fields, origin = 'https://site.test') => worker.fetch(new Request('https://site.test/api/suggest', { method: 'POST', headers: { origin }, body: new URLSearchParams(fields) }), env);
  return { db, env, rows, send };
}
const good = { kind: 'mistake', app: ' Hallow ', message: 'The price is wrong', email: '' };
const goes = (res) => new URL(res.headers.get('location')).pathname + new URL(res.headers.get('location')).search;

test('a good message is saved', async () => {
  const { rows, send } = setup();
  const res = await send(good);
  assert.equal(res.status, 303);
  assert.equal(goes(res), '/thanks');
  assert.deepEqual(rows(), [{ kind: 'mistake', app: 'Hallow', message: 'The price is wrong', email: null }]);
});

test('empty, automated and cross-site messages are not saved', async () => {
  const { rows, send } = setup();
  assert.equal(goes(await send({ ...good, message: ' ' })), '/suggest?error=missing');
  assert.equal(goes(await send({ ...good, website: 'spam' })), '/thanks');
  assert.equal((await send(good, 'https://other.test')).status, 403);
  assert.deepEqual(rows(), []);
});

test('SQL in a message is only text, and long text is cut', async () => {
  const { rows, send } = setup();
  await send({ ...good, app: "x'); DROP TABLE messages;--", message: 'a'.repeat(3000) });
  assert.equal(rows()[0].app, "x'); DROP TABLE messages;--");
  assert.equal(rows()[0].message.length, 2000);
});

test('the daily limit and a broken database are reported, not hidden', async () => {
  const { db, env, send } = setup();
  for (let i = 0; i < 200; i++) db.prepare("INSERT INTO messages (kind, app, message) VALUES ('suggest', 'a', 'b')").run();
  assert.equal(goes(await send(good)), '/suggest?error=busy');
  env.DB = undefined;
  const log = console.error;
  console.error = () => {};
  assert.equal(goes(await send(good)), '/suggest?error=failed');
  console.error = log;
});

test('other requests', async () => {
  const { env } = setup();
  assert.equal((await worker.fetch(new Request('https://site.test/api/suggest'), env)).status, 405);
  assert.equal(await (await worker.fetch(new Request('https://site.test/'), env)).text(), 'page');
});
