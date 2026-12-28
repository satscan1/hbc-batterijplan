// The window Settings with tiles: every setting is there in the three languages, and a tap writes to the setting itself. node tests/test_instellingen_card.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan');
// every setting has its place; a row that disappears is a lost function
const VAST = {
  bat: 'number.batterijplan_capaciteit switch.batterijplan_hbc_auto number.batterijplan_marge switch.batterijplan_volg_ha_kleuren',
  con: 'select.batterijplan_contract_soort date.batterijplan_contract_start select.batterijplan_tarief number.batterijplan_prijs_vast number.batterijplan_prijs_dag number.batterijplan_prijs_nacht switch.batterijplan_dal_weekend switch.batterijplan_dal_feestdagen number.batterijplan_nacht_van number.batterijplan_nacht_tot number.batterijplan_terugleverprijs select.batterijplan_hbc_prijzen number.batterijplan_opslag number.batterijplan_btw number.batterijplan_teruglever_toeslag number.batterijplan_teruglever_bonus',
  met: 'text.batterijplan_sensor_net text.batterijplan_sensor_zon text.batterijplan_sensor_batterij switch.batterijplan_batterij_teken_omdraaien text.batterijplan_sensor_ev text.batterijplan_sensor_zon_vandaag text.batterijplan_sensor_zon_morgen',
  reg: 'switch.batterijplan_regel_laden switch.batterijplan_regel_ontladen switch.batterijplan_regel_vasthouden switch.batterijplan_regel_terugleveren switch.batterijplan_regel_elk_kwartier switch.batterijplan_regel_verkoopreserve',
  aan: 'switch.batterijplan_vlaanderen number.batterijplan_capaciteitstarief number.batterijplan_eigen_grens',
};
const alle = Object.values(VAST).flatMap((x) => x.split(' '));
const BORD = { nl: 'batterijplan_dashboard.nl.yaml', en: 'batterijplan_dashboard.yaml', de: 'batterijplan_dashboard.de.yaml' };
const plat = (tekst, sleutel) => tekst.split(new RegExp('^          - (?=' + sleutel + ': )', 'm')).slice(1).map((r) => Object.fromEntries([...('            ' + r).matchAll(/^ {12}([a-z_]+): (.*)$/gm)].map((m) => [m[1], m[2].replace(/^(['"])(.*)\1$/, '$2')])));
const bord = {};
for (const [taal, f] of Object.entries(BORD)) {
  const y = fs.readFileSync(path.join(base, 'dashboard', f), 'utf8'), stuk = y.slice(y.indexOf('- type: custom:batterijplan-indeling'));
  const kaart = stuk.slice(0, stuk.search(/\n {0,8}(- |[a-z])/)), i = kaart.indexOf('          rijen:');
  assert.ok(i > 0, taal);
  const tegels = plat(kaart.slice(0, i), 'id'), rijen = plat(kaart.slice(i), 'entity');
  assert.deepEqual(tegels.map((t) => t.id), ['bat', 'con', 'met', 'reg', 'aan'], taal);
  for (const t of tegels) assert.ok(t.naam && t.sub, taal + ' ' + t.id);
  assert.deepEqual([...new Set(rijen.map((r) => r.entity))].sort(), [...alle].sort(), taal + ': every setting, once');
  for (const r of rijen) { assert.ok(VAST[r.tegel].split(' ').includes(r.entity), taal + ' ' + r.entity + ' in ' + r.tegel); assert.ok(r.name || r.name_land !== undefined, r.entity); assert.ok(!r.laag || r.laag === 'meer', r.entity); }
  assert.equal((y.match(/^ *breed: 1000$/gm) || []).length, 8, taal + ': the eight windows have one width'); assert.ok(!/^ *breed: (?!1000$)/m.test(y), taal);
  bord[taal] = { tegels, rijen };
}
for (const l of ['en', 'de']) assert.deepEqual(bord[l].rijen.map((r) => [r.entity, r.tegel, r.laag, r.id]), bord.nl.rijen.map((r) => [r.entity, r.tegel, r.laag, r.id]), l + ': same order and place');
const init = fs.readFileSync(path.join(base, '__init__.py'), 'utf8'); assert.ok(init.includes('"batterijplan-instellingen-card.js"'), 'the card is loaded');

// ---- the card itself, with the settings of the dashboard
const defined = {};
globalThis.HTMLElement = class {}; globalThis.location = { origin: 'http://ha.test', pathname: '/batterijplan/0' };
globalThis.customElements = { get: () => null, define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {}, removeEventListener() {}, remove() {}, focus() {}, querySelector: () => null, querySelectorAll: () => [], attachShadow() { return (this.shadowRoot = { host: this, addEventListener() {}, querySelector: () => el(), querySelectorAll: () => [], activeElement: null }); } });
globalThis.document = { body: el(), documentElement: el(), head: el(), activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: el };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {}; globalThis.setTimeout = () => 0; globalThis.clearTimeout = () => {};
(0, eval)(fs.readFileSync(path.join(base, 'frontend', 'batterijplan-instellingen-card.js'), 'utf8'));

function kaart(taal, calls, extra) {
  const states = {};
  for (const r of bord.nl.rijen) {
    const d = r.entity.split('.')[0];
    states[r.entity] = { switch: { state: 'off', attributes: {} }, number: { state: '3', attributes: { min: 0, max: 50, step: 1 } }, select: { state: 'dynamisch', attributes: { options: ['vast', 'dynamisch'] } }, text: { state: '', attributes: {} }, date: { state: '2026-01-01', attributes: {} } }[d];
    assert.ok(states[r.entity], 'kind of ' + r.entity);
  }
  Object.assign(states, extra || {});
  const c = Object.assign(new defined['batterijplan-indeling'](), { style: {}, isConnected: true });
  c.attachShadow = el().attachShadow;
  c.setConfig({ taal, tegels: bord[taal].tegels.map((t) => ({ ...t, exp: t.exp === 'true' })), rijen: bord[taal].rijen, laagnaam: { zicht: 'z', meer: 'Meer' }, controle: { naam: 'Controle' } });
  c.hass = { language: taal, locale: { language: taal }, config: { country: 'NL' }, connected: true, themes: { darkMode: true }, user: { is_admin: true }, states, callService: (d, s, data) => { calls.push([d, s, data]); return Promise.resolve(); } };
  return c;
}
const kaal = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
for (const taal of ['nl', 'en', 'de']) {
  const c = kaart(taal, []), h = c.shadowRoot.innerHTML;
  assert.equal((h.match(/data-tegel="/g) || []).length, 5, taal + ': five tiles'); assert.ok(h.includes('data-a="controle"') && h.includes('data-q="zoek"'), taal);
  let gezien = 0;
  for (const t of bord[taal].tegels) {
    c._U.laag[t.id + ':meer'] = true; const v = c._venster(t.id), n = (v.match(/data-regel="/g) || []).length; gezien += n;
    assert.equal(n, bord[taal].rijen.filter((r) => r.tegel === t.id).length, taal + ' ' + t.id); assert.ok(!/undefined|NaN|\[object/.test(kaal(v)), taal + ' ' + t.id);
  }
  assert.equal(gezien, alle.length, taal); assert.ok(!/undefined|NaN|\[object/.test(kaal(h + c._venster('controle'))), taal);
  for (const r of bord[taal].rijen) assert.ok(!r.name || c._zoek(r.name).some((x) => c._M[x.velden[0]].id === r.entity), taal + ': found by its name: ' + r.name);
}

// a price is kept in EUR/kWh and shown in ct/kWh, an hour is shown as a time, and the demand charge as an amount per kW
const getal = (state, unit_of_measurement, step, max) => ({ state, attributes: { min: 0, max, step, unit_of_measurement } });
const PRIJS = { 'number.batterijplan_prijs_vast': getal('0.28', 'EUR/kWh', 0.00001, 2), 'number.batterijplan_opslag': getal('0.02057', 'EUR/kWh', 0.00001, 0.5), 'number.batterijplan_nacht_van': getal('22', 'h', 1, 23),
  'number.batterijplan_nacht_tot': getal('7', 'h', 1, 23), 'number.batterijplan_btw': getal('21', '%', 1, 30), 'number.batterijplan_capaciteitstarief': getal('52.5', 'EUR/kW/jaar', 0.01, 200), 'number.batterijplan_marge': getal('0.5', 'kWh', 0.1, 3) };
const TOON = { nl: ['28,0 ct/kWh', '2,057 ct/kWh', '22:00', '7:00', '21 %', '€ 52,5 per kW per jaar', '0,5 kWh'], en: ['28.0 ct/kWh', '2.057 ct/kWh', '22:00', '7:00', '21 %', '€ 52.5 per kW per year', '0.5 kWh'],
  de: ['28,0 ct/kWh', '2,057 ct/kWh', '22:00', '7:00', '21 %', '€ 52,5 je kW und Jahr', '0,5 kWh'] };
for (const taal of ['nl', 'en', 'de']) {
  const c = kaart(taal, [], PRIJS), k = (id) => Object.keys(c._M).find((x) => c._M[x].id === id);
  assert.deepEqual(Object.keys(PRIJS).map((id) => c._getal(k(id), c._w(k(id)))), TOON[taal], taal);
  c._U.laag['con:meer'] = true; const v = kaal(c._venster('con')); for (const x of ['28', '22:00', '7:00']) assert.ok(v.includes(TOON[taal].find((y) => y.startsWith(x))), taal + ': in the window: ' + x);
}

// a tap writes to that one setting, with the service of its kind, and nothing to anything else
const calls = [], c = kaart('nl', calls), sl = (id) => Object.keys(c._M).find((k) => c._M[k].id === id);
c._doe('zet', sl('switch.batterijplan_volg_ha_kleuren'), 'true', el());
c._doe('stap', sl('number.batterijplan_marge'), '1', el());
c._doe('gekozen', sl('select.batterijplan_contract_soort'), 'vast', el());
c._doe('gekozen', sl('text.batterijplan_sensor_net'), 'sensor.net_voorbeeld', el());
assert.deepEqual(calls, [['switch', 'turn_on', { entity_id: 'switch.batterijplan_volg_ha_kleuren' }], ['number', 'set_value', { entity_id: 'number.batterijplan_marge', value: 4 }],
  ['select', 'select_option', { entity_id: 'select.batterijplan_contract_soort', option: 'vast' }], ['text', 'set_value', { entity_id: 'text.batterijplan_sensor_net', value: 'sensor.net_voorbeeld' }]]);
calls.length = 0; c._set('switch', 'turn_on', { entity_id: 'switch.lamp' }); c._set('input_number', 'set_value', { entity_id: 'input_number.house_battery_control_power_limit_import', value: 1 });
assert.deepEqual(calls, [], 'never to an entity that is not a setting of Batterijplan');
console.log('ok settings card');
