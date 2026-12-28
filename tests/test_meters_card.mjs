// The Meters window (batterijplan-live): what it shows with one battery, with more batteries, without solar and without values. node tests/test_meters_card.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const js = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend', 'batterijplan-meters-card.js'), 'utf8');
assert.ok(!js.includes('--bpp-') && !js.includes('sensor.batterijplan_pro') && !js.includes("'batterijplanpro"), 'nothing of Pro is asked for');
const defined = {}, w = { customCards: [], addEventListener() {} };
const el = () => ({ addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, setAttribute() {}, style: {}, dataset: {}, classList: { contains: () => false } });
const ctx = { window: w, HTMLElement: class {}, customElements: { get: (n) => defined[n] || (n === 'home-assistant' ? class {} : undefined), define(n, c) { defined[n] = c; }, whenDefined: () => Promise.resolve() },
  document: { addEventListener() {}, removeEventListener() {}, createElement: el, querySelector: () => ({ hass: {} }), body: el() }, setInterval: () => 0, clearInterval() {}, setTimeout, clearTimeout, performance: { now: () => 0 }, console };
Object.assign(w, { customElements: ctx.customElements, document: ctx.document });
vm.runInNewContext(js, ctx);
await new Promise((r) => setTimeout(r, 20));
const Kaart = defined['batterijplan-live']; assert.ok(Kaart, 'defined');

const T0 = 1798372800, rij = (i, net, bat, mode) => [T0 + i * 10, net, 0, 400, bat, null, [bat], 0, null, [], null, [], mode];
const basis = { tijd: T0 + 600, net_w: 12, zon_w: 0, huis_w: 412, ev_w: null, batterij_w: -400, heeft_zon: true, heeft_ev: false,
  stroom: { zon_huis: 0, zon_bat: 0, zon_net: 0, net_huis: 12, net_bat: 0, bat_huis: 400, bat_net: 0, zon_auto: 0, net_auto: 0, bat_auto: 0 },
  eenheden: [{ id: 'm1', nr: 1, soc: 60, bruikbaar_kwh: 5, nu_kwh: 3, rust: false }], rest: { soort: 'ontladen', min: 450, kwh: 3 },
  historie: Array.from({ length: 61 }, (_, i) => rij(i, i < 30 ? 1000 : 20, -400, i < 30 ? 'rust' : 'nom')) };
const teken = (attrs, taal = 'nl', state = '412', extra) => {
  const c = new Kaart(); c.attachShadow = () => {}; let html = '';
  c.shadowRoot = { get innerHTML() { return html; }, set innerHTML(v) { html = v; }, querySelectorAll: () => [], querySelector: () => null, __bewaard: true }; c.style = {};
  c.setConfig({ taal }); if (extra) Object.assign(c, extra);
  c.hass = { language: taal, states: { 'sensor.batterijplan_live': { state, last_updated: 'x', attributes: attrs } } };
  return html.replace(/<style>[\s\S]*?<\/style>/g, '');
};
const een = teken(basis);
for (const x of ['Live', 'Stroomverdeling', 'Nul op de Meter, laatste 5 minuten (W)', 'Batterij 1 · aan het werk', 'Zon', '60 %', '12 W']) assert.ok(een.includes(x), x);
assert.ok(/binnen ±50 W/.test(een) && een.includes('100 %') && een.includes('+20 W') && een.includes('0 pieken'), 'only the moments of Zero Grid count');
assert.ok(!/undefined|NaN|\bPro\b|regelaar/.test(een));
assert.ok(teken(basis, 'nl', '412', { _venster: 30 }).includes('laatste 30 minuten'), 'the 30 minutes view draws');
assert.ok(teken({ ...basis, historie: basis.historie.map((r) => { r = r.slice(); r[12] = 'rust'; return r; }) }).includes('HBC deed geen Nul op de Meter'));

const twee = teken({ ...basis, eenheden: [{ id: 'm1', nr: 1, soc: 60.4, bruikbaar_kwh: 5, nu_kwh: 3, rust: null }, { id: 'm2', nr: 2, soc: null, bruikbaar_kwh: 5, nu_kwh: null, rust: null }] }, 'en');
assert.ok(twee.includes('Battery 1 · 60 %') && twee.includes('Battery 2 · –'), 'several batteries: the charge of each');
assert.ok(!twee.includes('at work'));
const zonder = teken({ ...basis, heeft_zon: false, zon_w: null }, 'de'); assert.ok(!zonder.includes('>Sonne<') && zonder.includes('Haus'));
const auto = teken({ ...basis, heeft_ev: true, ev_w: 3600 }); assert.ok(auto.includes('Auto') && auto.includes('3.600 W'));
const leeg = teken({ kaarten: {} }, 'nl', 'unknown'); assert.ok(leeg.includes('Batterijplan wacht op de eerste meting') && !leeg.includes('<svg'));
for (const l of ['nl', 'en', 'de']) assert.ok(!/undefined|NaN/.test(teken(basis, l)), l);
// klus 13: while charging the line says what still fits, not what is in it
const laadt = { ...basis, rest: { soort: 'laden', min: 210, kwh: 8.9 } };
for (const [l, zin] of [['nl', 'laden · nog 8,9 kWh tot vol'], ['en', 'charging · 8.9 kWh to full'], ['de', 'Laden · noch 8,9 kWh bis voll']]) assert.ok(teken(laadt, l).includes(zin), zin);
assert.ok(teken(basis).includes('ontladen 3 kWh'), 'discharging: what is left');
console.log('ok Meters');
