// Yesterday: not in the plan chart any more, but as a block in the Report window and in the report itself. node tests/test_gisteren_card.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const FR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend');
const defined = {};
globalThis.HTMLElement = class {}; globalThis.location = { origin: 'http://ha.test', pathname: '/' };
globalThis.customElements = { get: () => null, define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.__bpExpose = {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
for (const f of ['batterijplan-cards.js', 'batterijplan-plan-card.js']) (0, eval)(fs.readFileSync(path.join(FR, f), 'utf8'));

const T0 = 1793805300, nu = [0, 1, 2, 3].map((i) => [T0 + i * 900, 20, 0, 'Z', 2, 'Z', 3, 1, 1]);
// yesterday: 3 -> 5 -> 4 kWh, solar 0.8 kW in each of three quarters, one quarter different from HBC
const gisteren = [[T0 - 86400, 15, 0, 'L', 0, 'L', 3, 0.8, 0], [T0 - 85500, 15, 0, 'Z', 0, 'L', 5, 0.8, 0], [T0 - 84600, 15, 0, 'O', 0, 'O', 4, 0.8, 0]];
const sens = (g) => ({ state: '0.1', attributes: { punten: nu, gisteren: g, lading: 1, kosten_hbc: 2, kosten_plan: 1.9, actie: 'Z', hbc_actie: 'Z' } });
const kaal = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

function rapport(g, taal) {
  const c = new defined['batterijplan-rapport'](), els = {}, el = (q) => (els[q] ||= { innerHTML: '', style: {}, addEventListener() {}, classList: { add() {}, remove() {} }, querySelector: (x) => el(x), querySelectorAll: () => [] });
  c.attachShadow = () => {}; c.shadowRoot = { innerHTML: '', querySelector: el, querySelectorAll: () => [] };
  c.setConfig({ title: 'Rapport', taal });
  c._hass = { language: taal, states: { 'sensor.batterijplan': sens(g) }, callWS: () => new Promise(() => {}) };
  c._render();
  return kaal(els['.rk'].innerHTML);
}
const W = { nl: ['Gisteren', 'Zon 0[.,]6 kWh', 'In de batterij erbij 2[.,]0 kWh', 'Uit de batterij 1[.,]0 kWh', 'Anders dan HBC 1 kwartieren'],
  en: ['Yesterday', 'Solar 0[.,]6 kWh', 'Added to the battery 2[.,]0 kWh', 'Taken from the battery 1[.,]0 kWh', 'Different from HBC 1 quarters'],
  de: ['Gestern', 'Solar 0[.,]6 kWh', 'In die Batterie 2[.,]0 kWh', 'Aus der Batterie 1[.,]0 kWh', 'Anders als HBC 1 Viertelstunden'] };
for (const taal of ['nl', 'en', 'de']) {
  const x = rapport(gisteren, taal);
  for (const w of W[taal]) assert.match(x, new RegExp(w), taal);
  assert.ok(!/undefined|NaN/.test(x), taal);
  for (const leeg of [[], undefined, [gisteren[0]]]) assert.ok(!rapport(leeg, taal).includes(W[taal][0]), taal + ': nothing saved yet, no block');
  const html = kaal(await globalThis.__bpExpose.rapportHtml({ language: taal, locale: { language: taal }, config: {}, states: { 'sensor.batterijplan': sens(gisteren) }, callWS: () => Promise.resolve({}) }, {}));
  assert.ok(html.includes(W[taal][0]) && new RegExp(W[taal][2]).test(html), taal + ': in the report');
}

// the chart: no buttons, also not in the separate views
for (const weergave of ['samen', 'hbc', 'plan']) {
  const c = new defined['batterijplan-plan-card'](); let klikbaar = 0;
  c.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll(q) { klikbaar += q === '.dg' ? 1 : 0; return []; } };
  c.getBoundingClientRect = () => ({ width: 828 }); c._h = { language: 'nl', states: {} };
  c._c = { entity: 'sensor.batterijplan', weergave, taal: 'nl' }; c._s = sens(gisteren); c._render(c._s);
  assert.ok(c.shadowRoot.innerHTML.includes('<svg') && !c.shadowRoot.innerHTML.includes('Gisteren') && !c.shadowRoot.innerHTML.includes('Nu en straks') && !klikbaar, weergave);
}
console.log('ok yesterday in the Report window');
