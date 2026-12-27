// Cloudflare Pages worker. Saves messages from /suggest in the D1 database bound as DB.
// The table is in db/schema.sql. Everything outside /api/ is a static file and never reaches this code.
const DAILY_LIMIT = 200;

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

async function save(request, env, url) {
  const to = (path) => Response.redirect(new URL(path, url), 303);
  if (request.headers.get('origin') !== url.origin) return new Response('Forbidden', { status: 403 });
  if (Number(request.headers.get('content-length') ?? 0) > 20000) return new Response('Too large', { status: 413 });
  try {
    const form = await request.formData();
    // People cannot see this field. Programs fill it in, so pretend it worked and save nothing.
    if (clean(form.get('website'), 1)) return to('/thanks');
    const kind = form.get('kind') === 'mistake' ? 'mistake' : 'suggest';
    const app = clean(form.get('app'), 300);
    const message = clean(form.get('message'), 2000);
    const email = clean(form.get('email'), 200) || null;
    if (!app || message.length < 5) return to('/suggest?error=missing');
    const { n } = await env.DB.prepare("SELECT count(*) AS n FROM messages WHERE created > datetime('now', '-1 day')").first();
    if (n >= DAILY_LIMIT) return to('/suggest?error=busy');
    await env.DB.prepare('INSERT INTO messages (kind, app, message, email) VALUES (?, ?, ?, ?)').bind(kind, app, message, email).run();
    return to('/thanks');
  } catch (error) {
    console.error('suggest failed', error);
    return to('/suggest?error=failed');
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/suggest') {
      return request.method === 'POST' ? save(request, env, url) : new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
    }
    return env.ASSETS.fetch(request);
  },
};
