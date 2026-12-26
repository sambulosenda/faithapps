type Item = {
  id: string; name: string; words: string; needs: string[]; langs: string[]; devices: string[]; free: string;
  yearly: number | null; tracks: number; linked: number; offline: string; ios: number[]; play: number[];
};
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const items: Item[] = JSON.parse($('index').textContent!);
const guides: Record<string, string> = JSON.parse($('guides').textContent!);
const tools: { id: string; name: string; words: string }[] = JSON.parse($('tools').textContent!);
const rows = new Map([...document.querySelectorAll<HTMLElement>('.card')].map((r) => [r.dataset.app!, r]));
const needs = [...document.querySelectorAll<HTMLInputElement>('input[name=need]')];
const selects = ['need', 'device', 'lang', 'pay', 'sort'];
const checks = ['notrack', 'offline'];
const val = (id: string) => (id === 'need' ? needs.find((n) => n.checked)!.value : $<HTMLSelectElement>(id).value);
const on = (id: string) => $<HTMLInputElement>(id).checked;

// Lower case, no accents, plural "s" dropped, so "Prayers" finds "prayer".
const split = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().match(/[a-z0-9]+/g) ?? [];
const stem = (w: string) => (w.length > 3 ? w.replace(/s$/, '') : w);
const filler = new Set(['a', 'an', 'and', 'app', 'apps', 'for', 'i', 'in', 'my', 'of', 'the', 'to', 'with']);
const bag = new Map(items.map((a) => [a.id, split(a.words)]));
const asked = () => { const all = split($<HTMLInputElement>('q').value); const kept = all.filter((w) => !filler.has(w)); return (kept.length ? kept : all).map(stem); };
const toolBag = tools.map((t) => ({ ...t, bag: split(t.words) }));
const named = (a: Item) => { const n = split(a.name); return asked().every((w) => n.some((x) => x.startsWith(w))); };

const tests: Record<string, (a: Item) => boolean> = {
  q: (a) => asked().every((w) => bag.get(a.id)!.some((x) => x.startsWith(w))),
  need: (a) => !val('need') || a.needs.includes(val('need')),
  device: (a) => !val('device') || a.devices.includes(val('device')),
  lang: (a) => !val('lang') || a.langs.includes(val('lang')),
  pay: (a) => !val('pay') || a.free === 'all' || (val('pay') === 'start' && a.free === 'some'),
  notrack: (a) => !on('notrack') || !a.tracks,
  offline: (a) => !on('offline') || a.offline === 'yes',
};
const wording: Record<string, string> = {
  q: 'the search', need: 'what you want to do', device: 'the device', lang: 'the language', pay: 'the budget', notrack: 'the tracking filter', offline: 'the offline filter',
};
// A plan with no stated period sorts after every known price.
const price = (a: Item) => (a.free === 'all' ? 0 : a.yearly ?? Infinity);

function draw() {
  const android = val('device') === 'Android';
  const store = (a: Item) => (android ? a.play : a.ios);
  const order: Record<string, (a: Item, b: Item) => number> = {
    popular: () => 0,
    cost: (a, b) => (price(a) === price(b) ? 0 : price(a) - price(b)),
    data: (a, b) => a.tracks - b.tracks || a.linked - b.linked,
    rating: (a, b) => store(b)[0] - store(a)[0],
  };
  const found = items
    .filter((a) => Object.values(tests).every((t) => t(a)))
    .sort((a, b) => (asked().length ? +named(b) - +named(a) : 0) || order[val('sort')](a, b) || store(b)[1] - store(a)[1]);
  rows.forEach((r) => (r.hidden = true));
  for (const a of found) {
    const r = rows.get(a.id)!;
    r.hidden = false;
    $('list').append(r);
  }
  $('count').textContent = `${found.length} ${found.length === 1 ? 'app' : 'apps'}`;
  const guide = $<HTMLAnchorElement>('guide');
  guide.hidden = !val('need');
  if (val('need')) guide.href = `/for/${val('need')}`;
  guide.textContent = val('need') ? `See our ${/^(Bible|Scripture)/.test(guides[val('need')]) ? guides[val('need')] : guides[val('need')].toLowerCase().replace('bible', 'Bible')} guide` : '';
  const also = asked().length ? toolBag.filter((t) => asked().every((w) => t.bag.some((x) => x.startsWith(w)))) : [];
  $('also').hidden = !also.length;
  $('also').replaceChildren('For churches and app makers: ', ...also.flatMap((t, i) => [i ? ', ' : '', Object.assign(document.createElement('a'), { href: `/tools/${t.id}`, textContent: t.name })]));
  $('none').hidden = found.length > 0 || also.length > 0;
  $('reset').hidden = !($<HTMLInputElement>('q').value || val('need') || val('device') || val('lang') || val('pay') || on('notrack') || on('offline'));
  if (!found.length) {
    const typed = $<HTMLInputElement>('q').value.trim();
    const unknown = typed && !items.some(tests.q);
    $('why').textContent = unknown ? `We don’t list anything for “${typed}” yet.` : 'Nothing here fits all of that yet.';
    const active = Object.keys(tests);
    const fix = active.find((k) => items.some((a) => active.every((j) => j === k || tests[j](a))));
    $('hint').textContent = unknown ? 'Try a simpler word, or browse the topics above.' : fix ? `Changing ${wording[fix]} would bring some back.` : 'Try loosening two or more choices.';
  }
}

function save() {
  const q = new URLSearchParams();
  if ($<HTMLInputElement>('q').value.trim()) q.set('q', $<HTMLInputElement>('q').value.trim());
  selects.forEach((k) => val(k) && val(k) !== 'popular' && q.set(k, val(k)));
  checks.forEach((k) => on(k) && q.set(k, '1'));
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
}

const q = new URLSearchParams(location.search);
$<HTMLInputElement>('q').value = q.get('q') ?? '';
needs.forEach((n) => (n.checked = n.value === (q.get('need') ?? '')));
if (!needs.some((n) => n.checked)) needs[0].checked = true;
selects.slice(1).forEach((k) => {
  const s = $<HTMLSelectElement>(k), v = q.get(k);
  if (v && [...s.options].some((o) => o.value === v)) s.value = v;
});
checks.forEach((k) => ($<HTMLInputElement>(k).checked = q.get(k) === '1'));

[...needs, ...[...selects.slice(1), ...checks].map($)].forEach((el) => el.addEventListener('change', () => { draw(); save(); }));
$('q').addEventListener('input', () => { draw(); save(); });
$('finder').addEventListener('submit', (e) => e.preventDefault());
$('finder').addEventListener('reset', () => setTimeout(() => { draw(); save(); }));

// Compare tray
const boxes = [...document.querySelectorAll<HTMLInputElement>('.pick input')];
let picked: string[] = [];
function tray() {
  $('tray').hidden = !picked.length;
  $('picked').textContent = picked.map((id) => items.find((a) => a.id === id)!.name).join(', ') + (picked.length === 1 ? ' and one more' : '');
  const go = $<HTMLAnchorElement>('go');
  go.href = `/compare?apps=${picked.join(',')}`;
  go.setAttribute('aria-disabled', String(picked.length < 2));
  go.tabIndex = picked.length < 2 ? -1 : 0;
  boxes.forEach((b) => { b.checked = picked.includes(b.value); b.disabled = picked.length > 2 && !b.checked; });
}
boxes.forEach((b) => b.addEventListener('change', () => {
  picked = b.checked ? [...picked, b.value] : picked.filter((x) => x !== b.value);
  tray();
}));
function choosing(yes: boolean) {
  $('list').dataset.choosing = String(yes);
  $('choosing').setAttribute('aria-pressed', String(yes));
  $('choosing').textContent = yes ? 'Stop comparing' : 'Compare apps';
  if (!yes) { picked = []; tray(); }
}
$('choosing').addEventListener('click', () => choosing($('list').dataset.choosing === 'false'));
$('clear').addEventListener('click', () => { picked = []; tray(); });
addEventListener('pageshow', () => { picked = boxes.filter((b) => b.checked).map((b) => b.value).slice(0, 3); if (picked.length) choosing(true); tray(); });
draw();
