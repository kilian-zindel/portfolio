/* Kässeli client: js/hints.js
 * Owns: v8.3 §F: what the player has done this run (S.did, a set of action kinds, fed by apply()), the hint table (HINT_TABLE: kind, when(st), line),
 *   Ätti's hint on a tap (atti.js attiLine asks hintNow first) and his one unprompted hint a day (alp, make, after day 2, 8 s idle, never in the tutorial or a popup).
 * Exports (shared classic-script scope): S.did didAct hintNow hintTold HINT_TABLE updateHints
 * Consumes events: none (reads S.st)
 */
'use strict';
// the kind of a successful econ action (null = not tracked)
function actKind(a) {
  switch (a.t) {
    case 'make': return 'make-' + a.kind;
    case 'buy': return 'buy-' + a.id;
    case 'ovenBake': return 'ovenBake-' + a.good;
    case 'go': case 'toKettle': case 'load': case 'stock': case 'fill': case 'close': case 'shake': case 'feed': case 'feedAtti': case 'basket': case 'buyLady': return a.t;
  }
  return null;
}
// v8.3.2 (playtest 12, human call): no on-screen hints outside the tutorial. The one gate for every tracked / unprompted hint:
// Ätti's hint table (on a tap and unprompted), the garden hint notes (garden.js gardenHints) and the day-1 notes (flow.js drawNotes).
// The tutorial (js/tutorial.js) has its own notes and never reads this.
const HINTS_OFF = true;
function didAct(a) { const k = actKind(a); if (!k) return; if (!S.did) S.did = new Set(); S.did.add(k); }
const tomorrowSunday = st => st.day < E.TUNE.days && E.kindOf(st, st.day + 1) === 'sunday';
const canBuyNow = (st, id) => S.phase === 'evening' && E.canBuy(st, id).ok;
const ladyHasMissing = st => { if (!st.lady || !st.lady.stock) return false; const have = st.lady.stock.filter(x => !x.sold).map(x => x.good); return E.openOrders(st).some(o => o.items.some(it => !it.uid && have.indexOf(it.good) >= 0)); };
const milkToMake = st => (st.kettles[0].pending || 0) + (S.phase === 'make' ? st.cans.length : 0);
// first match wins; each line is a T key (hi_*)
const HINT_TABLE = [
  { kind: 'buyLady', when: st => ladyHasMissing(st), line: 'hi_lady' },
  { kind: 'ovenBake-zopf', when: st => st.lv.ofen && tomorrowSunday(st), line: 'hi_zopf' },
  { kind: 'basket', when: st => st.lv.ofen && st.eggs.length >= (E.TUNE.eggMax || 4), line: 'hi_basket' },
  { kind: 'feed', when: st => st.apples.length > 0 && st.cows.some(c => c.fedDay !== st.day), line: 'hi_feed' },
  { kind: 'shake', when: st => st.tree > 0, line: 'hi_shake' },
  { kind: 'make-laib', when: st => milkToMake(st) >= 2 && E.freeSlot(st) >= 0, line: 'hi_laib' },
  { kind: 'make-berg', when: st => E.bergOk(st) && milkToMake(st) >= 3 && E.freeSlot(st) >= 0, line: 'hi_berg' },
  { kind: 'ovenBake-waehe', when: st => st.lv.ofen && (st.apples.length > 0 || st.tree > 0) && (st.eggs.length > 0 || !!st.oven.ei), line: 'hi_waehe' },
  { kind: 'feedAtti', when: st => st.apples.length > 0 && st.attiDay !== st.day, line: 'hi_atti' },
  { kind: 'buy-ofen', when: st => canBuyNow(st, 'ofen'), line: 'hi_ofen' },
  { kind: 'buy-huhn', when: st => canBuyNow(st, 'huhn') && !(st.hens || []).length, line: 'hi_huhn' },
  { kind: 'buy-kessi', when: st => canBuyNow(st, 'kessi'), line: 'hi_kessi' },
  { kind: 'buy-keller', when: st => canBuyNow(st, 'keller'), line: 'hi_keller' },
  { kind: 'buy-weide', when: st => canBuyNow(st, 'weide'), line: 'hi_weide' }
];
const HINT_S = { seed: null, tapped: {}, tapDay: 0, said: {}, day: 0 };
function hintReset() { if (HINT_S.seed === S.st.seed && HINT_S.run === S.runN) return; Object.assign(HINT_S, { seed: S.st.seed, run: S.runN, tapped: {}, tapDay: 0, said: {}, day: 0 }); }
// what is possible now and never done this run (a tap: not the one he already said today on a tap)
function hintAvail(skip) {
  const st = S.st; if (!st || S.tut || HINTS_OFF) return [];
  hintReset(); const did = S.did || new Set();
  return HINT_TABLE.filter(h => { if (did.has(h.kind) || (skip && skip[h.kind])) return false; try { return !!h.when(st); } catch (e) { return false; } });
}
function hintNow() { const st = S.st; if (!st) return null; hintReset(); if (HINT_S.tapDay !== st.day) { HINT_S.tapDay = st.day; HINT_S.tapped = {}; }
  const skip = Object.assign({}, HINT_S.tapped); if (HINT_S.day === st.day && HINT_S.last) skip[HINT_S.last] = 1; return hintAvail(skip)[0] || null; } // not the one he just said unprompted today
function hintTold(h) { HINT_S.tapped[h.kind] = 1; }
// the unprompted one: at most one a day, after day 2, on the alp while making, 8 s without input or anything moving; never repeated unprompted
function hintIdle() {
  const st = S.st, v = S.vis; if (!st || !v || S.tut || st.day <= 2 || S.phase !== 'make' || S.view !== 'alp' || S.sliding || S.busy) return false;
  if (v.popup || drag || S.heli || (S.heliN || 0) > 0) return false;
  if (v.whops.length || v.ahops.length || v.hops.length || (v.falls && v.falls.length)) { S.lastInput = Math.max(S.lastInput, gnow - 1); return false; }
  if (HINTS.cur || (ATTI_S.line && now - ATTI_S.lineT < 4000)) return false;
  return gnow - S.lastInput >= 8000;
}
function updateHints() {
  const st = S.st; if (!st || HINTS_OFF) return; hintReset();
  if (HINT_S.day === st.day || !hintIdle()) return;
  const h = hintAvail(HINT_S.said)[0]; if (!h) { HINT_S.day = st.day; return; }
  if (attiSay(T(h.line))) { HINT_S.said[h.kind] = 1; HINT_S.last = h.kind; HINT_S.day = st.day; S.lastInput = gnow; au('sfx', 'attiHum'); S.hintLog = (S.hintLog || []).concat([{ day: st.day, kind: h.kind }]); }
}
