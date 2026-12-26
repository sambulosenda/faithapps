// Compares App Store facts in src/content/apps with Apple's public lookup service.
// It only reports. A person decides what to change, then updates the "checked" date.
// Privacy answers and Google Play facts are not in this service and need reading by hand.
// Neither are current age ratings: it still returns Apple's older age bands.
import fs from 'node:fs';

const dir = new URL('../src/content/apps/', import.meta.url);
const apps = fs.readdirSync(dir).map((f) => ({ id: f.replace('.json', ''), ...JSON.parse(fs.readFileSync(new URL(f, dir))) }));
const storeId = (a) => a.apple.url.match(/id(\d+)$/)[1];

const res = await fetch(`https://itunes.apple.com/lookup?country=us&id=${apps.map(storeId).join(',')}`);
if (!res.ok) throw new Error(`Apple lookup failed: ${res.status}`);
const found = new Map((await res.json()).results.map((r) => [String(r.trackId), r]));

let changes = 0;
for (const a of apps) {
  const r = found.get(storeId(a));
  const notes = [];
  if (!r) notes.push('no longer in the US App Store');
  else {
    if (r.price !== 0) notes.push(`now costs ${r.formattedPrice} to download`);
    if (Math.abs(r.averageUserRating - a.apple.rating) >= 0.1) notes.push(`rating ${a.apple.rating} is now ${r.averageUserRating.toFixed(1)}`);
    if (parseFloat(r.minimumOsVersion) !== a.apple.minIos) notes.push(`needs iOS ${a.apple.minIos}, now ${r.minimumOsVersion}`);
    // The service uses two-letter codes and leaves out Filipino, which has none.
    const ours = a.languages.filter((l) => l !== 'Filipino').length;
    if (r.languageCodesISO2A.length !== ours) notes.push(`${ours} languages, now ${r.languageCodesISO2A.length}`);
  }
  const oldest = [a.apple.checked, a.play.checked].sort()[0];
  const age = Math.floor((Date.now() - Date.parse(oldest)) / 864e5);
  if (age > 90) notes.push(`last checked ${age} days ago`);
  if (notes.length) { changes++; console.log(`${a.id}: ${notes.join('; ')}`); }
}
console.log(`${apps.length} apps compared, ${changes} to look at.`);
