// The Capacity window in the house style: tile, bar, chart per day, periods; no CSV button. node tests/test_capaciteit_card.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const FR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend');
const defined = {};
globalThis.HTMLElement = class {}; globalThis.location = { origin: 'http://ha.test', pathname: '/' };
globalThis.customElements = { get: () => null, define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = [];
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
(0, eval)(fs.readFileSync(path.join(FR, 'batterijplan-capaciteit-card.js'), 'utf8'));
const C = defined['batterijplan-capaciteit'];
function render(sensor, taal = 'nl') {
  const c = new C(); c.style = {};
  c.attachShadow = function () { return (this.shadowRoot = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }); };
  c.setConfig({ type: 'custom:batterijplan-capaciteit', taal });
  c.hass = { language: taal, locale: { language: taal }, themes: { darkMode: true }, config: {}, states: sensor ? { 'sensor.batterijplan_capaciteitsadvies': sensor } : {}, callWS: () => new Promise(() => {}) };
  return c.shadowRoot.innerHTML;
}
const kaal = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const reeks = [...Array(14)].map((_, i) => ['2026-11-' + String(i + 1).padStart(2, '0'), 8 + (i % 3), 9.5, 1.1, 1.3]);
const s = { state: 'degelijk', last_updated: 'x', attributes: { dagen: 14, min_dagen: 7, goed_dagen: 28, optimaal: 9, optimaal_buiten_bereik: false, beschikbaar: 9.5, dagen_te_weinig: 4, dagen_over: 5, nodig_gem: 8.9, nodig_max: 10, reeks,
  perioden: { week: [['2026-W46', 7, 7, 9, 7.2, 8.1, 1.05, [9.4, 9.6]], ['2026-W45', 7, 7, 10, 7.4, 8.4, 1.05, [9.4, 9.6]]], maand: [['2026-11', 14, 30, 9, 14, 16, 2, [9.4, 9.6]]], kwartaal: [['2026-Q4', 14, 92, 9, 14, 16, 2, [9.4, 9.6]]], jaar: [['2026', 14, 365, 9, 14, 16, 2, [9.4, 9.6]]] } } };
for (const taal of ['nl', 'en', 'de']) {
  const h = render(s, taal), t = kaal(h);
  assert.ok(h.includes('<svg'), taal + ': chart'); assert.ok(/9[.,]5/.test(t), taal + ': available now');
  assert.ok(!/undefined|NaN|\[object/.test(t) && !/\{\w+\}/.test(t), taal + ': ' + (t.match(/.{30}(undefined|NaN|\{\w+\}).{20}/) || [''])[0]);
  assert.ok(!/csv/i.test(h), taal + ': no CSV button');
  assert.ok(!/experiment/i.test(t), taal + ': no label and no sentence about an experiment'); assert.ok(/seizoen|season|Jahreszeit|Saison/i.test(t), taal + ': the sentence about the season stays');
  assert.ok(!/Gemist en Benut|Missed and used/i.test(t), taal + ': not measured by 2.x, so not shown');
  for (const leeg of [null, { state: 'unavailable', attributes: {}, last_updated: 'y' }, { state: 'te_weinig_dagen', attributes: { dagen: 2, min_dagen: 7, reeks: [], perioden: {} }, last_updated: 'z' }]) assert.ok(!/undefined|NaN/.test(kaal(render(leeg, taal))), taal + ': nothing measured yet');
}
console.log('ok capacity card');
