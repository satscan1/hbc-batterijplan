// Pop-ups "Hoe lees je dit?": every info text (cards in all languages + the three dashboards) renders without literal asterisks.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "custom_components", "batterijplan");
const js = readFileSync(join(root, "frontend", "batterijplan-cards.js"), "utf8");
const src = js.slice(js.indexOf("const infoHtml = "), js.indexOf("}).join(\"\");", js.indexOf("const infoHtml = ")) + 12);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const t = (s) => s;
const infoHtml = new Function("esc", "t", src + "\nreturn infoHtml;")(esc, t);
const texts = [];
for (const m of js.matchAll(/"((?:[^"\\\n]|\\.)*\*\*(?:[^"\\\n]|\\.)*)"/g)) { try { const v = JSON.parse('"' + m[1] + '"'); if (v.length > 40 && /\*\*[^*]+\*\*/.test(v)) texts.push(v); } catch (e) { /* not a plain string literal */ } }
for (const f of ["batterijplan_dashboard.yaml", "batterijplan_dashboard.nl.yaml", "batterijplan_dashboard.de.yaml"]) {
  const y = readFileSync(join(root, "dashboard", f), "utf8").split("\n");
  for (let i = 0; i < y.length; i++) {
    const m = y[i].match(/^(\s*)info: \|-$/);
    if (!m) continue;
    const ind = m[1].length + 2, blk = [];
    for (let j = i + 1; j < y.length && (y[j].trim() === "" || y[j].search(/\S/) >= ind); j++) blk.push(y[j].slice(ind));
    texts.push(blk.join("\n").trim());
  }
}
let bad = 0;
for (const x of texts) { const h = infoHtml(x); if (h.includes("*")) { bad++; console.error("literal asterisk:", h.slice(0, 160)); } }
if (texts.length < 30) { console.error("too few info texts found:", texts.length); process.exit(1); }
const vk = infoHtml("**Wat doet dit?** a *Keep* b\n\n- **Nu in HBC** = x\n- y");
if (!vk.includes("<b>Wat doet dit?</b>") || !vk.includes("<i>Keep</i>") || !vk.includes("<li><b>Nu in HBC</b> = x</li>")) { console.error("markup wrong:", vk); process.exit(1); }
if (bad) process.exit(1);
console.log("popup markup: ok (" + texts.length + " texts)");
