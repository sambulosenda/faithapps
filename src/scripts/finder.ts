type Item = {
  id: string; name: string; needs: string[]; langs: string[]; devices: string[]; free: string; model: string;
  yearly: number | null; tracks: number; linked: number; offline: string; ios: number[]; play: number[]; iosText: string; playText: string;
};
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const items: Item[] = JSON.parse($('index').textContent!);
const guides: Record<string, string> = JSON.parse($('guides').textContent!);
const rows = new Map([...document.querySelectorAll<HTMLElement>('.row')].map((r) => [r.dataset.app!, r]));
const labels = [...document.querySelectorAll<HTMLElement>('[data-label]')];
const selects = ['need', 'device', 'lang', 'pay', 'sort'];
const checks = ['notrack', 'offline'];
const val = (id: string) => $<HTMLSelectElement>(id).value;
const on = (id: string) => $<HTMLInputElement>(id).checked;

const tests: Record<string, (a: Item) => boolean> = {
  need: (a) => !val('need') || a.needs.includes(val('need')),
  device: (a) => !val('device') || a.devices.includes(val('device')),
  lang: (a) => !val('lang') || a.langs.includes(val('lang')),
  pay: (a) => !val('pay') || a.free === 'all' || (val('pay') === 'start' && a.free === 'some'),
  notrack: (a) => !on('notrack') || !a.tracks,
  offline: (a) => !on('offline') || a.offline === 'yes',
};
const wording: Record<string, string> = {
  need: 'what you want to do', device: 'the device', lang: 'the language', pay: 'the budget', notrack: 'the tracking filter', offline: 'the offline filter',
};
// A plan with no stated period sorts after every known price.
const price = (a: Item) => (a.free === 'all' ? 0 : a.yearly ?? Infinity);

function show(id: string) {
  labels.forEach((l) => (l.hidden = l.dataset.label !== id));
}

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
    .sort((a, b) => order[val('sort')](a, b) || store(b)[1] - store(a)[1]);
  rows.forEach((r) => (r.hidden = true));
  for (const a of found) {
    const r = rows.get(a.id)!;
    r.hidden = false;
    r.querySelector('[data-rating]')!.textContent = android ? a.playText : a.iosText;
    $('list').append(r);
  }
  $('count').textContent = `${found.length} ${found.length === 1 ? 'app' : 'apps'}`;
  const guide = $<HTMLAnchorElement>('guide');
  guide.hidden = !val('need');
  if (val('need')) guide.href = `/for/${val('need')}`;
  guide.textContent = val('need') ? `Our picks: ${guides[val('need')]}` : '';
  $('none').hidden = found.length > 0;
  if (found.length) show(found[0].id);
  else {
    const active = Object.keys(tests);
    const fix = active.find((k) => items.some((a) => active.every((j) => j === k || tests[j](a))));
    $('hint').textContent = fix ? `Changing ${wording[fix]} would bring some back.` : 'Try loosening two or more choices.';
  }
}

function save() {
  const q = new URLSearchParams();
  selects.forEach((k) => val(k) && val(k) !== 'popular' && q.set(k, val(k)));
  checks.forEach((k) => on(k) && q.set(k, '1'));
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
}

const q = new URLSearchParams(location.search);
selects.forEach((k) => {
  const s = $<HTMLSelectElement>(k), v = q.get(k);
  if (v && [...s.options].some((o) => o.value === v)) s.value = v;
});
checks.forEach((k) => ($<HTMLInputElement>(k).checked = q.get(k) === '1'));

[...selects, ...checks].forEach((k) => $(k).addEventListener('change', () => { draw(); save(); }));
$('finder').addEventListener('submit', (e) => e.preventDefault());
$('finder').addEventListener('reset', () => setTimeout(() => { draw(); save(); }));
for (const type of ['pointerover', 'focusin']) {
  $('list').addEventListener(type, (e) => {
    const r = (e.target as HTMLElement).closest<HTMLElement>('.row');
    if (r) show(r.dataset.app!);
  });
}

// Compare tray
const boxes = [...document.querySelectorAll<HTMLInputElement>('.pick input')];
let picked: string[] = [];
function tray() {
  $('tray').hidden = !picked.length;
  $('picked').textContent = picked.map((id) => items.find((a) => a.id === id)!.name).join(', ') + (picked.length === 1 ? ' and…' : '');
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
$('clear').addEventListener('click', () => { picked = []; tray(); });
addEventListener('pageshow', () => { picked = boxes.filter((b) => b.checked).map((b) => b.value).slice(0, 3); tray(); });
draw();
