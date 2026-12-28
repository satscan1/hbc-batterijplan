// "Configuration error" after opening the board: Home Assistant swaps the browser's list of elements for its own while it starts, so every card waits until Home Assistant is there. node tests/test_configuratiefout.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const FR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan', 'frontend');
const FILES = fs.readdirSync(FR).filter((f) => f.endsWith('.js'));
const init = fs.readFileSync(path.join(FR, '..', '__init__.py'), 'utf8');
assert.equal(FILES.length, 9); for (const f of FILES) assert.ok(init.includes('"' + f + '"'), f + ' is loaded');

function pagina(element) {
  const klok = [], lijst = () => { const m = new Map(); return { m, get: (n) => m.get(n), define(n, c) { assert.ok(!m.has(n), n + ': defined twice'); m.set(n, c); } }; };
  const w = { console, URL, location: { pathname: '/batterijplan/0', origin: 'http://ha.test' }, localStorage: { getItem: () => null, setItem() {} }, customElements: lijst(), addEventListener() {}, removeEventListener() {}, setTimeout: () => 0, clearTimeout() {},
    setInterval(f, ms) { klok.push({ f, ms, aan: true }); return klok.length; }, clearInterval(i) { if (klok[i - 1]) klok[i - 1].aan = false; } };
  w.document = { documentElement: { style: { getPropertyValue: () => '', setProperty() {}, removeProperty() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: (q) => (q === 'home-assistant' && element ? { hass: null } : null), createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
  w.HTMLElement = class Oud {}; w.window = w; w.globalThis = w; vm.createContext(w);
  return { w, klok, lijst, laad: (f) => vm.runInContext('(() => {' + fs.readFileSync(path.join(FR, f), 'utf8') + '\n})()', w, { filename: f }), tik: () => klok.filter((x) => x.aan).forEach((x) => x.f()) };
}
const KAARTEN = ['batterijplan-status', 'batterijplan-knoppen', 'batterijplan-velden', 'batterijplan-opbrengst', 'batterijplan-rapport', 'batterijplan-plan-card', 'batterijplan-dag-card', 'batterijplan-regel-card', 'batterijplan-spaarlijn-card', 'batterijplan-dagen-card', 'batterijplan-capaciteit', 'batterijplan-piek', 'batterijplan-kwartier', 'batterijplan-indeling', 'batterijplan-live', 'batterijplan-contract'];

// our files first: nothing goes into the old list, everything into the list of Home Assistant, built on its own base class
{
  const p = pagina(true); FILES.forEach(p.laad); FILES.forEach(p.laad);  // loaded twice: still once in the list
  assert.equal(p.w.customElements.m.size, 0, 'nothing before Home Assistant is there'); assert.ok(p.w.BatterijplanKleur, 'the dark blue does not wait');
  const oud = p.w.customElements; p.tik(); assert.equal(oud.m.size, 0);
  p.w.customElements = p.lijst(); p.w.HTMLElement = class Nieuw {}; p.tik(); assert.equal(p.w.customElements.m.size, 0, 'the new list alone is not enough');
  p.w.customElements.define('home-assistant', class {}); p.tik();
  for (const k of KAARTEN) assert.ok(p.w.customElements.get(k), k + ' in the list of Home Assistant');
  assert.equal(oud.m.size, 0); assert.equal(Object.getPrototypeOf(p.w.customElements.get('batterijplan-status')).name, 'Nieuw');
  assert.ok(p.klok.filter((x) => x.ms === 50).every((x) => !x.aan), 'the waiting stops');
}
// Home Assistant is there already: at once; and a page that is not Home Assistant does not wait either
for (const klaar of [true, false]) {
  const p = pagina(klaar); if (klaar) p.w.customElements.define('home-assistant', class {}); FILES.forEach(p.laad);
  for (const k of KAARTEN) assert.ok(p.w.customElements.get(k), k); assert.equal(p.klok.filter((x) => x.ms === 50).length, 0);
}
// never endless: after 20 seconds the cards come anyway
{
  const p = pagina(true); p.laad('batterijplan-dag-card.js'); for (let i = 0; i < 400; i++) p.tik(); assert.equal(p.w.customElements.m.size, 0); p.tik(); assert.equal(p.w.customElements.m.size, 1);
}
console.log('ok no configuration error');
