/* Kässeli client: js/atti.js
 * Owns: Ätti on the alp after the tutorial (v7.1 §C): strolls between six named spots (barn door, wagon side, Kessi, hay, fence, cows), never the same twice,
 *   pauses 3 to 8 s facing what he looks at, 80 px clear of the screen edges, never in a cow. Tap him: he tips his hat and says one line (4 s). Hit last.
 * v8.3 §C: also in the store (two fixed spots, as tall as the market lady); §F: a tap says an untried hint first (hints.js).
 * Exports (shared classic-script scope): ATTI_S ATTI_SCALE drawAttiHut drawAttiHutNote updateAtti drawAtti attiTarget attiTap attiStepAside attiLine attiOverlapsCow (v6.1: alp only, routes around cows)
 * Consumes events: none (reads S.st)
 */
'use strict';
// v7.1 (bible §C): Ätti strolls between six named spots spread across the alp, never the same one twice in a row, pauses 3 to 8 s
// and faces what he looks at. Every spot sits at least 80 px inside the screen, so he never walks toward an edge. He still never
// overlaps a cow (each step is checked; blocked = pause, then another spot) and keeps off the oven and the tree's trunk.
const ATTI_SPOTS = [
  { id: 'barn', x: 436, y: 670, face: -1 },   // v7.2: by the barn corner, on the grass in front of the stone base (base bottom y 642)
  { id: 'wagon', x: 528, y: 884, face: -1 },  // the wagon side, on the path
  { id: 'kessi', x: 792, y: 712, face: -1 },  // beside the Kessi
  { id: 'tree', x: 940, y: 668, face: -1 },   // v8 §D: under the old apple tree, right of its trunk (was 'hay': the stack moved down in front of the tree)
  { id: 'fence', x: 1064, y: 550, face: 1 },  // behind the fence (v8 half 2: feet 34 px above its foot line, on the grass behind; was 578 = on the rail)
  { id: 'cows', x: 1288, y: 550, face: 1 }    // watching the cows over the fence
];
const ATTI_M = 80;
// v8.3 §C (human call): in the store he stands as tall as the market lady (his 150 px box figure x 1.9 = 285 px, hers 143 x 2 = 286)
const ATTI_SCALE = { alp: .72, hut: 1.9 };
// v8.3 §C: his store spots (hut space, feet): between her crate and the honesty box (never on the shelf, notes, crate, box or cart); far left on a day without her
const ATTI_HUT = [{ id: 'crate', x: 680, y: 806, face: -1 }, { id: 'left', x: 250, y: 798, face: 1 }];
// the phone store (js/phone.js): on the road where the woman stands on other days; v8.3.4 (Director): on her days between her crate (ends 458)
// and the hut's wall (587), facing her, so the exchanges play on a phone too
const ATTI_HUT_P = [{ id: 'crate', x: 527, y: 806, face: -1 }, { id: 'left', x: 160, y: 798, face: 1 }];
// v8.3.2: a market day keeps his market spot all day (her stock is gone after the close, she has walked off: he does not jump to the other spot)
const marketToday = st => !!(st.lady || (typeof ladyShown === 'function' && ladyShown()) || (typeof LADY_S !== 'undefined' && LADY_S.last && LADY_S.last.day === st.day && LADY_S.st0 === st.seed));
function attiHutSpot() { const st = S.st; if (!st) return null; const A2 = PL() ? ATTI_HUT_P : ATTI_HUT; if (marketToday(st)) return A2[0]; return PL() ? A2[1] : A2[st.day % 2]; }
// v8.3.2 (playtest 12): the evening starts while the view is still at the store; he stays there and rides up with the store (hut space, GY),
// as the shelf and the cart do (was: gone the moment the phase turned 'evening', before the slide). Off once the alp rests.
function attiHutOn() { return attiOn() && !portrait && (S.phase !== 'evening' || S.view === 'hut' || S.sliding); }
// the hut Ätti, drawn inside the hut pass (hut space); tap = hat tip + line, as on the alp
function drawAttiHut() {
  if (!attiHutOn()) return; const p = attiHutSpot(); if (!p) return;
  const s = ATTI_SCALE.hut, tp = (gnow - ATTI_S.tipT) / 900; let pose = 'stand', frame = 0;
  if (S.view === 'hut' && ATTI_S.where === 'hut' && tp >= 0 && tp < 1) { pose = 'tip'; frame = [0, 1, 2, 3, 3, 2, 1, 0][Math.min(7, Math.floor(tp * 8))]; }
  if (A.drawAtti) A.drawAtti(ctx, p.x, p.y, s, { pose, frame, facing: p.face, variant: 'young', hat: true, fade: .18 });
}
function drawAttiHutNote() {
  if (!attiHutOn() || ATTI_S.where !== 'hut' || !ATTI_S.line || now - ATTI_S.lineT >= 4000) return; const p = attiHutSpot(); if (!p) return;
  if (typeof flirtOn === 'function' && flirtOn()) { if (PL()) attiNoteAt(p.x, 300, 1270, 400, 560); else attiNoteAt(p.x, 380, 916, 560, 356); return; } // v8.3.4 phone: right of her note (x 84..384), over his head // v8.3.3: talking with her: his note over his head, right of hers (the slip's top is y 440)
  attiNoteAt(p.x, PL() ? 400 : 382, PL() ? 520 : 742); // above his head, between the order notes and the day slip, left of the slip
}
function attiHutRect() { const p = attiHutSpot(); if (!p) return null; const h = (A.ATTI && A.ATTI.hit) || { x: -34, y: -160, w: 68, h: 160 }, s = ATTI_SCALE.hut; return { x: p.x + h.x * s, y: p.y + h.y * s, w: h.w * s, h: h.h * s }; }
const ATTI_S = { alp: null, hut: null, tipT: -1e9, line: null, lineT: -1e9, pool: 0 };
const attiRect = (x, y, s) => ({ x: x - 30 * s, y: y - 156 * s, w: 60 * s, h: 156 * s });
function cowRect(x, y, s) { return { x: x - 74 * s, y: y - 100 * s, w: 148 * s, h: 100 * s }; }
const rHit = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
// the cows there now (hidden ones too: a cow still in the helicopter net lands there), the leavers still on the meadow
function cowBoxes() {
  const out = []; if (!S.st) return out;
  for (const c of cows) out.push(cowRect(c.x, c.y, c.s));
  for (const nm in (S.ground || {})) { const g = S.ground[nm]; out.push(cowRect(g.x, g.y, g.s)); }
  return out;
}
// v8.3.3 (playtest 13: he walked behind the cheese on the cart): his body never overlaps the cart's load (the cart is drawn over the whole scene);
// the Kessi and the oven are feet-only now (buildingRects): he may pass in front of them, drawn after them, which opens the way out past the barn
function wagonKeep() { const W0 = lay().wagon; return { x: W0.x, y: W0.y - 136 * W0.s, w: 480 * W0.s, h: 136 * W0.s }; }
function keepOff() { const out = [wagonKeep()];
  if (S.st && S.phase === 'evening') for (const g of ghosts('alp')) out.push(ghostLabel(g).rect); // never under an evening price tag
  return out; }
// the cart's side spot and the way round the oven: from the cart's right end (the phone cart reaches x 550)
function attiWagonFix() { const W0 = lay().wagon, x = Math.max(528, W0.x + 480 * W0.s + 50); ATTI_SPOTS[1].x = x; ATTI_WAY[0][0] = x; }
const attiX = x => clamp(x, ATTI_M, LW - ATTI_M);
// v7.2 (bible §C): the buildings' footprints (alp space). His feet never stand inside one: below the barn's stone base with a margin, never on the oven or the tree's trunk.
function buildingRects() {
  const B = lay().builds, K = lay().alp.kettles[0], st = S.st, out = [{ id: 'barn', x: 172, y: 420, w: 312, h: 222 }, { id: 'kessi', x: K.x - 100, y: K.y - 150, w: 200, h: 150 }];
  if (st && st.lv.ofen) out.push(Object.assign({ id: 'ofen' }, ovenFoot()));
  const T0 = lay().alp.tree; out.push({ id: 'tree', x: T0.x - 16, y: T0.y - 40, w: 30, h: 44 }); // the trunk
  return out;
}
// v8: the Backofen's footprint (alp space, base centre 518,644 at .7: block 76 x 49 + chimney), with its dots below
function ovenFoot() { const B = lay().builds.ofen; return { x: B.x - 42, y: B.y - 76, w: 84, h: 112 }; }
function feetIn(x, y, m) { m = m || 0; const b = obstacles().builds.find(r => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m); return b ? b.id : null; }
function attiFeetIn() { const a = ATTI_S.alp; return a && attiOn() ? feetIn(a.x, a.y, 0) : null; } // test hook
// the obstacles, computed once per frame (a route checks thousands of points)
let attiObs = { t: -1 };
function obstacles() { if (attiObs.t !== gnow || attiObs.st !== S.st) attiObs = { t: gnow, st: S.st, keep: keepOff(), cows: cowBoxes(), builds: buildingRects() }; return attiObs; }
function attiClear(x, y) {
  if (x < ATTI_M || x > LW - ATTI_M) return false;
  if (feetIn(x, y, 14)) return false;
  const O = obstacles(), r = attiRect(x, y, ATTI_SCALE.alp); if (O.keep.some(k => rHit(r, k, 4))) return false;
  return !O.cows.some(c => rHit(r, c, 4));
}
function attiOverlapsCow() { const a = ATTI_S.alp; if (!a || !attiOn()) return false; const r = attiRect(a.x, a.y, ATTI_SCALE.alp); return cowBoxes().some(c => rHit(r, c, 0)); }
// v7.2: a leg never crosses the fence line where the fence stands (he goes round its left end), every sample on grass
function pathClear(x0, y0, x1, y1) {
  const F = lay().alp.fence; if ((y0 - F.y) * (y1 - F.y) < 0) { const xc = lerp(x0, x1, (F.y - y0) / (y1 - y0)); if (xc > F.x0 - 30) return false; }
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12)); for (let i = 1; i <= n; i++) if (!attiClear(lerp(x0, x1, i / n), lerp(y0, y1, i / n))) return false; return true;
}
// v7.2: path points between the spots, all on grass: below the sign's left side, in front of the Kessi, between the hay and the fence, at the fence's left end
const ATTI_WAY = [[528, 800], [672, 778], [960, 704], [958, 550], [300, 700], [436, 722], [600, 730]]; // v8.3.3: [0] beside the cart (attiWagonFix; was 436,836 = across the cart's load), then round the front of the oven
function attiOn() { return !S.tut && S.st && S.phase !== 'title' && S.phase !== 'end' && S.phase !== 'boot' && S.phase !== 'night'; }
function attiInit() {
  attiWagonFix();
  const k = Math.floor(hsh(S.seed || 1, 3, 80) * ATTI_SPOTS.length);
  for (let g = 0; g < ATTI_SPOTS.length; g++) { const p = ATTI_SPOTS[(k + g) % ATTI_SPOTS.length]; if (attiClear(p.x, p.y)) return { x: p.x, y: p.y, spot: p.id, path: [], face: p.face, wait: 2500, walkT: 0, k: 0 }; }
  const p = ATTI_SPOTS[0]; return { x: p.x, y: p.y, spot: p.id, path: [], face: p.face, wait: 2500, walkT: 0, k: 0 };
}
// the next spot: random, never the one he stands at (or just left); v7.2: the shortest chain of clear straight legs through spots and path points (BFS)
function attiLegs(x, y, p) {
  const nodes = ATTI_SPOTS.map(q => [q.x, q.y]).concat(ATTI_WAY).filter(q => attiClear(q[0], q[1])), goal = [p.x, p.y];
  if (pathClear(x, y, goal[0], goal[1])) return [goal];
  const prev = new Map(), seen = new Set(), queue = [];
  nodes.forEach((q, i) => { if (pathClear(x, y, q[0], q[1])) { seen.add(i); prev.set(i, -1); queue.push(i); } });
  while (queue.length) {
    const i = queue.shift(), q = nodes[i];
    if (pathClear(q[0], q[1], goal[0], goal[1])) { const out = [goal]; for (let k = i; k >= 0; k = prev.get(k)) out.unshift(nodes[k]); return out.length <= 5 ? out.map(v => [v[0], v[1]]) : null; }
    nodes.forEach((r, j) => { if (!seen.has(j) && pathClear(q[0], q[1], r[0], r[1])) { seen.add(j); prev.set(j, i); queue.push(j); } });
  }
  return null;
}
function attiRoute(a, avoid) {
  const order = ATTI_SPOTS.map((p, i) => ({ p, r: hsh((S.seed || 1) * 31 + a.k, i, 86) })).sort((u, w) => u.r - w.r).map(u => u.p);
  a.k++;
  for (const p of order) {
    if (p.id === a.spot || !attiClear(p.x, p.y)) continue;
    if (avoid && Math.hypot(p.x - avoid[0], p.y - avoid[1]) < 200) continue;
    const legs = attiLegs(a.x, a.y, p); if (legs) { a.path = legs; a.goal = p; return true; }
  }
  a.path = []; return false;
}
function updateAtti(dt) {
  if (!attiOn()) return;
  const a = ATTI_S.alp || (ATTI_S.alp = attiInit()); attiWagonFix();
  if (gnow - ATTI_S.tipT < 900) return; // he stands still while tipping his hat
  // a cow came to where he stands (helicopter, a new cow): he moves to a free spot at once
  if (!attiClear(a.x, a.y)) { const p = ATTI_SPOTS.find(q => q.id !== a.spot && attiClear(q.x, q.y)); if (p) { a.x = p.x; a.y = p.y; a.spot = p.id; a.face = p.face; } a.path = []; return; }
  if (S.heli) return; // v8: he stands and watches
  if (drag && drag.moved && drag.kind === 'apple') return; // v8.1: an apple in hand: he waits for it the helicopter: no walk across its ear-tag line (day.js heliTagXY)
  if (!a.path.length) { a.wait -= dt * 1000; if (a.wait <= 0) { attiRoute(a); a.wait = 3000 + hsh(a.k, 1, 85) * 5000; } return; }
  const t = a.path[0], dx = t[0] - a.x, dy = t[1] - a.y, d = Math.hypot(dx, dy), v = (a.fast ? 120 : 40) * dt;
  a.walkT += dt * 1000; a.face = dx >= 0 ? 1 : -1;
  if (d <= v) {
    a.x = t[0]; a.y = t[1]; a.path.shift();
    if (!a.path.length) { a.fast = false; const g = a.goal || ATTI_SPOTS[0]; a.spot = g.id; a.face = g.face; }
    return;
  }
  const nx = attiX(a.x + dx / d * v), ny = a.y + dy / d * v;
  if (attiClear(nx, ny)) { a.x = nx; a.y = ny; a.blockT = 0; }
  else { a.blockT = (a.blockT || 0) + dt * 1000; if (a.blockT > 600) { a.blockT = 0; attiRoute(a); } } // blocked: pause, then another spot
}
function attiScreen() { const a = ATTI_S.alp; if (!a) return null; return { x: a.x, y: a.y + AY(), s: ATTI_SCALE.alp }; }
// drawn inside the view pass: alp in screen space (we add AY), hut inside translate(0, GY)
// layer 'back' = drawn before the fence (he stands behind it), else after the cows
// v8 half 2: behind = anywhere up the slope behind the fence line, or past the tree's trunk with his feet above its base (drawn before the fence and the tree)
function attiBehind(a) { const Al = lay().alp; return a.y < Al.fence.y - 10 || (a.y < Al.tree.y && a.x > 760 && a.x < 1000); }
function drawAtti(view, layer) {
  if (view !== 'alp' || !attiOn() || S.view !== 'alp' && !S.sliding) return;
  const a = ATTI_S[view]; if (!a) return;
  const back = layer === 'back';
  if (layer === 'note') { attiLineNote(a); return; } // v8.3.3: his note, after the goods in front of him
  if (!back && attiBehind(a)) { if (layer !== 'body') attiLineNote(a); return; } // behind: his body was drawn in the back pass, his note goes on top
  if (back !== attiBehind(a)) return;
  const y = a.y + (view === 'alp' ? AY() : 0), s = ATTI_SCALE[view], tp = (gnow - ATTI_S.tipT) / 900;
  let pose = 'stand', frame = 0;
  if (view === S.view && tp >= 0 && tp < 1) { pose = 'tip'; frame = [0, 1, 2, 3, 3, 2, 1, 0][Math.min(7, Math.floor(tp * 8))]; }
  else if (a.path.length && !a.blockT && !S.heli) { pose = 'walk'; frame = Math.floor(a.walkT / 140) & 3; }
  if (A.drawAtti) A.drawAtti(ctx, a.x, y, s, { pose, frame, facing: a.face, variant: 'young', hat: true, fade: .18 });
  else gfill(ctx, rectPts(a.x - 20 * s, y - 150 * s, 40 * s, 150 * s), mix(PAL.barn, PAL.ink, .3), 6200, { amp: .6, mottle: false });
  if (!back && layer !== 'body') attiLineNote(a);
}
// v8.3.3: his feet (alp space) when he stands in the front pass, else null: the ground goods are drawn in feet order round him (input.js draw)
function attiFrontY() { const a = ATTI_S.alp; if (!a || !attiOn() || (S.view !== 'alp' && !S.sliding) || attiBehind(a)) return null; return a.y; }
// his line: a small pencil note over his head for 4 s (always in the front pass)
function attiLineNote(a) {
  const y = a.y + AY(), s = ATTI_SCALE.alp;
  if (ATTI_S.line && ATTI_S.where !== 'hut' && (S.view === 'alp' || S.sliding) && now - ATTI_S.lineT < 4000) attiNoteAt(a.x, y - 160 * s - 64); // v8: slides with the alp (was cut while sliding up) // 4 s of real time, whatever the game speed
}
function attiNoteAt(cx, ny, xr, xl, maxW) {
  {
    // v8.3.4: maxW given (talking with the market woman): a long line wraps onto a second row instead of running over the store's sign
    const ln = ATTI_S.line, f = fHand(30), plain = ln.replace('Ä', 'A'), one = measure(plain, f) + 36;
    const lines = maxW && one > maxW ? wrap(ln, f, maxW - 36) : [ln];
    const w = Math.min(maxW || 560, Math.max(...lines.map(l => measure(l.replace('Ä', 'A'), f))) + 36), h = 52 + (lines.length - 1) * 34;
    const nx = clamp(cx - w / 2, xl || 10, Math.max(xl || 10, (xr || LW - 10) - w)); ny -= (lines.length - 1) * 34; // a second row grows upward (clear of the day slip)
    const fade = clamp((4000 - (now - ATTI_S.lineT)) / 400, 0, 1), up = clamp((now - ATTI_S.lineT) / 500, 0, 1);
    ctx.save(); ctx.globalAlpha *= fade;
    noteCard(nx, ny, w, h, 6300, -.01, PAL.paper);
    lines.forEach((l, i) => txtA(l, nx + w / 2, ny + 36 + i * 34, fitFont(l.replace('Ä', 'A'), fHand, 30, w - 24), PAL.ink, { align: 'center', upto: clamp(up * lines.length - i, 0, 1) }));
    ctx.restore(); ctx.restore();
  }
}
function attiTarget() {
  if (!attiOn() || S.busy || S.sliding) return null;
  if (S.view === 'hut') { const r = attiHutOn() && attiHutRect(); return r ? Object.assign({ id: 'atti', kind: 'atti' }, r) : null; }
  if (S.view !== 'alp') return null;
  const p = attiScreen(); if (!p) return null;
  const h = (A.ATTI && A.ATTI.hit) || { x: -34, y: -160, w: 68, h: 160 };
  return { id: 'atti', kind: 'atti', x: p.x + h.x * p.s, y: p.y + h.y * p.s, w: h.w * p.s, h: h.h * p.s };
}
// the line: a nudge about now, else the next tip from the pool
function attiLine() {
  const st = S.st, ph = S.phase, open = E.openOrders(st).filter(o => o.due - st.day <= 1).sort((a, b) => a.due - b.due)[0];
  const sug = k => { ATTI_S.sugg = { k, t: gnow, order: open && open.id }; };
  ATTI_S.sugg = null;
  if (open && (ph === 'dawn' || ph === 'make')) {
    const miss = open.items.find(it => !it.uid);
    if (miss) { sug('due'); return T('a_due', BUYERN(open.buyer), GOODN(miss.good)) + ' ' + (open.due === st.day ? T('a_dueToday') : T('a_dueTomorrow')); }
  }
  { const h = typeof hintNow === 'function' && hintNow(); if (h) { hintTold(h); return T(h.line); } } // v8.3 §F: something never tried, when it is possible now
  if (ph === 'make' && S.view === 'alp') {
    if (st.cans.length && st.kettles[0].used < E.kettleCap(st, 0)) { sug('kessi'); return T('a_kessi'); }
    if (E.freeSlot(st) < 0) { sug('wheel'); return T('a_kellerFull'); }
    if (st.cans.length) { sug('cans'); return T('a_cans'); }
  }
  if (ph === 'make' && S.view === 'hut' && !st.shelf.length && st.wagon.length) { sug('shelf'); return T('a_shelf'); }
  const hung = st.cows.find(c => c.hungry); if (hung) { sug('hay'); return T('a_hungry', hung.name); }
  if ((ph === 'make' || ph === 'evening') && st.hay < st.cows.length) { sug('hay'); return T('a_hay', st.cows.length - st.hay); }
  if (st.lv.ofen && !ATTI_S.toldOfen) { ATTI_S.toldOfen = true; return T('a_ofen'); }
  const pool = T('a_tips'); return pool[(ATTI_S.pool++) % pool.length];
}
function attiTap() {
  if (!attiOn()) return false;
  if (S.view === 'hut' && typeof flirtOn === 'function' && flirtOn()) return flirtTap(); // v8.3.3: facing the market woman: the next exchange
  if (gnow - ATTI_S.tipT < 900) return true;
  ATTI_S.tipT = gnow; ATTI_S.where = S.view; ATTI_S.line = attiLine(); ATTI_S.lineT = now + 300; if (S.view === 'hut' && typeof LADY_S !== 'undefined') LADY_S.line = null; // one voice at a time in the store
  const a = ATTI_S.alp; if (a && S.view === 'alp') { a.wait = Math.max(a.wait, 5000); if (a.path.length) { a.path = []; a.spot = ''; } }
  au('sfx', 'attiHum');
  return true;
}
// v8 half 2: he says one line of his own (a garden hint at the moment it first matters): hat tip + the note, as on a tap
function attiSay(line) {
  if (!attiOn() || S.view !== 'alp' || !ATTI_S.alp || gnow - ATTI_S.tipT < 900) return false;
  ATTI_S.tipT = gnow; ATTI_S.where = 'alp'; ATTI_S.line = line; ATTI_S.lineT = now + 300;
  const a = ATTI_S.alp; a.wait = Math.max(a.wait, 5000); if (a.path.length) { a.path = []; a.spot = ''; }
  return true;
}
// v7: the player just did what Ätti suggested (within 2 minutes of game time): the organ sting may play (audio.js decides cooldown and odds)
function attiDid(k, orderId) {
  const g = ATTI_S.sugg; if (!g || g.k !== k || gnow - g.t > 120000) return false;
  if (k === 'due' && orderId && g.order && orderId !== g.order) return false;
  ATTI_S.sugg = null; au('sting', 'atti'); return true;
}
// a drag starts near him: he steps aside, a little quicker
function attiStepAside(x, y) {
  if (!attiOn() || S.view !== 'alp') return;
  const a = ATTI_S.alp, p = attiScreen(); if (!a || !p) return;
  if (Math.hypot(x - p.x, y - (p.y - 70 * p.s)) < 220) { attiRoute(a, [x, y - AY()]); a.fast = true; }
}
