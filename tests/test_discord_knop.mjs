// The Discord button: on the right of the button row with the blue border (Capacity is a plain button in the row), and not in the Report window ('Report something' stays there). Meters is the first button; the button Today is gone. node tests/test_discord_knop.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan');
const URL_ = 'https://discord.gg/eASY4eu7rF';
for (const f of ['batterijplan_dashboard.yaml', 'batterijplan_dashboard.nl.yaml', 'batterijplan_dashboard.de.yaml'])
{
  const y = fs.readFileSync(path.join(base, 'dashboard', f), 'utf8'), knoppen = y.slice(y.indexOf('      knoppen:'), y.search(/\n  - type: grid\n    cards:\n    - type: custom:batterijplan-status/)).split(/\n(?=      - naam: )/).slice(1);
  assert.ok(knoppen.length > 5, f);
  assert.equal(knoppen.at(-1).trim(), '- naam: Discord\n        url: ' + URL_ + '\n        rand: true', f + ': last in the row, with the blue border');
  assert.equal(knoppen.filter((k) => /^ {8}rand: true$/m.test(k)).length, 1, f + ': only Discord has the border');
  const cap = knoppen.at(-2); assert.match(cap, /^      - naam: (Capaciteit|Capacity|Kapazität)\n        breed: 1000\n/, f + ': Capacity is a plain button'); assert.ok(!/^ {8}toon:/m.test(cap), f + ': and always there');
  assert.match(knoppen[0], /^      - naam: (Meters|Messwerte)\n        breed: 1000\n        kaarten:\n        - type: custom:batterijplan-live$/, f + ': Meters first');
  assert.ok(!knoppen.some((k) => /- naam: (Vandaag|Today|Heute)\n/.test(k)) && !y.includes('custom:batterijplan-dag-card'), f + ': no button Today');
  assert.ok(!/experiment/i.test(y), f);
}

const js = fs.readFileSync(path.join(base, 'frontend', 'batterijplan-cards.js'), 'utf8');
const defined = {}, open = [];
globalThis.HTMLElement = class {};
globalThis.customElements = { get: () => null, define(n, c) { defined[n] = c; } };
globalThis.window = globalThis; globalThis.customCards = []; globalThis.open = (...x) => open.push(x);
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }) };
globalThis.setInterval = () => 0; globalThis.clearInterval = () => {};
(0, eval)(js);
for (const [taal, meld, kop] of [['nl', 'Iets melden', 'Melden'], ['en', 'Report something', 'Report to the developer'], ['de', 'Etwas melden', 'Melden']]) {
  const c = new defined['batterijplan-rapport'](), els = {}, el = (q) => (els[q] ||= { innerHTML: '', style: {}, addEventListener(_k, f) { this.klik = f; }, classList: { add() {}, remove() {} }, querySelector: (x) => el(x), querySelectorAll: () => [] });
  c.attachShadow = () => {}; c.shadowRoot = { innerHTML: '', querySelector: el, querySelectorAll: () => [] };
  c.setConfig({ title: 'Rapport', taal }); c._hass = { language: taal, states: {}, callWS: () => new Promise(() => {}) }; c._render();
  const h = els['.body'].innerHTML, i = h.indexOf('<h4>' + kop + '</h4>');
  assert.ok(i > 0 && h.indexOf(meld) > i, taal + ': under ' + kop);
  assert.ok(!/discord/i.test(h) && !els["[data-r='discord']"], taal + ': Discord is only in the button row');
}

// the window of Today stays reachable: the tile 'Still to save' in the plan chart opens it by itself
const plan = fs.readFileSync(path.join(base, 'frontend', 'batterijplan-plan-card.js'), 'utf8');
assert.ok(/midEl\.addEventListener\('click', \(.*_openVandaag\(\)/.test(plan) && plan.includes("['batterijplan-dag-card', 'batterijplan-spaarlijn-card', 'batterijplan-dagen-card']"));

// a button of your own with an address still works
const a = js.indexOf('    async _openen(i) {'), b = js.indexOf('      this._open = (i == null', a);
const knop = (0, eval)('({' + js.slice(a, b) + 'this._venster = i; } })');
const rij = js.slice(js.indexOf('const pilHtml ='), js.indexOf("' data-i='", js.indexOf('const pilHtml =')));
assert.ok(rij.includes('(k.rand ? " rand" : "")') && js.includes('.pil.rand{border-color:#06b6d4;margin-left:auto}'), 'on the right, with the blue border'); assert.ok(!js.includes('k.experiment'));
globalThis.zetTaal = () => {}; open.length = 0;
knop._config = { knoppen: [{ naam: 'Sensoren' }, { naam: 'Discord', url: URL_ }, { naam: 'x', url: 'javascript:alert(1)' }] };
await knop._openen(1);
assert.deepEqual(open, [[URL_, '_blank', 'noopener']]);
assert.equal(knop._venster, undefined, 'no window of our own');
await knop._openen(0); await knop._openen(2);
assert.equal(open.length, 1, 'only an https address opens a tab');
console.log('ok Discord button');
