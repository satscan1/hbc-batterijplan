// A page that was open during an update says so under the button row; a card file it does not have yet is loaded. node tests/test_nieuwe_versie.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan');
const js = fs.readFileSync(path.join(base, 'frontend', 'batterijplan-cards.js'), 'utf8');
const a = js.indexOf("  var KAART_PAD = "), b = js.indexOf('  // ----', js.indexOf('  function ververs(h)')); assert.ok(a > 0 && b > a);
const files = [...fs.readFileSync(path.join(base, '__init__.py'), 'utf8').match(/^CARDS = \(([\s\S]*?)\)/m)[1].matchAll(/"([\w-]+\.js)"/g)].map((m) => m[1]);
const start = (geladen, bestaat = () => true) => {
  const uit = { scripts: [], gehaald: [], herladen: 0 };
  const ctx = { performance: { getEntriesByType: () => geladen.map((n) => ({ name: 'http://ha' + n })) }, customElements: { get: (n) => (bestaat(n) ? class {} : undefined) }, URL, setTimeout: () => 0, Promise,
    document: { scripts: [], createElement: () => ({}), head: { appendChild: (e) => { uit.scripts.push(e.src); e.onload(); } } } };
  ctx.window = { location: { href: 'http://ha/lovelace', origin: 'http://ha', reload() { uit.herladen++; } }, fetch: async (u) => { uit.gehaald.push(u); return { arrayBuffer: async () => 0 }; } };
  vm.runInNewContext(js.slice(a, b) + '\nthis.controle = kaartenControle; this.ververs = ververs; this.namen = Object.keys(KAART_TEST);', ctx);
  return { ctx, uit };
};
const P = '/batterijplan_frontend/', url = (n, v) => P + n + '?v=' + v, alle = (v) => files.map((n) => url(n, v));
const hass = (v, id = 'sensor.batterijplan_live') => ({ states: { [id]: { state: 'unknown', attributes: { kaarten: Object.fromEntries(files.map((n) => [n, v])) } } } });

let p = start(alle('aaaa1111'));
assert.deepEqual([...p.ctx.namen].sort(), [...files].sort(), 'every card file is checked');
assert.equal(p.ctx.controle(hass('aaaa1111')), false, 'the same version: nothing to say');
assert.equal(p.ctx.controle(hass('bbbb2222')), true, 'another version: say so');
assert.equal(p.ctx.controle(hass('bbbb2222', 'sensor.batterijplan_live_2')), true);
assert.equal(p.ctx.controle({ states: {} }), false); assert.equal(p.ctx.controle(undefined), false);
assert.equal(p.ctx.controle(hass('"><script>')), false, 'only a real version counts');
await p.ctx.ververs(hass('bbbb2222'));
assert.equal(p.uit.herladen, 1); assert.ok(p.uit.gehaald.includes('http://ha' + url('batterijplan-cards.js', 'bbbb2222')) && p.uit.gehaald.every((u) => u.startsWith('http://ha' + P)), 'only our own cards');

p = start(alle('aaaa1111').filter((u) => !u.includes('meters')), (n) => n !== 'batterijplan-live');
p.ctx.controle(hass('aaaa1111')); p.ctx.controle(hass('aaaa1111'));
assert.deepEqual(p.uit.scripts, [url('batterijplan-meters-card.js', 'aaaa1111')], 'a new card file is loaded once');
assert.ok(js.includes("Nieuwe versie — tik om te verversen") && js.includes('New version — tap to refresh') && js.includes('Neue Version — zum Aktualisieren tippen'));
console.log('ok new version');
