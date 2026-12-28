// HBC Batterijplan: the window Instellingen (custom:batterijplan-indeling): tiles, one search field, Controleer mijn installatie.
// bron: Batterijplan Pro 1.2.2, overgenomen 27-12-2026 (batterijplanpro-card.js, BatterijplanProIndeling): eigen kopie onder eigen namen,
// alleen wat 2.x nodig heeft. De rijen (naam, uitleg, keuzes, voorwaarden) komen uit het dashboard; geschreven wordt alleen naar de instellingen van Batterijplan zelf.
// Home Assistant swaps the browser's list of elements for its own while it starts. A card that was put in the list before that is lost: "Configuration error". So wait until Home Assistant itself is there (at most 20 s).
// bron: EV-Control Pro, hesc-cards.js (the whole file waits) and hesc-v4-tegelkaart.js (wakker), overgenomen 27-12-2026
((boot) => {
  const er = () => typeof document === "undefined" || !document.querySelector || !document.querySelector("home-assistant") || !!window.customElements.get("home-assistant");
  if (er()) { boot(); return; }
  let n = 0;
  const t = setInterval(() => { if (er() || ++n > 400) { clearInterval(t); boot(); } }, 50);
})(function () {
  'use strict';
  var Z_POP = 2147483100;
  var TXT = {
    nl: { loc: 'nl-NL', terug: 'Terug', sluiten: 'Sluiten', hoeLees: 'Hoe lees je dit?', minder: 'minder', meer: 'meer', nuT: 'nu', sensorNiet: 'sensor niet gevonden', tikTypen: 'Tik om te typen', voorstel: 'voorstel', nietBeschikbaar: 'Niet beschikbaar',
      kiesHint: 'Kies je sensor; rechts staat wat hij nu meldt.', brBron: 'Bron', brWaarde: 'Waarde', brHerkK: 'Herkomst', brKwK: 'Kwaliteit', brSens: 'Sensor', brSoort: { net: 'Net', zon: 'Zon', huis: 'Huis', zonvoorspelling: 'Zonvoorspelling' },
      brHerk: { eigen: 'eigen meting', berekend: 'berekend door Batterijplan' }, brKw: { actueel: 'actueel', 'niet-actueel': 'niet actueel', ontbreekt: 'ontbreekt' },
      brNoot: 'Eigen meting: Batterijplan leest de sensor die je koos. Berekend: het huis is geen meting maar netto + zon − batterij − laadpaal.' },
    en: { loc: 'en-GB', terug: 'Back', sluiten: 'Close', hoeLees: 'How to read this?', minder: 'less', meer: 'more', nuT: 'now', sensorNiet: 'sensor not found', tikTypen: 'Tap to type', voorstel: 'proposal', nietBeschikbaar: 'Not available',
      kiesHint: 'Choose your sensor; on the right is what it reports now.', brBron: 'Source', brWaarde: 'Value', brHerkK: 'Origin', brKwK: 'Quality', brSens: 'Sensor', brSoort: { net: 'Grid', zon: 'Solar', huis: 'House', zonvoorspelling: 'Solar forecast' },
      brHerk: { eigen: 'own measurement', berekend: 'calculated by Batterijplan' }, brKw: { actueel: 'current', 'niet-actueel': 'not current', ontbreekt: 'missing' },
      brNoot: 'Own measurement: Batterijplan reads the sensor you chose. Calculated: the house is not measured but grid + solar − battery − EV charger.' },
    de: { loc: 'de-DE', terug: 'Zurück', sluiten: 'Schließen', hoeLees: 'Wie liest man das?', minder: 'weniger', meer: 'mehr', nuT: 'jetzt', sensorNiet: 'Sensor nicht gefunden', tikTypen: 'Zum Tippen antippen', voorstel: 'Vorschlag', nietBeschikbaar: 'Nicht verfügbar',
      kiesHint: 'Wähle deinen Sensor; rechts steht, was er jetzt meldet.', brBron: 'Quelle', brWaarde: 'Wert', brHerkK: 'Herkunft', brKwK: 'Qualität', brSens: 'Sensor', brSoort: { net: 'Netz', zon: 'Solar', huis: 'Haus', zonvoorspelling: 'Solarprognose' },
      brHerk: { eigen: 'eigene Messung', berekend: 'von Batterijplan berechnet' }, brKw: { actueel: 'aktuell', 'niet-actueel': 'nicht aktuell', ontbreekt: 'fehlt' },
      brNoot: 'Eigene Messung: Batterijplan liest den Sensor, den du gewählt hast. Berechnet: das Haus wird nicht gemessen, sondern Netz + Solar − Batterie − Ladestation.' }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(v) { var n = Number(v); return isFinite(n) && v !== null && v !== '' ? n : null; }
  // A card is drawn again when a state changes (every ~10 s). On a phone (touch scrolling) a redraw that replaces the elements under the finger, or that sets the scroll
  // position again, makes the screen jump. So bewaarRoot makes every redraw of a card change only what really differs: the new HTML is compared with what is on the screen
  // and only the changed text, attributes and elements are touched (nothing changed = nothing touched). Elements that carry an event listener are kept as they are
  // when they did not change, so their listeners stay and are not added twice. The scroll positions of the window around the card (also through slots), of lists in
  // the card and the focus with typed text and cursor are kept too, and a scroll position is only set when it really moved.
  var BP_RONDE = { nodes: [], plan: false };
  function bpHoud(n) {
    var all = [n].concat(n.querySelectorAll ? Array.prototype.slice.call(n.querySelectorAll('*')) : []);
    all.forEach(function (x) { x.__hbpRonde = true; BP_RONDE.nodes.push(x); });
    if (!BP_RONDE.plan) { BP_RONDE.plan = true; Promise.resolve().then(function () { BP_RONDE.nodes.forEach(function (x) { x.__hbpRonde = false; }); BP_RONDE.nodes = []; BP_RONDE.plan = false; }); }
  }
  function bpAttrs(a, b, actief) {
    var i, x;
    for (i = b.attributes.length - 1; i >= 0; i--) { x = b.attributes[i]; if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); }
    for (i = a.attributes.length - 1; i >= 0; i--) { x = a.attributes[i]; if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(a.nodeName) && a !== actief) {  // the shown value follows the new HTML, except in the field the user is typing in
      if (a.value !== b.value) a.value = b.value;
      if ('checked' in a && a.checked !== b.checked) a.checked = b.checked;
    }
  }
  function bpSync(oud, nieuw, actief) {
    var nn = Array.prototype.slice.call(nieuw.childNodes), i, a, b;
    for (i = 0; i < nn.length; i++) {
      a = oud.childNodes[i]; b = nn[i];
      if (!a) { oud.appendChild(b); continue; }
      if (a.nodeType !== b.nodeType || (a.nodeType === 1 && (a.nodeName !== b.nodeName || a.namespaceURI !== b.namespaceURI))) { oud.replaceChild(b, a); continue; }
      if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; continue; }
      if (a.hasAttribute('data-dyn') && b.hasAttribute('data-dyn')) continue;  // state that a script keeps on the page (the line and the box of the hover): a redraw leaves it
      if (a.__hbpL) {  // an element with listeners: kept when it is the same, otherwise built again (the redraw wires it again)
        if (a.outerHTML === b.outerHTML) bpHoud(a); else oud.replaceChild(b, a);
        continue;
      }
      bpAttrs(a, b, actief);
      bpSync(a, b, actief);
    }
    while (oud.childNodes.length > nn.length) oud.removeChild(oud.lastChild);
  }
  // (1.2.0, 23-12-2026) a card of Home Assistant in the colours of Batterijplan; without those (light theme, or follow Home Assistant) exactly the colours ha-card gives itself. It goes before the style of the card, so a card can still differ
  var HAKAART = '<style>ha-card{background:var(--hbp-kaart,var(--ha-card-background,var(--card-background-color,#fff)));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:var(--ha-card-border-color,var(--hbp-lijn,var(--divider-color,#e0e0e0)))}</style>';
  function bewaarRoot(root) {
    if (!root || root.__bewaard) return root;
    var d = null, p = Object.getPrototypeOf(root), plain = '';
    while (p && !d) { d = Object.getOwnPropertyDescriptor(p, 'innerHTML'); p = Object.getPrototypeOf(p); }
    var zet = d && d.set ? function (v) { d.set.call(root, v); } : function (v) { plain = v; }, haal = d && d.get ? function () { return d.get.call(root); } : function () { return plain; };
    var kan = function () { try { return typeof document !== 'undefined' && root.nodeType === 11 && root.childNodes && root.childNodes.length > 0 && 'content' in document.createElement('template'); } catch (e) { return false; } };
    var op = function (n) { return n.assignedSlot || n.parentElement || (n.getRootNode && n.getRootNode() && n.getRootNode().host) || null; };  // up the tree as drawn, also through slots
    var vang = function () {
      var st = { sc: [], inner: [], foc: null }, n = root.host, i, els, a;
      while (n) { if (n.scrollTop > 0 || n.scrollLeft > 0) st.sc.push([n, n.scrollTop, n.scrollLeft]); n = op(n); }
      var se = typeof document !== 'undefined' && document.scrollingElement; if (se && (se.scrollTop > 0 || se.scrollLeft > 0)) st.sc.push([se, se.scrollTop, se.scrollLeft]);
      els = root.querySelectorAll ? root.querySelectorAll('*') : [];
      for (i = 0; i < els.length; i++) if (els[i].scrollTop > 0 || els[i].scrollLeft > 0) st.inner.push([i, els[i].tagName, els[i].scrollTop, els[i].scrollLeft]);
      a = root.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) {
        var fl = root.querySelectorAll('input,textarea,select');
        for (i = 0; i < fl.length; i++) if (fl[i] === a) st.foc = { i: i, k: sleutel(a), v: a.value, s: a.selectionStart, e: a.selectionEnd, rng: a.type === 'range' };
      }
      return st;
    };
    var sleutel = function (x) { if (!x.getAttribute) return ''; return ['data-c', 'data-a', 'data-n', 'data-q', 'data-ti', 'data-ni', 'data-i', 'data-vulin', 'data-num', 'data-f', 'data-ent', 'data-r', 'data-px', 'data-tx', 'data-zoek'].map(function (n) { return x.getAttribute(n) || ''; }).join('|').replace(/^\|+$/, ''); };  // which field it is
    var zetBack = function (st) {
      st.sc.forEach(function (x) { if (x[0].scrollTop !== x[1]) x[0].scrollTop = x[1]; if (x[0].scrollLeft !== x[2]) x[0].scrollLeft = x[2]; });  // only when it really moved: a scroll that is still going on is not interrupted
      var els = root.querySelectorAll ? root.querySelectorAll('*') : [];
      st.inner.forEach(function (x) { var e = els[x[0]]; if (e && e.tagName === x[1]) { if (e.scrollTop !== x[2]) e.scrollTop = x[2]; if (e.scrollLeft !== x[3]) e.scrollLeft = x[3]; } });
    };
    Object.defineProperty(root, 'innerHTML', { configurable: true, get: haal, set: function (v) {
      var st = vang(), s = String(v); if (s.indexOf('<ha-card') >= 0 && s.indexOf(HAKAART) < 0) s = HAKAART + s;
      if (kan()) { var tpl = document.createElement('template'); tpl.innerHTML = s; bpSync(root, tpl.content, root.activeElement); } else zet(s);
      zetBack(st);
      if (st.foc) {
        var fl = root.querySelectorAll('input,textarea,select'), e = fl[st.foc.i], act = root.activeElement;
        if (st.foc.k && (!e || sleutel(e) !== st.foc.k)) {  // (23-12-2026) fields were added or left out above it: the typed text goes with its own field, never into another one
          e = Array.prototype.filter.call(fl, function (x) { return sleutel(x) === st.foc.k; })[0];
          if (act && act !== e && act.tagName === 'INPUT') act.value = act.getAttribute('value') || '';
        }
        if (e && e !== root.activeElement) { try { e.focus({ preventScroll: true }); if (!st.foc.rng && e.value !== st.foc.v) e.value = st.foc.v; if (st.foc.s !== null && e.setSelectionRange) e.setSelectionRange(st.foc.s, st.foc.e); } catch (err) { /* a field type without a cursor */ } }
      }
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { zetBack(st); });  // once more after the browser has laid the new content out
    } });
    root.__bewaard = true;
    return root;
  }
  function taalVan(h, c) { var l = (c && c.taal) || String((h && ((h.locale && h.locale.language) || h.language)) || 'nl').slice(0, 2); return TXT[l] ? l : 'nl'; }
  function licht(h) { return !!(h && h.themes && h.themes.darkMode === false); }
  function eenvoudigeTekst(s) { return String(s).split('\n\n').map(function (par) { var lijst = par.split('\n'); if (lijst[0].charAt(0) === '-') return '<ul>' + lijst.map(function (r) { return '<li>' + md(r.replace(/^-\s*/, '')) + '</li>'; }).join('') + '</ul>'; return '<p>' + lijst.map(md).join('<br>') + '</p>'; }).join(''); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  function uitlegTekst(tekst) { return String(tekst || '').replace(/\n{3,}/g, '\n\n').trim(); }
  // (24-12-2026) a window closes only when you press AND let go next to it: whoever selects text in it and lets the mouse go beside it keeps the window. The browser gives that click to the dark
  // layer, so what was pressed and where it was let go is remembered here. A click without a press (a script, a screen reader) counts as before.
  var DRUK = { neer: null, op: null };
  if (window.addEventListener) {
    window.addEventListener('pointerdown', function (e) { DRUK.neer = e.composedPath()[0]; DRUK.op = null; }, true);
    window.addEventListener('pointerup', function (e) { DRUK.op = e.composedPath()[0]; }, true);
  }
  function naast(e, laag) { return e.target === laag && (!e.detail || !DRUK.neer || (DRUK.neer === laag && DRUK.op === laag)); }
  function tikbaar(laag) { if (laag) laag.onclick = function () {}; }  // an iPhone gives a tap only to an element that listens itself, not when its root listens
  function infoVenster(root, t, titel, tekst, h) {  // the explanation window of the house style (Back, Esc, click outside)
    var sc = document.createElement('div'); sc.setAttribute('data-infovenster', '1');
    sc.setAttribute('style', 'position:fixed;inset:0;z-index:' + Z_POP + ';background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;' + RAND);
    sc.innerHTML = '<style>' + TIK + '</style><div style="width:100%;max-width:560px;max-height:min(85vh,calc(100% - 30px));overflow:auto;border-radius:12px;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));box-shadow:0 8px 30px rgba(0,0,0,.5);padding:14px 16px;font-size:13px;line-height:1.55;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))"><div class="hbp-kop" style="--bt:14px;--bp:14px;--bz:16px;display:flex;align-items:center;gap:10px;margin-bottom:10px"><span class="terug hbp-tik" style="white-space:nowrap;flex:none;cursor:pointer;color:var(--hbp-accent,var(--primary-color,#03a9f4));font-size:13px;padding:2px 10px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px">‹ ' + esc(t.terug) + '</span><b style="font-size:15px">' + esc(titel) + '</b></div><div>' + eenvoudigeTekst(uitlegTekst(tekst, String((t || {}).loc || taalVan(h)).slice(0, 2), h)) + '</div></div>';
    var dicht = function () { sc.remove(); document.removeEventListener('keydown', k); }, k = function (e) { if (e.key === 'Escape') dicht(); };
    sc.addEventListener('click', function (e) { if (naast(e, sc) || e.target.classList.contains('terug')) dicht(); });
    document.addEventListener('keydown', k); document.body.appendChild(sc);  // on the body, above the window it was opened from
    return sc;
  }
  // (22-12-2026) an iPhone zooms in on a field with letters below 16 px: with a finger every field to type or choose in is 16 px, also where the size stands with the field itself
  var VELD16 = '@media (pointer:coarse){input,select,textarea{font-size:16px!important}}';
  // (23-12-2026) a window stays clear of the edges a phone keeps for itself: the clock and the camera at the top, the line at the bottom, the sides when it is turned. The dark layer gets a see-through border
  // as wide as that edge: what scrolls is cut off there (nothing shows behind the clock), a tap on it is still a tap next to the window, and on a computer the border is 0, so nothing changes there.
  var RAND = 'border-style:solid;border-color:transparent;border-width:' + ['top', 'right', 'bottom', 'left'].map(function (k) { return 'var(--safe-area-inset-' + k + ',env(safe-area-inset-' + k + ',0px))'; }).join(' ');
  var RAND_O = 'var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))', RAND_LR = 'var(--safe-area-inset-left,env(safe-area-inset-left,0px)) - var(--safe-area-inset-right,env(safe-area-inset-right,0px))';  // for what floats at the bottom
  // with a finger: Back and the cross can be tapped on 44 x 44 px (.hbp-tik; they do not look bigger), and a header that used to scroll away stays in view (.hbp-kop). --bt: the inner edge at the top of what scrolls,
  // --bp and --bz: the inner edge of the window itself. Not with a mouse.
  var TIK = '@media (pointer:coarse){.hbp-tik{position:relative}.hbp-tik::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}' +
    '.hbp-balk{min-height:44px}.hbp-kop{position:sticky;top:calc(-1*var(--bt,0px));z-index:6;display:flex;align-items:center;min-height:48px;box-sizing:border-box;margin-top:calc(-1*var(--bp,0px));margin-left:calc(-1*var(--bz,0px));margin-right:calc(-1*var(--bz,0px));padding:0 var(--bz,0px);background:inherit;border-radius:16px 16px 0 0}}';
  // (1.2.0, P and R) the question before a button changes something, in a window of Batterijplan itself (never one of the browser): only what really changes, from old to new. Cancel is the
  // standard: it has the focus, and Esc, the cross and a tap next to the window are Cancel too. v: {L, licht, kop, tekst: [lines], rijen: function () -> [text], ja, rood, klaar: function (yes)}; without ``ja``
  // it only tells something. Gives {ververs, dicht}.
  function vraagVenster(v) {
    var L = v.L, sc = document.createElement('div'), R = sc.attachShadow({ mode: 'open' }), t0 = Date.now(), uit = false, sluit = L('Annuleren', 'Cancel', 'Abbrechen');
    sc.setAttribute('data-vraagvenster', '1'); sc.setAttribute('data-infovenster', 'vraag'); sc.setAttribute('style', 'position:fixed;inset:0;z-index:' + Z_POP);
    var lijst = function () { var r = v.rijen ? v.rijen() : null; return !r ? '' : r.length ? '<div class="u">' + esc(L('Dit verandert:', 'This changes:', 'Das ändert sich:')) + '</div><ul>' + r.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<div class="u">' + esc(L('Er verandert niets.', 'Nothing changes.', 'Es ändert sich nichts.')) + '</div>'; };
    R.innerHTML = '<style>' + VELD16 + TIK + '*{box-sizing:border-box}.bg{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;' + RAND + ';font:14px/1.5 var(--paper-font-body1_-_font-family,Roboto,system-ui,-apple-system,"Segoe UI",sans-serif);color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));color-scheme:dark}.bg.licht{color-scheme:light}' +
      '.vk{display:flex;flex-direction:column;width:100%;max-width:480px;max-height:calc(100vh - 32px);max-height:min(100%,calc(100dvh - 32px));border-radius:16px;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border:1px solid ' + (v.rood ? '#ef5350' : '#ff9800') + ';box-shadow:0 10px 40px rgba(0,0,0,.5);padding:14px 16px 16px;overflow-wrap:anywhere}.kp{display:flex;align-items:flex-start;gap:10px}.kp b{flex:1;font-size:16px;line-height:1.35}' +
      '.in{overflow:auto;margin:8px 0 0;min-height:0}.in p{margin:0 0 8px}.u{font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}ul{margin:4px 0 8px;padding:0 0 0 18px}li{margin:3px 0}.kn{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:12px}button{font:inherit;cursor:pointer;color:inherit;background:transparent;min-height:40px;padding:8px 16px;border-radius:999px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.4)))}' +
      '.kp button{min-height:32px;padding:4px 8px;border:0;font-size:18px;line-height:1;margin:-4px -4px 0 0}.ja{border-color:' + (v.rood ? '#ef5350' : '#ff9800') + '}button[disabled]{opacity:.5;cursor:default}button:focus-visible,.in:focus-visible{outline:2px solid var(--hbp-accent,var(--primary-color,#03a9f4));outline-offset:2px}</style>' +
      '<div class="bg' + (v.licht ? ' licht' : '') + '"><div class="vk" role="' + (v.ja ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="kop" aria-describedby="in"><div class="kp"><b id="kop">' + esc(v.kop) + '</b><button class="hbp-tik" data-v="nee" aria-label="' + esc(L('Sluiten', 'Close', 'Schließen')) + '">✕</button></div>' +
      '<div class="in" id="in" tabindex="-1">' + (v.tekst || []).filter(Boolean).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<div data-lijst="1"></div></div><div class="kn"><button class="nee" data-v="nee">' + esc(v.ja ? sluit : L('Sluiten', 'Close', 'Schließen')) + '</button>' + (v.ja ? '<button class="ja" data-v="ja">' + esc(v.ja) + '</button>' : '') + '</div></div></div>';
    var vak = R.querySelector('[data-lijst]'), ja = R.querySelector('.ja'), inh = R.querySelector('.in');
    var ververs = function () { var h = lijst(); if (vak.__h === h) return; vak.__h = h; vak.innerHTML = h; if (ja && v.rijen) ja.disabled = !vak.querySelector('li') && !v.altijd; };  // the values can still change while the question is on the screen
    var dicht = function (goed) { if (uit) return; uit = true; document.removeEventListener('keydown', k, true); sc.remove(); v.klaar(goed); };
    var k = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); dicht(false); return; }
      if (e.key !== 'Tab') return; e.preventDefault(); e.stopImmediatePropagation();
      var b = Array.prototype.filter.call(R.querySelectorAll('button,.in'), function (x) { return !x.disabled && (x !== inh || inh.scrollHeight > inh.clientHeight + 1); }), i = b.indexOf(R.activeElement); if (i < 0) i = e.shiftKey ? 0 : -1;
      b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    };
    tikbaar(R.querySelector('.bg'));
    R.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) { if (e.target.classList.contains('bg') && naast(e, e.target)) dicht(false); return; }
      if (b.disabled || (b.dataset.v === 'ja' && e.detail > 0 && Date.now() - t0 < 400)) return;  // the second tap of a double tap on the button behind it is no Yes
      dicht(b.dataset.v === 'ja');
    });
    ververs(); document.addEventListener('keydown', k, true); document.body.appendChild(sc); R.querySelector('.nee').focus({ preventScroll: true });
    return { ververs: ververs, dicht: dicht };
  }
  function checkTekst(L) {  // what Controleer mijn installatie says per part: [text, the row of the settings where it is solved]
      var NAAM = { p1: L('P1-meter', 'P1 meter', 'P1-Zähler'), prijs: L('Prijsbron en contract', 'Price source and contract', 'Preisquelle und Vertrag'), zon: L('Zonvoorspelling', 'Solar forecast', 'Solarprognose'), batterij: L('Batterij', 'Battery', 'Batterie') };
      var KLEUR = { groen: ['#66bb6a', L('In orde', 'OK', 'In Ordnung')], oranje: ['#ff9800', L('Aandacht', 'Attention', 'Achtung')], rood: ['var(--error-color,#db4437)', L('Werkt niet', 'Not working', 'Funktioniert nicht')], grijs: ['var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))', L('Niet ingesteld (keuze)', 'Not set up (your choice)', 'Nicht eingerichtet (deine Wahl)')] };
      var TEKST = {
        'p1:ok': [L('De netmeting komt binnen.', 'The grid reading is coming in.', 'Die Netzmessung kommt an.'), ''],
        'p1:geen_sensor': [L('Er is geen sensor voor de netmeter.', 'There is no sensor for the grid meter.', 'Es gibt keinen Sensor für den Netzzähler.'), 'm_net'],
        'p1:geen_meting': [L('De netmeter geeft nu geen waarde.', 'The grid meter gives no value now.', 'Der Netzzähler liefert gerade keinen Wert.'), 'm_net'],
        'prijs:ok': [L('De prijzen en het contract zijn compleet.', 'Prices and contract are complete.', 'Preise und Vertrag sind vollständig.'), ''],
        'prijs:geen_prijzen': [L('Batterijplan heeft geen prijzen.', 'Batterijplan has no prices.', 'Batterijplan hat keine Preise.'), 'c_bron'],
        'zon:niet_ingesteld': [L('Geen zonnepanelen ingesteld: Batterijplan rekent zonder.', 'No solar panels set up: Batterijplan calculates without them.', 'Keine Solaranlage eingerichtet: Batterijplan rechnet ohne.'), ''],
        'zon:ok': [L('Er is een zonvoorspelling.', 'There is a solar forecast.', 'Es gibt eine Solarprognose.'), ''],
        'zon:geen_voorspelling': [L('Geen zonvoorspelling: Batterijplan rekent zonder.', 'No solar forecast: Batterijplan calculates without it.', 'Keine Solarprognose: Batterijplan rechnet ohne.'), 'm_voorspel'],
        'batterij:ok': [L('Uitlezen en sturen kan.', 'Reading and steering are possible.', 'Auslesen und Steuern sind möglich.'), ''],
        'batterij:geen_batterij': [L('Batterijplan vindt geen batterij.', 'Batterijplan finds no battery.', 'Batterijplan findet keine Batterie.'), 'b_sturen'],
        'batterij:niet_leesbaar': [L('De laadstand of het vermogen is niet te lezen.', 'The level or the power cannot be read.', 'Ladestand oder Leistung sind nicht lesbar.'), 'b_sturen']
      };
      return { naam: NAAM, kleur: KLEUR, tekst: TEKST };
  }
  var OWN_SETTING = /^(number|switch|select|text|date)\.batterijplan_[a-z0-9_]+$/;  // the only entities this card may change
  // A date is typed and shown the European way (NL 10-12-2026, DE 10.12.2026, EN 10/12/2026); inside it stays YYYY-MM-DD, as the setting has always been.
  function datumFmt(lg) { return lg === 'de' ? { sep: '.', ex: 'TT.MM.JJJJ' } : lg === 'en' ? { sep: '/', ex: 'DD/MM/YYYY' } : { sep: '-', ex: 'DD-MM-JJJJ' }; }
  function isoNaarEu(iso, lg) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? m[3] + datumFmt(lg).sep + m[2] + datumFmt(lg).sep + m[1] : String(iso || ''); }
  // (22-11-2026) amounts per kWh (unit EUR/kWh) are shown in ct/kWh with two decimals (11,16 ct/kWh, 2,00 ct/kWh): the value of the setting stays in EUR with its full precision (0,11161 stays 0,11161
  // until it is changed), the plus and minus steps are 0,01 ct (0,0001 EUR), and a typed number is in ct/kWh. One way for every amount in the settings.
  function ctAttr(a) { return !!a && a.unit_of_measurement === 'EUR/kWh'; }
  // GETAL-START (23-12-2026) what is typed in a number field: one check for every number field of Batterijplan. The limits and the unit come from the setting itself; nothing is converted by itself: what looks like
  // another unit becomes a question. a: the attributes of the setting; o: {L, loc, k: the short name of the setting, ct: the field shows cents while the setting keeps euros}. leesGetal gives {v: value for the setting}, or
  // {leeg}, or {fout: what may be filled in, vraag: "Do you mean ...?", doel: value for the setting after Yes, ja: text of Yes, zo: value when it was meant as typed, nee: text of that button}.
  function getalSoort(a, o) {
    a = a || {}; var L = o.L, u = String(a.unit_of_measurement || ''), f = o.ct ? 100 : 1, g = function (x) { return x === undefined || x === null || x === '' || !isFinite(Number(x)) ? null : +(Number(x) * f).toFixed(6); };
    var T = { jaar: L('jaar', 'years', 'Jahre'), cycli: L('cycli', 'cycles', 'Zyklen'), h: L('uur', 'h', 'Uhr'), ct: 'ct/kWh', EUR: '€', 'EUR/kWh': o.ct ? 'ct/kWh' : '€', 'EUR/kW/jaar': '€' };
    return { f: f, min: g(a.min), max: g(a.max), st: (Number(a.step) || 1) * f, bron: u, u: Object.prototype.hasOwnProperty.call(T, u) ? T[u] : u };
  }
  function getalUit(tekst, heel, en) {  // "7,7", "7.7", "2.500" (whole numbers: thousands), "1.234,5", "7,7 kWp", "€ 0,25", "8:00" -> {n, u: what stands behind it, euro}; null: this is no number
    var m = /^(€|eur|euro)?([-+]?)(\d[\d.,]*|[.,]\d+)(.*)$/i.exec(String(tekst).replace(/[\s\u00a0\u202f']/g, '').replace(/[−–]/g, '-')); if (!m) return null;
    var n = m[3], d = en ? ',' : '.', p = n.lastIndexOf('.'), k = n.lastIndexOf(','), groep = function (x) { return x.slice(1).every(function (q) { return q.length === 3; }) && x[0].length > 0 && x[0].length <= 3; }, x, c;
    if (p >= 0 && k >= 0) { c = p > k ? '.' : ','; x = n.split(c); if (x.length > 2 || !groep(x[0].split(c === '.' ? ',' : '.'))) return null; n = x[0].replace(/[.,]/g, '') + '.' + x[1]; }
    else if (p >= 0 || k >= 0) { c = p >= 0 ? '.' : ','; x = n.split(c); if (x.length > 2 ? !groep(x) : false) return null; n = x.length > 2 || (c === d && (en || heel) && groep(x) && x[0] !== '0') ? x.join('') : x.join('.'); }
    n = Number(m[2] + n); return isFinite(n) ? { n: n, u: m[4].toLowerCase(), euro: !!m[1] } : null;
  }
  function leesGetal(tekst, a, o) {
    var L = o.L, S = getalSoort(a, o), en = o.loc.slice(0, 2) === 'en', t = function (v) { return Number(v).toLocaleString(o.loc, { maximumFractionDigits: 3 }); }, met = function (v) { return S.u === '€' ? '€ ' + t(v) : t(v) + (S.u ? ' ' + S.u : ''); };
    var grens = S.min === null || S.max === null ? L('Vul een getal in.', 'Enter a number.', 'Gib eine Zahl ein.') : S.bron === 'h' ? L('Vul een heel uur in van ', 'Enter a whole hour from ', 'Gib eine volle Stunde von ') + S.min + L(' tot ', ' to ', ' bis ') + S.max + L('.', '.', ' ein.')
      : L('Vul een getal in van ', 'Enter a number from ', 'Gib eine Zahl von ') + (S.u === '€' ? '€ ' : '') + t(S.min) + L(' tot ', ' to ', ' bis ') + met(S.max) + L('.', '.', ' ein.');
    if (!String(tekst === null || tekst === undefined ? '' : tekst).trim()) return { leeg: true, fout: grens };
    var klein = (/^k(Wp|Wh|W)$/.exec(S.bron) || [])[1] || '', q = getalUit(tekst, S.st >= 1, en), v, past = function (x) { return (S.min === null || x >= S.min - 1e-9) && (S.max === null || x <= S.max + 1e-9); }; if (!q) return { fout: grens };
    if (klein && q.u === klein.toLowerCase()) q = getalUit(tekst, true, en);
    v = q.n;
    var uit = function (w, alt, mag) {  // the question: w in the unit of the field, alt: what was typed in the other unit; mag: it can also be right as it stands
      var r = { fout: mag ? '' : grens, doel: +(w / S.f).toFixed(6), vraag: L('Bedoel je ', 'Do you mean ', 'Meinst du ') + met(w) + ' (' + alt + ')?', ja: L('Ja, ', 'Yes, ', 'Ja, ') + met(w) }; if (mag) { r.zo = +(v / S.f).toFixed(6); r.nee = L('Nee, ', 'No, ', 'Nein, ') + met(v); } return r;
    };
    var eigen = ['', S.u.toLowerCase(), S.bron.toLowerCase()].concat(S.u === 'ct/kWh' ? ['ct', 'cent', 'c'] : S.u === '€' ? ['euro', 'eur', '€', '/kwh', '€/kwh', 'euro/kwh'] : S.bron === 'h' ? [':00', 'u', 'uur', 'uhr'] : S.bron === 'kWp' ? ['kw'] : []);
    if (S.u === 'ct/kWh' && (q.euro || /^(€|eur|euro)(\/kwh)?$/.test(q.u))) return past(v * 100) ? uit(v * 100, '€ ' + t(v), false) : { fout: grens };
    if (S.bron === 'EUR/kWh' && !o.ct && /^(ct|cent)(\/kwh)?$/.test(q.u)) return past(v / 100) ? uit(v / 100, t(v) + ' ct', false) : { fout: grens };
    if (klein && q.u === klein.toLowerCase()) return past(v / 1000) ? uit(v / 1000, t(v) + ' ' + klein, false) : { fout: grens };
    if (S.bron === 'W' && q.u === 'kw') return past(v * 1000) ? uit(v * 1000, t(v) + ' kW', false) : { fout: grens };
    if (eigen.indexOf(q.u) < 0 || (S.bron === 'h' && v % 1)) return { fout: grens };
    if (!past(v)) {
      if (klein && S.max <= 100 && v > S.max && past(v / 1000) && v / 1000 >= (/^(zon_kwp|marge)$/.test(o.k || '') ? 0.1 : 0.5)) return uit(v / 1000, t(v) + ' ' + klein, false);  // 7700 with kWp: that is Wp
      if (S.bron === 'W' && S.max >= 1000 && v > 0 && v < S.min && past(v * 1000)) return uit(v * 1000, t(v) + ' kW', false);
      if (S.bron === 'EUR/kWh' && !o.ct && v > S.max && past(v / 100)) return uit(v / 100, t(v) + ' ct', false);  // 25 in a field in euros: cents
      return { fout: grens };
    }
    // possible as it stands, but hardly what was meant: ask, with both answers
    if (S.bron === 'W' && S.max >= 1000 && v > 0 && past(v * 1000) && (/_max_(ont)?laden_w$/.test(o.k || '') ? v < 50 : v % 1 !== 0)) return uit(v * 1000, t(v) + ' kW', true);
    if (S.u === 'ct/kWh' && past(v * 100) && (/^(prijs_(vast|dag|nacht)|terugleverprijs_vast|teruglever_vast|teruglever_maandindex|energiebelasting)$/.test(o.k || '') ? v > 0 && v < 1 : Math.abs(v) >= 0.01 && Math.abs(v) < 0.1)) return uit(v * 100, '€ ' + t(v), true);
    return { v: +(v / S.f).toFixed(6) };
  }
  var GETAL_CSS = '.eh{font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));white-space:nowrap}input.fout{border-color:#ef5350!important;box-shadow:0 0 0 1px #ef5350}.nfout{width:0;min-width:100%;box-sizing:border-box;border-left:3px solid #ef5350;padding:4px 0 4px 10px;margin:6px 0 4px;font-size:13px;line-height:1.4;text-align:left;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.nfout .btns{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.nfout button{font:inherit;font-size:13px;min-height:36px;padding:5px 12px;border-radius:999px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.4)));background:transparent;color:inherit;cursor:pointer}.nfout button.ja{border-color:#0e7490;background:#0e7490;color:#fff}';
  // what stands below a field with such a number: the sentence, the question and the buttons. knop(what, text, class, value): 'ja' takes the value over, 'zelf' goes back to the field, 'laat' leaves the setting as it is
  function getalFout(r, L, knop) {
    return '<div class="nfout" data-numfout="1" role="alert"><div>' + esc([r.fout, r.vraag].filter(Boolean).join(' ')) + '</div><div class="btns">' + (r.doel !== undefined ? knop('ja', r.ja, 'ja', r.doel) : '') + (r.zo !== undefined ? knop('ja', r.nee, '', r.zo) : '') +
      (r.doel !== undefined ? knop('zelf', L('Zelf aanpassen', 'Change it myself', 'Selbst ändern'), '') : '') + knop('laat', L('Niet wijzigen', 'Leave as it was', 'Nicht ändern'), '') + '</div></div>';
  }
  // TYP (23-12-2026) what is being typed is never lost. On an iPhone a tap on Back, on the cross or next to the window does not leave the field first, so nothing would be stored. The card that has an open field
  // puts it here: {el, klaar: processes it, false = it is not right and the field stays open, eigen(path): a tap on what belongs to the field}. A tap anywhere else is only passed on after klaar(); after false it is not.
  var TYP = { veld: null, wijst: false, tm: null };
  function typTop(el) {  // the window (a child of the page) or, on the dashboard, the outermost card of Batterijplan around a field
    var n = el, top = null; while (n) { if (n.nodeType === 1 && n.parentNode === document.body && !/^home-assistant$/i.test(n.tagName)) return n; if (n.nodeType === 1 && /^BATTERIJPLAN/.test(n.tagName)) top = n; n = n.parentNode || n.host || null; }
    return top;
  }
  function typKlaar() { var v = TYP.veld; if (!v) return true; if (!v.el.isConnected) { TYP.veld = null; return true; } return v.klaar() !== false; }
  if (typeof window !== 'undefined' && window.addEventListener) {
    var los = function (ms) { clearTimeout(TYP.tm); TYP.tm = setTimeout(function () { var v = TYP.veld, r; TYP.wijst = false; if (!v || !v.el.isConnected) return; r = v.el.getRootNode(); if (r.activeElement !== v.el) typKlaar(); }, ms); };
    window.addEventListener('pointerdown', function () { if (!TYP.veld) return; TYP.wijst = true; los(3000); }, true);  // a field is open: until the tap is over nothing moves on the screen, else the finger lets go above another button
    ['pointerup', 'pointercancel'].forEach(function (n) { window.addEventListener(n, function () { if (TYP.wijst) los(400); }, true); });
    window.addEventListener('click', function (e) {
      clearTimeout(TYP.tm); TYP.wijst = false; var v = TYP.veld, pad = v && e.composedPath ? e.composedPath() : [], top; if (!v) return;
      if (!v.el.isConnected) { TYP.veld = null; return; }
      if (pad.indexOf(v.el) >= 0 || (v.eigen && v.eigen(pad))) return;
      top = typTop(v.el); if (typKlaar() || pad.indexOf(top) < 0) return;
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
  }
  // DIENST (23-12-2026) every change of Batterijplan goes through bpRoep: when Home Assistant refuses it, or the connection is gone, the app says so, also when the window is closed already.
  function bpNaam(h, x) { var s = ((h || {}).states || {})[(x || {}).entity_id]; return s ? String((s.attributes || {}).friendly_name || '').replace(/^Batterijplan /, '') : ''; }
  function bpWeg() { if (typeof document === 'undefined' || !document.querySelectorAll) return; var x = document.querySelectorAll('[data-hbpmelding]'); for (var i = 0; i < x.length; i++) x[i].remove(); }
  function bpZeg(h, c, namen, e, hoog) {  // the notice on the page itself. e: what Home Assistant said; e.geen: there was no connection, nothing was sent; e.stil: no answer yet
    if (typeof document === 'undefined' || !document.body || !document.body.appendChild) return; var vorig = document.querySelector && document.querySelector('[data-hbpmelding]'); if (vorig && Date.now() - vorig.__t < 1500) namen = (vorig.__n || []).concat(namen || []); bpWeg(); e = e === undefined || e === null ? {} : e;
    var lg = taalVan(h, c), L = function (nl, en, de) { return lg === 'en' ? en : lg === 'de' ? de : nl; }, weg = e === 1 || e === 3 || e.code === 1 || e.code === 3 || e.code === 'connection_lost', n = (namen || []).filter(Boolean).filter(function (x, i, l) { return l.indexOf(x) === i; }), m = typeof e === 'string' ? e : String(e.message || (e.body && e.body.message) || '');
    var wie = n.slice(0, 3).join(', ') + (n.length > 3 ? L(' en nog ', ' and ', ' und noch ') + (n.length - 3) + L('', ' more', '') : ''), sc = document.createElement('div'), tx = document.createElement('span'), k = document.createElement('button');
    var kop = e.stil || weg ? L('Niet zeker of dit is gewijzigd', 'Not sure whether this was changed', 'Nicht sicher, ob das geändert wurde') : L('Niet gewijzigd', 'Not changed', 'Nicht geändert');
    tx.textContent = kop + (wie ? ': ' + wie : '') + '. ' + (e.geen ? L('Er is geen verbinding met Home Assistant. Probeer het opnieuw als de verbinding er weer is.', 'There is no connection with Home Assistant. Try again when the connection is back.', 'Es gibt keine Verbindung zu Home Assistant. Versuche es erneut, wenn die Verbindung wieder da ist.')
      : weg ? L('De verbinding met Home Assistant viel weg. Kijk het na als de verbinding er weer is.', 'The connection with Home Assistant was lost. Check it when the connection is back.', 'Die Verbindung zu Home Assistant ist abgebrochen. Prüfe es, wenn die Verbindung wieder da ist.')
      : e.stil ? L('Home Assistant geeft nog geen antwoord.', 'Home Assistant has not answered yet.', 'Home Assistant hat noch nicht geantwortet.')
      : L('Home Assistant heeft dit geweigerd', 'Home Assistant refused this', 'Home Assistant hat das abgelehnt') + (m ? ': ' + m.replace(/\.$/, '') : '') + '.');
    sc.setAttribute('data-hbpmelding', '1'); sc.setAttribute('role', 'alert'); sc.setAttribute('style', 'position:fixed;left:50%;bottom:calc(' + (hoog ? 84 : 12) + 'px + ' + RAND_O + ');transform:translateX(-50%);z-index:' + (Z_POP + 10) + ';display:flex;align-items:center;gap:10px;width:max-content;max-width:min(600px,calc(100vw - 20px - ' + RAND_LR + '));box-sizing:border-box;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border:1.5px solid #ef5350;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.4);padding:8px 6px 8px 16px;font:13px/1.45 var(--paper-font-body1_-_font-family,Roboto,system-ui,-apple-system,"Segoe UI",sans-serif)');
    tx.setAttribute('style', 'flex:1;min-width:0;overflow-wrap:anywhere'); k.textContent = '✕'; k.setAttribute('aria-label', L('Sluiten', 'Close', 'Schließen')); k.setAttribute('style', 'flex:none;width:44px;height:44px;font:inherit;font-size:16px;border:0;background:none;color:inherit;cursor:pointer');
    k.addEventListener('click', function (ev) { ev.stopPropagation(); sc.remove(); }); sc.appendChild(tx); sc.appendChild(k); sc.__n = namen; sc.__t = Date.now(); document.body.appendChild(sc); setTimeout(function () { sc.remove(); }, 30000);
  }
  // waits for the answers of Home Assistant; klaar({ok, stil, mis: [[number, error]]}). No answer within ten seconds: klaar({stil: true}) first, the real answer still follows. What is no promise counts as done at once.
  function bpUitslag(ps, klaar) {
    var n = 0, mis = [], af = false, laat = false, tm = null, echt = ps.map(function (p, i) { return [p, i]; }).filter(function (x) { return x[0] && x[0].then; }), op = function () { if (++n < echt.length) return; af = true; clearTimeout(tm); klaar({ ok: !mis.length, mis: mis, laat: laat }); };
    if (!echt.length) { klaar({ ok: true, mis: mis }); return; }
    tm = setTimeout(function () { if (af) return; laat = true; klaar({ ok: false, stil: true, mis: mis }); }, BP_WACHT);
    echt.forEach(function (x) { x[0].then(op, function (e) { mis.push([x[1], e]); op(); }); });
  }
  var BP_WACHT = 10000;
  function bpHerstel(R) {  // after a refusal: a list, a date or a slider that still has the focus keeps the refused choice on the screen; back to what the card has drawn
    if (!R || !R.querySelectorAll) return; R.querySelectorAll('select,input').forEach(function (x) {
      if (x === (TYP.veld && TYP.veld.el) || x.type === 'checkbox' || x.type === 'search') return;
      if (x.tagName === 'SELECT') { for (var i = 0; i < x.options.length; i++) if (x.options[i].hasAttribute('selected') && x.selectedIndex !== i) { x.selectedIndex = i; break; } } else if (x.hasAttribute('value') && x.value !== x.getAttribute('value')) x.value = x.getAttribute('value');
    });
  }
  function bpVraag(h, d, s, x) { try { return h.callService(d, s, x); } catch (e) { return Promise.reject(e); } }
  function bpRoep(h, d, s, x, c, mis) {  // one change; c: the configuration of the card (its language); mis: what the card does after a refusal (draw again: the screen shows what is true)
    if (!h) return; if (h.hbpVang) { h.callService(d, s, x); return; }
    if (h.connected === false) { bpZeg(h, c, [bpNaam(h, x)], { geen: true }); if (mis) mis(); return; }
    bpUitslag([bpVraag(h, d, s, x)], function (r) { if (r.ok) { if (r.laat) bpWeg(); return; } bpZeg(h, c, [bpNaam(h, x)], r.stil ? { stil: true } : r.mis[0][1]); if (mis && !r.stil) mis(); });
  }
  var uiL = function (lg) { return function (nl, en, de) { return lg === 'en' ? en : lg === 'de' ? de : nl; }; };
  // calls that were caught first (to ask, or to undo) go out through this one gate: again only the own settings
  var stuurRoep = function (h, c) { var e = String((c[2] || {}).entity_id || ''); if (!OWN_SETTING.test(e) || e.split('.')[0] !== c[0]) return null; return bpVraag(h, c[0], c[1], c[2]); };
  // ---- sensor candidates (the first start and the settings use the same). (1.2.0, Q) The list only shows sensors that really fit the question, at most KIES_MAX, the best on top and
  // the chosen one always first; everything else is found under "Search in all sensors". What Batterijplan does not know for certain is never called a proposal: only when exactly ONE sensor clearly says what is asked.
  // Per kind: eenh/klasse (the right unit), woorden (they decide the order), moet (without this it does not fit), uit (with this it does not fit), zeker (it clearly says what is asked).
  var KIES_MAX = 10;
  var UIT_ALTIJD = /(^|[^a-z])(diag[a-z]*|proef[a-z]*|demo[a-z]*|test[a-z]*)([^a-z]|$)/;  // copies made for a diagnosis, a test or a demo: never the source itself
  var UIT_TOESTEL = /phone|telefoon|tablet|ipad|laptop|watch|handy|pixel|galaxy|toothbrush|tandenborstel|vacuum|stofzuig|staubsaug|robot|mower|maaier|scooter|e-?bike|fiets|fahrrad|camera|kamera|remote|afstandsbed/;  // it charges too, but it is no car
  var KAND = {
    net: { eenh: ['w', 'kw'], klasse: 'power', woorden: ['p1', 'net', 'grid', 'meter', 'smart', 'dsmr', 'homewizard', 'slimme', 'netvermogen', 'active_power'],
      uit: /batter|marstek|venus|accu|forecast|voorspel|prognos|solar|zon|(^|_)pv|omvormer|inverter|wallbox|laad|charger|(^|_)ev(_|$)|max|piek|peak|gemiddeld|average|phase|fase|(^|[^a-z0-9])l[123]([^a-z0-9]|$)|production|productie|teruglever|einspeis|export|import|afname|bezug|consum|verbruik|huis|house|error|limit|setpoint|socket|stekker|plug|hwe-skt|hwe-kwh|(^|[^a-z])plan/,
      zeker: /(^|[^a-z0-9])p1([^a-z0-9]|$)|dsmr|homewizard|slimme[ _]meter|smart[ _]?meter|grid[ _]power|net[ _]?vermogen|netzleistung|stroommeter|stromz(ä|ae)hler|electricity[ _]meter/ },
    zon: { eenh: ['w', 'kw'], klasse: 'power', woorden: ['pv', 'zon', 'zonne', 'solar', 'omvormer', 'inverter', 'goodwe', 'hoymiles', 'sma', 'growatt', 'solis', 'sungrow', 'huawei', 'fronius', 'solaredge', 'enphase'], plus: /total|totaal|gesamt|som|sum/, heel: true,
      uit: /forecast|voorspel|prognos|solcast|batter|marstek|venus|accu|laad|charg|wallbox|(^|_)ev(_|$)|grid|export|import|consum|verbruik|huis|house|error|limit|setpoint|max|piek|peak|gemiddeld|average|phase|fase|mppt|string|surplus|overschot|socket|stekker|plug|(^|[^a-z])plan/, zeker: /./ },
    ev: { eenh: ['w', 'kw'], klasse: 'power', woorden: ['wallbox', 'laad', 'ev', 'charger', 'easee', 'zappi', 'alfen', 'peblar', 'goe', 'evse'],
      uit: /batter|marstek|venus|accu|forecast|voorspel|prognos|solar|zon|(^|_)pv|omvormer|inverter|grid|(^|_)net(_|$)|p1|max|(^|[^a-z])min|piek|peak|gemiddeld|average|error|limit|setpoint|phase|fase|(^|[^a-z])plan|gepland|planned|kosten|cost|price|prijs/, toestel: true,
      zeker: /wallbox|laadpaal|laadvermogen|ladestation|ladeleistung|charger|charging[ _]power|evse|easee|zappi|alfen|peblar|(^|[^a-z])ev([^a-z]|$)/ },
    zon_vandaag: { eenh: ['kwh', 'wh', 'mwh'], vooraf: true, woorden: ['today', 'vandaag', 'heute'], moet: /today|vandaag|heute/, uit: /tomorrow|morgen/, zeker: /./ },
    zon_morgen: { eenh: ['kwh', 'wh', 'mwh'], vooraf: true, woorden: ['tomorrow', 'morgen'], moet: /tomorrow|morgen/, uit: /today|vandaag/, zeker: /./ },
    // 2.x asks for the total power of all batteries: words only, never a proposal
    batterij: { eenh: ['w', 'kw'], klasse: 'power', woorden: ['battery', 'batterij', 'accu', 'batterie'],
      uit: /forecast|voorspel|prognos|solar|zon|(^|_)pv|omvormer|inverter|grid|(^|_)net(_|$)|p1|max|piek|peak|gemiddeld|average|error|limit|setpoint|phase|fase|(^|[^a-z])plan/ }
  };
  var VOORAF = /forecast|solcast|verwacht|voorspel|prognos|predict|estimat|geschat|gesch(ä|ae)tzt|erwartet/;  // a solar forecast says so in its name (or carries its detailed forecast)
  var UIT_VOORAF = /price|prijs|remaining|resterend|verbleib|surplus|overschot|(ü|ue)berschuss|verschil|difference|yesterday|gisteren|gestern|hour|(^|[^a-z])uur|stunde|week|woche|month|maand|monat|peak|piek|(^|[^a-z])(day|dag|tag)[ _]?[0-9]/;  // not the energy of a whole day
  function tokens(t) { return String(t).split(/[^a-z0-9]+/).filter(Boolean); }  // a name as whole words: "Dishwasher Device Power" is not about an EV, "Smart Plug" is not about solar
  function woord(tk, w) { return tk.some(function (x) { return x === w || (w.length >= 4 && x.indexOf(w) === 0); }); }  // a short word (ev, pv, p1, net, sma, zon) must be a whole word; a longer one may be the start of a word (laad = laadpaal)
  function kandidaten(S, soort, huidig, extra) {  // extra: more words that make a sensor more likely (the settings pass the words of the row). lijst = what fits (at most KIES_MAX, the chosen one first), alle = every sensor, voorstel = '' unless Batterijplan is certain
    var k = KAND[soort] || KAND.net, kand = [], ruim = [], alle = [], woorden = k.woorden.concat((extra || []).map(function (w) { return String(w).toLowerCase(); }));
    Object.keys(S).forEach(function (id) {
      if (id.indexOf('sensor.') !== 0 || id.indexOf('sensor.batterijplan') === 0) return;
      var a = (S[id] || {}).attributes || {}, u = String(a.unit_of_measurement || '').toLowerCase(), tekst = (id + ' ' + String(a.friendly_name || '')).toLowerCase(), st = String((S[id] || {}).state), nu = id === huidig;
      var detail = Array.isArray(a.detailedForecast) && a.detailedForecast.length > 0, soortGoed = k.eenh.indexOf(u) >= 0 || (!!k.klasse && a.device_class === k.klasse) || (!!k.vooraf && detail);  // the right unit or kind; a forecast may also be recognised by its detailed forecast
      var leest = st !== 'unavailable' && st !== 'unknown', tk = tokens(tekst), treffers = woorden.reduce(function (n, w) { return n + (woord(tk, w) || (w.indexOf('_') > 0 && id.indexOf(w) >= 0) ? 1 : 0); }, 0);
      var score = Math.min(treffers, 2) * 2 + (k.plus && k.plus.test(tekst) ? 2 : 0) + (detail ? 2 : 0) + (k.zeker && k.zeker.test(tekst) ? 1 : 0) + (isFinite(parseFloat(st)) ? 0.5 : 0) - (soortGoed && leest ? 0 : 1000);
      var rec = { id: id, naam: String(a.friendly_name || id), score: score, v: st + (a.unit_of_measurement ? ' ' + a.unit_of_measurement : ''), nu: nu, detail: detail, heel: !k.heel || k.plus.test(tekst), zeker: !!k.zeker && k.zeker.test(tekst) };
      alle.push(rec);  // (15-12-2026, issue 21; 1.2.0 Q) really every sensor is found by searching, the ones with the right unit first
      if (nu) { kand.push(rec); return; }
      if (!leest || !soortGoed || UIT_ALTIJD.test(tekst) || (k.toestel && UIT_TOESTEL.test(tekst)) || (k.uit && k.uit.test(tekst))) return;
      if (k.vooraf && (!(detail || VOORAF.test(tekst)) || UIT_VOORAF.test(tekst))) return;
      if (k.moet && !k.moet.test(tekst)) { if (k.vooraf) ruim.push(rec); return; }
      if (!k.vooraf && !k.moet && !treffers) return;  // a power sensor needs a word of the question in its name; a price list or a forecast is recognised by what it carries
      kand.push(rec);
    });
    if (ruim.length && !kand.some(function (x) { return !x.nu; })) kand = kand.concat(ruim);  // a forecast that does not say which day it is about, only when none does
    var orde = function (p, q) { return (q.nu ? 1 : 0) - (p.nu ? 1 : 0) || q.score - p.score || p.naam.localeCompare(q.naam); };
    kand.sort(orde); alle.sort(orde);
    var z = kand.filter(function (x) { return x.zeker && !x.nu; }), d = z.filter(function (x) { return x.detail; }), h = z.filter(function (x) { return x.heel; });
    if (k.vooraf && d.length) z = d; else if (k.heel && h.length) z = h;  // the forecast Batterijplan reads per quarter, or the total of all panels, says more than the others
    var vs = !huidig && z.length === 1 ? z[0].id : '';
    if (vs) kand.sort(function (p, q) { return (q.id === vs ? 1 : 0) - (p.id === vs ? 1 : 0); });
    return { lijst: kand.slice(0, KIES_MAX), alle: alle, voorstel: vs, duidelijk: !!vs };
  }
  function kiesZoek(kd, q) { var w = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); return kd.alle.filter(function (x) { return w.every(function (y) { return (x.id + ' ' + x.naam).toLowerCase().indexOf(y) >= 0; }); }); }  // every word must match the name or the id
  function kiesTekst(L) {  // the texts of every sensor list (the settings and the first start)
    return { nietBij: L('Staat de juiste er niet bij?', 'Is the right one not listed?', 'Ist der richtige nicht dabei?'), alle: L('Zoek in alle sensoren', 'Search in all sensors', 'In allen Sensoren suchen'), typ: L('Typ om te zoeken', 'Type to search', 'Tippen zum Suchen'),
      meer: function (n) { return L('Toon meer (nog ' + n + ')', 'Show more (' + n + ' more)', 'Mehr anzeigen (noch ' + n + ')'); }, niets: L('Niets gevonden.', 'Nothing found.', 'Nichts gefunden.'),
      geen: function (soort) {
        if (soort.indexOf('zon_') === 0) return L('Batterijplan vindt geen sensor met een zonvoorspelling.', 'Batterijplan finds no sensor with a solar forecast.', 'Batterijplan findet keinen Sensor mit einer Solarprognose.');
        return L('Batterijplan vindt geen vermogenssensor die hierbij past.', 'Batterijplan finds no power sensor that fits.', 'Batterijplan findet keinen passenden Leistungssensor.');
      } };
  }
  var inKaal = function (id) { return String(id || '').replace(/^[a-z_]+\.batterijplan_/, ''); };  // number.batterijplan_mt1_soc_min -> mt1_soc_min
  var inId = /^[a-z_]+\.[a-z0-9_]+$/;
  var inSvg = function (pad, dik, cls, stijl) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '"' + (stijl ? ' style="' + stijl + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + dik + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + pad + '"/></svg>'; };
  var IN_IC = { x: inSvg('M6 6l12 12M18 6L6 18', 2.4, '', 'margin:0'), dicht: inSvg('M9 5l7 7-7 7', 2.4, '', 'margin:0'), open: inSvg('M5 9l7 7 7-7', 2.4, '', 'margin:0'), ok: inSvg('M4 12.5l5 5L20 6.5', 3), let: inSvg('M12 4L2.5 20h19zM12 10v4.5M12 17.4v.1', 2.4) };
  var inFmt = {};  // one formatter per kind of number: making a new one every time is slow
  var inGetal = function (loc, v, d, m) { m = m === undefined ? d : m; var k = loc + d + '.' + m; return (inFmt[k] = inFmt[k] || new Intl.NumberFormat(loc, { minimumFractionDigits: m, maximumFractionDigits: d })).format(Number(v)); };
  var inDec = function (stap) { var s = String(stap); return s.indexOf('e-') > 0 ? 3 : s.indexOf('.') >= 0 ? s.split('.')[1].length : 0; };
  var inMd = function (s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\n- /g, '\n• ').replace(/\n/g, '<br>'); };
  var IN_CSS = VELD16 + TIK + GETAL_CSS + '*{box-sizing:border-box}button,input,select{font:inherit;color:inherit}.kaart{background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;padding:12px 14px;margin:0 0 12px}.u{font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.lijn{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}.lijn>span{font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.gp{display:inline-flex;flex-wrap:wrap;gap:6px 8px;align-items:center}.ic{width:1em;height:1em;vertical-align:-.13em;margin-right:4px}.tt{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;margin-bottom:10px}.i{flex:none;position:relative;display:inline-block;padding:0;border:0;background:none;color:#8ab4f8;font-size:13px;font-weight:400;line-height:1.45;letter-spacing:normal;white-space:nowrap;cursor:pointer}' +
    '.i::after{content:"";position:absolute;inset:-12px -13px}.gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:stretch}@media (max-width:700px){.gr{grid-template-columns:minmax(0,1fr)}}.tl{display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;width:100%;text-align:left;padding:14px 16px;cursor:pointer;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));transition:background .15s}.tl:hover{background:color-mix(in srgb,var(--hbp-accent,var(--primary-color,#03a9f4)) 6%,var(--hbp-kaart,var(--card-background-color,#1c1c1c)))}.tl h4{margin:0;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600}.go{margin-left:auto;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));font-size:18px;line-height:1}.tl .sub{font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-top:2px}.sum{margin-top:8px;display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}' +
    '.tl h4>b,.vt>b{font-weight:inherit;color:#06b6d4}.sum b{color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:500}.ok>svg,.ok.goed{color:#66bb6a}.warn{color:#ffb74d}.bad{color:#ef5350}.check{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-left:4px solid #66bb6a;border-radius:12px;background:none;padding:10px 12px;cursor:pointer;margin:0 0 10px}.check.w1{border-left-color:#ff9800}.check.w2{border-left-color:#ef5350}.check .t{flex:1;min-width:0}.check small{display:block;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.tref{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid rgba(148,163,184,.15);background:none;padding:10px 4px;cursor:pointer}.tref:hover{background:rgba(138,180,248,.06)}.tref b{font-weight:500}.tref small{display:block;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.tref mark{background:color-mix(in srgb,#0e7490 60%,transparent);color:inherit;border-radius:3px;padding:0 1px}' +
    '.pop{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 16px;' + RAND + ';-webkit-overflow-scrolling:touch}.pan{position:relative;width:min(640px,100%);overflow-wrap:break-word;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.5);padding:0 14px 16px}.pkop{position:sticky;top:-40px;z-index:6;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border-radius:16px 16px 0 0;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0 8px;margin:0 0 2px}.terug{font-size:13px;color:var(--hbp-accent,var(--primary-color,#03a9f4));padding:5px 12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:999px;background:none;cursor:pointer}.x{font-size:18px;background:none;border:0;cursor:pointer;padding:4px 8px}@media (max-width:700px){.pop{padding:12px 8px}.pkop{top:-12px}.pan{padding:0 12px 14px}}.f{padding:9px 0;border-bottom:1px solid rgba(148,163,184,.15);scroll-margin:70px}' +
    '.tl.exp{border-color:#06b6d4}.f.exp{border:1.5px solid #06b6d4;border-radius:12px;padding:9px 12px;margin:10px 0}.f.exp .xl{border-top:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));margin-top:8px;padding-top:8px}.f.exp .xl .cijf{margin-top:6px}.f.hier{animation:hier 2.4s ease-out}@keyframes hier{0%,55%{background:color-mix(in srgb,#0e7490 45%,transparent);box-shadow:0 0 0 6px color-mix(in srgb,#0e7490 45%,transparent)}100%{background:transparent;box-shadow:none}}@media (prefers-reduced-motion:reduce){.f.hier{animation:none;outline:2px solid #06b6d4;outline-offset:4px}}.rij{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;min-height:30px}.rij>*{max-width:100%}.rij>span,.rij>div:not(.nm){min-width:0}.nm{flex:1 1 130px;min-width:110px;overflow-wrap:anywhere}.nm small{display:block;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.ondr{display:grid;grid-template-columns:minmax(0,1fr);gap:2px;margin:4px 0 0;padding:0 0 0 12px;border-left:2px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)))}.ondr .rij{padding:4px 0}.tg{flex:none;width:44px;height:24px;border-radius:12px;border:0;background:rgba(148,163,184,.4);position:relative;cursor:pointer}.tg::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}' +
    '.tg.on{background:#0e7490}.tg.on::after{left:23px}.tg::before{content:"";position:absolute;inset:-9px -4px}.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{font-size:13px;padding:5px 12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:999px;background:transparent;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));cursor:pointer}.chip.on{background:#0e7490;border-color:#0e7490;color:#fff}.stp{display:inline-flex;align-items:center;gap:6px;max-width:100%}.stp button.s{width:32px;height:32px;border-radius:50%;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));background:transparent;cursor:pointer}.stp .v{min-width:84px;text-align:center;font-weight:600;background:none;border:0;border-bottom:1px dotted var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));cursor:text;padding:3px 2px}.stp input,.ed input,.inp{padding:6px 10px;border-radius:12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));background:var(--hbp-kaart,var(--card-background-color,#1c1c1c))}.stp input{width:104px;text-align:center}' +
    '.nietbij{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-top:2px}.inp{max-width:100%;color-scheme:inherit}.txt{font-size:13px;padding:5px 10px;border-radius:12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));background:transparent;cursor:pointer;word-break:break-word;text-align:right;max-width:100%}.txt.leeg{color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));font-style:italic}.val{display:flex;flex-direction:column;align-items:flex-end;gap:2px;max-width:100%}.val small{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));text-align:right}.bp{display:inline-block;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));white-space:nowrap}.bp.eigen{color:#22d3ee;border-color:#0e7490}.bp.w{color:#ff9800;border-color:#ff9800}.bp.g{color:#66bb6a;border-color:#66bb6a}.kies{width:100%;display:flex;flex-direction:column;gap:6px;margin-top:8px}.opt{display:grid;grid-template-columns:minmax(0,1fr) auto;text-align:left;gap:0 10px;padding:7px 10px;border-radius:12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));background:transparent;cursor:pointer}' +
    '.opt.top{border-color:#0e7490}.opt.nu{border-color:#66bb6a;cursor:default}.opt small{grid-column:1;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));word-break:break-all}.opt span{grid-row:1/3;grid-column:2;align-self:center;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.btn{font-size:13px;padding:6px 14px;border-radius:999px;border:1px solid #0e7490;background:#0e7490;color:#fff;cursor:pointer}.btn.l{background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)))}.btn.t{border-color:#0e7490;background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.btn[disabled]{opacity:.5;cursor:default}.btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.laag{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:11px 14px;margin:14px 0 2px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;background:none;cursor:pointer}' +
    '.laag:hover,.laag.open{background:rgba(138,180,248,.08)}.laag b{font-size:14px;font-weight:600}.laag small{display:block;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.laag .c{color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));font-size:16px}.laag.zelf{border-color:#b388ff}.laag.zelf .c{color:#b388ff}.pw{display:flex;align-items:center;gap:8px;justify-content:flex-end;flex-wrap:wrap}.pw b{font-weight:600;text-align:right}.nm small.auto{color:#66bb6a}.nm small.eigen{color:#22d3ee}fieldset.gr5,.gr5>fieldset,.gr5>input{opacity:.5}.grr{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.zin{border-radius:12px;background:var(--hbi-vak,#202020);padding:10px 12px;margin:10px 0 4px}.over .ovk{display:flex;align-items:flex-start;gap:4px;font-size:15px}.over .ovk>svg{flex:none;margin-top:4px}.ovr{margin-top:8px}.ovr>b{display:block;font-weight:500}.ovr>b>i{font-style:normal;font-weight:700;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.ovr>span{display:block;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.over>.u{margin-top:8px}.vul{border:1.5px solid #ff9800;border-radius:12px;padding:6px 12px 10px;margin:8px 0}.let{border:1px solid #ff9800;border-radius:12px;padding:8px 10px;margin:8px 0;font-size:13px}.bat{border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;padding:10px 12px;margin:10px 0;scroll-margin:70px}.bkop{display:flex;align-items:center;gap:10px;flex-wrap:wrap}' +
    '.bkop b{font-size:14px}.bkop .st{font-size:12px}.brow{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-top:8px}.brow b{color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:600}.rail{position:relative;height:34px;margin:2px 13px 0}.balk{position:absolute;left:0;right:0;top:10px;display:flex;height:14px;border-radius:7px;overflow:hidden;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)))}.vak{position:relative;height:100%}.vak i{position:absolute;left:0;top:0;bottom:0}.vak .leeg{width:100%;opacity:.2}.rail input{position:absolute;left:-13px;width:calc(100% + 26px);top:0;height:34px;margin:0;background:none;-webkit-appearance:none;appearance:none;pointer-events:none;z-index:2}.rail input::-webkit-slider-runnable-track{background:none;height:34px}' +
    '.rail input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:26px;height:26px;margin-top:4px;border-radius:50%;border:2px solid var(--hbi-duim,#f8fafc);background:#0e7490;cursor:grab;box-shadow:0 1px 5px rgba(0,0,0,.6)}.rail input::-moz-range-track{background:none}.rail input::-moz-range-thumb{pointer-events:auto;width:22px;height:22px;border-radius:50%;border:2px solid var(--hbi-duim,#f8fafc);background:#0e7490;cursor:grab}.rail input:focus-visible{outline:none}.rail input:focus-visible::-webkit-slider-thumb{outline:2px solid var(--hbp-accent,var(--primary-color,#03a9f4));outline-offset:2px}.lg{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin:4px 0 10px}.lg span i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}.cijf{display:grid;grid-template-columns:minmax(0,1fr);gap:4px;margin-top:8px;font-size:13px}.cijf>div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(148,163,184,.12);padding:3px 0}' +
    '.cijf span{color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.cijf b{font-weight:500;text-align:right}.link{background:none;border:0;padding:4px 0;color:var(--hbp-accent,var(--primary-color,#03a9f4));cursor:pointer;font-size:13px;text-align:left}.pvak{border-left:4px solid #66bb6a;padding:6px 10px;margin:8px 0}.pvak .k{display:flex;justify-content:space-between;gap:8px}.tab{width:100%;border-collapse:collapse;font-size:13px}.tab th{font-weight:400;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));text-align:left}.tab td,.tab th{padding:6px 8px 6px 0;border-bottom:1px solid rgba(148,163,184,.15);vertical-align:top}.tabw{overflow-x:auto}@media (max-width:560px){.tab,.tab tbody,.tab tr,.tab td{display:block}.tab tr:first-child{display:none}.tab tr{padding:8px 0;border-bottom:1px solid rgba(148,163,184,.15)}.tab td{border:0;padding:1px 0}.tab td[data-k]::before{content:attr(data-k) ": ";color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}}.toast{position:fixed;left:50%;bottom:calc(20px + ' + RAND_O + ');transform:translateX(-50%);z-index:90;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));box-shadow:0 6px 24px rgba(0,0,0,.4);border:1px solid #0e7490;border-radius:12px;padding:10px 16px;max-width:min(520px,calc(100vw - 24px - ' + RAND_LR + '));font-size:13px}' +
    '.lijst{display:grid;grid-template-columns:minmax(0,1fr);gap:0}.lijst .tref{padding:7px 4px}details>summary{cursor:pointer}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--hbp-accent,var(--primary-color,#03a9f4));outline-offset:2px}.ind{--hbi-duim:#f8fafc;--hbi-vak:var(--hv-card2,color-mix(in srgb,var(--hbp-tekst,var(--primary-text-color,#e1e1e1)) 6%,var(--hbp-kaart,var(--card-background-color,#1c1c1c))));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font:14px/1.45 var(--paper-font-body1_-_font-family,Roboto,system-ui,-apple-system,"Segoe UI",sans-serif);color-scheme:dark}.ind.licht{--hbi-duim:#475569;color-scheme:light}fieldset{border:0;padding:0;margin:0;min-width:0}[hidden]{display:none!important}.zoekv{display:flex;align-items:center;gap:6px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;padding:0 6px 0 10px;margin:0 0 12px;background:var(--hbi-vak,#202020)}.zoekv:focus-within{border-color:var(--hbp-accent,var(--primary-color,#03a9f4))}' +
    '.zoekv .inp{flex:1;min-width:0;border:0;outline:0;background:none;padding:11px 0;font-size:16px}.zoekv .inp::-webkit-search-cancel-button{display:none}.zoekv>svg{flex:none;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.std{margin:16px 0 0;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.std>b{display:block;font-size:13px;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:600}.stdb{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;padding:8px 0;border-top:1px solid rgba(148,163,184,.15);margin-top:6px}.stdb>div{flex:1 1 180px;min-width:0}.stdb b{color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:500}.stdb details{display:inline}.stdb summary{display:inline;color:var(--hbp-accent,var(--primary-color,#03a9f4))}.stdb small{display:block;font-size:12px}.btn.vr{background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:#ff9800}.btn.rd{background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:#ef5350}.balkje{position:fixed;left:50%;bottom:calc(12px + ' + RAND_O + ');transform:translateX(-50%);z-index:91;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px;width:max-content;max-width:min(600px,calc(100vw - 20px - ' + RAND_LR + '));background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));box-shadow:0 6px 24px rgba(0,0,0,.4);border:1px solid #0e7490;border-radius:12px;padding:8px 10px 8px 16px;font-size:13px;overflow-wrap:anywhere}.balkje span{flex:1 1 150px;min-width:0}.balkje .btn{min-height:36px}.metbalk .pan{margin-bottom:76px}.toast.hoog{bottom:calc(84px + ' + RAND_O + ')}.vh{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}.rechts{text-align:right}.u.eigen{color:#22d3ee;text-align:right}.groep{margin-top:6px}.kopje{margin-top:6px;font-weight:600}.lucht{margin:8px 0}.midden{align-self:center}.bp.r{color:#ef5350;border-color:#ef5350}.warn.u{color:#ffb74d}.ind.licht .warn,.ind.licht .warn.u{color:#a16207}.ind.licht .eigen,.ind.licht .nm small.eigen{color:#0e7490}.nm small.weet{color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.nm small.warn{color:#ffb74d}.ent{word-break:break-all;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}' +
    '.bnaam{flex:1 1 160px;min-width:0}.bnaam small{display:block;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}button[disabled]{opacity:.5;cursor:default}.ask{border:1px solid #ef5350;border-radius:12px;padding:10px 12px;margin:8px 0}.ask p{margin:6px 0;white-space:pre-line}.ask .f{display:flex;align-items:center;justify-content:space-between;gap:12px;border:0}.askknop{display:flex;gap:8px;margin-top:8px}.btn.nee{background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)))}.tg.rood.on{background:#ef5350}.tab h4,h4{margin:16px 0 4px;font-size:14px}.tl h4{margin:0}';  // the look of the approved example page, with the colours of the theme of Home Assistant
  // (1.2.0, P and R) what a tap may do. '': it changes nothing. 'vraag': it asks first, with what really changes. 'direct': it goes in at once, with the bar Undo for ten seconds.
  // 'antwoord': the answer to a question that is on the screen already.
  var IN_TIK = { zet: 'direct', stap: 'direct', numja: 'direct', gekozen: 'direct' }, BALK_MS = 10000;
  // the value of a power sensor in W; null: there is none
  function wattVan(s) { var x = parseFloat((s || {}).state), u = String(((s || {}).attributes || {}).unit_of_measurement || '').toLowerCase(); return isFinite(x) ? x * (u === 'kw' ? 1000 : 1) : null; }
  class BatterijplanIndeling extends HTMLElement {
    getGridOptions() { return { columns: 'full', rows: 'auto' }; }
    _t() { return TXT[taalVan(this._h, this._c)]; }
    _grijs(r) {
      if (!r || !Array.isArray(r.beschikbaar) || !this._h) return '';
      var H = this._h.states, ok = r.beschikbaar.some(function (g) { return (Array.isArray(g) ? g : [g]).every(function (c) { var s = H[c.entity]; return !!s && (c.state || []).indexOf(s.state) >= 0; }); });
      return ok ? '' : (r.reden || this._t().nietBeschikbaar);
    }
    _na() { var self = this; return function () { self._sig = null; if (self.shadowRoot && self._h) self._render(); bpHerstel(self.shadowRoot); }; }  // after a refusal the card shows what is true again
    _set(domain, service, data) {  // the one place of this card that changes something: only Batterijplan's own setting entities
      if (!OWN_SETTING.test(data.entity_id) || data.entity_id.split('.')[0] !== domain) return;
      bpRoep(this._h, domain, service, data, this._c, this._na());
    }
    _soort(r) { return String(r.entity || '').replace(/^text\.batterijplan_sensor_/, ''); }  // which question a sensor row asks (net, zon, batterij, ev, zon_vandaag, zon_morgen)
    _land() { var c = String((this._h && this._h.config && this._h.config.country) || '').toLowerCase(); return ['nl', 'be', 'de'].indexOf(c) >= 0 ? c : 'nl'; }  // as BpVelden: names and choices may depend on the country
    // 2.x has no installation check of its own: the parts and the sources from the settings and the states that are there
    _controle() {
      var self = this, leeg = function (v) { return v === undefined || v === null || v === '' || v === 'unknown' || v === 'unavailable'; }, st = function (id) { return (self._st(id) || {}).state; };
      var kw = function (e) { return leeg(e) ? 'ontbreekt' : leeg(st(e)) ? 'niet-actueel' : 'actueel'; }, w = function (e) { var n = wattVan(self._st(e)); return n; };
      var net = st('text.batterijplan_sensor_net'), zon = st('text.batterijplan_sensor_zon'), bat = st('text.batterijplan_sensor_batterij'), vs = st('text.batterijplan_sensor_zon_vandaag'), huis = 'sensor.batterijplan_huisverbruik';
      var rij = function (soort, e, waarde) { return { soort: soort, waarde: waarde, entiteit: leeg(e) ? '' : e, kwaliteit: kw(e), herkomst: soort === 'huis' ? 'berekend' : 'eigen' }; };
      var plan = (this._st('sensor.batterijplan') || {}).attributes || {}, prijs = (plan.punten || []).length || plan.contract !== 'dynamisch', cap = Number(st('number.batterijplan_capaciteit')) > 1.05;
      var chk = [{ onderdeel: 'p1', code: leeg(net) ? 'geen_sensor' : leeg(st(net)) ? 'geen_meting' : 'ok' }, { onderdeel: 'prijs', code: prijs ? 'ok' : 'geen_prijzen' },
        { onderdeel: 'zon', code: leeg(zon) ? 'niet_ingesteld' : leeg(vs) || leeg(st(vs)) ? 'geen_voorspelling' : 'ok' }, { onderdeel: 'batterij', code: !cap ? 'geen_batterij' : leeg(bat) || leeg(st(bat)) ? 'niet_leesbaar' : 'ok' }];
      chk.forEach(function (x) { x.kleur = x.code === 'ok' || x.code === 'niet_ingesteld' ? 'groen' : /geen_sensor|geen_batterij|geen_prijzen/.test(x.code) ? 'rood' : 'oranje'; });
      return { bronnen: [rij('net', net, w(net)), rij('zon', zon, w(zon)), rij('huis', huis, w(huis)), rij('zonvoorspelling', vs, null)], check: chk };
    }
    setConfig(c) {
      var cj = JSON.stringify(c || {}), zelfde = this._cj === cj; this._cj = cj; this._c = Object.assign({ taal: '' }, c || {}); this._sig = null;
      if (!zelfde || !this._U) {  // the same config again (the dashboard applies it again): the open window, the open layers and a field that is being typed in stay
        this._U = this._U && this._U.open && (this._c.tegels || []).some(function (t) { return t.id === this._U.open; }, this) ? this._U : { open: null, laag: {}, edit: {}, los: {}, cijf: {}, zoek: '', toch: null, kies: null, kiesq: '', kiesalle: false, num: null, hier: null, achteraf: {}, klap: {} };
        this._edit = null; this._busy = null; this._maakIndex();
      }
      if (!this.shadowRoot) { bewaarRoot(this.attachShadow({ mode: 'open' })); this._luister(this.shadowRoot); }
      if (this._h) this._render();
    }
    getCardSize() { return 8; }
    _tl() { return taalVan(this._h, this._c); }
    _Lx() { return uiL(this._tl()); }
    // ---- what a setting is: from the rows of the old tiles (name, choices, explanation, condition), with what the new layout says on top
    _maakIndex() { 
      var c = this._c, M = this._M = {}, self = this;
      c.regels = (c.rijen || []).filter(function (r) { return r && typeof r.entity === 'string'; }).map(function (r) {
        var k = inKaal(r.entity), m = M[k] || (M[k] = { id: r.entity, sleutel: k, name: '', info: [], hint: [], grijs: [] });
        ['name', 'name_land', 'labels', 'labels_land', 'pick', 'pick_hint', 'suggest', 'kind', 'step'].forEach(function (x) { if (r[x] !== undefined && !m[x]) m[x] = r[x]; });
        if (r.info) m.info.push(r.info); if (r.hint) m.hint.push(r.hint); if (Array.isArray(r.beschikbaar)) m.grijs.push(r);
        return { id: r.id || 'x_' + k, tegel: r.tegel, laag: r.laag || 'zicht', velden: [k], zoek: r.zoek || '' };
      });
      this._R = {}; c.regels.forEach(function (r) { self._R[r.id] = r; });
      this._T = {}; (c.tegels || []).forEach(function (t) { self._T[t.id] = t; });
     }
    _meta(k) { return this._M[k] || {}; }
    _nm(k) { var m = this._meta(k); return (m.name_land || {})[this._land()] || m.name || k; }
    _st(id) { return ((this._h || {}).states || {})[id]; }
    _at(id) { return (this._st(id) || {}).attributes || {}; }
    // the value of a setting now: a switch as true/false, a number as a number (null: not known), a choice or a text as text ('' when there is none)
    _w(k) {
      var m = this._M[k], s = m && this._st(m.id); if (!s) return m && /^switch\./.test(m.id) ? false : m && /^number\./.test(m.id) ? null : '';
      var weg = s.state === 'unknown' || s.state === 'unavailable';
      if (/^switch\./.test(m.id)) return s.state === 'on';
      if (/^number\./.test(m.id)) { var n = parseFloat(s.state); return !weg && isFinite(n) ? n : null; }
      return weg ? '' : String(s.state);
    }
    _weg(k) { var m = this._M[k], s = m && this._st(m.id); return !s || s.state === 'unavailable'; }  // the entity is not there (yet)
    // ---- when a row is there: the conditions of the settings themselves (cmToon and _grijs), nothing of its own
    _veldGrijs(k) { var m = this._M[k], self = this; if (!m || !m.grijs.length) return ''; var uit = ''; m.grijs.forEach(function (r) { uit = uit || self._grijs(r); }); return uit; }
    _laagZet(k, open) { var U = this._U; U.laag[k] = open; }
    _regelNu(r) { return { er: true, buiten: false, velden: r.velden.filter(function (k) { return this._M[k]; }, this), reden: '' }; }
    // ---- values in plain language
    _loc() { return this._t().loc; }
    _n(v, d, m) { return inGetal(this._loc(), v, d, m); }
    _een(a) { var u = a.unit_of_measurement || ''; return ctAttr(a) || u === 'ct' ? 'ct/kWh' : u === 'EUR' || u === 'h' ? '' : u; }
    _getal(k, v) { 
      var a = this._at(this._meta(k).id), u = a.unit_of_measurement || ''; if (v === null || v === undefined || v === '') return this._Lx()('onbekend', 'unknown', 'unbekannt');
      if (ctAttr(a)) return this._n(Number(v) * 100, 3, 1) + ' ct/kWh';
      if (u === 'h') return Number(v) + ':00';
      if (u === 'EUR/kW/jaar') return '€ ' + this._n(v, 2, 0) + this._Lx()(' per kW per jaar', ' per kW per year', ' je kW und Jahr');
      var d = inDec(a.step || 1), e = this._een(a); return this._n(v, d, Math.min(d, 1)) + (e ? ' ' + e : '');
     }
    _opties(k) { var a = this._at(this._meta(k).id); return Array.isArray(a.options) ? a.options : Object.keys(this._meta(k).labels || {}); }
    _optie(k, v) { var m = this._meta(k); return ((m.labels_land || {})[this._land()] || m.labels || {})[v] || v; }
    _uur(k, v) { return this._optie(k, v); }
    _datum(v) { return /^\d{4}-\d\d-\d\d$/.test(v || '') ? isoNaarEu(v, this._tl()) : ''; }
    // ---- the controls of a setting
    // a button that changes something in one go has the orange edge of "mind this", and red when it cannot be undone (P); the choices (chips) and Send test message are no such buttons
    _knop(d, a, tekst, soort, extra) { return '<button class="' + (soort || 'btn t') + '" data-d="' + d + '" data-a="' + esc(a) + '"' + (extra || '') + '>' + tekst + '</button>'; }
    _info(id, naam) { return ' <button class="i" data-d="info" data-a="' + esc(id) + '" aria-label="' + esc(this._t().hoeLees + (naam ? ': ' + naam : '')) + '">(i)</button>'; }
    _schakel(k, aan, naam, d, uit) { return '<button class="tg' + (aan ? ' on' : '') + '" role="switch" aria-checked="' + !!aan + '" aria-label="' + esc(naam) + '" data-d="' + (d || 'zet') + '" data-a="' + esc(k) + '" data-b="' + (aan ? 'false' : 'true') + '"' + (uit ? ' disabled' : '') + '></button>'; }
    _bedien(k, opt) {  // the control of one setting: switch, choice, number, sensor, date or text
      opt = opt || {}; var m = this._meta(k), v = this._w(k), naam = opt.naam || this._nm(k), self = this, soort = String(m.id || '').split('.')[0], uit = '', t = this._t(), L = this._Lx(), a = this._at(m.id), weg = this._weg(k);
      if (soort === 'switch') uit = this._schakel(k, v, naam, '', weg);
      else if (soort === 'select') {
        var o = opt.opties || this._opties(k);
        uit = o.length <= 5 && !opt.lijst ? '<div class="chips" role="group" aria-label="' + esc(naam) + '">' + o.map(function (x) { return '<button class="chip' + (x === v ? ' on' : '') + '" aria-pressed="' + (x === v) + '" data-d="zet" data-a="' + k + '" data-b="' + esc(x) + '"' + (weg ? ' disabled' : '') + '>' + esc(self._kortOptie(k, x)) + '</button>'; }).join('') + '</div>'
          : '<select class="inp" aria-label="' + esc(naam) + '" data-c="zet" data-a="' + k + '"' + (weg ? ' disabled' : '') + '>' + o.map(function (x) { return '<option value="' + esc(x) + '"' + (x === v ? ' selected' : '') + '>' + esc(self._uur(k, x)) + '</option>'; }).join('') + '</select>';
      } else if (soort === 'number') {
        var min = Number(a.min), max = Number(a.max), nu = v === null ? NaN : this._begin(k), tq = this._U.typ, nf = tq && tq.c === 'getal' && tq.a === k && this._U.num === k ? tq.fout : null, eh = getalSoort(a, { L: L, ct: ctAttr(a) }).u;
        uit = '<span class="stp"><button class="s" data-d="stap" data-a="' + k + '" data-b="-1" aria-label="' + esc(naam + ' ' + t.minder) + '"' + (weg || nu <= min ? ' disabled' : '') + '>−</button>' + (this._U.num === k ? '<input data-c="getal" data-a="' + k + '" inputmode="decimal" autocomplete="off"' + (nf ? ' class="fout" aria-invalid="true"' : '') + ' aria-label="' + esc(naam) + '" value="' + esc(tq && tq.a === k ? tq.v : this._numStart(k)) + '">' + (eh ? '<span class="eh">' + esc(eh) + '</span>' : '') : '<button class="v" data-d="typ" data-a="' + k + '" title="' + esc(t.tikTypen) + '" aria-label="' + esc(naam + ': ' + (opt.toon || this._getal(k, v))) + '"' + (weg ? ' disabled' : '') + '>' + esc(opt.toon || this._getal(k, v)) + '</button>') + '<button class="s" data-d="stap" data-a="' + k + '" data-b="1" aria-label="' + esc(naam + ' ' + t.meer) + '"' + (weg || nu >= max ? ' disabled' : '') + '>+</button></span>' + (nf ? getalFout(nf, L, function (wat, tekst, kl, w) { return '<button' + (kl ? ' class="' + kl + '"' : '') + ' data-d="num' + wat + '" data-a="' + k + '"' + (w !== undefined ? ' data-b="' + w + '"' : '') + '>' + esc(tekst) + '</button>'; }) : '');
      } else if (m.pick) uit = this._sensorKnop(k);
      else if (m.kind === 'datum') uit = '<input class="inp" type="date" aria-label="' + esc(naam) + '" data-c="zet" data-a="' + k + '" value="' + esc(v || '') + '"' + (weg ? ' disabled' : '') + '>';
      else uit = '<input class="inp" aria-label="' + esc(naam) + '" data-c="zet" data-a="' + k + '" maxlength="60" autocomplete="off" value="' + esc(v || '') + '"' + (weg ? ' disabled' : '') + '>';
      return '<span data-veld="' + k + '">' + uit + '</span>';
    }
    _numStart(k) { var v = this._w(k); return String(v === null ? '' : ctAttr(this._at(this._meta(k).id)) ? +(v * 100).toFixed(3) : v).replace('.', this._tl() === 'en' ? '.' : ','); }  // what stands in the field when it opens
    _lees(k, tekst) { var a = this._at(this._meta(k).id); return leesGetal(tekst, a, { L: this._Lx(), loc: this._loc(), k: k, ct: ctAttr(a) }); }
    _kortOptie(k, x) { return this._optie(k, x); }
    _sensor(id) { var s = id && this._st(id); if (!s) return null; var a = s.attributes || {}, n = parseFloat(s.state), weg = s.state === 'unavailable' || s.state === 'unknown'; return { id: id, naam: String(a.friendly_name || id), v: weg ? '' : (isFinite(n) && /^-?[\d.]+$/.test(s.state) ? this._n(n, Math.min(inDec(s.state), 2)) : String(s.state)) + (a.unit_of_measurement ? ' ' + a.unit_of_measurement : '') }; }
    _sensorKnop(k) { 
      var v = this._w(k), x = this._sensor(v), L = this._Lx(), t = this._t(), tx = v ? (x ? x.naam : v) : L('kies een sensor', 'choose a sensor', 'Sensor wählen');
      return '<span class="val"><button class="txt' + (v ? '' : ' leeg') + '" data-d="kies" data-a="' + k + '" aria-expanded="' + (this._U.kies === k) + '" aria-label="' + esc(this._nm(k) + ': ' + tx) + '"' + (this._weg(k) ? ' disabled' : '') + '>' + esc(tx) + '</button>' +
        (v ? '<small>' + (x ? esc(t.nuT + ': ' + (x.v || L('geen waarde', 'no value', 'kein Wert'))) : '<span class="warn">' + esc(t.sensorNiet) + '</span>') + '</small>' : '') + '</span>';
     }
    _kiesOpen(k) { var U = this._U; U.kies = k || null; U.kiesq = ''; U.kiesalle = false; U.kiesn = KIES_MAX; }  // a list always opens with only what fits
    _kiesLijst(k) {  // (1.2.0, Q) the same candidates as the first start (kandidaten): the chosen one first, then only what fits, at most ten lines; "Search in all sensors" gives every sensor, ten at a time
      var t = this._t(), L = this._Lx(), T = kiesTekst(L), U = this._U, H = (this._h || {}).states || {}, m = this._meta(k), soort = this._soort({ entity: m.id }), nu = this._w(k), q = String(U.kiesq || '').trim(), kd = kandidaten(H, soort, nu, m.suggest), self = this;
      var x0 = this._sensor(nu), vol = (U.kiesalle ? kiesZoek(kd, q) : kd.lijst).filter(function (x) { return x.id !== nu; }), lijst = vol.slice(0, U.kiesalle ? U.kiesn || KIES_MAX : KIES_MAX - (nu ? 1 : 0));
      return (x0 ? '<div class="opt nu"><b>' + IN_IC.ok + esc(L('nu gekozen: ', 'chosen now: ', 'jetzt gewählt: ') + x0.naam) + '</b><small>' + esc(nu) + '</small><span>' + esc(x0.v) + '</span></div>' : '') +
        lijst.map(function (x) { var top = x.id === kd.voorstel; return '<button class="opt' + (top ? ' top' : '') + '" data-d="gekozen" data-a="' + k + '" data-b="' + esc(x.id) + '"><b>' + (top ? IN_IC.ok + esc(t.voorstel) + ': ' : '') + esc(x.naam) + '</b><small>' + esc(x.id) + '</small><span>' + esc((self._sensor(x.id) || {}).v || '') + '</span></button>'; }).join('') +
        (U.kiesalle ? (vol.length > lijst.length ? this._knop('kiesmeer', k, T.meer(vol.length - lijst.length), 'btn l') : vol.length ? '' : '<div class="u" role="status">' + esc(T.niets) + '</div>')
          : (vol.length || x0 ? '' : '<div class="u" role="status">' + esc(T.geen(soort)) + '</div>') + '<div class="nietbij"><span class="u">' + esc(T.nietBij) + '</span>' + this._knop('zoekalle', k, T.alle, 'btn l') + '</div>');
    }
    _kiezer(k) {
      if (this._U.kies !== k) return ''; var L = this._Lx(), T = kiesTekst(L), m = this._meta(k);
      return '<div class="kies" data-kiezer="' + k + '"><div class="u">' + esc(m.pick_hint || this._t().kiesHint) + '</div>' + (this._U.kiesalle ? '<input class="inp" data-q="kies" type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(T.typ) + '" aria-label="' + esc(T.alle) + '" value="' + esc(this._U.kiesq) + '">' : '') + '<div class="kies" data-lijst="kies" style="margin:0">' + this._kiesLijst(k) + '</div><div class="btns" style="margin:0">' +
        this._knop('opnieuw', k, L('Opnieuw zoeken', 'Search again', 'Erneut suchen'), 'btn l') + (this._w(k) ? this._knop('gekozen', k, L('Leegmaken', 'Clear', 'Leeren'), 'btn l vr', ' data-b=""') : '') + this._knop('kies', k, L('Klaar', 'Done', 'Fertig'), 'btn l') + '</div></div>';
    }
    // ---- a row
    _regel(r, altijd) { 
      var n = this._regelNu(r); if (!n.velden.length) return '';
      var k = n.velden[0], naam = this._nm(k), g = this._veldGrijs(k), h = this._meta(k).hint[0] || '', inh = this._bedien(k, { naam: naam }), i = this._uitleg(r).length ? this._info(r.id, naam) : '', hint = g || (h.length < 160 ? h : '');
      return '<div class="f' + (this._U.hier === r.id ? ' hier' : '') + '" data-regel="' + r.id + '"><div class="rij"><div class="nm">' + esc(naam) + i + (hint ? '<small>' + esc(hint) + '</small>' : '') + '</div>' + (g ? '<fieldset disabled class="gr5">' + inh + '</fieldset>' : inh) + '</div>' + this._kiezer(k) + '</div>';
     }
    // where a measurement comes from now and whether it is up to date (the same words as the window Bronnen had)
    _bronNaam(x) { return this._t().brSoort[x.soort] || x.soort; }
    _bronHerk(x) { var t = this._t(); return t.brHerk[x.herkomst] || ''; }
    _bronKw(x) {   // [text, class]
      var t = this._t(), L = this._Lx();
      if (x.kwaliteit === 'ontbreekt' && x.soort === 'zon') return [L('niet ingesteld (keuze)', 'not set (optional)', 'nicht eingestellt (Wahl)'), ''];
      return [t.brKw[x.kwaliteit] || '', x.kwaliteit === 'actueel' ? 'g' : x.kwaliteit === 'ontbreekt' ? 'r' : 'w'];
     }
    _klein(s) { return this._tl() === 'de' || /^(Nul op de Meter|Zero Grid)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }  // a name inside a sentence; German nouns keep their capital
    // ---- the explanation behind the (i): the texts the settings always had, with the name of the field
    _uitleg(r) { 
      var m = this._M[r.velden[0]], uit = []; if (!m) return uit;
      m.info.concat(m.hint).forEach(function (tx) { if (tx && !uit.some(function (x) { return x[1] === tx; })) uit.push(['', tx]); });
      return uit;
     }
    _uitlegTekst(id) { var r = this._R[id]; return r ? [this._nm(r.velden[0]), this._uitleg(r).map(function (x) { return x[1]; }).join('\n\n')] : ['', '']; }
    // ---- Controleer mijn installatie: what Batterijplan itself says per part (installatiecheck), where it is solved, and all sources with where they come from
    _check() { return this._controle().check; }
    _controleHtml() { 
      var self = this, L = this._Lx(), C = checkTekst(L), t = this._t(), rows = this._check(), br = this._controle().bronnen, naar = { net: 'm_net', zon: 'm_zon', zonvoorspelling: 'm_voorspel' };
      return rows.map(function (x) {
        var k = C.kleur[x.kleur], tx = C.tekst[x.onderdeel + ':' + x.code], r = self._R[tx[1]], T = r && self._T[r.tegel];
        return '<div class="pvak" data-check="' + esc(x.onderdeel) + '" data-kleur="' + esc(x.kleur) + '" style="border-left-color:' + k[0] + '"><div class="k"><b>' + esc(C.naam[x.onderdeel]) + '</b><span style="color:' + k[0] + ';font-weight:600">' + esc(k[1]) + '</span></div><div>' + esc(tx[0]) + '</div>' + (T ? '<div class="btns">' + self._knop('naar', r.id, esc(L('Oplossen bij ', 'Fix it in ', 'Beheben unter ') + T.naam) + ' ›', 'btn l') + '</div>' : '') + '</div>';
      }).join('') +
        '<h4>' + esc(L('Alle bronnen: waar komt elke meting vandaan?', 'All sources: where does each measurement come from?', 'Alle Quellen: woher kommt jede Messung?')) + '</h4><div class="tabw" data-sensor="bronnen"><table class="tab"><tr><th>' + esc(t.brBron) + '</th><th>' + esc(t.brWaarde) + '</th><th>' + esc(t.brHerkK) + '</th><th>' + esc(t.brKwK) + '</th><th>' + esc(t.brSens) + '</th></tr>' + br.map(function (x) {
          var q = self._bronKw(x), doel = naar[x.soort] || '', wd = x.waarde === null ? (self._sensor(x.entiteit) || {}).v || '–' : self._n(x.waarde, 0) + ' W', mis = q[1] === 'r' || q[1] === 'w';
          return '<tr data-bron="' + esc(x.soort) + '"><td><b>' + esc(self._bronNaam(x)) + '</b></td><td data-k="' + esc(t.brWaarde) + '">' + esc(wd) + '</td><td data-k="' + esc(t.brHerkK) + '">' + esc(self._bronHerk(x)) + '</td><td data-k="' + esc(t.brKwK) + '"><span class="' + ({ g: 'ok goed', w: 'warn', r: 'bad' }[q[1]] || '') + '">' + esc(q[0]) + '</span>' + (mis && /^(net|zon)$/.test(x.soort) ? '<div class="btns">' + self._knop('zoekopnieuw', doel, esc(L('Andere sensor kiezen', 'Choose another sensor', 'Anderen Sensor wählen')), 'btn l') + '</div>' : '') + '</td><td data-k="' + esc(t.brSens) + '" class="ent">' + esc(x.entiteit || '–') + (doel ? ' ' + self._knop('naar', doel, '›', 'link', ' aria-label="' + esc(L('Naar ', 'To ', 'Zu ') + (self._T[(self._R[doel] || {}).tegel] || {}).naam) + '"') : '') + '</td></tr>';
        }).join('') + '</table></div>' + this._klap('bronnen', L('Uitleg bij de bronnen', 'About the sources', 'Erklärung zu den Quellen'), inMd(t.brNoot));
     }
    _klap(id, kop, inh) { return '<details class="u lucht" data-klap="' + esc(id) + '"' + (this._U.klap[id] ? ' open' : '') + '><summary>' + esc(kop) + '</summary>' + inh + '</details>'; }
    // ---- a window: the three layers of a tile
    _kortLijst(rs, rood) { var self = this, L = this._Lx(), n = rs.map(function (r) { return self._klein(self._nm(r.velden[0]).split(',')[0]); }); return n.slice(0, 4).join(', ') + (n.length > 4 ? L(' en nog ', ' and ', ' und noch ') + (n.length - 4) + L('', ' more', '') : ''); }  // ``rood``: the blocks that erase something, always named
    _venster(id) { 
      var self = this, L = this._Lx(), c = this._c, t = this._T[id], U = this._U, lag = { zicht: [], meer: [] }, h;
      if (id === 'controle') return '<div class="tt vt"><b>' + esc((c.controle || {}).naam || '') + '</b></div>' + this._controleHtml();
      h = '<div class="tt vt"><b>' + esc(t.naam) + '</b></div>';
      c.regels.forEach(function (r) { if (r.tegel === id) lag[r.laag].push(r); });
      h += lag.zicht.map(function (r) { return self._regel(r); }).join('');
      if (lag.meer.length) {
        var om = !!U.laag[id + ':meer'];
        h += this._laagKnop(id + ':meer', t.meer || c.laagnaam.meer, this._kortLijst(lag.meer, []), om) + (om ? '<div data-laag="meer">' + lag.meer.map(function (r) { return self._regel(r); }).join('') + '</div>' : '');
      }
      return h;
     }
    _laagKnop(id, naam, sub, open) { return '<button class="laag' + (/:meer$/.test(id) ? ' zelf' : '') + (open ? ' open' : '') + '" data-d="laag" data-a="' + id + '" aria-expanded="' + open + '"><span><b>' + esc(naam) + '</b><small>' + esc(sub) + '</small></span><span class="c">' + (open ? IN_IC.open : IN_IC.dicht) + '</span></button>'; }
    // ---- the tiles with their summary, the search field and the line Controleer mijn installatie
    _teDoen(id) { var self = this, C = checkTekst(this._Lx()); return this._check().filter(function (x) { var q = C.tekst[x.onderdeel + ':' + x.code], r = q && self._R[q[1]]; return (x.kleur === 'rood' || x.kleur === 'oranje') && r && r.tegel === id; }); }
    _tegelSom(id) {   // the second line of a tile: what is set now
      var self = this, L = this._Lx(), b = function (n, x) { return '<span>' + (n ? esc(n) + ' ' : '') + '<b>' + esc(x) + '</b></span>'; };
      var kop = function (x) { return self._teDoen(id).length ? '<span class="warn">' + IN_IC.let + esc(L('er is iets te doen', 'something needs doing', 'es ist etwas zu tun')) + '</span>' : '<span class="ok">' + IN_IC.ok + esc(x) + '</span>'; }, orde = L('in orde', 'all right', 'in Ordnung');
      if (id === 'bat') return kop(orde) + b(L('capaciteit', 'capacity', 'Kapazität'), this._n(this._w('capaciteit'), 1) + ' kWh') + b(L('marge', 'margin', 'Marge'), this._n(this._w('marge'), 1) + ' kWh');
      var ct = id === 'con' ? this._ct() : null;
      if (ct) { var pf = ct._profiel(), dm = ct._datum(ct._w('contract_start')); return (!self._teDoen(id).length && ct._mist().length ? '<span class="ok">' + esc(L('nog niet alles ingevuld', 'not everything filled in yet', 'noch nicht alles ausgefüllt')) + '</span>' : kop(orde)) + b('', ct._soortNaam(ct._ctSoort())) + b('', pf ? pf.label || pf.naam : ct._w('leverancier')) + (dm ? b(L('vanaf', 'from', 'ab'), dm) : ''); }
      if (id === 'con') return kop(orde) + b('', this._optie('contract_soort', this._w('contract_soort')));
      if (id === 'met') return kop(L('alles actueel', 'all up to date', 'alles aktuell')) + b('', [this._w('sensor_zon') ? L('zon', 'solar', 'Solar') : '', this._w('sensor_zon_vandaag') ? L('zonvoorspelling', 'solar forecast', 'Solarprognose') : ''].filter(Boolean).join(' + ') || L('zonder zon', 'without solar', 'ohne Solar'));
      if (id === 'reg') { var ks = this._c.regels.filter(function (r) { return r.tegel === 'reg'; }).map(function (r) { return r.velden[0]; }); return b('', ks.filter(function (k) { return self._w(k); }).length + L(' van ', ' of ', ' von ') + ks.length + L(' regels aan', ' rules on', ' Regeln an')); }
      if (id === 'aan') return b('', this._w('vlaanderen') ? L('aan', 'on', 'an') : L('uit', 'off', 'aus'));
      return '';
     }
    // the tile Contract en prijzen opens the window of batterijplan-contract (from Batterijplan Pro). A browser that still lacks that card keeps the old rows of this tile
    _ct() {
      if (!this._T.con || !this._h || !window.customElements.get('batterijplan-contract')) return null; var e = this._cv, taal = this._tl();
      if (!e) { e = this._cv = document.createElement('batterijplan-contract'); e.setConfig({ taal: this._cvt = taal }); }
      else if (this._cvt !== taal) e.setConfig({ taal: this._cvt = taal });
      if (e.hass !== this._h) e.hass = this._h; if (!e.isConnected && this.isConnected) document.body.appendChild(e); return e;
    }
    _ctRegel(id) {  // a hit of the search field: the row of the contract window
      var ct = this._ct(), k = String(id).slice(0, 3) === 'ct:' ? String(id).slice(3) : ''; return ct && k && ct._R[k] ? ct : null;
    }
    _zoekIndex() { 
      var self = this, kl = function (s) { return String(s || '').toLowerCase(); }, ct = this._ct();
      return (ct ? ct._c.regels.map(function (r) { return { r: { id: 'ct:' + r.id, tegel: 'con', laag: ct._laagVan(r), velden: r.velden, naam: r.naam }, naam: kl(r.naam), woorden: kl(r.zoek), uitleg: kl(ct._uitleg(r).map(function (x) { return x[1]; }).join(' ') + ' ' + (r.hint || '')) }; }) : []).concat(this._c.regels.filter(function (r) { return !ct || r.tegel !== 'con'; }).map(function (r) { return { r: r, naam: kl(self._nm(r.velden[0])), woorden: kl(r.zoek), uitleg: kl(self._uitleg(r).map(function (x) { return x[1]; }).join(' ')) }; }));
     }
    _zoek(q) { 
      var w = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean), self = this; if (!w.length) return [];
      return this._zoekIndex().map(function (x) {
        var p = 0, alle = w.every(function (s) {
          var i = x.naam.indexOf(s); if (i >= 0) { p += 100 - Math.min(i, 40) + (i === 0 || /\W/.test(x.naam[i - 1]) ? 30 : 0) + (/\w/.test(x.naam[i + s.length] || ' ') ? 0 : 20) + Math.max(0, 40 - x.naam.length) / 4; return true; }
          if ((' ' + x.woorden + ' ').indexOf(' ' + s + ' ') >= 0) { p += 141; return true; }  // a whole search word goes before a piece of a name
          var a = [['woorden', 60], ['uitleg', 10]].filter(function (y) { return x[y[0]].indexOf(s) >= 0; })[0]; if (a) p += a[1]; return !!a;
        });
        if ((self._T[x.r.tegel] || {}).exp) p *= 0.8;  /* an experiment comes after a normal setting that fits as well */ return alle ? { r: x.r, p: p } : null;
      }).filter(Boolean).sort(function (a, b) { return b.p - a.p; }).map(function (x) { return x.r; });
     }
    _zoekPlek(q) { 
      var w = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) return [];
      return (this._c.tegels || []).filter(function (t) { return t.exp; }).map(function (t) { return [t.naam, t.id, '']; }).filter(function (x) { var n = x[0].toLowerCase(); return w.every(function (s) { return n.indexOf(s) >= 0; }); });
     }
    _trefPlek(x) { return '<button class="tref" data-d="plek" data-a="' + x[1] + '" data-b="' + x[2] + '"><b>' + esc(x[0]) + '</b><small>' + esc(((x[1] === 'controle' ? this._c.controle : this._T[x[1]]) || {}).naam + (!x[2] || x[2] === 'zicht' || x[2] === 'std' ? '' : ' › ' + (x[2] === 'meer' && this._T[x[1]].meer || this._c.laagnaam[x[2]]))) + '</small></button>'; }
    _treffer(r, q) { 
      var naam = esc(r.naam || this._nm(r.velden[0])), c = this._c;
      String(q || '').trim().split(/\s+/).forEach(function (s) { if (s.length > 1) naam = naam.replace(new RegExp('(' + esc(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![^<]*>)(?![^&;]*;)', 'i'), '<mark>$1</mark>'); });
      return '<button class="tref" data-d="naar" data-a="' + r.id + '"><b>' + naam + '</b><small>' + esc((this._T[r.tegel] || {}).naam + (r.laag === 'zicht' ? '' : ' › ' + (r.laag === 'pro' && this._cv ? this._cv._c.laagnaam.pro : this._T[r.tegel].meer || c.laagnaam[r.laag]))) + '</small></button>';
     }
    _checkKnop() {
      var L = this._Lx(), k = this._check(), C = checkTekst(L), rood = k.filter(function (x) { return x.kleur === 'rood'; }), or = k.filter(function (x) { return x.kleur === 'oranje'; }), n = rood.length + or.length, x = rood[0] || or[0];
      return '<button class="check' + (rood.length ? ' w2' : or.length ? ' w1' : '') + '" data-d="open" data-a="controle"><span class="t"><b>' + esc((this._c.controle || {}).naam || '') + '</b><small>' + (n ? '<span class="' + (rood.length ? 'bad' : 'warn') + '">' + esc((n === 1 ? L('1 ding vraagt aandacht: ', '1 thing needs attention: ', '1 Punkt braucht Aufmerksamkeit: ') : n + L(' dingen vragen aandacht: ', ' things need attention: ', ' Punkte brauchen Aufmerksamkeit: ')) + (C.naam[x.onderdeel] || x.onderdeel) + (x.naam ? ' (' + x.naam + ')' : '') + (n > 1 ? L(' en meer', ' and more', ' und mehr') : '')) + '</span>' : k.length ? '<span class="ok goed">' + IN_IC.ok + esc(L('Alles in orde', 'Everything is all right', 'Alles in Ordnung')) + '</span>' : esc(L('Nog geen uitslag.', 'No result yet.', 'Noch kein Ergebnis.'))) + '</small></span><span class="go">›</span></button>';
    }
    _uit() {  // under the search field: the hits, or the nine tiles
      var self = this, U = this._U, L = this._Lx();
      if (U.zoek.trim()) { var z = this._zoek(U.zoek), px = this._zoekPlek(U.zoek); return '<div class="lijst" data-treffers="' + (z.length + px.length) + '">' + (z.length + px.length ? z.slice(0, 20).map(function (r) { return self._treffer(r, U.zoek); }).join('') + px.map(function (x) { return self._trefPlek(x); }).join('') : '<div class="u lucht">' + esc(L('Niets gevonden. Probeer een ander woord.', 'Nothing found. Try another word.', 'Nichts gefunden. Versuche ein anderes Wort.')) + '</div>') + '</div>'; }
      return '<div class="gr">' + (this._c.tegels || []).map(function (t) { return '<button class="tl' + (t.exp ? ' exp' : '') + '" data-d="open" data-a="' + t.id + '" data-tegel="' + t.id + '"><h4><b>' + esc(t.naam) + '</b><span class="go">›</span></h4><div class="sub">' + esc(t.sub || '') + '</div><div class="sum">' + self._tegelSom(t.id) + '</div></button>'; }).join('') + '</div>';
    }
    // ---- drawing: the page in the card itself, an open tile in a window of its own on the body (above the window Instellingen)
    set hass(h) {
      var eerst = !this._h, oud = this._h; this._h = h; if (this._cv) this._cv.hass = h; if (!this._c || !this.shadowRoot) return; if (window.BatterijplanKleur) window.BatterijplanKleur.zet(h);  // the switch Follow the colours works at once
      var taal = this._tl() + '|' + !!(h.themes && h.themes.darkMode) + '|' + !!(h.user && h.user.is_admin === false), H = h.states || {}, nu = {}, own = eerst || taal !== this._tsig, meet = false, zie = this._zie || {}; this._tsig = taal;
      this._ids().forEach(function (id) { nu[id] = H[id]; if (H[id] !== zie[id]) { if (/^sensor\./.test(id)) meet = true; else own = true; } });  // Home Assistant makes a new object for every change: comparing the objects is enough
      this._zie = nu; if (!own && !meet) return;
      if (own || Date.now() - (this._tR || 0) >= 1500) { this._render(); return; }
      var self = this; if (!this._tm) this._tm = setTimeout(function () { self._tm = null; if (self._h) self._render(); }, 1500);  // measurements that keep changing: at most a redraw every second and a half
    }
    get hass() { return this._h; }
    _ids() {   // everything this window looks at: a change of one of these draws it again
      var self = this; if (!this._vast) this._vast = Object.keys(this._M).map(function (k) { return self._M[k].id; }).concat(['sensor.batterijplan', 'sensor.batterijplan_huisverbruik']);
      return this._vast.concat(Object.keys(this._M).filter(function (k) { return self._M[k].pick; }).map(function (k) { return self._w(k); }).filter(function (x) { return inId.test(x); }));
     }
    _render() {
      if (!this._h || !this.shadowRoot) return; var L = this._Lx(), U = this._U, c = this._c, self = this; this._tR = Date.now(); clearTimeout(this._tm); this._tm = null;
      var zl = L('Zoek in alle instellingen', 'Search all settings', 'In allen Einstellungen suchen');
      this.shadowRoot.innerHTML = '<style>' + IN_CSS + '</style><div class="ind' + this._licht() + '">' + this._checkKnop() + '<div class="zoekv"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/></svg><input class="inp" type="search" data-q="zoek" autocomplete="off" spellcheck="false" placeholder="' + esc(L('Zoek: btw, nacht, marge', 'Search: VAT, night, margin', 'Suche: MwSt., Nacht, Marge')) + '" aria-label="' + esc(zl) + '" value="' + esc(U.zoek) + '"><button class="x" data-d="zoekleeg" data-a="" aria-label="' + esc(L('Zoekveld leegmaken', 'Clear the search field', 'Suchfeld leeren')) + '"' + (U.zoek ? '' : ' hidden') + '>' + IN_IC.x + '</button></div><div data-uit="1">' + this._uit() + '</div></div>';
      this._tekenPop(); if (this._vraag) this._vraag.ververs();
    }
    _tekenPop() {
      var U = this._U, L = this._Lx(), c = this._c, P = this._pop, self = this;
      if (!U.open) { this._balkWeg(); if (P) { P.remove(); this._pop = null; } return; }
      var foc = P && P.shadowRoot.activeElement; foc = foc && foc.dataset && foc.dataset.d ? foc : null;  // a button keeps the focus over a redraw (keyboard)
      if (!P) {
        P = this._pop = document.createElement('div'); P.setAttribute('data-tegelpop', '1'); P.setAttribute('data-indeling', '1');
        P.setAttribute('style', 'position:fixed;inset:0;z-index:' + Z_POP); bewaarRoot(P.attachShadow({ mode: 'open' })); this._luister(P.shadowRoot);
        document.body.appendChild(P);
      }
      var naam = U.open === 'controle' ? (c.controle || {}).naam : this._T[U.open].naam, br = U.open === 'controle' ? 820 : this._T[U.open].breed || 640;
      P.shadowRoot.innerHTML = '<style>' + IN_CSS + '</style><div class="pop ind' + this._licht() + '" data-id="' + U.open + '" role="dialog" aria-modal="true" aria-label="' + esc(naam) + '"><div class="pan" style="width:min(' + br + 'px,100%)"><div class="pkop"><button class="terug hbp-tik" data-d="dicht" data-a="">‹ ' + esc(L('Terug naar de tegels', 'Back to the tiles', 'Zurück zu den Kacheln')) + '</button><button class="x hbp-tik" data-d="dicht" data-a="" aria-label="' + esc(this._t().sluiten) + '">' + IN_IC.x + '</button></div>' + this._venster(U.open) + '</div></div>' + (U.toast ? '<div class="toast ind' + this._licht() + (this._od ? ' hoog' : '') + '" role="status">' + esc(U.toast) + '</div>' : '');
      if (!this._stem) { this._stem = document.createElement('div'); this._stem.className = 'vh'; this._stem.setAttribute('role', 'status'); } tikbaar(P.shadowRoot.querySelector('.pop')); P.shadowRoot.querySelector('.pop').appendChild(this._stem); this._toonBalk();  // the voice for a screen reader is one element that stays, else a change is not read out
      if (foc) this._focusOp(P.shadowRoot, foc); this._typMeld();
    }
    _licht() { return licht(this._h) ? ' licht' : ''; }
    _toast(tx) { if (this._stil) return; if (this._houd) { this._houd.tekst = tx; return; } var self = this; this._U.toast = tx; clearTimeout(this._tt); this._tt = setTimeout(function () { self._U.toast = ''; self._tekenPop(); }, 3500); }
    _openVenster(id) { this._vanaf = this._actief(); this._vn = (this._vn || 0) + 1; this._U.open = id; this._U.kies = null; this._numWeg(); }
    _sluitVenster() { var U = this._U, id = U.open; U.open = U.kies = null; this._vn = (this._vn || 0) + 1; this._numWeg(); U.gedrukt = U.toast = ''; U.fout = null; this._balkWeg(); this._render(); var v = id && this.shadowRoot.querySelector('[data-d="open"][data-a="' + id + '"]'); if (this._vanaf && this._vanaf.isConnected) v = this._vanaf; if (v && v.focus) v.focus({ preventScroll: true }); this._vanaf = null; }
    _actief() { var a = document.activeElement; while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement; return a; }
    _naar(id) {   // go to a row wherever it stands: open its tile and its layer, mark it and bring it into view
      var cv = this._ctRegel(id); if (cv) { cv._naar(String(id).slice(3)); return; }
      var r = this._R[id], U = this._U, self = this; if (!r) return; if (!U.open) this._openVenster(r.tegel); U.open = r.tegel;
      if (r.laag !== 'zicht') this._laagZet(r.tegel + ':' + r.laag, true); U.hier = id; this._render();
      var el = this._pop && this._pop.shadowRoot.querySelector('[data-regel="' + id + '"]'), knop = el && el.querySelector('button,input,select'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); if (knop && knop.focus) knop.focus({ preventScroll: true });
      clearTimeout(this._th); this._th = setTimeout(function () { U.hier = null; if (U.open) self._tekenPop(); }, 2500);
     }
    // ---- writing: always the entity or the service the old rows used
    _schrijf(k, v) { 
      var m = this._meta(k), id = m.id; if (!id) return;
      if (/^switch\./.test(id)) this._set('switch', v ? 'turn_on' : 'turn_off', { entity_id: id });
      else if (/^select\./.test(id)) this._set('select', 'select_option', { entity_id: id, option: String(v) });
      else if (/^number\./.test(id)) this._set('number', 'set_value', { entity_id: id, value: +Number(v).toFixed(6) });
      else if (/^date\./.test(id)) { if (v) this._set('date', 'set_value', { entity_id: id, date: String(v) }); }  // 2.x: a date of its own; it cannot be emptied
      else this._set('text', 'set_value', { entity_id: id, value: String(v) });
     }
    _begin(k) { return this._w(k); }  // a battery field on automatic starts from what Batterijplan uses now
    _stap(k, d, basis) { 
      var m = this._meta(k), a = this._at(m.id), st = Number(m.step || a.step) || 1, v = basis === undefined ? this._begin(k) : basis; if (v === null) return;
      this._schrijf(k, Math.min(Number(a.max), Math.max(Number(a.min), Math.round((v + d * st) / st) * st)));
     }
    _bron(id) { return { m_net: 'sensor_net', m_zon: 'sensor_zon' }[id]; }
    // ---- (1.2.0, P and R) a tap: nothing to change, a question first, or at once with Undo
    _tikSoort(d, a, b) { return d === 'gekozen' && !b ? 'vraag' : IN_TIK[d]; }
    _doe(d, a, b, el) { 
      var self = this, s = this._tikSoort(d, a, b);
      if (s === 'vraag') { this._stelVraag(this._vraagWat(d, a, b, el), el, function (x) { if (self._echt(function () { return this._voer(d, a, b, x); }) !== false) self._render(); }); return false; }
      return s === 'direct' ? this._metTerug(function () { return this._voer(d, a, b, el); }) : this._voer(d, a, b, el);
     }
    _stelVraag(w, el, doe) {
      if (!w || this._vraag) return; var self = this, L = this._Lx();
      this._vraag = vraagVenster({ L: L, licht: licht(this._h), kop: w.kop, tekst: w.tekst, rijen: w.rijen, altijd: w.altijd, ja: w.ja, rood: w.rood, klaar: function (ja) {
        self._vraag = null; if (!self._U.open && !self.isConnected) return; self._render(); var R = self._pop ? self._pop.shadowRoot : self.shadowRoot;
        if (ja) doe(self._zelfde(R, el) || el); self._focusOp(R, el);
      } });
    }
    _zelfde(R, el) {  // the same control after a redraw
      if (!el || !el.dataset || !R) return null; var q = el.dataset, s = q.d ? '[data-d="' + q.d + '"]' : q.c ? '[data-c="' + q.c + '"]' : ''; if (!s) return null;
      return Array.prototype.filter.call(R.querySelectorAll(s), function (x) { return x.dataset.a === q.a && (x.dataset.b === q.b || x.getAttribute('role') === 'switch' || q.d === 'ongedaan'); })[0] || null;
    }
    _focusOp(R, el) {
      if (!R || (el && el.isConnected && R.activeElement === el)) return; var x = this._zelfde(R, el);
      if (!x || x.disabled) { var rg = el && el.dataset && x && x.closest('[data-regel],.stdb'); x = (rg && rg.querySelector('button:not([disabled]),select:not([disabled])')) || (R.activeElement ? null : (el && el.dataset && el.dataset.d === 'std' && (R.querySelector('.std:not(.wis) [data-d="std"]') || R.querySelector('.std'))) || R.querySelector('.terug')); }  // a block that is on standard now is gone: stay at that place
      if (x) x.focus({ preventScroll: true });
    }
    _vang(f, droog) {  // the services f would call, without calling them; ``droog``: without anything else happening either
      var h = this._h, U0 = this._U, uit = [], nep = Object.create(h), r;
      Object.defineProperty(nep, 'callService', { value: function (a, b, c) { uit.push([a, b, c]); return Promise.resolve(); } }); Object.defineProperty(nep, 'hbpVang', { value: true }); this._h = nep;
      if (droog) { this._stil = true; this._U = Object.assign({}, U0); ['laag', 'edit', 'los', 'cijf', 'achteraf'].forEach(function (k) { this._U[k] = Object.assign({}, U0[k]); }, this); }
      try { r = f.call(this); } finally { if (this._h === nep) this._h = h; if (droog) { this._U = U0; this._stil = false; } }
      return { calls: uit, r: r };
    }
    _verandert(calls, alles) {   // what these calls really change: {volg: keys, zelf: keys written by the calls themselves, na: new values, voor: values now}; ``alles``: also what stays the same
      var self = this, na = {}, voor = {}, volg = [];
      calls.forEach(function (c) {
        var x = c[2] || {}, k = inKaal(x.entity_id), v = { switch: c[1] === 'turn_on', number: Number(x.value), select: String(x.option), text: String(x.value), date: String(x.date) }[c[0]];
        if (v === undefined || !self._M[k] || self._weg(k)) return;
        if (volg.indexOf(k) < 0) volg.push(k); na[k] = v; if (!(k in voor)) voor[k] = self._w(k);
      });
      var anders = function (k) { var a = voor[k], b = na[k]; return typeof b === 'number' ? a === null || a === undefined || Math.abs(a - b) > 1e-6 : a !== b; };
      return { na: na, voor: voor, zelf: volg.filter(anders), volg: alles ? volg : volg.filter(anders) };
     }
    // the words of a change: [name] and [value], the same names and values as on the rows
    _rijNaam(k) { return this._nm(k); }
    _waardeTekst(k, v) { 
      var L = this._Lx(), m = this._meta(k);
      if (typeof v === 'boolean') return v ? L('aan', 'on', 'an') : L('uit', 'off', 'aus');
      if (/^number\./.test(m.id)) return this._getal(k, v);
      if (/^select\./.test(m.id)) return this._uur(k, v);
      if (m.kind === 'datum') return this._datum(v) || v || L('leeg', 'empty', 'leer'); return v ? (this._sensor(v) || {}).naam || v : L('leeg', 'empty', 'leer');
     }
    _rijen(calls) {   // [text] per change, from old to new
      var self = this, L = this._Lx(), v = this._verandert(calls);
      return v.volg.map(function (k) { return self._rijNaam(k) + ': ' + self._waardeTekst(k, v.voor[k]) + L(' wordt ', ' becomes ', ' wird ') + self._waardeTekst(k, v.na[k]); });
     }
    _vraagWat(d, a, b, el) {   // the question of a button: {kop, tekst, ja, rijen: function () -> what changes}
      var self = this, L = this._Lx();
      if (d !== 'gekozen') return null;
      return { kop: this._rijNaam(a) + L(': leegmaken?', ': clear?', ': leeren?'), tekst: [L('Batterijplan rekent dan zonder deze sensor.', 'Batterijplan then calculates without this sensor.', 'Batterijplan rechnet dann ohne diesen Sensor.')], ja: L('Ja, maak leeg', 'Yes, clear', 'Ja, leeren'), rijen: function () { return self._rijen(self._vang(function () { this._voer(d, a, b, el); }, true).calls); } };
     }
    // (R) a normal switch, choice or number goes in at once; the bar at the bottom of the window puts the value of before back
    _metTerug(f) {
      var v = this._vang(f), h = this._h, self = this, vn = this._vn; if (!v.calls.length) return v.r;
      if (h.connected === false) { bpZeg(h, this._c, this._foutNamen(v.calls), { geen: true }, !!this._od); this._waar(); return v.r; }
      var w = this._verandert(v.calls), los = v.calls.length > 1 ? v.calls.map(function (c) { return self._verandert([c]); }) : [w];
      bpUitslag(v.calls.map(function (c) { return stuurRoep(h, c); }), function (u) {  // (23-12-2026) the bar with Undo only comes when Home Assistant did it; else the app says what was not changed
        if (u.stil) { bpZeg(h, self._c, self._foutNamen(v.calls), { stil: true }, !!self._od); return; } if (u.laat) bpWeg();
        if (!u.ok) {
          var mis = u.mis.map(function (x) { return x[0]; }), goed = los.filter(function (x, i) { return mis.indexOf(i) < 0; });
          bpZeg(h, self._c, self._foutNamen(v.calls.filter(function (c, i) { return mis.indexOf(i) >= 0; })), u.mis[0][1], !!(self._od || goed.length)); self._waar(); if (!goed.length) return;
          w = goed.reduce(function (a, b) { return { na: Object.assign({}, a.na, b.na), voor: Object.assign({}, b.voor, a.voor), zelf: a.zelf.concat(b.zelf), volg: a.volg.concat(b.volg) }; }, { na: {}, voor: {}, zelf: [], volg: [] });
        }
        if (self._U.open && self._vn === vn) self._zetBalk(w);
      });
      return v.r;
    }
    _foutNamen(calls) { var self = this; return calls.map(function (c) { return self._rijNaam(inKaal((c[2] || {}).entity_id)); }); }
    _waar() { if (!this.shadowRoot || !this._h) return; this._render(); bpHerstel(this._pop && this._pop.shadowRoot); }  // after a refusal: the screen shows what is true again
    _echt(f) {  // runs f for real (after Yes); what says that it worked only shows when Home Assistant took everything
      var self = this, h = this._h, ps = [], cs = [], nep, r; if (h.connected === false) { var v = this._vang(f, true); if (v.calls.length) { bpZeg(h, this._c, this._foutNamen(v.calls), { geen: true }); return v.r; } }
      nep = Object.create(h); Object.defineProperty(nep, 'callService', { value: function (a, b, c) { var q = stuurRoep(h, [a, b, c]); ps.push(q); cs.push([a, b, c]); return q; } }); Object.defineProperty(nep, 'hbpVang', { value: true });
      this._h = nep; this._houd = { tekst: '' }; try { r = f.call(this); } finally { if (this._h === nep) this._h = h; } var hd = this._houd; this._houd = null;
      bpUitslag(ps, function (u) {
        if (u.ok) { if (u.laat) bpWeg(); if (hd.tekst) { self._toast(hd.tekst); if (ps.some(function (q) { return q && q.then; }) && self._U.open) self._tekenPop(); } return; }
        bpZeg(h, self._c, self._foutNamen(cs.filter(function (c, i) { return u.stil || u.mis.some(function (x) { return x[0] === i; }); })), u.stil ? { stil: true } : u.mis[0][1], !!self._od); if (u.stil) return; self._U.gedrukt = ''; self._U.sent = 0; self._waar();
      });
      return r;
    }
    _zetBalk(w) {
      var od = this._od, sl = w.zelf.slice().sort().join(), self = this; if (!w.volg.length) return;
      if (od && od.sleutel === sl) { w.volg.forEach(function (k) { if (!(k in od.voor)) od.voor[k] = w.voor[k]; od.na[k] = w.na[k]; }); } else od = { sleutel: sl, voor: w.voor, na: w.na };  // quick taps on the same setting are one change: back to the value of before the first tap
      od.volg = Object.keys(od.na).filter(function (k) { return JSON.stringify(od.na[k]) !== JSON.stringify(od.voor[k]); }); clearTimeout(this._odT); this._od = null;
      if (od.volg.length) { od.eerst = od.volg.filter(function (k) { return w.zelf.indexOf(k) >= 0; })[0] || od.volg[0]; od.tekst = this._nuTekst(od, od.na); this._od = od; this._U.toast = ''; this._odT = setTimeout(function () { self._balkKlaar(); }, BALK_MS); this._zeg(od.tekst + '. ' + this._Lx()('Ongedaan maken kan nog 10 seconden.', 'You can undo it for 10 seconds.', 'Rückgängig machen geht noch 10 Sekunden.')); }
      this._toonBalk();
    }
    _nuTekst(od, w, terug) { 
      var L = this._Lx(), k = od.eerst, naam = this._rijNaam(k), aanuit = typeof w[k] === 'boolean', wt = this._waardeTekst(k, w[k]);
      if (wt === L('leeg', 'empty', 'leer')) return naam + (terug ? L(' is weer leeg', ' is empty again', ' ist wieder leer') : L(' is nu leeg', ' is now empty', ' ist jetzt leer'));
      return naam + (terug ? L(' staat weer ', ' is back ', aanuit ? ' ist wieder ' : ' steht wieder ') : L(' staat nu ', ' is now ', aanuit ? ' ist jetzt ' : ' steht jetzt ')) + (aanuit ? '' : L('op ', terug ? 'to ' : '', 'auf ')) + wt;
     }
    _zeg(tx) { var s = this._stem; clearTimeout(this._zt); if (s) { s.textContent = ''; this._zt = setTimeout(function () { s.textContent = tx; }, 60); } }
    _balkWeg() { clearTimeout(this._odT); this._od = null; }
    _balkKlaar() {  // the ten seconds are over; not while the button has the focus
      var self = this, R = this._pop && this._pop.shadowRoot, a = R && R.activeElement; if (a && a.dataset && a.dataset.d === 'ongedaan') { this._odT = setTimeout(function () { self._balkKlaar(); }, 3000); return; }
      this._balkWeg(); this._toonBalk();
    }
    _toonBalk() {  // only the bar itself: what stands in the window is not drawn again for it
      var R = this._pop && this._pop.shadowRoot, od = this._od, x = R && R.querySelector('[data-balk]'), L = this._Lx(), pop = R && R.querySelector('.pop'); if (!pop) return;
      pop.classList.toggle('metbalk', !!od); if (!od) { if (x) x.remove(); return; }
      if (!x) { x = document.createElement('div'); x.setAttribute('data-balk', '1'); R.appendChild(x); } x.className = 'balkje ind' + this._licht();
      var h = '<span>' + esc(od.tekst) + '</span>' + (this._terugCalls(od).length ? this._knop('ongedaan', '', esc(L('Ongedaan maken', 'Undo', 'Rückgängig machen')), 'btn t', ' aria-label="' + esc(L('Ongedaan maken: ', 'Undo: ', 'Rückgängig machen: ') + od.tekst) + '"') : ''); if (x.__h !== h) { x.__h = h; x.innerHTML = h; }
    }
    _terugCalls(od) {   // the services that put the values of before back
      var voor = od.voor;
      return this._vang(function () { od.volg.forEach(function (k) { var v = voor[k]; if (this._M[k] && v !== null && v !== undefined) this._schrijf(k, v); }, this); }, true).calls;
     }
    _ongedaan() {
      var od = this._od, h = this._h, q; if (!od) return; q = this._terugCalls(od); this._balkWeg();
      var self = this, n0 = q.length, mis = [], fout, tx = this._nuTekst(od, od.voor, true);
      if (h.connected === false) { bpZeg(h, this._c, this._foutNamen(q), { geen: true }); return; }
      var klaar = function () {  // "is back to" only when Home Assistant put it back
        if (mis.length) { bpZeg(h, self._c, self._foutNamen(mis), fout); self._waar(); return; } self._toast(tx); self._zeg(tx); if (self._U.open) self._tekenPop();
      };
      var volgende = function () { var c = q.shift(); if (!c) { if (n0) klaar(); return; } bpUitslag([stuurRoep(h, c)], function (u) { if (u.stil) { bpZeg(h, self._c, self._foutNamen([c]), { stil: true }); return; } if (u.laat) bpWeg(); if (!u.ok) { mis.push(c); fout = u.mis[0][1]; } volgende(); }); }; volgende();  // one after the other: a rule comes after the kind of contract
    }
    _voer(d, a, b, el) {   // what a tap does, without asking; false: nothing to draw again
      var self = this, U = this._U, L = this._Lx(), t = this._t();
      switch (d) {
        case 'open': var cv = a === 'con' && this._ct(); if (cv) { cv._openVenster('contract'); cv._render(); var ck = cv._pop && cv._pop.shadowRoot.querySelector('.terug'); if (ck) ck.focus({ preventScroll: true }); return false; }
          this._openVenster(a); this._render(); var tg = this._pop && this._pop.shadowRoot.querySelector('.terug'); if (tg) tg.focus({ preventScroll: true }); return false;
        case 'dicht': this._sluitVenster(); return false;
        case 'plek': this._openVenster(a); this._render(); var pr = this._pop && this._pop.shadowRoot, pk = pr && pr.querySelector('.terug'); if (pk) pk.focus({ preventScroll: true }); return false;
        case 'laag': this._laagZet(a, !U.laag[a]); break;
        case 'naar': this._naar(a); return false;
        case 'zoekopnieuw': this._kiesOpen(this._bron(a)); this._naar(a); return false;
        case 'zoekleeg': U.zoek = ''; this._render(); var zi = this.shadowRoot.querySelector('[data-q="zoek"]'); if (zi) { zi.value = ''; zi.focus(); } return false;
        case 'info': var u = this._uitlegTekst(a); infoVenster(document.body, t, u[0], u[1], this._h); return false;
        case 'zet': var v = /^switch\./.test(this._meta(a).id) ? b === 'true' : b; if (this._w(a) !== v) this._schrijf(a, v); break;
        case 'stap': var tq = U.num === a ? U.typ : null, te = tq && this._typEl(), tr = te && te.value !== tq.start ? this._lees(a, te.value) : null;
          if (tr && tr.v === undefined) { tq.v = te.value; tq.fout = tr; break; } if (tq) this._numWeg();  // plus and minus go on from what was typed
          this._stap(a, Number(b), tr ? tr.v : undefined); break;
        case 'typ': U.num = a; var ts = this._numStart(a); U.typ = { c: 'getal', a: a, start: ts, v: ts, fout: null }; break;
        case 'numja': this._numWeg(); this._schrijf(a, Number(b)); break;
        case 'numlaat': this._numWeg(); break;
        case 'numzelf': var tz = this._typEl(); if (tz) { tz.focus(); tz.select(); } return false;
        case 'kies': this._kiesOpen(U.kies === a ? null : a); break;
        case 'zoekalle': U.kiesalle = true; U.kiesn = KIES_MAX; break;
        case 'kiesmeer': U.kiesn = (U.kiesn || KIES_MAX) + KIES_MAX; break;
        case 'gekozen': this._schrijf(a, b); U.kies = null; break;
        case 'opnieuw': this._kiesOpen(a); this._toast(L('Batterijplan heeft opnieuw gezocht. Dit is wat er nu is.', 'Batterijplan has searched again. This is what there is now.', 'Batterijplan hat erneut gesucht. Das ist jetzt vorhanden.')); break;
        case 'ongedaan': this._ongedaan(); break;
        default: return false;
      }
      return true;
     }
    _wijzig(el) { this._metTerug(function () { this._wijzig1(el); }); }
    // (23-12-2026) a field that is being typed in: U.typ = {c, a: which field, start: what stood there, v: what stands there now, fout: why it was not taken}
    _typEl() { var q = this._U.typ, R = this._pop && this._pop.shadowRoot; return q && R ? R.querySelector('[data-c="' + q.c + '"]' + (q.a ? '[data-a="' + q.a + '"]' : '')) : null; }
    _numWeg() { var te = this._typEl(); if (te) te.__hbpKlaar = te.value; this._U.num = this._U.typ = null; if (TYP.veld && TYP.veld.van === this) TYP.veld = null; }
    _typMeld() {  // after every redraw: the typed text stands in the field again, and a tap somewhere else first processes it
      var self = this, q = this._U.typ, el = this._typEl(); if (!el) { if (TYP.veld && TYP.veld.van === this) TYP.veld = null; return; } if (this._pop.shadowRoot.activeElement === el) q.v = el.value; else if (el.value !== q.v) el.value = q.v;
      TYP.veld = { van: this, el: el, klaar: function () { return self._typKlaar(); }, eigen: function (pad) { return pad.some(function (n) { var d = n.dataset || {}; return /^num/.test(d.d || '') || d.d === 'info' || (d.d === 'stap' && d.a === q.a); }); } };
    }
    _typKlaar() {  // processes what was typed; false: it is not right, the field stays open and says why
      var U = this._U, q = U.typ, el = this._typEl(), r; if (!q) return true; if (!el) { this._numWeg(); return true; } q.v = el.value;
      if (q.c !== 'getal') { U.typ = TYP.veld = null; if (q.v !== q.start) { el.__hbpKlaar = q.v; this._wijzig(el); } return true; }
      if (q.v === q.start) { this._numWeg(); this._render(); return true; }
      r = this._lees(q.a, q.v);
      if (r.v === undefined) { var nieuw = !q.fout; q.fout = r; this._tekenPop(); el = this._typEl(); if (nieuw && el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); return false; }
      this._numWeg(); this._metTerug(function () { this._schrijf(q.a, r.v); }); this._render(); return true;
    }
    _wijzig1(el) { var d = el.dataset; if (d.c === 'zet' && this._w(d.a) !== el.value) this._schrijf(d.a, el.value); }
    _luister(root) {  // one set of listeners per root (delegation): a redraw never has to wire anything again
      var self = this, terug = function (el) { var r = root.querySelectorAll ? root : null; if (!r || (el.isConnected && root.activeElement)) return; var x = Array.prototype.filter.call(r.querySelectorAll('[data-d="' + el.dataset.d + '"]'), function (q) { return q.dataset.a === el.dataset.a && (q.dataset.b === el.dataset.b || q.getAttribute('role') === 'switch'); })[0]; if (x) x.focus({ preventScroll: true }); };
      root.addEventListener('click', function (e) {
        var x = e.target, el = x.closest && x.closest('[data-d]');
        if (x.classList && x.classList.contains('pop')) { if (naast(e, x)) self._sluitVenster(); return; }
        if (!el || el.disabled) return; if (self._doe(el.dataset.d, el.dataset.a, el.dataset.b, el) === false) return; self._render();
        if (el.dataset.d === 'typ') { var i = root.querySelector('[data-c="getal"]'); if (i) { i.focus(); i.select(); } return; }
        if ((el.dataset.d === 'kies' || el.dataset.d === 'zoekalle' || el.dataset.d === 'opnieuw') && self._U.kies) { var q = root.querySelector('[data-q="kies"]') || root.querySelector('[data-kiezer] .opt[data-d]') || root.querySelector('[data-d="zoekalle"]'); if (q) q.focus({ preventScroll: true }); return; }
        if (el.dataset.d === 'kiesmeer') { var rn = root.querySelectorAll('[data-kiezer] .opt[data-d]')[self._U.kiesn - KIES_MAX]; if (rn) rn.focus({ preventScroll: true }); return; }  // on to the first new line
        terug(el);
      });
      root.addEventListener('change', function (e) { var x = e.target; if (!x.dataset) return; if (!x.dataset.c) return;
        if (x.__hbpKlaar !== undefined && x.__hbpKlaar === x.value) { x.__hbpKlaar = undefined; return; }  // done already by the tap that closed the window
        if (self._U.typ && self._typEl() === x) { if (!TYP.wijst) { self._typKlaar(); self._render(); } return; } if (x.dataset.c === 'getal') return;
        self._wijzig(x); self._render(); });
      root.addEventListener('focusout', function (e) { var x = e.target; if (x.dataset && x.dataset.c === 'getal') setTimeout(function () { var a = root.activeElement; if (self._U.num && !TYP.wijst && !(a && a.dataset && a.dataset.c === 'getal') && !(self._U.typ && self._U.typ.fout)) self._typKlaar(); }, 150); });
      root.addEventListener('input', function (e) {
        var x = e.target; if (!x.dataset) return;
        if (x.dataset.q === 'zoek') { self._U.zoek = x.value; self._render(); }
        else if (x.dataset.q === 'kies') { self._U.kiesq = x.value; self._U.kiesn = KIES_MAX; root.querySelector('[data-lijst="kies"]').innerHTML = self._kiesLijst(self._U.kies); }
        else if (x.dataset.c && x.tagName === 'INPUT') {
          var q = self._U.typ; x.__hbpKlaar = undefined; if (!q || self._typEl() !== x) { if (x.dataset.c === 'getal' || (q && q.fout)) return; q = self._U.typ = { c: x.dataset.c, a: x.dataset.a || '', start: x.getAttribute('value') || '', fout: null }; } q.v = x.value;
          if (q.fout && self._lees(q.a, q.v).v !== undefined) { q.fout = null; self._tekenPop(); } else self._typMeld();  // the red goes as soon as it is right
        }
      });
      root.addEventListener('toggle', function (e) { var k = e.target.dataset && e.target.dataset.klap; if (k) self._U.klap[k] = e.target.open; }, true);
      root.addEventListener('keydown', function (e) {
        var x = e.target, q = x.dataset || {};
        if (e.key === 'Enter' && q.q === 'zoek') { var z = self._zoek(self._U.zoek)[0], px = self._zoekPlek(self._U.zoek)[0]; if (z) self._naar(z.id); else if (px) self._doe('plek', px[1], px[2]); }
        if (e.key === 'Enter' && q.q === 'kies' && inId.test(self._U.kiesq.trim())) { self._doe('gekozen', self._U.kies, self._U.kiesq.trim(), x); self._render(); }
        if (e.key === 'Enter' && q.c === 'getal') { e.preventDefault(); x.blur(); }
      });
    }
    _esc(e) {  // Escape closes only what is on top: the field, the sensor list, the window of the tile, the search text; the window Instellingen behind it stays
      if (e.key !== 'Escape' || document.querySelector('[data-infovenster]')) return; var U = this._U, pops = document.querySelectorAll('[data-tegelpop]');
      if (this._pop && pops[pops.length - 1] !== this._pop) return;
      if (U.open) { var a = this._pop && this._pop.shadowRoot.activeElement; e.stopPropagation(); if (U.num) { this._numWeg(); this._render(); } else if (U.kies) { var k = U.kies; U.kies = null; this._render(); var b = this._pop.shadowRoot.querySelector('[data-d="kies"][data-a="' + k + '"]'); if (b) b.focus(); } else this._sluitVenster(); }
      else if (U.zoek && this.shadowRoot.activeElement && this.shadowRoot.activeElement.dataset.q === 'zoek') { e.stopPropagation(); this._doe('zoekleeg', ''); }
    }
    connectedCallback() {
      var self = this; if (this._kd) return;
      this._kd = function (e) { self._esc(e); }; document.addEventListener('keydown', this._kd, true); if (this._h) this._render();
    }
    disconnectedCallback() {
      document.removeEventListener('keydown', this._kd, true); this._kd = null;
      [this._tm, this._tt, this._th, this._zt].forEach(clearTimeout); this._balkWeg(); this._tm = null; if (this._pop) { this._pop.remove(); this._pop = null; } if (this._U) this._U.open = null; if (this._vraag) this._vraag.dicht(false); if (this._cv) { this._cv.remove(); this._cv = null; }
    }
  }
  if (!customElements.get('batterijplan-indeling')) customElements.define('batterijplan-indeling', BatterijplanIndeling);
});
