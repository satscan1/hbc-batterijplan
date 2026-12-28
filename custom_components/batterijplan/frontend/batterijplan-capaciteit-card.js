// Project tag: [BATTERIJPLAN]
// Kaart "capaciteit": per dag, week, maand, kwartaal of jaar wat de dure kwartieren (HBC "high") netto nodig hadden naast wat de batterij
// kon leveren. Neutraal: alleen tellingen, geen oordeel. Bron: sensor.batterijplan_capaciteitsadvies (attributen reeks en perioden).
// Config: taal: nl|en|de (standaard: taal van het profiel).
// bron: Batterijplan Pro 1.2.2, overgenomen 27-12-2026 (batterijplanpro-card.js, BatterijplanProCapaciteit): eigen kopie onder eigen namen, met de teksten en gegevens van 2.x.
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
    nl: {"loc": "nl-NL", "terug": "Terug", "hoeLees": "Hoe lees je dit?", "opDagen": "Dagen", "opJaar": "Jaar", "opKwartalen": "Kwartalen", "opLaatste": "laatste", "opMaanden": "Maanden", "opSinds": "geteld sinds", "opTot": "Totalen", "opWeek": "Week", "opWeken": "Weken"},
    en: {"loc": "en-GB", "terug": "Back", "hoeLees": "How to read this?", "opDagen": "Days", "opJaar": "Year", "opKwartalen": "Quarters", "opLaatste": "last", "opMaanden": "Months", "opSinds": "counted since", "opTot": "Totals", "opWeek": "Week", "opWeken": "Weeks"},
    de: {"loc": "de-DE", "terug": "Zurück", "hoeLees": "Wie liest man das?", "opDagen": "Tage", "opJaar": "Jahr", "opKwartalen": "Quartale", "opLaatste": "letzte", "opMaanden": "Monate", "opSinds": "gezählt seit", "opTot": "Summen", "opWeek": "Woche", "opWeken": "Wochen"}
  };
  var GEEL = '#facc15';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // the (i) button: the same everywhere, (i) between brackets like in Instellingen
  function infoIc(extra, titel) { return '<span class="i" ' + extra + ' title="' + esc(titel) + '" role="button" tabindex="0" style="display:inline-block;flex:none;font-size:13px;font-weight:400;line-height:1.45;letter-spacing:normal;white-space:nowrap;vertical-align:baseline;cursor:pointer;color:#8ab4f8">(i)</span>'; }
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
  function lijstPts(v) { if (typeof v === 'string') { try { v = JSON.parse(v.replace(/'/g, '"')); } catch (e) { v = []; } } return Array.isArray(v) ? v.filter(Array.isArray) : []; }
  function licht(h) { return !!(h && h.themes && h.themes.darkMode === false); }
  function eenvoudigeTekst(s) { return String(s).split('\n\n').map(function (par) { var lijst = par.split('\n'); if (lijst[0].charAt(0) === '-') return '<ul>' + lijst.map(function (r) { return '<li>' + md(r.replace(/^-\s*/, '')) + '</li>'; }).join('') + '</ul>'; return '<p>' + lijst.map(md).join('<br>') + '</p>'; }).join(''); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  // (24-12-2026) a window closes only when you press AND let go next to it: whoever selects text in it and lets the mouse go beside it keeps the window. The browser gives that click to the dark
  // layer, so what was pressed and where it was let go is remembered here. A click without a press (a script, a screen reader) counts as before.
  var DRUK = { neer: null, op: null };
  if (window.addEventListener) {
    window.addEventListener('pointerdown', function (e) { DRUK.neer = e.composedPath()[0]; DRUK.op = null; }, true);
    window.addEventListener('pointerup', function (e) { DRUK.op = e.composedPath()[0]; }, true);
  }
  function naast(e, laag) { return e.target === laag && (!e.detail || !DRUK.neer || (DRUK.neer === laag && DRUK.op === laag)); }
  function infoVenster(root, t, titel, tekst, h) {  // the explanation window of the house style (Back, Esc, click outside)
    var sc = document.createElement('div'); sc.setAttribute('data-infovenster', '1');
    sc.setAttribute('style', 'position:fixed;inset:0;z-index:' + Z_POP + ';background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;' + RAND);
    sc.innerHTML = '<style>' + TIK + '</style><div style="width:100%;max-width:560px;max-height:min(85vh,calc(100% - 30px));overflow:auto;border-radius:12px;background:var(--hbp-kaart,var(--card-background-color,#1c1c1c));border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));box-shadow:0 8px 30px rgba(0,0,0,.5);padding:14px 16px;font-size:13px;line-height:1.55;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))"><div class="hbp-kop" style="--bt:14px;--bp:14px;--bz:16px;display:flex;align-items:center;gap:10px;margin-bottom:10px"><span class="terug hbp-tik" style="white-space:nowrap;flex:none;cursor:pointer;color:var(--hbp-accent,var(--primary-color,#03a9f4));font-size:13px;padding:2px 10px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px">‹ ' + esc(t.terug) + '</span><b style="font-size:15px">' + esc(titel) + '</b></div><div>' + eenvoudigeTekst(tekst) + '</div></div>';
    var dicht = function () { sc.remove(); document.removeEventListener('keydown', k); }, k = function (e) { if (e.key === 'Escape') dicht(); };
    sc.addEventListener('click', function (e) { if (naast(e, sc) || e.target.classList.contains('terug')) dicht(); });
    document.addEventListener('keydown', k); document.body.appendChild(sc);  // on the body, above the window it was opened from
    return sc;
  }
  // (23-12-2026) a window stays clear of the edges a phone keeps for itself: the clock and the camera at the top, the line at the bottom, the sides when it is turned. The dark layer gets a see-through border
  // as wide as that edge: what scrolls is cut off there (nothing shows behind the clock), a tap on it is still a tap next to the window, and on a computer the border is 0, so nothing changes there.
  var RAND = 'border-style:solid;border-color:transparent;border-width:' + ['top', 'right', 'bottom', 'left'].map(function (k) { return 'var(--safe-area-inset-' + k + ',env(safe-area-inset-' + k + ',0px))'; }).join(' ');
  // with a finger: Back and the cross can be tapped on 44 x 44 px (.hbp-tik; they do not look bigger), and a header that used to scroll away stays in view (.hbp-kop). --bt: the inner edge at the top of what scrolls,
  // --bp and --bz: the inner edge of the window itself. Not with a mouse.
  var TIK = '@media (pointer:coarse){.hbp-tik{position:relative}.hbp-tik::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:max(100%,44px);transform:translate(-50%,-50%)}' +
    '.hbp-balk{min-height:44px}.hbp-kop{position:sticky;top:calc(-1*var(--bt,0px));z-index:6;display:flex;align-items:center;min-height:48px;box-sizing:border-box;margin-top:calc(-1*var(--bp,0px));margin-left:calc(-1*var(--bz,0px));margin-right:calc(-1*var(--bz,0px));padding:0 var(--bz,0px);background:inherit;border-radius:16px 16px 0 0}}';
  var LV = { ZON: '#8b5cf6', ZONL: '#7c3aed', NET: '#3b82f6', NETL: '#2563eb', BAT: '#22c55e', BATL: '#1dab52', LAAD: '#06b6d4', LAADL: '#0891b2', UIT: '#ec4899', DOEL: '#f59e0b', DOELL: '#ca8208', ROOD: '#ef4444', GEEL: '#facc15' };
  function lvKl(h) { var L = licht(h); return { ZON: L ? LV.ZONL : LV.ZON, NET: L ? LV.NETL : LV.NET, BAT: L ? LV.BATL : LV.BAT, LAAD: L ? LV.LAADL : LV.LAAD, UIT: LV.UIT, DOEL: L ? LV.DOELL : LV.DOEL, HUIS: L ? '#64748b' : '#cbd5e1', ROOD: LV.ROOD, GEEL: L ? '#b49104' : LV.GEEL }; }
  var TXCAP = {
    nl: { titel: 'Capaciteit', sub: 'Wat de dure kwartieren per dag nodig hadden, naast wat je batterij kon leveren',
      nodig: 'Nodig', besch: 'Beschikbaar', gem: 'gemiddeld, rolling', opt: 'Ideaal nodig', kwh: 'kWh',
      weinig: 'Nog te weinig dagen: {n} van minimaal {min}. Vanaf {min} dagen volgt een eerste schatting.',
      leeg: 'Nog geen gegevens. De eerste dag verschijnt na middernacht.',
      f1: 'Op {a} van {n} dagen was er minder beschikbaar dan nodig.',
      f2: 'Op {a} van {n} dagen bleef meer dan {p}% van de capaciteit ongebruikt.', f2b: '',
      f3: 'Nodig per dag: gemiddeld {g} kWh, hoogste {m} kWh.',
      f4: 'Nu beschikbaar: {b} kWh. Ideaal nodig (gemiddeld): {o} kWh.',
      voet2: 'Het advies geldt voor het seizoen waarin je het meet; in de zomer ziet het er anders uit.',
      nodigGem: 'Nodig per dag, gemiddeld', beschNu: 'Nu beschikbaar', past: 'past', klein: 'te klein', van: 'van', nieuw: 'nieuwste',
      info: 'Past je batterij bij je huis? Dat zie je hier per dag, week, maand, kwartaal of jaar.\n\n**Nodig** is wat je huis in de dure kwartieren gebruikte en niet van de zon kreeg. **Beschikbaar** is wat je batterij kon geven. Voorbeeld: nodig 7 kWh en beschikbaar 5 kWh, dan kwam je batterij 2 kWh tekort. **Ideaal nodig** is het gemiddelde, naar boven afgerond.\n\nHet pijltje zegt of je batterij beter (▲) of minder goed (▼) paste dan de periode ervoor. Je ziet ook wat de batterij opbracht en wat er hooguit had gekund. Batterijplan gebruikt alleen echte dagen en schat niets.',
      week: 'Week', maand: 'Maand', kwartaal: 'Kwartaal', jaar: 'Jaar', dg: 'dg',
      puitleg: 'Opgebracht = wat Batterijplan met jouw batterij bespaarde. Mogelijk = met de optimale capaciteit van die periode. Benut = opgebracht gedeeld door mogelijk. Alleen echte dagbedragen, niets doorgerekend. Grijs = minder dan de helft van de dagen gemeten.', hOp: 'Opgebracht', hMog: 'Mogelijk', hBen: 'Benut', onvolledig: 'onvolledig' },
    en: { titel: 'Capacity', sub: 'What the expensive quarters needed each day, next to what your battery could deliver',
      nodig: 'Needed', besch: 'Available', gem: 'average, rolling', opt: 'Ideal needed', kwh: 'kWh',
      weinig: 'Too few days yet: {n} of at least {min}. A first estimate follows from {min} days.',
      leeg: 'No data yet. The first day appears after midnight.',
      f1: 'On {a} of {n} days less was available than needed.',
      f2: 'On {a} of {n} days more than {p}% of the capacity stayed unused.', f2b: '',
      f3: 'Needed per day: on average {g} kWh, highest {m} kWh.',
      f4: 'Available now: {b} kWh. Ideal needed (average): {o} kWh.',
      voet2: 'The advice applies to the season in which you measure it; summer will look different.',
      nodigGem: 'Needed per day, average', beschNu: 'Available now', past: 'fits', klein: 'too small', van: 'of', nieuw: 'newest',
      info: 'Does your battery fit your house? You see that here per day, week, month, quarter or year.\n\n**Needed** is what your house used in the expensive quarters and did not get from the sun. **Available** is what your battery could give. Example: needed 7 kWh and available 5 kWh, then your battery was 2 kWh short. **Ideally needed** is the average, rounded up.\n\nThe arrow says whether your battery fitted better (▲) or less well (▼) than the period before. You also see what the battery earned and what would have been possible at most. Batterijplan only uses real days and estimates nothing.',
      week: 'Week', maand: 'Month', kwartaal: 'Quarter', jaar: 'Year', dg: 'd',
      puitleg: 'Earned = what Batterijplan saved with your battery. Possible = with the optimal capacity of that period. Used = earned divided by possible. Only real day amounts, nothing extrapolated. Grey = less than half of the days measured.', hOp: 'Earned', hMog: 'Possible', hBen: 'Used', onvolledig: 'incomplete' },
    de: { titel: 'Kapazität', sub: 'Was die teuren Viertelstunden pro Tag brauchten, neben dem, was deine Batterie liefern konnte',
      nodig: 'Benötigt', besch: 'Verfügbar', gem: 'Durchschnitt, rollierend', opt: 'Ideal benötigt', kwh: 'kWh',
      weinig: 'Noch zu wenige Tage: {n} von mindestens {min}. Ab {min} Tagen folgt eine erste Schätzung.',
      leeg: 'Noch keine Daten. Der erste Tag erscheint nach Mitternacht.',
      f1: 'An {a} von {n} Tagen war weniger verfügbar als benötigt.',
      f2: 'An {a} von {n} Tagen blieb mehr als {p}% der Kapazität ungenutzt.', f2b: '',
      f3: 'Benötigt pro Tag: im Schnitt {g} kWh, höchstens {m} kWh.',
      f4: 'Jetzt verfügbar: {b} kWh. Ideal benötigt (Durchschnitt): {o} kWh.',
      voet2: 'Die Empfehlung gilt für die Jahreszeit, in der du misst; im Sommer sieht es anders aus.',
      nodigGem: 'Benötigt pro Tag, Durchschnitt', beschNu: 'Jetzt verfügbar', past: 'passt', klein: 'zu klein', van: 'von', nieuw: 'neueste',
      info: 'Passt deine Batterie zu deinem Haus? Das siehst du hier je Tag, Woche, Monat, Quartal oder Jahr.\n\n**Nötig** ist, was dein Haus in den teuren Viertelstunden verbrauchte und nicht von der Sonne bekam. **Verfügbar** ist, was deine Batterie geben konnte. Beispiel: nötig 7 kWh und verfügbar 5 kWh, dann fehlten deiner Batterie 2 kWh. **Ideal nötig** ist der Durchschnitt, aufgerundet.\n\nDer Pfeil sagt, ob deine Batterie besser (▲) oder schlechter (▼) passte als im Zeitraum davor. Du siehst auch, was die Batterie einbrachte und was höchstens möglich gewesen wäre. Batterijplan nutzt nur echte Tage und schätzt nichts.',
      week: 'Woche', maand: 'Monat', kwartaal: 'Quartal', jaar: 'Jahr', dg: 'T',
      puitleg: 'Gebracht = was Batterijplan mit deiner Batterie gespart hat. Möglich = mit der optimalen Kapazität dieses Zeitraums. Genutzt = gebracht geteilt durch möglich. Nur echte Tagesbeträge, nichts hochgerechnet. Grau = weniger als die Hälfte der Tage gemessen.', hOp: 'Gebracht', hMog: 'Möglich', hBen: 'Genutzt', onvolledig: 'unvollständig' }
  };
  // Colours as the sun chart of the house style: expected/ideal = purple (background), what you have = yellow/orange (foreground)
  var CP_PAARS = '#8B5CF6', CP_GEEL = '#F59E0B', CP_OPTK = '#22C55E';
  class BatterijplanCapaciteitCard extends HTMLElement {
    setConfig(c) {
      this._c = Object.assign({ taal: '', periode: 'week' }, c || {}); this.style.display = 'block';
      if (!this.shadowRoot) bewaarRoot(this.attachShadow({ mode: 'open' }));
      this._sig = null; this._per = this._per || this._c.periode;  // 1.0.8: the same choice of period as the window Opbrengst
    }
    getCardSize() { return 6; }
    getGridOptions() { return { columns: 'full', rows: 'auto' }; }
    _lng() { return taalVan(this._h, this._c); }
    _t() { return TXCAP[this._lng()] || TXCAP.nl; }
    _num(v, d) { return Number(v).toLocaleString(this._lng(), { minimumFractionDigits: d, maximumFractionDigits: d }); }
    _eur(v) { return (v < 0 ? '-' : '') + '€ ' + this._num(Math.abs(v), 2); }
    _fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
    _state(h) {  // 2.x has a sensor of its own for this; the totals per period are added here when they are not there
      var s = (h.states || {})['sensor.batterijplan_capaciteitsadvies']; if (!s) return null; var a = Object.assign({ status: s.state }, s.attributes);
      if (!a.totalen && a.perioden) { a.totalen = {}; Object.keys(a.perioden).forEach(function (p) { var r = a.perioden[p] || [], q = a.totalen[p] = { opgebracht: r.reduce(function (x, y) { return x + Number(y[4] || 0); }, 0), mogelijk: r.reduce(function (x, y) { return x + Number(y[5] || 0); }, 0) }; q.benut_pct = q.mogelijk > 0 ? Math.round(q.opgebracht / q.mogelijk * 100) : null; }); }
      return { state: s.state, last_updated: s.last_updated, attributes: { capaciteit: a } };
    }
    set hass(h) {
      this._h = h;
      var s = this._state(h);
      var sig = (s ? s.last_updated : '') + '|' + this._lng() + '|' + (h.themes && h.themes.darkMode) + '|' + this._per;
      if (sig === this._sig) return;
      this._sig = sig;
      this._render(s);
    }
    _rolling(reeks) {
      // Ideal needed = average of what the expensive quarters needed, over the complete days up to and including that day (min. 3, growing to 28). Incomplete days are excluded.
      var out = [];
      for (var i = 0; i < reeks.length; i++) {
        var win = reeks.slice(Math.max(0, i - 27), i + 1).filter(function (r) { return !r[6]; });
        if (win.length < 3) { out.push(null); continue; }
        out.push(win.reduce(function (s, r) { return s + r[1]; }, 0) / win.length);
      }
      return out;
    }
    _schaal(mx) {  // (23-12-2026) round steps, 4 to 6 lines with the zero, the top line above the highest number: [step, number of steps]
      var st = [0.5, 1, 2, 5, 10, 20, 25]; for (var f = 1; ; f *= 10) for (var i = f === 1 ? 0 : 3; i < st.length; i++) { var s = st[i] * f, n = Math.floor(mx / s + 1e-9) + 1; if (n <= 5) return [s, n]; }
    }
    _chart(reeks, ideal, t, lab) {
      // Areas as the sun chart of the house style: purple (needed/ideal) in the background, yellow (available) in the front
      var smal = window.innerWidth <= 520, W = smal ? 380 : 700, H = smal ? 210 : 230, L = smal ? 30 : 40, R = 12, T = 14, B = 32, n = reeks.length, self = this;
      var mx = 1;
      reeks.forEach(function (r) { mx = Math.max(mx, r[1], r[2]); });
      ideal.forEach(function (v) { if (v !== null) mx = Math.max(mx, v); });
      var sch = this._schaal(mx); mx = sch[0] * sch[1];
      var pw = W - L - R, ph = H - T - B, bw = pw / n;
      function y(v) { return T + ph - (v / mx) * ph; }
      function px(i) { return n === 1 ? L + pw / 2 : L + bw / 2 + i * (pw - bw) / (n - 1); }
      function pad(idx, v) { return [px(idx), y(v)]; }
      function curve(pts) {
        var d = 'M' + pts[0][0] + ',' + pts[0][1];
        for (var i = 0; i < pts.length - 1; i++) {
          var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, pts.length - 1)];
          var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
          var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
          var lo = Math.min(p1[1], p2[1]), hi = Math.max(p1[1], p2[1]);
          c1y = Math.min(Math.max(c1y, lo), hi); c2y = Math.min(Math.max(c2y, lo), hi);
          d += ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + p2[0] + ',' + p2[1];
        }
        return d;
      }
      var nod = reeks.map(function (r, i) { return pad(i, r[1]); });
      var bes = reeks.map(function (r, i) { return pad(i, r[2]); });
      var base0 = y(0);
      function lijn(pts, heel) {  // flat on to the left and the right edge of the grid (also with one point); ``heel`` false: it starts at its first point, because there is no figure before it
        var a = pts[0], z = pts[pts.length - 1];
        return (heel ? 'M' + L + ',' + a[1] + ' L' : 'M') + curve(pts).slice(1) + ' L' + (W - R) + ',' + z[1];
      }
      function area(pts, col, op) {
        return '<path d="' + lijn(pts, true) + ' L' + (W - R) + ',' + base0 + ' L' + L + ',' + base0 + ' Z" fill="' + col + '" fill-opacity="' + op + '"/>';
      }
      var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(t.titel + ', ' + this._nieuwste(reeks, ideal, t, lab)) + '">';
      for (var g = 0; g <= sch[1]; g++) {
        var gv = sch[0] * g;
        o += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(gv) + '" y2="' + y(gv) + '" style="stroke:var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)))"/>';
        o += '<text x="' + (L - 6) + '" y="' + (y(gv) + 4) + '" text-anchor="end" font-size="11" style="fill:var(--hbp-gedempt,var(--secondary-text-color,#9ca3af))">' + this._num(gv, sch[0] < 1 ? 1 : 0) + '</text>';
      }
      o += area(nod, CP_PAARS, 0.45);
      // the battery is the constant, so it is drawn light (thin fill + line); 'needed' stays the eye-catcher
      o += area(bes, CP_GEEL, 0.22);
      o += '<path d="' + lijn(bes, true) + '" fill="none" stroke="' + CP_GEEL + '" stroke-width="1.5" stroke-opacity=".8"/>';
      // the purple 'needed' line on top of the yellow, so it stays visible on days that needed less than the battery holds
      o += '<path d="' + lijn(nod, true) + '" fill="none" stroke="' + CP_PAARS + '" stroke-width="2.2"/>';
      var gp = [];
      ideal.forEach(function (v, i) { if (v !== null) gp.push(pad(i, v)); });
      if (gp.length) {
        o += '<path d="' + lijn(gp, ideal[0] !== null) + '" fill="none" stroke="' + CP_OPTK + '" stroke-width="2.2" stroke-dasharray="7 4"/>';
      }
      reeks.forEach(function (r, i) {
        var x = L + i * bw, onv = r[6];
        if (onv) o += '<rect x="' + x + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="#6b7280" fill-opacity=".12" stroke="#6b7280" stroke-opacity=".25" stroke-dasharray="4 3"/>';
        var label = (lab ? lab(r[0]) : r[0]) + ': ' + t.nodig + ' ' + self._num(r[1], 1) + ' kWh, ' + t.besch + ' ' + self._num(r[2], 1) + ' kWh' + (onv ? ' (' + (t.onvolledig || 'onvolledig') + ')' : '') + (i === n - 1 ? ' (' + t.nieuw + ')' : '');
        o += '<rect x="' + x + '" y="' + T + '" width="' + bw + '" height="' + ph + '" fill="transparent"><title>' + esc(label) + '</title></rect>';
        if (n <= 14) o += '<circle cx="' + px(i) + '" cy="' + y(r[1]) + '" r="3.6" fill="' + (onv ? '#6b7280' : CP_PAARS) + '" stroke="#1f2937" stroke-width="1.6"/>';
        var veel = smal ? 8 : 14, stap = Math.ceil(n / veel);  // a phone: a smaller drawing, so the letters stay as large as on a wide screen, and fewer dates
        if (n <= veel || (i % stap === 0 && n - 1 - i >= stap) || i === n - 1) {
          var p = String(r[0]).split('-');
          o += '<text x="' + px(i) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" style="fill:' + (onv ? '#6b7280' : 'var(--hbp-gedempt,var(--secondary-text-color,#9ca3af))') + '"' + (onv ? ' text-decoration="line-through"' : '') + '>' + esc(lab ? lab(r[0], true) : p[2] + '-' + p[1]) + '</text>';
        }
      });
      o += '</svg>';
      return o;
    }
    _nieuwste(kr, ideal, t, lab) {  // the figures of the newest period in words: the legend shows them, the tooltip and the screen reader say of which period they are
      var r = kr[kr.length - 1], v = ideal[ideal.length - 1];
      return t.nieuw + ' (' + this._lab(r[0]) + '): ' + t.besch + ' ' + this._num(r[2], 1) + ' ' + t.kwh + ', ' + t.nodig + ' ' + this._num(r[1], 1) + ' ' + t.kwh + (v === null || v === undefined ? '' : ', ' + t.opt + ' ' + this._num(v, 1) + ' ' + t.kwh);
    }
    _rows(a) {  // 1.0.8: the rows of the chosen period, newest first: [period, own days with euros, days in the period, ideal kWh, earned EUR, possible EUR, missed EUR, [lowest, highest usable kWh], mean need, mean usable]
      var p = a.perioden; if (typeof p === 'string') { try { p = JSON.parse(p.replace(/'/g, '"')); } catch (e) { p = {}; } }
      return lijstPts((p || {})[this._per]);
    }
    _lab(key, kort) {
      var m, loc = this._lng(), tx = TXT[loc] || TXT.nl, per = this._per;
      if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key))) return kort ? m[3] + '-' + m[2] : new Date(key + 'T12:00:00').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });
      if ((m = /^(\d{4})-W(\d{2})$/.exec(key))) return kort ? 'W' + Number(m[2]) : tx.opWeek + ' ' + Number(m[2]) + ' · ' + m[1];
      if ((m = /^(\d{4})-(\d{2})$/.exec(key))) return new Date(Number(m[1]), Number(m[2]) - 1, 1).toLocaleDateString(loc, kort ? { month: 'short' } : { month: 'long', year: 'numeric' });
      if ((m = /^(\d{4})-Q(\d)$/.exec(key))) return 'Q' + m[2] + (kort ? '' : ' ' + m[1]);
      return per ? key : key;
    }
    _render(s) {
      var h = this._h, t = this._t(), tx = TXT[this._lng()] || TXT.nl, K = lvKl(h), self = this, per = this._per, a = (s && s.attributes && s.attributes.capaciteit) || {}, st = a.status || '', n = a.dagen || 0, reeks = lijstPts(a.reeks);
      var rows = this._rows(a), eur = function (v) { return self._eur(v); };
      var pills = [['dag', tx.opDagen], ['week', tx.opWeken], ['maand', tx.opMaanden], ['kwartaal', tx.opKwartalen], ['jaar', tx.opJaar]].map(function (x) { return '<span class="pl' + (x[0] === per ? ' on' : '') + '" data-per="' + x[0] + '">' + esc(x[1]) + '</span>'; }).join('');
      var kop = '<div class="kop"><span class="titel">' + esc(t.titel) + '</span><span style="flex:1"></span>' + infoIc('data-info="1"', tx.hoeLees) + '</div><div class="sub">' + esc(t.sub) + '</div><div class="pls">' + pills + '</div>';
      var body = '';
      if (!s || !reeks.length) {
        body = '<div class="tekst">' + esc(t.leeg) + '</div>';
      } else {
        var opt = a.optimaal || 0, ideal, kr, lab = function (k, kort) { return self._lab(k, kort); };
        if (per === 'dag') { kr = reeks; ideal = this._rolling(reeks); lab = null; }
        else { kr = rows.slice().reverse().map(function (c) { return [c[0], c[8] == null ? c[3] : c[8], c[9] == null ? (c[7][0] + c[7][1]) / 2 : c[9], 0, 0, 0, false]; }); ideal = rows.slice().reverse().map(function (c) { return c[3]; }); }
        if (kr.length) {
          body += this._chart(kr, ideal, t, lab);
          var nw = kr[kr.length - 1], ni = ideal[ideal.length - 1], lg = function (kl, naam, v) { return '<span><i style="background:' + kl + '"></i>' + esc(naam) + ' <b>' + esc(v === null || v === undefined ? '–' : self._num(v, 1) + ' ' + t.kwh) + '</b></span>'; };
          body += '<div class="leg" title="' + esc(this._nieuwste(kr, ideal, t, lab)) + '">' + lg(CP_GEEL, t.besch, nw[2]) + lg(CP_PAARS, t.nodig, nw[1]) + (ideal.some(function (v) { return v !== null; }) ? lg(CP_OPTK, t.opt + (per === 'dag' ? ' (' + t.gem + ')' : ''), ni) : '') + '</div>';
        }
        if (rows.length) {  // the totals of the periods shown, like the window Opbrengst
          var T = (a.totalen || {})[per] || {}, heeft = T.opgebracht !== null && T.opgebracht !== undefined;  // (26-12-2026, klus 33) worked out in capacity.py, the same figures as are shared with an EMS
          var blok = function (k, v, sub) { return '<div class="bk"><div class="o">' + esc(k) + '</div><div class="g">' + esc(v) + '</div>' + (sub ? '<div class="s">' + esc(sub) + '</div>' : '') + '</div>'; };
          var sinds = rows.length ? self._lab(rows[rows.length - 1][0]) : '';
          body += '<div class="tot"><div class="s">' + esc(tx.opTot) + ' · ' + esc(tx.opLaatste) + ' ' + rows.length + ' · ' + esc(tx.opSinds) + ' ' + esc(sinds) + '</div><div class="bks">' +
            blok(t.nodigGem, a.nodig_gem != null ? self._num(a.nodig_gem, 1) + ' ' + t.kwh : '–', '') + blok(t.beschNu, a.beschikbaar != null ? self._num(a.beschikbaar, 1) + ' ' + t.kwh : '–', t.opt + ' ' + self._num(opt, 0) + ' ' + t.kwh) +
            blok(t.hOp, heeft ? eur(T.opgebracht) : '–', heeft ? t.hMog + ' ' + eur(T.mogelijk) : '') + blok(t.hBen, T.benut_pct != null ? T.benut_pct + ' %' : '–', '') + '</div></div>';
        }
        if (st === 'te_weinig_dagen') {
          body += '<div class="tekst">' + esc(this._fill(t.weinig, { n: n, min: a.min_dagen || 7 })) + '</div>';
        } else {
          var f = this._fill.bind(this);
          body += '<ul>' +
            '<li>' + esc(f(t.f1, { a: a.dagen_te_weinig, n: n })) + '</li>' +
            '<li>' + esc(f(t.f2, { a: a.dagen_over, n: n, p: 15 }) + (a.dagen_te_weinig + a.dagen_over > n ? t.f2b : '')) + '</li>' +  // (23-12-2026) both can be true on one day; it is only said when the two numbers together are more than the days. capacity.py: the day is planned again from an empty battery, so not everything can be used (expensive hours before it is charged, its power) or pays
            '<li>' + esc(f(t.f3, { g: this._num(a.nodig_gem, 1), m: this._num(a.nodig_max, 1) })) + '</li>' +
            '<li><b>' + esc(f(t.f4, { b: this._num(a.beschikbaar, 1), o: this._num(this._rolling(reeks)[reeks.length - 1] || a.nodig_gem || 0, 1) })) + '</b></li></ul>';  // (23-12-2026) the average of the same days as the line above, whatever period is chosen; the newest period is in the legend
        }
        if (rows.length) {  // the tiles: the patterns of the periods on top, newest first, the trend first (an arrow), a bar of needed against available
          body += '<div class="kts">' + rows.map(function (c, i) {
            var o = rows[i + 1], tr = '·', leeg = c[4] === null || c[5] === null || c[4] === undefined || c[5] === undefined;
            if (!leeg && o && o[4] !== null && o[5] !== null && o[4] !== undefined && o[5] !== undefined && c[5] > 0 && o[5] > 0) { var x = c[4] / c[5], y = o[4] / o[5]; tr = x > y + 0.02 ? '▲' : (x < y - 0.02 ? '▼' : '='); }
            var nod = c[8] == null ? c[3] : c[8], bes = c[9] == null ? (c[7][0] + c[7][1]) / 2 : c[9], klein = nod > bes + 0.05;
            var kl = klein ? K.DOEL : K.BAT, pk = tr === '▲' ? K.BAT : tr === '▼' ? K.DOEL : 'var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))';
            var deel = per !== 'dag' && c[1] < c[2] ? ' <span class="ps">' + c[1] + '/' + c[2] + ' ' + esc(t.dg) + '</span>' : '';
            return '<div class="kt"' + (i > 0 && per !== 'dag' && c[1] < c[2] / 2 ? ' style="opacity:.6"' : '') + '><div class="s"><span style="color:' + pk + '">' + tr + '</span> ' + esc(self._lab(c[0])) + deel + '</div><div class="bar"><i style="width:' + Math.max(Math.min(Math.round(nod / Math.max(bes, 0.01) * 100), 100), 3) + '%;background:' + kl + '"></i></div>' +
              '<div class="g" style="color:' + kl + '">' + esc(self._num(nod, 1)) + ' <span class="nb van">' + esc('/ ' + self._num(bes, 0) + ' ' + t.kwh) + '</span></div><div class="s"><span class="nb">' + esc(klein ? t.klein : t.past) + (leeg ? '' : ' ·') + '</span>' + (leeg ? '' : ' <span class="nb">' + esc(eur(c[4])) + '</span>' + (c[5] > c[4] ? ' <span class="nb">' + esc(t.van + ' ' + eur(c[5])) + '</span>' : '')) + '</div></div>';
          }).join('') + '</div><div class="voet">' + esc(t.puitleg) + '</div>';
        }
        body += '<div class="voet">' + esc(t.voet2) + '</div>';
      }
      this.shadowRoot.innerHTML = '<style>:host{display:block}ha-card{padding:12px 14px}.s{font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.o{font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.g{font-size:22px;font-weight:600}.ps{color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));font-size:11px}' +
        '.pls{display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px;margin:12px 0}.pl{text-align:center;font-weight:600;padding:9px 6px;border-radius:12px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));cursor:pointer}.pl.on{background:#0e7490;border-color:#0e7490;color:#fff}' +
        '.tot{border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;padding:12px;margin:12px 0}.bks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:8px}.bk .s{font-weight:600}' +
        '.kts{display:grid;grid-template-columns:repeat(auto-fill,minmax(max(150px,(100% - 30px)/4),1fr));gap:10px;margin-top:10px}.nb{white-space:nowrap}.van{font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}@media (max-width:520px){.kts{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.kts .kt{padding:9px 10px}}.kt{border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));border-radius:12px;padding:10px 12px}.bar{height:8px;border-radius:4px;background:rgba(148,163,184,.25);margin:8px 0}.bar i{display:block;height:8px;border-radius:4px}.kt .g{font-size:18px}' +
        '.cexp{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px}.knop{font:inherit;font-size:14px;padding:9px 18px;border-radius:999px;border:2px solid #0e7490;background:transparent;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));cursor:pointer}.i{--mdc-icon-size:16px;cursor:pointer}' +
        '.kop{display:flex;align-items:baseline;gap:10px}.titel{font-size:18px;font-weight:600;color:var(--hbp-tekst,var(--primary-text-color,#fff))}' +
                '.sub{font-size:12.5px;color:var(--hbp-gedempt,var(--secondary-text-color,#9ca3af));margin:2px 0 8px}' +
        '.leg{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;color:var(--hbp-gedempt,var(--secondary-text-color,#9ca3af));margin:4px 0 8px}.leg i{display:inline-block;width:16px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}.leg b{font-weight:600;color:var(--hbp-tekst,var(--primary-text-color,#fff));white-space:nowrap}' +
        'ul{margin:6px 0 8px;padding-left:18px;font-size:14px;line-height:1.55;color:var(--hbp-tekst,var(--primary-text-color,#fff))}' +
        '.tekst{font-size:13px;line-height:1.5;color:var(--hbp-tekst,var(--primary-text-color,#fff));margin:6px 0}.klein{font-size:12.5px;color:var(--hbp-gedempt,var(--secondary-text-color,#9ca3af))}' +
        '.voet{font-size:11.5px;line-height:1.5;color:var(--hbp-gedempt,var(--secondary-text-color,#9ca3af));border-top:1px solid #ffffff14;margin-top:10px;padding-top:8px}</style>' +
        '<style>ha-card{background:var(--hbp-kaart,var(--ha-card-background,var(--card-background-color,#fff)));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));border-color:var(--hbp-lijn,var(--ha-card-border-color,var(--divider-color,#e0e0e0)))}</style><ha-card>' + kop + body + '</ha-card>';
      var R = this.shadowRoot;
      R.querySelectorAll('[data-per]').forEach(function (el) { el.addEventListener('click', function () { self._per = el.getAttribute('data-per'); self._sig = null; self._render(s); }); });
      var ib = R.querySelector('[data-info]'); if (ib) ib.addEventListener('click', function () { infoVenster(R, tx, tx.hoeLees, t.info, self._h); });
    }
  }
  if (!customElements.get('batterijplan-capaciteit')) customElements.define('batterijplan-capaciteit', BatterijplanCapaciteitCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'batterijplan-capaciteit', name: 'Batterijplan capaciteit', description: 'Nodig per dag naast beschikbaar' });
});
