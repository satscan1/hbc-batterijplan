// The dark blue of the house style and the switch Follow the colours of Home Assistant. node tests/test_kleuren.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const FR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend');
const stijl = () => { const v = {}; return { v, getPropertyValue: (k) => v[k] || '', setProperty(k, w) { v[k] = w; }, removeProperty(k) { delete v[k]; } }; };
const wortel = stijl(), bord = { style: stijl() }, in1 = (naam, kind) => ({ style: stijl(), shadowRoot: { querySelector: (q) => (q.split(',').includes(naam) ? kind : null) } });
const paneel = in1('hui-root', in1('hui-view-container', bord)), ha = Object.assign(in1('home-assistant-main', in1('ha-panel-lovelace', paneel)), { hass: null }), opslag = {};
globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => null, define() {} };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.location = { pathname: '/batterijplan/0', origin: 'http://ha.test' };
globalThis.localStorage = { getItem: (k) => opslag[k] ?? null, setItem(k, v) { opslag[k] = v; } };
globalThis.document = { documentElement: { style: wortel }, addEventListener() {}, removeEventListener() {}, querySelector: (q) => (q === 'home-assistant' ? ha : null), createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {}; globalThis.setTimeout = () => 0;
(0, eval)(fs.readFileSync(path.join(FR, 'batterijplan-cards.js'), 'utf8'));
const K = globalThis.BatterijplanKleur, h = (darkMode, schakelaar) => ({ themes: { darkMode }, states: schakelaar === undefined ? {} : { 'switch.batterijplan_volg_ha_kleuren': { state: schakelaar } } });

K.zet(h(true, 'off'));
assert.equal(wortel.v['--hbp-bord'], '#111827'); assert.equal(wortel.v['--hbp-kaart'], '#1f2937');
assert.equal(bord.style.v['--lovelace-background'], '#111827', 'background of the board'); assert.equal(paneel.style.v['--primary-background-color'], '#111827', 'and of its loading screen');
K.zet(h(true, 'on'));
assert.deepEqual([wortel.v, bord.style.v, paneel.style.v], [{}, {}, {}], 'switch on: only the colours of Home Assistant, at once');
K.zet(h(true, 'unavailable')); assert.equal(wortel.v['--hbp-kaart'], '#1f2937', 'default while the switch is not there yet');
K.zet(h(false, 'off')); assert.deepEqual([wortel.v, bord.style.v], [{}, {}], 'light theme: nothing changes');
globalThis.location.pathname = '/lovelace/0'; K.zet(h(true)); assert.deepEqual(bord.style.v, {}, 'a board of your own keeps its background');
globalThis.location.pathname = '/batterijplan-iets'; K.zet(h(true)); assert.deepEqual(bord.style.v, {});
K.zet({}); K.zet(undefined);
// right from the first picture: before Home Assistant has told its theme, what was true the last time in this browser counts
globalThis.location.pathname = '/batterijplan/0'; opslag.selectedTheme = JSON.stringify({ theme: '', dark: true });
K.zet(h(true, 'off')); K.zet(null); assert.equal(paneel.style.v.background, '#111827', 'blue the last time: blue at once');
K.zet(h(true, 'on')); K.zet(null); assert.deepEqual(paneel.style.v, {}, 'colours of Home Assistant the last time: never blue first');
K.zet(h(true, 'off')); opslag.selectedTheme = JSON.stringify({ theme: '', dark: false }); K.zet(null); assert.deepEqual(paneel.style.v, {}, 'light theme chosen: never blue first');

// every colour of the house style falls back to Home Assistant, so without the variables a card looks like before
for (const f of fs.readdirSync(FR).filter((x) => x.endsWith('.js'))) {
  const s = fs.readFileSync(path.join(FR, f), 'utf8'), los = [...s.matchAll(/var\(--hbp-[a-z]+\)/g)].map((m) => m[0]);
  assert.deepEqual(los, [], f + ': without a fallback');
  assert.ok(!/bpp-|bpstraks|batterijplan_pro/.test(s), f + ': no names of another app');
}
console.log('ok colours');
