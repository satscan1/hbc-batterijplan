// The button back on the report page, as in the other SatScan apps. node tests/test_rapport_terug.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const FR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend');
globalThis.HTMLElement = class {}; globalThis.location = { origin: 'http://ha.test', pathname: '/' };
globalThis.customElements = { get: () => null, define() {} };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.__bpExpose = {};
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
(0, eval)(fs.readFileSync(path.join(FR, 'batterijplan-cards.js'), 'utf8'));

function klik(script, { protocol, opener, referrer }) {
  const uit = { weg: false, dicht: 0, naar: null, knop: null };
  const el = { back: { remove() { uit.weg = true; }, addEventListener(_k, f) { uit.knop = f; } }, download: { addEventListener() {} } };
  const loc = { protocol, origin: 'http://ha.test', set href(v) { uit.naar = v; } };
  new Function('document', 'location', 'window', script)({ getElementById: (i) => el[i], referrer }, loc, { opener, close() { uit.dicht++; } });
  if (uit.knop) uit.knop();
  return uit;
}
for (const [taal, tekst] of [['nl', 'Terug naar Home Assistant'], ['en', 'Back to Home Assistant'], ['de', 'Zurück zu Home Assistant']]) {
  const html = await globalThis.__bpExpose.rapportHtml({ language: taal, locale: { language: taal }, config: {}, states: { 'sensor.batterijplan': { state: '0', attributes: {} } }, callWS: () => Promise.resolve({}) }, {});
  const knop = (html.match(/<button[^>]*id=['"]back['"][^>]*>([^<]*)</) || [])[1];
  assert.ok(knop && knop.includes(tekst), taal + ': ' + knop);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  let u = klik(script, { protocol: 'about:', opener: { closed: false }, referrer: '' });
  assert.ok(!u.weg && u.dicht === 1 && u.naar === '/batterijplan', 'opened from the window: closes its own tab');
  u = klik(script, { protocol: 'blob:', opener: null, referrer: 'http://ha.test/lovelace/x' });
  assert.ok(!u.weg && u.dicht === 0 && u.naar === 'http://ha.test/lovelace/x', 'no opener: back to the page you came from');
  assert.equal(klik(script, { protocol: 'about:', opener: null, referrer: 'https://ergens.anders/' }).naar, '/batterijplan', 'never to another site');
  u = klik(script, { protocol: 'file:', opener: null, referrer: '' });
  assert.ok(u.weg && !u.knop, 'a downloaded report has no way back: no button');
}
// the heading of the chapter Capacity: always there when there is data, without the word experiment
for (const [taal, kop] of [['nl', 'Capaciteit'], ['en', 'Capacity'], ['de', 'Kapazität']]) {
  const jaar = [['2026', 14, 365, 9, 14, 16, 2, [9.4, 9.6]]], cap = { state: 'degelijk', attributes: { dagen: 14, perioden: { week: [], maand: [['2026-12', 14, 31, 9, 14, 16, 2, [9.4, 9.6]]], kwartaal: [['2026-Q4', 14, 92, 9, 14, 16, 2, [9.4, 9.6]]], jaar } } };
  const html = await globalThis.__bpExpose.rapportHtml({ language: taal, locale: { language: taal }, config: {}, states: { 'sensor.batterijplan': { state: '0', attributes: {} }, 'sensor.batterijplan_capaciteitsadvies': cap }, callWS: () => Promise.resolve({}) }, {});
  assert.ok(html.includes("<section id='capaciteit'><h2>" + kop + '</h2>'), taal); assert.ok(!/experiment/i.test(html), taal);
}
console.log('ok back button');
