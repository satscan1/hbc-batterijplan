// Measured solar in both plan charts and sunrise/sunset in the chart header (node, no browser): node tests/test_zon_gemeten.mjs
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
globalThis.requestAnimationFrame = fn => { fn(); return 0; };
(0, eval)(src);

const mkEl = (rect) => ({ attrs: {}, style: {}, listeners: {}, innerHTML: '', offsetWidth: 214, rect,
  setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(k, f) { this.listeners[k] = f; }, getBoundingClientRect() { return this.rect; } });
const cw = mkEl({ left: 0, width: 800, top: 0, height: 300 }), sv = mkEl({ left: 0, width: 800 }), hl = mkEl({}), tip = mkEl({});

const card = new Card();
card.shadowRoot = { _h: '', set innerHTML(v) { this._h = v; }, get innerHTML() { return this._h; },
  querySelector(q) { return { '.cw': cw, '.cw svg': sv, '.hl': hl, '.tip': tip }[q] || null; }, querySelectorAll: () => [] };
card.attachShadow = () => {}; card.getBoundingClientRect = () => ({ width: 828 });
card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: 'en' };
card._h = { language: 'en', states: {} };

const T0 = Math.floor(Date.UTC(2026, 11, 28, 11, 0) / 1000);
const pts = Array.from({ length: 48 }, (_, i) => [T0 + i * 900, 40, 0, 'Z', 2, 'Z', 3, 0.5, 0.3]);
const past = Array.from({ length: 100 }, (_, i) => [T0 - (100 - i) * 900, 1.25]);  // 100 stored quarters: the chart shows 96
const sun = { bonus: { zonop: '08:48', zononder: '16:37' } };
const html = () => card.shadowRoot.innerHTML;
const attrs = { punten: pts, lading: 1, kosten_hbc: 2, kosten_plan: 1.5, terug_zon: past, contract_nu: sun };
const render = a => card._render({ state: '0', attributes: a });
const W = Math.max(480, 828 - 28), L = 34, R = 30;
const move = x => { cw.listeners.pointermove({ clientX: x, pointerType: 'mouse' }); };

for (const [lang, label, line, tipName] of [['nl', 'zon gemeten (kW)', 'zon op 08:48 · onder 16:37', 'Zon gemeten'],
  ['en', 'solar measured (kW)', 'sunrise 08:48 · sunset 16:37', 'Solar measured'],
  ['de', 'Sonne gemessen (kW)', 'Sonnenaufgang 08:48 · -untergang 16:37', 'Sonne gemessen']]) {
  card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: lang };
  render(attrs);
  assert.ok(html().includes(label) && html().includes('#F59E0B'), label + ': area and legend');
  assert.ok(html().includes(line), line);
  const bw = (W - L - R) / (96 + pts.length);
  move(L + 10.5 * bw);
  assert.ok(tip.innerHTML.includes(tipName) && tip.innerHTML.includes(lang === 'en' ? '1.25 kW' : '1,25 kW'), 'past quarter: measured sun: ' + tip.innerHTML);
  move(L + 98.5 * bw);
  assert.ok(!tip.innerHTML.includes(tipName) && tip.innerHTML.includes('40'), 'quarter after now: the plan: ' + tip.innerHTML);
}
assert.ok(!/NaN|undefined/.test(html()), 'no NaN');
// without a solar sensor and without sun times: the chart as before, no extra line
card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: 'nl' };
render({ punten: pts, lading: 1, terug_zon: [] });
assert.ok(!html().includes('zon gemeten') && !html().includes('zon op '));
console.log('ok dynamic');

// history left of "Now": price, measured charge, what happened and the forecast of before; every bar colour is in the legend
const terug = past.slice(-96).map((r, i) => [r[0], i === 95 ? 1 : 2 + (i % 4) * 0.1, ['L', 'O', 'H', 'V', 'Z', 'S'][i % 6]]);
const history = { ...attrs, terug, terug_prijs: past.map(r => [r[0], 55]), zon_ruw: past.map(r => [r[0], 2.5]) };
for (const [lang, sunny, level, action] of [['nl', 'laden met zon', 'lading gemeten (kWh)', 'Actie Batterijplan'],
  ['en', 'charging with solar', 'measured charge (kWh)', 'Action Batterijplan'], ['de', 'Laden mit Sonne', 'gemessene Ladung (kWh)', 'Aktion Batterijplan']]) {
  card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: lang };
  render(history);
  const out = html(), legend = out.slice(out.lastIndexOf('<div class="l">'));
  assert.ok(out.includes(sunny) && out.includes(level) && out.includes('class="gemeten"'), lang + ': history');
  const deeds = [...out.matchAll(/<rect class="deed"[^>]*fill="(#[0-9a-f]+)"\/>/gi)].map(x => x[1]);
  assert.equal(deeds.length, 96);
  for (const c of new Set(deeds)) assert.ok(legend.includes(c), 'colour of the bar in the legend: ' + c);
  assert.ok(!out.includes('rgba(250,204,21,.6)'), 'HBC bar swatch is yellow, not the olive of measured solar');
  move(L + 5.5 * ((W - L - R) / (96 + pts.length)));
  assert.ok(tip.innerHTML.includes(level) && tip.innerHTML.includes(action) && tip.innerHTML.includes(sunny) && tip.innerHTML.includes('55'), tip.innerHTML);
  assert.ok(!/NaN|undefined/.test(out), 'no NaN');
}
console.log('ok history');
card._c = { entity: 'sensor.batterijplan', weergave: 'samen', taal: 'nl' };

// fixed contract: the chart already starts six hours back
const first = T0 - 6 * 3600;
const rows = Array.from({ length: 144 }, (_, i) => [first + i * 900, 0.4, 0]);
const vast = { tarief: 'enkel', prijs_normaal: 0.3, prijs_dal: null, prijs_nu: 0.3, dal_nu: false, volgende_wissel: null, weekend: false, feestdagen: false, nacht_van: 22, nacht_tot: 7,
  terugleverprijs: 0.05, strategie: 'Self-consumption', vlaanderen: false, niveau_nu: 4, capaciteit: 10, kwartieren: rows, lading: [], sim: [], tijdlijn: [],
  zon_gemeten: rows.slice(0, 24).map(r => [r[0], 1.75]) };
const vw = Math.max(480, 828 - 28);
render({ contract: 'vast', vast, contract_nu: sun, punten: [] });
assert.ok(html().includes('zon gemeten (kW)') && html().includes('#F59E0B') && html().includes('zon op 08:48 · onder 16:37'), html().slice(-600));
assert.ok(html().includes('Terugleververgoeding'), 'feed-in line stays');
const g = html().match(/viewBox="0 0 (\d+) (\d+)"/);
move(+g[1] * 0.08);
assert.ok(tip.innerHTML.includes('Zon gemeten') && tip.innerHTML.includes('1,75 kW'), tip.innerHTML);
render({ contract: 'vast', vast: { ...vast, zon_gemeten: [] }, punten: [] });
assert.ok(!html().includes('zon gemeten') && !html().includes('zon op '));
console.log('ok fixed');
