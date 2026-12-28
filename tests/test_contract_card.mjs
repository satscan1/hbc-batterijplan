// The window Contract and prices (from Batterijplan Pro) behind the tile of Settings, in the three languages. node tests/test_contract_card.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan');
const lees = (f) => fs.readFileSync(path.join(base, 'frontend', f), 'utf8');
const defined = {}; const calls = [];
globalThis.HTMLElement = class {}; globalThis.location = { origin: 'http://ha.test', pathname: '/batterijplan/0' };
globalThis.customElements = { get: (n) => defined[n], define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
const el = () => { const e = { style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, removeAttribute() {}, getAttribute: () => null, hasAttribute: () => false, appendChild() {}, insertBefore() {},
  addEventListener() {}, removeEventListener() {}, remove() {}, focus() {}, blur() {}, closest: () => null, contains: () => false, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0 }), innerHTML: '', isConnected: true };
e.attachShadow = () => (e.shadowRoot = el()); return e; };
globalThis.document = { body: el(), documentElement: el(), head: el(), activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: (n) => defined[n] ? maak(n) : el(), createTextNode: () => el() };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {}; globalThis.setTimeout = () => 0; globalThis.clearTimeout = () => {}; globalThis.requestAnimationFrame = () => 0;
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '', overflowY: 'visible' });
const maak = (n) => { const c = new defined[n](), e = el(); for (const k of Object.keys(e)) if (!(k in c)) c[k] = e[k]; c.attachShadow = function () { return (this.shadowRoot = el()); }; return c; };
(0, eval)(lees('batterijplan-instellingen-card.js')); (0, eval)(lees('batterijplan-contract-card.js'));
assert.ok(defined['batterijplan-contract'] && defined['batterijplan-indeling'], 'both cards are defined');
assert.ok(fs.readFileSync(path.join(base, '__init__.py'), 'utf8').includes('"batterijplan-contract-card.js"'), 'the card is loaded');

const src = lees('batterijplan-contract-card.js'), S = {}; for (const m of src.matchAll(/^    (nl|en|de): (\{.*\}),?$/gm)) try { S[m[1]] = JSON.parse(m[2]); } catch (e) { /* another table */ }
assert.deepEqual(Object.keys(S).sort(), ['de', 'en', 'nl']);
const rijen = S.nl.rijen.tabs[0].items[0].rows, ids = new Set(); JSON.stringify(rijen, (k, v) => { if (typeof v === 'string' && /^(number|select|switch|text|date)\.batterijplan_\w+$/.test(v)) ids.add(v); return v; });
assert.ok(ids.size > 40, 'the settings of the window: ' + ids.size);

function hass(taal, land, zet) {
  const states = {};
  for (const id of ids) {
    const d = id.split('.')[0], r = rijen.find((x) => x.entity === id) || {}, o = Object.keys(r.labels || {});
    states[id] = d === 'switch' ? { state: 'off', attributes: {} } : d === 'number' ? { state: '1', attributes: { min: 0, max: 100, step: 0.00001 } } : d === 'select' ? { state: o.includes('auto') ? 'auto' : o[0] || 'auto', attributes: { options: o } }
      : d === 'date' ? { state: '2026-01-01', attributes: {} } : { state: '', attributes: {} };
    states[id].entity_id = id;
  }
  const w = { 'select.batterijplan_contract_soort': 'dynamisch', 'select.batterijplan_teruglever_basis': 'automatisch', 'number.batterijplan_opslag': '0.02', 'number.batterijplan_btw': '21', 'number.batterijplan_energiebelasting': '0', 'number.batterijplan_teruglever_bonus': '10',
    'number.batterijplan_bonus_van': '8', 'number.batterijplan_bonus_tot': '17', 'switch.batterijplan_bonus_aan': 'on', ...zet };
  for (const [k, v] of Object.entries(w)) states[k] = { ...(states[k] || { attributes: {} }), entity_id: k, state: v };
  states['sensor.batterijplan'] = { state: 'ok', attributes: { contract_nu: { land: land.toLowerCase(), energiebelasting: 0, teruglever_kwh_jaar: 0, eigen_teruglever: '', terugprijs: null, ingevuld: ['contract_soort', 'opslag'], profiel_dag: '', bonus: { zonop: '08:47', zononder: '16:34' }, prijs: { inkoop: 0.13, terug: 0.12 } } } };
  return { language: taal, locale: { language: taal }, config: { country: land }, connected: true, themes: { darkMode: true }, user: { is_admin: true }, states, callService: (d, s, x) => { calls.push([d, s, x]); return Promise.resolve(); } };
}
const kaart = (taal, land, zet) => { const c = maak('batterijplan-contract'); c.setConfig({ taal }); c.hass = hass(taal, land, zet); return c; };
const kaal = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');

// every part of the window can be drawn, in every language, country and kind of contract
const NAAM = { nl: 'Contract en prijzen', en: 'Contract and prices', de: 'Vertrag und Preise' };
for (const taal of ['nl', 'en', 'de']) for (const land of ['NL', 'BE', 'DE']) for (const soort of ['dynamisch', 'vast']) for (const alles of ['off', 'on']) {
  const c = kaart(taal, land, { 'select.batterijplan_contract_soort': soort, 'switch.batterijplan_alles_tonen': alles }), wat = [taal, land, soort, alles].join(' ');
  c._openVenster('contract'); for (const l of ['meer', 'pro']) c._U.laag['contract:' + l] = true;
  const v = kaal(c._venster('contract'));
  assert.ok(v.includes(NAAM[taal]), wat); assert.ok(!/undefined|NaN|\[object|\bPro\b/.test(v.replace(/Battery Capacity Pro/g, '')), wat + ': ' + (v.match(/.{40}(undefined|NaN|\[object|\bPro\b).{40}/) || [''])[0]);
}

// an existing user: Batterijplan asks once what it cannot know, and the amount of the purchase fee stays
{ const c = kaart('nl', 'NL'); c._openVenster('contract'); const v = kaal(c._venster('contract')); assert.ok(c._mist().length >= 1, 'asks'); assert.ok(v.includes('Batterijplan mist nog') && v.includes('0,02'), v.slice(0, 300)); }

// writing goes to the setting itself; choosing a supplier writes the supplier and the values of its profile
{ calls.length = 0; const c = kaart('nl', 'NL'); c._schrijf('btw', 9); assert.deepEqual(calls.at(-1), ['number', 'set_value', { entity_id: 'number.batterijplan_btw', value: 9 }]);
  calls.length = 0; c._pas('Zonneplan'); const t = JSON.stringify(calls); assert.ok(t.includes('"text.batterijplan_leverancier"') && t.includes('Zonneplan') && t.includes('number.batterijplan_opslag'), t.slice(0, 400));
  assert.ok(calls.every((x) => /\.batterijplan_/.test(x[2].entity_id) && !/_pro_/.test(x[2].entity_id)), t); }

// the tile in Settings: Pro's summary, the search field finds the rows of the window, and the tile opens it
{ const y = fs.readFileSync(path.join(base, 'dashboard', 'batterijplan_dashboard.nl.yaml'), 'utf8'); assert.ok(y.includes('Leverancier, tarieven, teruglevering'));
  const c = maak('batterijplan-indeling'); c.setConfig({ taal: 'nl', tegels: [{ id: 'con', naam: 'Contract en prijzen', sub: 'x' }], rijen: [{ entity: 'select.batterijplan_contract_soort', name: 'Soort contract', tegel: 'con' }], laagnaam: { zicht: 'z', meer: 'm' }, controle: { naam: 'C' } });
  c.hass = hass('nl', 'NL'); assert.ok(c._ct(), 'the contract card is used'); const z = c._zoek('btw'); assert.ok(z.length && z.every((r) => r.id.startsWith('ct:')), JSON.stringify(z.map((r) => r.id)));
  c._U.zoek = 'btw'; const btw = z.find((r) => r.velden.includes('btw')); assert.ok(btw && kaal(c._treffer(btw, 'btw')).includes('› Doet Batterijplan zelf'), 'a hit names the part it is in');
  c._cv._U.open = null; c._cv._render = () => {};  /* no real page here */ assert.equal(c._voer('open', 'con'), false); assert.equal(c._cv._U.open, 'contract'); }

console.log('ok contract card');
