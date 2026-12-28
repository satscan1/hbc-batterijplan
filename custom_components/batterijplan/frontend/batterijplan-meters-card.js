// Project tag: [BATTERIJPLAN]
// Kaart "live" (knop Meters): huis, zon, net en batterij van nu, de stroomverdeling en de grafiek Nul op de Meter. Bron: sensor.batterijplan_live.
// Config: taal: nl|en|de (standaard: taal van het profiel).
// bron: Batterijplan Pro 1.2.2, overgenomen 27-12-2026 (batterijplanpro-card.js, BatterijplanProLive): eigen kopie onder eigen namen, met de gegevens van 2.x.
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
    nl: {"loc":"nl-NL","terug":"Terug","hoeLees":"Hoe lees je dit?","iLiveHist":"Bovenaan staat hoeveel stroom je nu van het net haalt of teruglevert.\n\n- De dikke blauwe lijn is het **net**: boven nul haal je stroom van het net, onder nul lever je terug.\n- De groene lijn is de **thuisbatterij**: boven nul laadt hij, onder nul geeft hij stroom.\n\nGaat het goed, dan loopt de blauwe lijn vlak langs nul. Voorbeeld: je zet de oven aan. Dan zakt de groene lijn, en blijft de blauwe bij nul.\n\nJe ziet 5 of 30 minuten. De regel onder de grafiek telt altijd de laatste 30 minuten, en alleen als HBC je meter op nul probeerde te houden.","lvMeer":"meer dan 99 u","lvUur":"u","lvAfname":"afname","lvTerug":"teruglevering","lvAutoK":"Auto","lvAutoLaadt":"laadt","lvAutoWOnb":"laadt, vermogen onbekend","lvAutoNiet":"laadt niet","lvLad":"laden","lvOnt":"ontladen","lvBat":"Batterij","lvRust":"rust","lvActief":"aan het werk","lvBatN":"Batterij","lvNet":"Net","lvHuis":"Huis","lvZon":"Zon","lvFlow":"Stroomverdeling","lvTitel":"Live","lvGeen":"Nog geen live gegevens: Batterijplan wacht op de eerste meting.","lvRestTitel":"Batterij resterend","lvVol":"tot vol","lvNog":"nog ","lvBijg":"bijgewerkt","lvRNet":"net","lvRBat":"thuisbatterij samen","lvStand":{"laden":"laden","ontladen":"ontladen","gemengd":"gemengd","rust":"rust","stop":"stop"},"lvTerug2":"teruglevering","lvNetNu":"net nu","lvHRegelNom":"Laatste 30 min, tijdens Nul op de Meter: {p} % binnen ±50 W · gemiddeld {g} · {n}","lvHP1":"piek","lvHPn":"pieken","lvHRegelNomGeen":"Laatste 30 min: HBC deed geen Nul op de Meter, of er is nog geen meting.","lvHistN":"Nul op de Meter, laatste {n} minuten (W)","lvSomTxt":"net: + afname, − teruglevering · thuisbatterij: + laden, − ontladen (gemeten)","iLiveFlowAuto":"Hier zie je waar je stroom nu vandaan komt en waar hij heen gaat. Hoe dikker de pijl, hoe meer stroom.\n\nVoorbeeld: de zon geeft 2.000 W en je huis gebruikt 500 W. Dan gaat er 500 W naar je huis en de rest naar de batterij. Wat de batterij niet kan opnemen, gaat naar het net.\n\nJe auto heeft een eigen blok; **Huis** is je huis zonder de auto. De auto krijgt eerst stroom van de zon en daarna van het net.","iLiveFlow":"Hier zie je waar je stroom nu vandaan komt en waar hij heen gaat. Hoe dikker de pijl, hoe meer stroom.\n\nVoorbeeld: de zon geeft 2.000 W en je huis gebruikt 500 W. Dan gaat er 500 W naar je huis en de rest naar de batterij. Wat de batterij niet kan opnemen, gaat naar het net."},
    en: {"loc":"en-GB","terug":"Back","hoeLees":"How to read this?","iLiveHist":"At the top you see how much power you take from the grid or feed in now.\n\n- The thick blue line is the **grid**: above zero you take power from the grid, below zero you feed in.\n- The green line is the **home battery**: above zero it charges, below zero it gives power.\n\nWhen it goes well, the blue line runs close to zero. Example: you switch on the oven. The green line then drops, and the blue one stays at zero.\n\nYou see 5 or 30 minutes. The line below the chart always counts the last 30 minutes, and only when HBC tried to keep your meter at zero.","lvMeer":"more than 99 h","lvUur":"h","lvAfname":"import","lvTerug":"export","lvAutoK":"Car","lvAutoLaadt":"charging","lvAutoWOnb":"charging, power unknown","lvAutoNiet":"not charging","lvLad":"charging","lvOnt":"discharging","lvBat":"Battery","lvRust":"idle","lvActief":"working","lvBatN":"Battery","lvNet":"Grid","lvHuis":"House","lvZon":"Solar","lvFlow":"Power flow","lvTitel":"Live","lvGeen":"No live data yet: Batterijplan is waiting for the first measurement.","lvRestTitel":"Battery remaining","lvVol":"to full","lvNog":"","lvBijg":"updated","lvRNet":"grid","lvRBat":"home battery together","lvStand":{"laden":"charge","ontladen":"discharge","gemengd":"mixed","rust":"rest","stop":"stop"},"lvTerug2":"feed-in","lvNetNu":"grid now","lvHRegelNom":"Last 30 min, during Zero Grid: {p} % within ±50 W · mean {g} · {n}","lvHP1":"peak","lvHPn":"peaks","lvHRegelNomGeen":"Last 30 min: HBC did no Zero Grid, or there is no measurement yet.","lvHistN":"Zero Grid, last {n} minutes (W)","lvSomTxt":"grid: + import, − feed-in · home battery: + charge, − discharge (measured)","iLiveFlowAuto":"Here you see where your power comes from now and where it goes. The thicker the arrow, the more power.\n\nExample: the sun gives 2,000 W and your house uses 500 W. Then 500 W goes to your house and the rest to the battery. What the battery cannot take goes to the grid.\n\nYour car has its own block; **House** is your house without the car. The car first gets power from the sun and then from the grid.","iLiveFlow":"Here you see where your power comes from now and where it goes. The thicker the arrow, the more power.\n\nExample: the sun gives 2,000 W and your house uses 500 W. Then 500 W goes to your house and the rest to the battery. What the battery cannot take goes to the grid."},
    de: {"loc":"de-DE","terug":"Zurück","hoeLees":"Wie liest man das?","iLiveHist":"Oben steht, wie viel Strom du jetzt aus dem Netz holst oder einspeist.\n\n- Die dicke blaue Linie ist das **Netz**: über null holst du Strom aus dem Netz, unter null speist du ein.\n- Die grüne Linie ist der **Heimspeicher**: über null lädt er, unter null gibt er Strom.\n\nLäuft es gut, verläuft die blaue Linie nah an null. Beispiel: du schaltest den Backofen ein. Dann sinkt die grüne Linie, und die blaue bleibt bei null.\n\nDu siehst 5 oder 30 Minuten. Die Zeile unter der Grafik zählt immer die letzten 30 Minuten, und nur wenn HBC versuchte, deinen Zähler auf null zu halten.","lvMeer":"mehr als 99 Std.","lvUur":"Std.","lvAfname":"Bezug","lvTerug":"Einspeisung","lvAutoK":"Auto","lvAutoLaadt":"lädt","lvAutoWOnb":"lädt, Leistung unbekannt","lvAutoNiet":"lädt nicht","lvLad":"Laden","lvOnt":"Entladen","lvBat":"Batterie","lvRust":"Ruhe","lvActief":"arbeitet","lvBatN":"Batterie","lvNet":"Netz","lvHuis":"Haus","lvZon":"Solar","lvFlow":"Leistungsfluss","lvTitel":"Live","lvGeen":"Noch keine Live-Daten: Batterijplan wartet auf die erste Messung.","lvRestTitel":"Batterie Restzeit","lvVol":"bis voll","lvNog":"noch ","lvBijg":"aktualisiert","lvRNet":"Netz","lvRBat":"Heimspeicher zusammen","lvStand":{"laden":"laden","ontladen":"entladen","gemengd":"gemischt","rust":"Ruhe","stop":"Stopp"},"lvTerug2":"Einspeisung","lvNetNu":"Netz jetzt","lvHRegelNom":"Letzte 30 Min, während Null am Zähler: {p} % innerhalb ±50 W · Mittel {g} · {n}","lvHP1":"Spitze","lvHPn":"Spitzen","lvHRegelNomGeen":"Letzte 30 Min: HBC machte kein Null am Zähler, oder es gibt noch keine Messung.","lvHistN":"Null am Zähler, letzte {n} Minuten (W)","lvSomTxt":"Netz: + Bezug, − Einspeisung · Heimspeicher: + laden, − entladen (gemessen)","iLiveFlowAuto":"Hier siehst du, woher dein Strom jetzt kommt und wohin er geht. Je dicker der Pfeil, desto mehr Strom.\n\nBeispiel: die Sonne gibt 2.000 W und dein Haus verbraucht 500 W. Dann gehen 500 W in dein Haus und der Rest in die Batterie. Was die Batterie nicht aufnehmen kann, geht ins Netz.\n\nDein Auto hat einen eigenen Block; **Haus** ist dein Haus ohne das Auto. Das Auto bekommt zuerst Strom von der Sonne und danach aus dem Netz.","iLiveFlow":"Hier siehst du, woher dein Strom jetzt kommt und wohin er geht. Je dicker der Pfeil, desto mehr Strom.\n\nBeispiel: die Sonne gibt 2.000 W und dein Haus verbraucht 500 W. Dann gehen 500 W in dein Haus und der Rest in die Batterie. Was die Batterie nicht aufnehmen kann, geht ins Netz."}
  };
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
  function lvKlM(h) { var k = lvKl(h); k.ZON = '#F59E0B'; k.NET = window.BatterijplanKleur && window.BatterijplanKleur.blauw(h) ? '#60a5fa' : '#2563eb'; k.DOEL = '#8B5CF6'; k.AUTO = '#14B8A6'; return k; }
  function lvW(t, w) { return w === null || w === undefined || !isFinite(Number(w)) ? '–' : Math.round(Number(w)).toLocaleString(t.loc) + ' W'; }
  function lvDuur(t, min) { if (min === null || min === undefined) return ''; if (min >= 99 * 60 + 59) return t.lvMeer; return Math.floor(min / 60) + ':' + ('0' + (min % 60)).slice(-2) + ' ' + t.lvUur; }
  function lvRuns(points) {  // split [[t, v|null], ...] into runs without gaps
    var out = [], cur = [];
    points.forEach(function (p) { if (p[1] === null || !isFinite(p[1])) { if (cur.length) out.push(cur); cur = []; } else cur.push(p); });
    if (cur.length) out.push(cur);
    return out;
  }
  function lvStap(span, target) {
    var raw = span / Math.max(target, 1), p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  }
  function lvHm(ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  var LV_TIP = 'padding:8px 10px;font-size:10px;width:max-content;max-width:260px;box-sizing:border-box;background:color-mix(in srgb,var(--hbp-kaart,var(--card-background-color,#1c1c1c)) 85%,transparent);border-radius:6px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:600;';
  function lvTipRij(naam, waarde, kl) { return '<div style="display:flex;align-items:center;gap:6px;margin:2px 0;"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + kl + ';flex-shrink:0;"></span><span style="color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));min-width:88px;font-weight:700;">' + esc(naam) + '</span><span style="font-weight:700;margin-left:auto;">' + esc(waarde) + '</span></div>'; }
  class BatterijplanLive extends HTMLElement {
    setConfig(c) { this._c = Object.assign({ taal: '' }, c || {}); this.style.display = 'block'; if (!this.shadowRoot) bewaarRoot(this.attachShadow({ mode: 'open' })); this._sig = null; }
    getCardSize() { return 12; }
    getGridOptions() { return { columns: 'full', rows: 'auto' }; }
    set hass(h) {
      this._h = h; var S = h.states || {};
      var ls = this._sensor(S), sig = (ls ? ls.last_updated + '|' + ls.state : '-') + (h.themes && h.themes.darkMode) + taalVan(h, this._c);
      if (sig === this._sig) return; this._sig = sig; this._render();
    }
    _sensor(S) { return S[this._c.sensor || 'sensor.batterijplan_live'] || S['sensor.batterijplan_live_2']; }
    _flow(t, K, lv) {
      var fl = lv.stroom, W = 640, ev = !!lv.heeft_ev, H = ev ? 345 : 250;
      if (!fl) return '';
      var zon = lv.heeft_zon, s = '', eenh = lv.eenheden || [];
      var som = function (k) { return eenh.reduce(function (a, u) { return a + (Number(u[k]) || 0); }, 0); }, tot = som('bruikbaar_kwh'), pct = tot > 0 ? Math.round(100 * som('nu_kwh') / tot) : null;
      var rg = eenh.slice(0, 4), meer = eenh.length - rg.length;
      var bw = 112, bh = 52, bwb = 150, bhb = 58 + 11 * (rg.length + (meer > 0 ? 1 : 0)), cy = 125, bx = 555, top = cy - bhb / 2, bot = cy + bhb / 2;
      var N = { zon: [320, 34], net: [70, cy], huis: [320, cy], auto: [320, 262] };
      var node = function (k, kl, naam, w, sub) {
        var p = N[k];
        return '<rect x="' + (p[0] - bw / 2) + '" y="' + (p[1] - bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="10" fill="var(--hbp-kaart,var(--card-background-color,#1c1c1c))" stroke="' + kl + '" stroke-width="2"/><rect x="' + (p[0] - bw / 2) + '" y="' + (p[1] - bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="10" fill="' + kl + '" fill-opacity=".10"/>' +
          '<text x="' + p[0] + '" y="' + (p[1] - 8) + '" font-size="11" text-anchor="middle" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))">' + esc(naam) + '</text>' +
          '<text x="' + p[0] + '" y="' + (p[1] + 8) + '" font-size="15" font-weight="600" text-anchor="middle" fill="' + kl + '">' + esc(w) + '</text>' +
          (sub ? '<text x="' + p[0] + '" y="' + (p[1] + 21) + '" font-size="9" text-anchor="middle" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))">' + esc(sub) + '</text>' : '');
      };
      // the lines between the parts are always there (faint); the thick arrows on top show what flows now
      var P = { zh: 'M320,62 L320,96', zn: 'M276,52 C200,60 130,80 96,98', zb: 'M364,52 C450,56 540,70 548,' + (top - 2), nh: 'M128,125 L258,125', bh: 'M' + (bx - bwb / 2) + ',125 L382,125',
        nb: 'M70,153 C70,' + (ev ? 352 : 238) + ' ' + bx + ',' + (ev ? 352 : 238) + ' ' + bx + ',' + (bot + 2), bn: 'M' + bx + ',' + (bot + 2) + ' C' + bx + ',' + (ev ? 352 : 238) + ' 70,' + (ev ? 352 : 238) + ' 70,153',
        za: 'M376,38 C446,52 452,210 376,248', na: 'M96,153 C140,236 214,262 262,262', ba: 'M' + (bx - bwb / 2) + ',168 C452,236 410,268 378,268' };
      var lijn = function (d, kl) { return '<path d="' + d + '" fill="none" stroke="' + kl + '" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round"/>'; };
      s += (zon ? lijn(P.zh, K.ZON) + lijn(P.zn, K.ZON) + lijn(P.zb, K.ZON) : '') + lijn(P.nh, K.NET) + lijn(P.bh, K.BAT) + lijn(P.nb, K.NET) + (ev ? (zon ? lijn(P.za, K.ZON) : '') + lijn(P.na, K.NET) + lijn(P.ba, K.BAT) : '');
      var pad = function (kl, w, d, lx, ly) {
        if (!(w >= 50)) return '';
        var sw = (2 + 8 * Math.min(1, w / 6000)).toFixed(1);
        return '<path d="' + d + '" fill="none" stroke="' + kl + '" stroke-width="' + sw + '" stroke-linecap="round" marker-end="url(#pijl)" stroke-opacity=".9"/>' +
          '<text x="' + lx + '" y="' + ly + '" font-size="10" text-anchor="middle" fill="var(--hbp-tekst,var(--primary-text-color,#e1e1e1))" stroke="var(--hbp-kaart,var(--card-background-color,#1c1c1c))" stroke-width="3" paint-order="stroke">' + esc(Math.round(w).toLocaleString(t.loc) + ' W') + '</text>';
      };
      if (zon) {
        s += pad(K.ZON, fl.zon_huis, P.zh, 334, 82) + pad(K.ZON, fl.zon_net, P.zn, 170, 66) + pad(K.ZON, fl.zon_bat, P.zb, 482, 62);
      }
      s += pad(K.NET, fl.net_huis, P.nh, 192, 117) + pad(K.BAT, fl.bat_huis, P.bh, 431, 117) + pad(K.NET, fl.net_bat, P.nb, 320, ev ? 318 : 226) + pad(K.BAT, fl.bat_net, P.bn, 320, ev ? 318 : 226);
      if (ev) s += (zon ? pad(K.ZON, fl.zon_auto, P.za, 452, 180) : '') + pad(K.NET, fl.net_auto, P.na, 140, 246) + pad(K.BAT, fl.bat_auto, P.ba, 440, 262);
      var netTx = lv.net_w === null ? '–' : lvW(t, Math.abs(lv.net_w)), netSub = lv.net_w === null ? '' : (lv.net_w >= 0 ? t.lvAfname : t.lvTerug);
      var huisTot = lv.huis_w === null || lv.huis_w === undefined ? null : lv.huis_w, evSub = '', evKnoop = ev ? node('auto', K.AUTO, t.lvAutoK, lv.ev_w === null || lv.ev_w === undefined ? '–' : lvW(t, lv.ev_w), lv.ev_w >= 50 ? t.lvAutoLaadt : lv.ev_w === null || lv.ev_w === undefined ? t.lvAutoWOnb : t.lvAutoNiet) : '';
      var batW = lv.batterij_w, batSub = (pct === null ? '' : pct + ' %') + (batW === null ? '' : (batW >= 50 ? ' · ' + t.lvLad : batW <= -50 ? ' · ' + t.lvOnt : ''));
      var grijs = 'font-size="9" text-anchor="middle" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))"';
      var bat = '<rect x="' + (bx - bwb / 2) + '" y="' + top + '" width="' + bwb + '" height="' + bhb + '" rx="10" fill="var(--hbp-kaart,var(--card-background-color,#1c1c1c))" stroke="' + K.BAT + '" stroke-width="2"/><rect x="' + (bx - bwb / 2) + '" y="' + top + '" width="' + bwb + '" height="' + bhb + '" rx="10" fill="' + K.BAT + '" fill-opacity=".10"/>' +
        '<text x="' + bx + '" y="' + (top + 15) + '" font-size="11" text-anchor="middle" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))">' + esc(t.lvBat) + '</text>' +
        '<text x="' + bx + '" y="' + (top + 32) + '" font-size="15" font-weight="600" text-anchor="middle" fill="' + K.BAT + '">' + esc(batW === null ? '–' : lvW(t, Math.abs(batW))) + '</text>' +
        '<text x="' + bx + '" y="' + (top + 44) + '" ' + grijs + '>' + esc(batSub) + '</text>';
      rg.forEach(function (u, i) {  // one battery: at work or resting; more batteries: HBC gives one power for all together, so per battery its charge
        var tx = u.rust === true ? t.lvRust : u.rust === false ? t.lvActief : u.soc === null || u.soc === undefined ? '–' : Math.round(u.soc) + ' %';
        bat += '<text x="' + bx + '" y="' + (top + 57 + i * 11) + '" ' + grijs + '>' + esc(t.lvBatN + ' ' + (u.nr || i + 1) + ' · ' + tx) + '</text>';
      });
      if (meer > 0) bat += '<text x="' + bx + '" y="' + (top + 57 + rg.length * 11) + '" ' + grijs + '>+' + meer + '</text>';
      s += node('net', lv.net_w !== null && lv.net_w < 0 ? K.BAT : K.NET, t.lvNet, netTx, netSub) + node('huis', K.HUIS, t.lvHuis, lvW(t, huisTot), evSub) + evKnoop + bat;
      if (zon) s += node('zon', K.ZON, t.lvZon, lvW(t, lv.zon_w), '');
      var defs = '<defs><marker id="pijl" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>';
      return '<div class="gt">' + esc(t.lvFlow) + ' ' + infoIc('data-i="' + (ev ? 'iLiveFlowAuto' : 'iLiveFlow') + '"', t.hoeLees) + '</div><svg class="fl" viewBox="0 0 ' + W + ' ' + H + '">' + defs + s + '</svg>';
    }
    connectedCallback() {  // draw the chart at the real width, as the source does (ResizeObserver)
      var self = this;
      if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(function () { var el = self.shadowRoot && self.shadowRoot.querySelector('.hp'), w = el ? el.clientWidth : 0; if (w && Math.abs(w - (self._hw || 0)) > 4) { self._hw = w; self._sig = null; if (self._h) self.hass = self._h; } }); this._ro.observe(this); }
    }
    disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } }
    _render() {
      var h = this._h; if (!h) return;
      var S = h.states || {}, L = taalVan(h, this._c), t = TXT[L], K = lvKlM(h), self = this;
      var ls = this._sensor(S), lv = (ls && ls.attributes) || {};
      var stijl = '<style>ha-card{padding:8px 12px}.k{display:flex;align-items:baseline;gap:4px 12px;flex-wrap:wrap;margin-bottom:2px}.tt{font-size:15px;font-weight:600;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.dt{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}' +
        '.mb{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.3px;border:2px solid;border-radius:12px;padding:2px 9px}.gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px 18px;align-items:start;margin-top:12px}.bk{min-width:0;container-type:inline-size}.bk>.gt:first-child{margin-top:8px}.gr>.bk>.gt:first-child{margin-top:0}.st{display:flex;flex-direction:column;gap:8px;margin-top:6px}.st>.bk>.gt:first-child{margin-top:0}.st>.bk:empty{display:none}.bal{display:flex;flex-direction:column;gap:5px}.bl{border:1px solid rgba(148,163,184,.25);border-radius:10px;padding:3px 8px}.bh{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px}.bt{font-size:12px;font-weight:600}.bn{font-size:13px;font-weight:600}.bi{font-size:10px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.bw{display:flex;align-items:center;gap:6px;margin-top:2px}.bs{font-size:10px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));min-width:34px}.bs:first-child{text-align:right}.bb{position:relative;flex:1;height:10px;border-radius:5px;overflow:hidden;background:rgba(148,163,184,.15)}.bb i{position:absolute;top:0;bottom:0}.bb .nul{width:2px;margin-left:-1px;background:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));opacity:.6}.bb .mk{width:3px;margin-left:-1.5px;background:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}@container (min-width:700px){.st>.bk>.fl{width:calc(50% - 6px);margin-left:auto;margin-right:auto}}.r{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}@container (min-width:560px){.r{grid-template-columns:repeat(4,1fr)}}@container (min-width:620px){.r.v5{grid-template-columns:repeat(5,1fr)}}.b{border:1px solid rgba(148,163,184,.25);border-radius:10px;padding:4px 9px;min-width:0}' +
        '.g{font-size:17px;font-weight:600}.g small{font-size:11px;font-weight:400}.o{font-size:12px;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.s{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}.w{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-top:4px}' +
        '.gt{font-size:12px;font-weight:600;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));margin:8px 0 2px}svg{width:100%;height:auto;display:block}.lg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-top:2px}.lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}' +
        '.lgr{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-top:4px}.lr{display:inline-flex;align-items:center;gap:5px;cursor:pointer}.lr input{margin:0;cursor:pointer}.lr .lw{color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));font-weight:600;font-variant-numeric:tabular-nums}.vk{font:inherit;font-size:11px;padding:2px 8px;border-radius:10px;border:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));background:none;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));cursor:pointer}.vk.on{background:#0e7490;border-color:#0e7490;color:#fff}.nn{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 6px;margin:2px 0 4px}.nn b{font-size:26px;font-weight:600;font-variant-numeric:tabular-nums}.nn span{font-size:14px;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}.nn small{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));margin-left:auto}details.rt{margin-top:6px;border-top:1px solid var(--hbp-lijn,var(--divider-color,rgba(148,163,184,.25)));padding-top:4px}details.rt summary{cursor:pointer;font-size:12px;font-weight:600;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1));padding:2px 0}' +
        '.chips{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;margin:0 0 2px}.chip{display:flex;flex-direction:column;align-items:flex-start}.chip .cv{font-size:18px;font-weight:400;line-height:1.15}.chip .cu{font-size:12px;margin-left:2px;opacity:.9}.chip .cn{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))}' +
        '.mr{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.mc{border:1px solid rgba(148,163,184,.25);border-radius:12px;padding:6px 8px;text-align:center}.mt{font-size:13px;font-weight:600}.ms{font-size:11px;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));line-height:1.5}.pz{color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))}' +
        '.bar{height:5px;border-radius:3px;background:rgba(148,163,184,.25);margin:3px 0}.bar i{display:block;height:5px;border-radius:3px}table{width:100%;border-collapse:collapse;font-size:13px}td{padding:3px 4px;border-bottom:1px solid rgba(148,163,184,.15)}.n{text-align:right}' +
        '.i{--mdc-icon-size:16px;color:var(--bp-info,#8ab4f8);cursor:pointer;vertical-align:-3px}.sc{overflow-x:auto}.ht{font-size:12px}.ht th{font-weight:600;color:var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b));text-align:right;padding:3px 5px}.ht td{text-align:right;white-space:nowrap;padding:4px 5px}.ht th:first-child,.ht td:first-child,.ht td.tr{text-align:left}.ht td.tr{font-weight:600}.ht td.lp{font-style:italic;opacity:.7}.vb{font-size:11px;font-weight:600;color:#f59e0b;border:1px solid #f59e0b;border-radius:10px;padding:0 7px;margin-left:6px}</style>';
      if (!ls || ls.state === 'unavailable' || lv.net_w === undefined) { this.shadowRoot.innerHTML = stijl + '<ha-card><div class="k"><span class="tt">' + esc(t.lvTitel) + '</span></div><div class="w">' + esc(t.lvGeen) + '</div></ha-card>'; return; }
      var tijd = lv.tijd ? new Date(lv.tijd * 1000).toLocaleTimeString(t.loc, { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
      var rest = lv.rest, restKl = !rest ? 'var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))' : rest.soort === 'ontladen' ? K.BAT : rest.soort === 'laden' ? K.LAAD : 'var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))';
      var evOn = lv.heeft_ev && lv.ev_w >= 50, evTx = !lv.heeft_ev ? '' : evOn ? t.lvAutoLaadt : lv.ev_w === null || lv.ev_w === undefined ? t.lvAutoWOnb : t.lvAutoNiet;
      var kop = '<div class="r' + (lv.heeft_ev ? ' v5' : '') + '">' +
        '<div class="b" style="border-left:3px solid ' + K.HUIS + '"><div class="g" style="color:' + K.HUIS + '">' + esc(lvW(t, lv.huis_w)) + '</div><div class="o">' + esc(t.lvHuis) + '</div>' + '</div>' +
        (lv.heeft_ev ? '<div class="b" style="border-left:3px solid ' + K.AUTO + '"><div class="g" style="color:' + (evOn ? K.AUTO : 'var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))') + '">' + esc(lvW(t, lv.ev_w === null || lv.ev_w === undefined ? null : lv.ev_w)) + '</div><div class="o">' + esc(t.lvAutoK) + '</div><div class="s">' + esc(evTx) + '</div></div>' : '') +
        (lv.heeft_zon ? '<div class="b" style="border-left:3px solid ' + K.ZON + '"><div class="g" style="color:' + K.ZON + '">' + esc(lvW(t, lv.zon_w)) + '</div><div class="o">' + esc(t.lvZon) + '</div></div>' : '') +
        '<div class="b" style="border-left:3px solid ' + (lv.net_w !== null && lv.net_w < 0 ? K.BAT : K.NET) + '"><div class="g" style="color:' + (lv.net_w !== null && lv.net_w < 0 ? K.BAT : K.NET) + '">' + esc(lvW(t, lv.net_w === null ? null : Math.abs(lv.net_w))) + '</div><div class="o">' + esc(t.lvNet) + '</div><div class="s">' + esc(lv.net_w === null ? '' : lv.net_w >= 0 ? t.lvAfname : t.lvTerug) + '</div></div>' +
        '<div class="b" style="border-left:3px solid ' + restKl + '"><div class="g" style="color:' + restKl + '">' + esc(!rest ? '–' : rest.soort === 'rust' ? t.lvRust : lvDuur(t, rest.min)) + '</div><div class="o">' + esc(t.lvRestTitel) + '</div><div class="s">' + esc(rest ? (rest.soort === 'ontladen' ? t.lvOnt : rest.soort === 'laden' ? t.lvLad + ' ·' : '') : '') + ' ' + (rest ? esc((rest.soort === 'laden' ? t.lvNog : '') + Number(rest.kwh).toLocaleString(t.loc, { maximumFractionDigits: 1 })) + ' kWh' + (rest.soort === 'laden' ? ' ' + esc(t.lvVol) : '') : '') + '</div></div></div>';
      this.shadowRoot.innerHTML = stijl + '<ha-card><div class="k"><span class="tt">' + esc(t.lvTitel) + '</span><span class="dt">' + esc(t.lvBijg) + ' ' + esc(tijd) + '</span></div>' +
        '<div class="st"><div class="bk">' + kop + '</div><div class="bk">' + this._flow(t, K, lv) + '</div><div class="bk">' + this._hist(t, K, lv) + '</div></div></ha-card>';
      this.shadowRoot.querySelectorAll('[data-i]').forEach(function (b) { b.addEventListener('click', function () { infoVenster(self.shadowRoot, t, t.hoeLees, t[b.dataset.i], self._h); }); });
      this._t = t; this._histKnoppen();
      var hp = this.shadowRoot.querySelector('.hp');
      if (hp && hp.addEventListener) { hp.addEventListener('mousemove', function (ev) { self._hover(ev, hp); }); hp.addEventListener('mouseleave', function () { var tp = hp.querySelector('.tip'), cr = hp.querySelector('.cross'); if (tp) tp.style.display = 'none'; if (cr) cr.setAttribute('visibility', 'hidden'); }); }
    }
  }
  var NOM_PIEK = 300, LV_SPAN = { 5: 300000, 30: 1800000 }, LV_SCHAAL0 = 1500, LV_SCHAALSTAP = 500;
  function lvNomRegel(rows) {  // what the line under the chart says: share inside +-50 W, mean grid, number of peaks > 300 W; only the points that count (net known, the grid is the aim)
    var n = 0, in50 = 0, som = 0, pieken = 0, op = false;
    rows.forEach(function (r) {
      var v = r[1];
      var nomNu = r[12] === 'nom';  // only the moments HBC keeps the meter at 0
      if (typeof v !== 'number' || !isFinite(v) || !nomNu) { op = false; return; }
      n++; som += v; if (Math.abs(v) <= 50) in50++;
      if (Math.abs(v) > NOM_PIEK) { if (!op) pieken++; op = true; } else op = false;
    });
    return { n: n, pct: n ? Math.round(100 * in50 / n) : null, gem: n ? som / n : null, pieken: pieken };
  }
  function lvHoofdLijnen(t, K) {  // the main chart: only these two, always on
    return [
      { id: 'net', kl: K.NET, naam: t.lvRNet, w: 2.6, dash: '', soort: 'net', v: function (r) { return typeof r[1] === 'number' ? r[1] : null; } },
      { id: 'bat', kl: K.BAT, naam: t.lvRBat, w: 1.8, dash: '', soort: 'bat', v: function (r) { return typeof r[4] === 'number' ? r[4] : null; } }  // measured, all batteries together (+ charge)
    ];
  }
  function lvTekenW(t, l, v) {  // the value with its sign and what it means: the grid + import / - feed-in, the battery + charge / - discharge / rest
    if (typeof v !== 'number' || !isFinite(v)) return '–';
    var r = Math.round(v), w = (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r).toLocaleString(t.loc) + ' W';
    if (l.soort === 'bat') return w + ' ' + (r >= 50 ? t.lvStand.laden : r <= -50 ? t.lvStand.ontladen : t.lvStand.rust);
    if (!r) return w;
    return w + ' ' + (l.soort === 'net' ? (r > 0 ? t.lvAfname : t.lvTerug2) : (r > 0 ? t.lvStand.laden : t.lvStand.ontladen));
  }
  function lvGroep(rows, sec) {
    if (sec <= 10) return rows;
    var uit = [], groep = [];
    var gem = function (lst, f) { var v = lst.map(f).filter(function (x) { return typeof x === 'number' && isFinite(x); }); return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null; };
    var sluit = function () {
      if (!groep.length) return;
      var last = groep[groep.length - 1], z = groep, r = last.slice();
      [1, 2, 3, 4].forEach(function (i) { r[i] = gem(z, function (x) { return x[i]; }); });
      var nU = Array.isArray(last[6]) ? last[6].length : 0, u = [], i;
      for (i = 0; i < nU; i++) u.push(gem(z, (function (j) { return function (x) { return Array.isArray(x[6]) ? x[6][j] : null; }; })(i)));
      r[6] = u;
      uit.push(r); groep = [];
    };
    rows.forEach(function (r) { if (groep.length && Math.floor(groep[0][0] / sec) !== Math.floor(r[0] / sec)) sluit(); groep.push(r); });
    sluit();
    return uit;
  }
  function lvSchaal(rows, lijnen) {  // fixed and symmetric: 1.500 W, only larger in steps of 500 W when a line goes beyond it
    var top = 0;
    rows.forEach(function (r) { lijnen.forEach(function (l) { var v = l.v(r); if (typeof v === 'number' && isFinite(v)) top = Math.max(top, Math.abs(v)); }); });
    return Math.max(LV_SCHAAL0, Math.ceil(top / LV_SCHAALSTAP) * LV_SCHAALSTAP);
  }
  function lvNomTeken(o) {  // o: width, x0, x1, stap, rows, loc, t, K, lijnen (to draw), door (the lines run on over a missing value), CH
    var L = 58, W = Math.max(o.width, 200), R = 10, T = 6, CH = o.CH || 190, AX = 16;
    var H = T + CH + AX + 4, iw = W - L - R, g = '', body = '';
    var X = function (ms) { return L + (ms - o.x0) / (o.x1 - o.x0) * iw; };
    var rows = o.rows.filter(function (r) { return r[0] * 1000 >= o.x0 - (o.stap || 10000); }), K = o.K;  // one point before the window, so the line starts at its edge
    var m = lvSchaal(rows, o.lijnen), Y = function (w) { return T + (m - w) / (2 * m) * CH; };
    [-m, -m / 2, m / 2, m].forEach(function (v) {  // a light grid at half and full scale; the zero line clear
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="rgba(148,163,184,.25)" stroke-dasharray="2,4"/>';
      g += '<text x="' + (L - 6) + '" y="' + (Y(v) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))">' + (v > 0 ? '+' : '−') + Math.round(Math.abs(v)).toLocaleString(o.loc) + '</text>';
    });
    g += '<line class="nul" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="var(--hbp-tekst,var(--primary-text-color,#e1e1e1))" stroke-opacity=".55" stroke-width="1.5"/>';
    g += '<text x="' + (L - 6) + '" y="' + (Y(0) + 3).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="600" fill="var(--hbp-tekst,var(--primary-text-color,#e1e1e1))">0 W</text>';
    var tk = o.x1 - o.x0 > 600000 ? 300000 : 60000, tm;
    for (tm = Math.ceil(o.x0 / tk) * tk; tm <= o.x1; tm += tk) {
      if (X(tm) > W - 16 || X(tm) < L + 10) continue;
      g += '<text x="' + X(tm).toFixed(1) + '" y="' + (T + CH + 12) + '" text-anchor="middle" font-size="10" fill="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))">' + lvHm(tm) + '</text>';
    }
    o.lijnen.slice().sort(function (a, b) { return b.w - a.w; }).forEach(function (l) {  // the thick line first, the thin ones on top of it
      var pts = rows.map(function (r) { return [r[0] * 1000, l.v(r)]; });
      var segs = o.door ? [pts.filter(function (p) { return typeof p[1] === 'number' && isFinite(p[1]); })] : lvRuns(pts.map(function (p) { return [p[0], typeof p[1] === 'number' ? p[1] : null]; }));
      segs.forEach(function (seg) {
        if (seg.length < 2) return;
        body += '<path d="M' + seg.map(function (p) { return Math.min(W - R, Math.max(L, X(p[0]))).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join('L') + '" fill="none" stroke="' + l.kl + '" stroke-width="' + l.w + '"' + (l.dash ? ' stroke-dasharray="' + l.dash + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>';
      });
    });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;font-family:inherit">' + g + body + '<line class="cross" x1="0" x2="0" y1="' + T + '" y2="' + (T + CH) + '" stroke="var(--hbp-gedempt,var(--secondary-text-color,#9b9b9b))" stroke-dasharray="3,3" visibility="hidden"/></svg>';
    return { svg: svg, W: W, L: L, iw: iw, schaal: m, toTime: function (px) { return o.x0 + (px - L) / iw * (o.x1 - o.x0); } };
  }
  BatterijplanLive.prototype._hist = function (t, K, lv) {
    var rows = Array.isArray(lv.historie) ? lv.historie : [];
    if (rows.length < 2) return '';
    var min = this._venster === 30 ? 30 : 5, tn = (lv.tijd || rows[rows.length - 1][0]) * 1000, loc = t.loc;
    rows = lvGroep(rows, min === 30 ? 30 : 10);  // 5 minutes: 10 s per point, 30 minutes: 30 s per point, each the mean over its own period
    var hoofd = lvHoofdLijnen(t, K), w0 = this._hw || 640, x0 = tn - LV_SPAN[min], stap = min === 30 ? 30000 : 10000;
    var res = lvNomTeken({ width: w0, x0: x0, x1: tn, stap: stap, rows: rows, loc: loc, t: t, K: K, lijnen: hoofd, door: true });
    this._geo = res; this._histRows = rows; this._histLijnen = hoofd;
    var last = rows[rows.length - 1];
    // the big number: the grid now
    var nw = typeof lv.net_w === 'number' ? lv.net_w : last[1], nr = typeof nw === 'number' ? Math.round(nw) : null;
    var groot = '<div class="nn"><b style="color:' + (nr !== null && nr < 0 ? K.BAT : K.NET) + '">' + esc(nr === null ? '–' : Math.abs(nr).toLocaleString(loc) + ' W') + '</b>' + (nr ? '<span> · ' + esc(nr > 0 ? t.lvAfname : t.lvTerug2) + '</span>' : '') + '<small>' + esc(t.lvNetNu) + '</small></div>';
    var rg = lvNomRegel(lv.historie), sg = function (w) { return (w > 0 ? '+' : w < 0 ? '−' : '') + Math.round(Math.abs(w)).toLocaleString(loc) + ' W'; };
    var regelTxt = rg.n ? t.lvHRegelNom.replace('{p}', rg.pct).replace('{g}', sg(rg.gem)).replace('{n}', rg.pieken + ' ' + (rg.pieken === 1 ? t.lvHP1 : t.lvHPn)) : t.lvHRegelNomGeen;
    var nu = function (l) { var v = l.v(last); if (typeof v !== 'number') v = l.id === 'net' ? lv.net_w : l.id === 'bat' ? lv.batterij_w : null; return v; };  // the value now: the last point, else the live value
    var swatch = function (l) { return '<svg width="22" height="8" style="width:22px;display:inline-block;vertical-align:1px"><line x1="1" x2="21" y1="4" y2="4" stroke="' + l.kl + '" stroke-width="' + Math.max(l.w, 1.6) + '"' + (l.dash ? ' stroke-dasharray="' + l.dash + '"' : '') + '/></svg>'; };
    var leg = hoofd.map(function (l) { return '<span class="lr" data-lijnnu="' + l.id + '">' + swatch(l) + '<span class="ln">' + esc(l.naam) + '</span><span class="lw">' + esc(lvTekenW(t, l, nu(l))) + '</span></span>'; }).join('');
    var knop = function (m) { return '<button class="vk' + (m === min ? ' on' : '') + '" data-venster="' + m + '">' + esc(m + ' min') + '</button>'; };
    return '<div class="gt" style="display:flex;align-items:center;gap:8px"><span>' + esc(t.lvHistN.replace('{n}', min)) + ' ' + infoIc('data-i="iLiveHist"', t.hoeLees) + '</span><span style="margin-left:auto;display:flex;gap:4px">' + knop(5) + knop(30) + '</span></div>' + groot +
      '<div class="hp" style="position:relative">' + res.svg + '<div class="tip" style="position:absolute;pointer-events:none;z-index:2;display:none"></div></div>' +
      '<div class="lgr">' + leg + '</div><div class="w" style="margin-top:2px">' + esc(t.lvSomTxt) + '</div>' +
      '<div class="w nomregel" style="margin-top:4px;color:var(--hbp-tekst,var(--primary-text-color,#e1e1e1))">' + esc(regelTxt) + '</div>';
  };
  BatterijplanLive.prototype._histKnoppen = function () {  // the window buttons: they change only what this card draws (nothing is stored)
    var self = this, R = this.shadowRoot;
    R.querySelectorAll('[data-venster]').forEach(function (el) { el.addEventListener('click', function () { self._venster = Number(el.dataset.venster) === 30 ? 30 : 5; self._render(); }); });
  };
  BatterijplanLive.prototype._hover = function (ev, hp) {
    var geo = this._geo, rows = this._histRows, lijnen = this._histLijnen || []; if (!geo || !rows || !hp.getBoundingClientRect) return;
    var tip = hp.querySelector('.tip'), cross = hp.querySelector('.cross'), rect = hp.getBoundingClientRect(), px = (ev.clientX - rect.left) * (geo.W / (rect.width || geo.W));
    if (px < geo.L || px > geo.L + geo.iw) { tip.style.display = 'none'; return; }
    var tm = geo.toTime(px), best = null, tt = this._t || {};
    rows.forEach(function (r) { if (best === null || Math.abs(r[0] * 1000 - tm) < Math.abs(best[0] * 1000 - tm)) best = r; });
    if (cross) { cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible'); }
    tip.innerHTML = '<div style="' + LV_TIP + '"><div style="margin-bottom:4px">' + lvHm(best[0] * 1000) + '</div>' +
      lijnen.map(function (l) { return lvTipRij(l.naam, lvTekenW(tt, l, l.v(best)), l.kl); }).join('') +
      '</div>';
    tip.style.display = 'block';
    var tw = tip.offsetWidth, ww = rect.width;
    tip.style.left = ((ev.clientX - rect.left) + 12 + tw > ww ? (ev.clientX - rect.left) - tw - 12 : (ev.clientX - rect.left) + 12) + 'px';
    tip.style.top = Math.max(0, ev.clientY - rect.top - 20) + 'px';
  };
  if (!customElements.get('batterijplan-live')) customElements.define('batterijplan-live', BatterijplanLive);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'batterijplan-live', name: 'Batterijplan meters', description: 'Huis, zon, net en batterij van nu' });
});
