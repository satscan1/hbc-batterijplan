// Offline test: the window Vandaag, opened with Still to save, follows the language of the user (node): node tests/test_vandaag_taal.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const FR = [path.join(here, '..', 'custom_components', 'batterijplan', 'frontend'), path.join(here, '..', '..', '..', 'custom_components', 'batterijplan', 'frontend')].find((d) => fs.existsSync(path.join(d, 'batterijplan-plan-card.js')));
const defined = {};
class El {
  constructor() { this.style = {}; this.kids = []; this.l = {}; this.textContent = ''; }
  appendChild(k) { this.kids.push(k); return k; }
  addEventListener(k, f) { this.l[k] = f; }
  setAttribute() {} getAttribute() { return null; } remove() { body.kids = body.kids.filter((x) => x !== this); }
  attachShadow() { let h = ''; this.shadowRoot = { set innerHTML(v) { h = v; }, get innerHTML() { return h; }, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null }; return this.shadowRoot; }
  getBoundingClientRect() { return { width: 800, left: 0, top: 0, height: 300 }; }
}
const body = new El();
globalThis.HTMLElement = El;
globalThis.customElements = { get: (n) => defined[n] || null, define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = [];
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.requestAnimationFrame = (fn) => { fn(); return 0; };
globalThis.document = { body, addEventListener() {}, removeEventListener() {}, createElement: (n) => (defined[n] ? new defined[n]() : new El()) };
for (const f of ['batterijplan-plan-card.js', 'batterijplan-dag-card.js', 'batterijplan-vandaag-cards.js']) (0, eval)(fs.readFileSync(path.join(FR, f), 'utf8'));

const plain = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const T0 = Math.floor(Date.now() / 900000) * 900;
const S = { state: '0.5', last_updated: 's', attributes: { contract: 'dynamisch', vast: null, lading: 5, kosten_hbc: 2, kosten_plan: 1.5, kw: [[0.1, 0.05]], pmin_b: 20, punten: Array.from({ length: 8 }, (_, i) => [T0 + i * 900, 20 + i, 0, 'Z', 5, 'Z', 5, 0, 0]) } };

// opens the window the way a user does and gives back the button and the text of the three cards
function venster(hass, conf = {}) {
  body.kids = [];
  const c = new (defined['batterijplan-plan-card'])();
  c.setConfig(conf); c._h = { callWS: () => Promise.resolve({}), themes: {}, states: { 'sensor.batterijplan': S }, ...hass };
  c._openVandaag();
  assert.equal(body.kids.length, 1, 'one window');
  const pn = body.kids[0].kids[0], [kop, ...cards] = pn.kids;
  assert.equal(cards.length, 3, 'the day, the savings line and the days');
  return { terug: kop.kids[0].textContent, talen: cards.map((k) => k._c.taal), tekst: cards.map((k) => (k.shadowRoot ? plain(k.shadowRoot.innerHTML) : '')).join(' ') };
}
const W = { nl: ['‹ Terug', 'Nog te verwachten', 'Besparing vandaag'], en: ['‹ Back', 'Still expected', 'Savings today'], de: ['‹ Zurück', 'Noch erwartet', 'Ersparnis heute'] };
function klopt(v, l, wat) {
  assert.equal(v.terug, W[l][0], wat + ': back button'); assert.deepEqual(v.talen, [l, l, l], wat + ': all three cards');
  for (const x of W[l].slice(1)) assert.ok(v.tekst.includes(x), wat + ': ' + x + ' | ' + v.tekst.slice(0, 600));
  for (const a of ['nl', 'en', 'de']) if (a !== l) for (const x of W[a].slice(1)) assert.ok(!v.tekst.includes(x), wat + ': no ' + a + ' text ' + x);
}
for (const l of ['nl', 'en', 'de']) {
  klopt(venster({ language: l }), l, 'user ' + l);
  klopt(venster({ language: 'nl', locale: { language: l } }), l, 'profile ' + l);  // the profile goes first, as in the card
  klopt(venster({ language: 'nl' }, { taal: l }), l, 'card set to ' + l);           // a language in the card config still wins
}
klopt(venster({ language: 'en-GB' }), 'en', 'English (UK)');
klopt(venster({ language: 'fr' }), 'en', 'another language falls back to English, like the card');
console.log('ok');
