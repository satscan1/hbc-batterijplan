// The warning about the battery sensor on the cards, and the switch in the three dashboards. node tests/test_teken_cards.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'custom_components', 'batterijplan');
const js = fs.readFileSync(path.join(base, 'frontend', 'batterijplan-cards.js'), 'utf8');
for (const zin of ['meet waarschijnlijk andersom', 'Je batterijsensor meet waarschijnlijk andersom.', 'kijk bij de knop Sensoren']) {
  assert.equal((js.split('"' + zin + '": "').length - 1), 2, 'English and German: ' + zin);
}
assert.ok(js.includes('if (m === "sensoren") return this._tekenFout() ||'), 'orange dot on the Sensors button');
assert.ok(js.includes('tekenbat: "') && js.includes('"tekenbat") : "")'), 'row on the status card with its (i)');
const status = ['esc(t("Verbruik leren")), leren', 'esc(t("Batterijsensor")), "<b', 'esc(t("HBC-strategie")), vStrat'].map((z) => js.indexOf(z));
assert.ok(status[0] > 0 && status[0] < status[1] && status[1] < status[2], 'status card: right under the learning row');
for (const f of ['batterijplan_dashboard.yaml', 'batterijplan_dashboard.nl.yaml', 'batterijplan_dashboard.de.yaml']) {
  const y = fs.readFileSync(path.join(base, 'dashboard', f), 'utf8');
  const a = y.indexOf('text.batterijplan_sensor_batterij'), s = y.indexOf('switch.batterijplan_batterij_teken_omdraaien'), b = y.indexOf('text.batterijplan_sensor_ev', a);
  assert.ok(a > 0 && s > a && s < b, f + ': switch right under the battery sensor');
}
console.log('ok sign warning cards');
