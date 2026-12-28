// Plan card: the Plan bar (B1) and the reason per choice (B2). node tests/test_plankaart_b1_b2.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend', 'batterijplan-plan-card.js'), 'utf8');
globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => null, define(n, c) { globalThis.Card = c; } };
globalThis.window = globalThis; globalThis.customCards = [];
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, removeEventListener() {} };
(0, eval)(src);

const card = new Card();
card.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
card.getBoundingClientRect = () => ({ width: 828 });
card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: 'nl' };
card._h = { language: 'nl', states: {} };

// point = [t, price, kind, act HBC, level HBC, act plan, level plan, solar, cautious solar]
const pt = (price, h, a, niveau = 3, zon = 0) => [0, price, 0, h, 0, a, niveau, zon, zon];
const reden = (pts, i = 0, taal = 'nl') => { card._c.taal = taal; return card._waarom(pts, i); };
const ALG = 'Zo komt het hele plan het goedkoopst uit.';

assert.match(reden([pt(20, 'Z', 'Z')]), /^HBC doet dit al goed/);
assert.match(reden([pt(10, 'Z', 'L'), pt(30.55, 'O', 'O')]), /tot 30,6 ct kost/);
assert.match(reden([pt(10, 'Z', 'L'), pt(30.55, 'O', 'O')], 0, 'en'), /up to 30\.6 ct/);
assert.match(reden([pt(10, 'Z', 'L'), pt(30, 'O', 'O')], 0, 'de'), /bis zu 30 ct kostet/);
assert.match(reden([pt(30, 'Z', 'L'), pt(10, 'O', 'O')]), /alvast bij te laden/);
assert.match(reden([pt(10, 'Z', 'H'), pt(30, 'O', 'O')]), /bewaard voor later/);
assert.equal(reden([pt(30, 'Z', 'H'), pt(10, 'O', 'O')]), ALG);
assert.match(reden([pt(30, 'O', 'V')]), /verkopen levert meer op/);
assert.match(reden([pt(30, 'Z', 'O'), pt(10, 'Z', 'L')]), /later laad je weer bij voor 10 ct/);
// reason 7: only when the battery really rises from the sun later
assert.match(reden([pt(30, 'Z', 'O', 2), pt(20, 'Z', 'Z', 3, 1.5)]), /De zon vult de batterij later weer/);
assert.doesNotMatch(reden([pt(30, 'Z', 'O', 2), pt(20, 'Z', 'Z', 2, 1.5)]), /De zon vult/);  // sun, but it all goes to the house
// reason 8, or 12 when the plan still discharges at a higher price later
assert.match(reden([pt(30, 'Z', 'O'), pt(20, 'Z', 'O')]), /levert nu meer op dan later/);
assert.equal(reden([pt(30, 'Z', 'O'), pt(35, 'O', 'O')]), ALG);
// reason 9, 10, and 12 instead of 10 when it would not be true
assert.match(reden([pt(20, 'L', 'Z'), pt(10, 'Z', 'L')]), /Niet laden: later laad je voor 10 ct/);
assert.match(reden([pt(20, 'L', 'Z', 3), pt(20, 'Z', 'Z', 3)]), /er zit al genoeg/);
assert.equal(reden([pt(20, 'L', 'Z', 0.3)]), ALG);                             // battery nearly empty
assert.equal(reden([pt(20, 'L', 'Z', 3), pt(25, 'Z', 'L', 4)]), ALG);          // the plan still charges later
assert.match(reden([pt(20, 'O', 'Z'), pt(30, 'O', 'O')]), /de lading is later meer waard \(tot 30 ct\)/);
assert.equal(reden([pt(30, 'O', 'Z'), pt(20, 'O', 'O')]), ALG);

// every sentence exists in English and German
for (const l of ['en', 'de']) assert.notEqual(reden([pt(20, 'L', 'Z', 0.3)], 0, l), ALG);

// B1: the bar shows every action, a line only where the plan differs from HBC; legend and briefing
const T0 = 1793805300;
const dag = ['Z', 'O', 'L', 'H'].map((a, i) => [T0 + i * 900, 20 + i, 0, i === 1 ? 'O' : 'Z', 2, a, 3, 0, 0]);
const s = { state: '0.1', attributes: { punten: dag, lading: 1, kosten_hbc: 2, kosten_plan: 1.9 } };
for (const [taal, leg, why] of [['nl', 'streep onder de balk', 'Waarom:'], ['en', 'line under the bar', 'Why:'], ['de', 'Strich unter dem Balken', 'Warum:']]) {
  card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal }; card._render(s);
  const h = card.shadowRoot.innerHTML;
  assert.equal((h.match(/class="bij"/g) || []).length, 2, 'line under the two steered quarters only');
  assert.match(h, /height="8" fill="#22c55e"\/>/, 'the same action as HBC has its colour too');
  assert.ok(h.includes(leg), leg);
  card._c.weergave = 'briefing'; card._render(s);
  assert.ok(card.shadowRoot.innerHTML.includes(why) && !card.shadowRoot.innerHTML.includes('undefined'), why);
}
console.log('ok plan card B1 and B2');
