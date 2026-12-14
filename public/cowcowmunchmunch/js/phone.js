/* Kässeli client: js/phone.js
 * Owns: the PHONE LAYOUT (core.js PHONEL: a finger pointer that is not a tablet, or ?phone; landscape only, PL()).
 *   A phone in landscape (~19.5:9, e.g. iPhone 844 x 390 pt) shows the stage's lower part, y 150..900 (the empty sky above the peaks goes), full stage width,
 *   the layers' own art XM px past each side (layers.js LXM). The HUD moves into the frame, clear of a 47 pt notch inset at each side and a 21 pt home bar.
 *   Hit-testing reads the same rects the drawing uses (noteRectOf, hutRect, pauseRect, lay()); small targets get a finger's slop (phoneHit).
 * Exports (shared classic-script scope): PH phoneFit phoneLay phoneSafe phoneHit (and, only while PL(), phone versions of pauseRect tutNoteRect tutSkipRect hutRect
 *   noteRectOf drawHutOrders drawOrderRow drawDaySlip drawLadyNote drawHeuSlip)
 * Consumes events: none
 */
'use strict';
// the frame (stage px): the lower part of the stage, full width; safe = the notch / home-bar inset in stage px at the iPhone frame scale (.52)
const PH = { y0: 150, y1: 900, safe: { x0: 79, x1: 1521, y1: 860 }, rowK: 1.2, noteK: .85, get finger() { return Math.max(84, 44 / (scale || .52)); } }; // finger: 44 pt in stage px
// full height on a phone at least 2.13 : 1 wide (most); a squarer screen fits the width and shows more sky. SAFE: the real env(safe-area-inset-*) in stage px
function phoneFit(sa) {
  scale = Math.min(H / (PH.y1 - PH.y0), W / LW); offX = (W - LW * scale) / 2; offY = H - PH.y1 * scale;
  SAFE = { x0: (sa.l - offX) / scale, x1: (W - sa.r - offX) / scale, y1: (H - sa.b - offY) / scale };
}
// the safe box for tags and HUD: the design inset (a 47 pt notch at .52) or the device's own, whichever is larger
function phoneSafe() { return { x0: Math.max(PH.safe.x0, SAFE.x0), x1: Math.min(PH.safe.x1, SAFE.x1), y1: Math.min(PH.safe.y1, SAFE.y1) }; }
// moved things (stage px); everything else stays where the laptop layout has it
function phoneLay(L) {
  L.tin = { x: 1424, y: 160, w: 84, h: 92 };                  // top right, inside the notch inset (right edge 1508 < 1521)
  L.slipH = { x: 1316, y: 272, w: 204, h: 86 };               // the evening slip under the tin and the pause button
  L.row = Object.assign({}, L.row, { x1: 1300, y: 162 });     // the alp's small notes end left of the pause button (drawn 1.2x, anchored at the right end)
  L.upArrow = { x: 100, y: 160, w: 130, h: 120 };             // the store's 'Alp' arrow
  L.alp.downArrow = { x: 100, y: 160, w: 150, h: 120 };       // the alp's 'Hut' arrow
  L.alp.daySlip = Object.assign({}, L.alp.daySlip, { x: 280 }); // drawn at y 166 (drawDaySlip below)
  L.alp.rack = Object.assign({}, L.alp.rack, { x: 44, y: 500, w: 158, dx: 74, dy: 45 }); // the Keller rack out of the notch (x 14 sat under it), its wheels 1.25x and wider apart
  L.alp.fence = Object.assign({}, L.alp.fence, { ends: [1220, 1410, 1540] }); // the big pasture's end post out of the notch (was 1590)
  L.alp.slots = L.alp.slots.map((s, i) => i === 5 ? [1452, 690] : i === 6 ? [1446, 858] : s); // its two cows inside the new end
  L.alp.hay = Object.assign({}, L.alp.hay, { y: 752 });       // the stack a little up: its (1.25x) price tag clears the home bar (was y 806, tag to 892)
  L.alp.cans = Object.assign({}, L.alp.cans, { dx: 50, w: 260 }); // the cans 1.25x: a little more room
  L.wagon = { x: 70, y: 896, s: 1 };                          // the cart's tail out of the notch inset
  // the store (human call): the order column on the right edge under the tin and pause; the hut, its box and the cart pushed left; the market woman and
  // her crate far left. The hut keeps its 520 px opening (5 spots), its left wall is narrower (160, holds the day slip).
  // v8.3.4 (Director): on her days Kilian stands between her crate and the hut, facing her (atti.js ATTI_HUT_P[0] x 527): she moved 14 px left,
  // her crate 20 px left, the hut and its box 40 px right (its right wall now ends under the order column's left edge, x 1309 > 1288)
  const o = L.hut, dO = 747 - o.openX, dW = 587 - o.wallX;
  L.hut = Object.assign({}, o, { x: o.x + dW, w: o.w - (dW - dO), openX: o.openX + dO, wallX: o.wallX + dW });
  L.latch = Object.assign({}, L.latch, { x: L.hut.openX - L.latch.w });
  L.nails = L.nails.map(n => Object.assign({}, n, { x: n.x + dO }));
  L.shelf = L.shelf.map(sp => Object.assign({}, sp, { x: sp.x + dO })); L.spots = L.shelf; L.open = Object.assign({}, L.open, { x: L.open.x + dO });
  L.sign = { x: L.sign.x + dO, y: L.sign.y };
  L.slipW = Object.assign({}, L.slipW, { x: L.hut.wallX + 7 });
  L.chalk = Object.assign({}, L.chalk, { x: L.hut.wallX + 28 });
  L.box = Object.assign({}, L.box, { x: 680 }); L.pile = [798, L.pile[1]];
  L.wagonHut = { x: 790, y: 896, s: 1 };                      // at the store: under the shelf, right edge 1270 (left of the order column)
  L.lady = { x: 136, y: 800 }; L.crate = { x: 330, y: 802, w: 255, h: 34 }; // she stands far left, her crate at her right (3 goods, 85 px = 44 pt each), 202..458; Kilian at 527
  L.notes = Object.assign({}, L.notes, { x0: 1288, y: 270, max: 3 }); // the store's orders: a column of full notes at 0.85x, x 1288..1519, under the tin and pause
  L.logXY = [300, 200];
}
// a wrapped line whose last row is one lonely word takes the word before it down too
function mpBalance(ls) { if (ls.length > 1 && ls[ls.length - 1].indexOf(' ') < 0) { const p = ls[ls.length - 2].split(' '); if (p.length > 2) { ls[ls.length - 1] = p.pop() + ' ' + ls[ls.length - 1]; ls[ls.length - 2] = p.join(' '); } } return ls; }
// a finger is wider than a mouse: a tap that hits nothing goes to the nearest small target within PH.finger / 2 of its edge (44 pt at .52 = 84 px).
// Exact hits always win first (input.js hitTarget), so neighbours keep their own rects and only the gaps around them are shared out.
function phoneHit(ts, x, y) {
  let best = null, bd = 1e9;
  for (const t of ts) {
    if (t.kind === 'tutnote' || t.kind === 'popup' || t.kind === 'fsask' || t.kind === 'atti' || t.kind === 'frank' || t.kind === 'ladyfig') continue;
    let d, w, h;
    if (t.r != null) { d = Math.max(0, Math.hypot(x - t.cx, y - t.cy) - t.r); w = h = t.r * 2; }
    else { const dx = Math.max(t.x - x, 0, x - t.x - t.w), dy = Math.max(t.y - y, 0, y - t.y - t.h); d = Math.hypot(dx, dy); w = t.w; h = t.h; }
    const reach = Math.max(0, (PH.finger - Math.min(w, h)) / 2, 16);
    if (d <= reach && d < bd) { bd = d; best = t; }
  }
  return best;
}
// ---------------------------------------------------------------- phone versions (each falls back to the laptop one when PL() is off)
// Ätti in the store: between the notes and the hut wall on a market day, where the woman stands on other days (atti.js ATTI_HUT_P)
{ const f0 = pauseRect; pauseRect = () => PL() ? { x: 1312, y: 158, w: 100, h: 100 } : f0(); } // beside the tin (both top right)
{ const f0 = tutNoteRect;
  tutNoteRect = function () {
    const r = f0(); if (!r || !PL()) return r;
    if (S.cam >= .5) return Object.assign(r, { x: 880 - r.w / 2, y: 166 });            // the store: over the hut's roof, left of the order column
    return Object.assign(r, { x: 900 - r.w / 2, y: rowShown().length ? 276 : 166 });      // the alp: right of the day slip, under the row when it has notes
  }; }
{ const f0 = tutSkipRect; tutSkipRect = () => !PL() ? f0() : S.cam >= .5 ? { x: 96, y: 780, w: 180, h: 100 } : { x: 1296, y: 744, w: 220, h: 100 }; }
// the store's order column: 0.85x full notes, one under the other
{ const f0 = hutRect;
  hutRect = function (j) { if (!PL()) return f0(j); const N = lay().notes, k = PH.noteK; let y = N.y; const os = hutShown(); for (let i = 0; i < j; i++) y += noteH(os[i]) * k + 10; return { x: N.x0 - (j % 2 ? 8 : 0), y, w: N.w * k, h: noteH(os[j]) * k }; }; }
// the alp's small notes are drawn 1.2x about the row's right end: their hit rects too
{ const f0 = noteRectOf;
  noteRectOf = function (id) {
    const r = f0(id); if (!r || !PL() || hutView()) return r;
    const R = lay().row, k = PH.rowK; return { x: R.x1 + (r.x - R.x1) * k, y: R.y + (r.y - R.y) * k, w: r.w * k, h: r.h * k };
  }; }
{ const f0 = drawHutOrders;
  drawHutOrders = function () {
    if (!PL()) return f0();
    const v = S.vis, st = S.st; if (!st) return;
    if ((S.phase === 'day' || S.phase === 'dusk' || S.phase === 'evening') && Object.keys(v.log).length) return;
    const os = hutShown(), k = PH.noteK; v.hutXY = v.hutXY || {};
    os.forEach((o, j) => {
      const r = hutRect(j); v.hutXY[o.id] = [r.x, r.y];
      const fold = o.status === 'filled' ? clamp((gnow - (v.foldT[o.id] || -1e9)) / 650, 0, 1) : 0; if (fold >= 1) return;
      const wv = v.wig['o' + o.id], wig = wv && gnow - wv < 300 ? Math.sin((gnow - wv) / 30) * 4 : 0;
      ctx.save(); if (fold > 0) ctx.globalAlpha *= 1 - easeInOut(fold);
      ctx.translate(r.x + wig, r.y); ctx.scale(k, k);
      drawTopNote(o, { x: 0, y: 0, w: lay().notes.w, h: noteH(o) }, j);
      ctx.restore(); ctx.restore();
    });
    const q = Math.max(0, hutOrders().filter(o => o.status === 'open').length - os.filter(o => o.status === 'open').length);
    if (q) { const r = os.length ? hutRect(os.length - 1) : { x: lay().notes.x0, y: lay().notes.y - 10, w: 0, h: 0 }, s = T('ordersWaiting', q), f = fHand(28), w = measure(s, f) + 20, y = r.y + r.h + 8;
      const x = Math.min(r.x, PH.safe.x1 - w); gfill(ctx, rectPts(x, y, w, 36), PAL.paper, 8377, { amp: .5, mottle: false, brush: false }); txt(s, x + w / 2, y + 27, f, PAL.ink, { align: 'center', alpha: .85 }); }
  }; }
// the alp's small notes, 1.2x about the row's right end (fHand 24 -> 29 px: 14 pt on the iPhone)
{ const f0 = drawOrderRow;
  drawOrderRow = function () { if (!PL()) return f0(); const R = lay().row; ctx.save(); ctx.translate(R.x1, R.y); ctx.scale(PH.rowK, PH.rowK); ctx.translate(-R.x1, -R.y); try { f0(); } finally { ctx.restore(); } }; }
// her line: above her head, left of the order column, wrapped to its width (it hid the notes)
{ const f0 = drawLadyNote;
  drawLadyNote = function () {
    if (!PL()) return f0();
    if (!LADY_S.line || now - LADY_S.lineT >= 4000 || !ladyShown()) return;
    const P = lay().lady, f = fHand(30), w = 300, lines = [].concat(...LADY_S.line.map(l => mpBalance(wrap(l, f, w - 30)))), h = 22 + lines.length * 34, x = 84, y = flirtOn() ? 300 : P.y - 300 - h; // v8.3.4: talking with Kilian: one row with his note (y 300), over the day slip and the CLOSED sign
    const fade = clamp((4000 - (now - LADY_S.lineT)) / 400, 0, 1), up = clamp((now - LADY_S.lineT) / 500, 0, 1);
    ctx.save(); ctx.globalAlpha *= fade;
    noteCard(x, y, w, h, 8370, -.01, PAL.paper);
    lines.forEach((ln, i) => txt(ln, x + w / 2, y + 42 + i * 34, f, PAL.ink, { align: 'center', upto: clamp(up * lines.length - i, 0, 1) }));
    ctx.restore(); ctx.restore();
  }; }
// the evening's hay line: left of the 'Good night' slip (under it, it met the pasture's buy tag)
{ const f0 = drawHeuSlip; drawHeuSlip = function () { if (!PL()) return f0(); const s = lay().slipH; ctx.save(); ctx.translate(-236, -(s.h + 12)); /* the hay slip is 224 wide: it ends 12 px left of the slip */ try { f0(); } finally { ctx.restore(); } }; }
// the day slip (its phone size: y 8) drawn 158 px lower
{ const f0 = drawDaySlip; drawDaySlip = function () { if (!PL()) return f0(); ctx.save(); ctx.translate(0, 158); try { f0(); } finally { ctx.restore(); } }; }
