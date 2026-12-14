/* Kässeli client: js/hut.js
 * Owns: hut drawing (chalk ladder board, the one shelf of 5, the GESCHLOSSEN / OFFEN sign), the HOFLADEN name board (v8), chalk take, the log, the up arrow, HUD tin and slip.
 * Exports (shared classic-script scope): priceNow isMarketDay priceTag drawPriceTags drawBoard (v8.3: the day slip on the wall; the price board is gone) drawShelf drawHofladen drawSign signHit drawChalkTake drawLog logAdd drawUpArrow drawTin drawSlipHud drawHeuSlip KINDW
 * Consumes events: none (reads S.st and S.vis)
 */
'use strict';
const KINDW = () => ({ sunday: T('sunday'), rain: T('rain'), normal: '' });
// v8.3 §A1: one flat price per good (econ priceOf: Sunday +2, rain -2 for cheese and milk; bakes and eggs fixed, Sunday Zopf)
function priceNow(good, day) { const st = S.st, d = day || st.day; if (E.priceOf) return E.priceOf(st, good, d); const L = E.ladders(st, d); return ((L[good] || [])[0]) || 0; }
function isMarketDay(day) { const st = S.st; if (!st || day > E.TUNE.days) return false; if (E.isMarket) return !!E.isMarket(st, day); return (E.TUNE.marketDays || []).indexOf(day) >= 0; }
// v8.3 §C: the day slip pinned on the hut's left wall: DAY n/24, then tomorrow's Sunday / rain / market in red (or today's, when tomorrow is plain)
function slipWords(day) { const st = S.st, k = day <= E.TUNE.days ? E.kindOf(st, day) : 'normal', out = []; if (isMarketDay(day)) out.push(T('k_market')); if (k === 'sunday') out.push(T('k_sunday')); if (k === 'rain') out.push(T('k_rain')); return out; }
function drawBoard() {
  const s = lay().slipW, st = S.st; if (!s || !st) return;
  // v8.3 (human): today's Sunday / rain / market is on the slip too (with the price change), so changed tags make sense; tomorrow's line stays
  const last = st.day >= E.TUNE.days, d = Math.min(st.day, E.TUNE.days), tm = last ? [] : slipWords(st.day + 1), td = slipWords(d), k = E.kindOf(st, d);
  const delta = k === 'normal' ? 0 : E.priceOf(st, 'alt', d) - E.TUNE.price.alt, today = td.map(w => (w === T('k_sunday') || w === T('k_rain')) && delta ? w + ' ' + (delta > 0 ? '+' : '') + delta : w).join(', ');
  const head = last ? T('sl_last') : tm.length ? T('sl_tomorrow') : null;
  const h = 62 + (today ? 36 : 0) + (head ? (last ? 30 : 60) : 0);
  noteCard(s.x, s.y, s.w, h, 8310, -.015, PAL.paper);
  txt(T('tag') + ' ' + d + '/' + E.TUNE.days, s.x + s.w / 2, s.y + 40, fHand(fitFont(T('tag') + ' 24/24', fHand, 36, s.w - 16)), PAL.ink, { align: 'center' });
  let y = s.y + 40;
  if (today) { y += 34; txt(today, s.x + s.w / 2, y, fHand(fitFont(today, fHand, 34, s.w - 14)), PAL.red, { align: 'center' }); }
  if (head) {
    y += 34; txt(head, s.x + s.w / 2, y, fHand(fitFont(head, fHand, 32, s.w - 16)), PAL.ink, { align: 'center', alpha: .8 });
    const w = tm.join(', '); if (w) { y += 30; txt(w, s.x + s.w / 2, y, fHand(fitFont(w, fHand, 34, s.w - 14)), PAL.red, { align: 'center' }); }
  }
  ctx.restore();
}
// v8.3 §C: a small paper price tag on a string (x = centre, y = the string's top), red hand price (min 34 px)
function priceTag(x, y, price, seed, o) {
  o = o || {}; const s = o.text || money(price), f = fHand(o.size || 36), w = Math.max(58, measure(s, f) + 18), h = 38, ty = y + 10, rot = (hsh(seed, 1, 83) - .5) * .06;
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.translate(x, y); ctx.rotate(rot + (o.rot || 0)); ctx.translate(-x, -y);
  pline([[x - 7, ty + 2], [x, y], [x + 7, ty + 2]], mix(PAL.ink, PAL.barn, .3), 1.3, seed);
  ctx.save(); ctx.globalAlpha *= .45; ctx.fillStyle = PAL.shade; lumpy(ctx, rectPts(x - w / 2 + 3, ty + 3, w, h), seed + 1, .8); ctx.fill(); ctx.restore();
  gfill(ctx, rectPts(x - w / 2, ty, w, h), PAL.paper, seed + 2, { amp: .7, mottle: false, brush: false });
  A.dot(ctx, x, ty + 5, 2.2, mix(PAL.stone, PAL.ink, .3));
  if (s) txt(s, x, ty + h - 6, f, PAL.red, { align: 'center' });
  ctx.restore();
}
// the tags under the shelf spots, only for goods on them (a sold one goes with its good)
function drawPriceTags() {
  const L = lay(), sh = shelfModel(), st = S.st, day = S.phase === 'make' || S.phase === 'dawn' || S.phase === 'day' ? st.day : null;
  if (day == null) return;
  sh.forEach((it, i) => {
    if (!it) return; const g = it.good || (E.goodOf(st, 'shelf', i) || {}).good; if (!g) return;
    const sp = L.shelf[i]; priceTag(sp.x + sp.w / 2, sp.y + sp.h + 8, priceNow(g, day), 8330 + i * 5);
  });
}
function drawShelf() {
  const v = S.vis, sh = shelfModel(), L = lay(), st = S.st;
  // v7: the five spots as faint pencil footprints while empty, so the shelf reads as a shelf
  L.shelf.forEach((_, i) => { if (sh[i] || v.gaps.some(g => g.i === i)) return; const s = L.shelf[i], x = s.x + s.w / 2, y = s.y + s.h - 10; pline(ell(x, y, 34, 9, 16).concat([[x + 34, y]]), PAL.paper, 1.5, 3840 + i, 1, .38, [5, 5]); });
  for (const g of v.gaps) {
    const s = L.shelf[g.i], M = A.MANIFEST[g.sprite], w = M.box[0], h = M.box[1], x = s.x + s.w / 2 - w / 2, y = s.y + s.h - 4 - h, up = clamp((gnow - g.t) / 300, 0, 1);
    pline([[x, y + h], [x, y + h * .2], [x + w * .2, y], [x + w * .8, y], [x + w, y + h * .2], [x + w, y + h]], PAL.paper, 1.8, 3810 + g.i, up, .8, [6, 6]);
  }
  sh.forEach(it => {
    if (!it || (drag && drag.uid === it.uid && drag.moved)) return;
    const r = v.rec[it.uid]; if (!r) return;
    drawRec(r, it.sprite, it.variant, 0, 0, GK());
    if (it.wheel) ageMarks(r.x, r.y, it.age, 1, it.berg);
    if (it.old) { // v8 half 2: a small paper slip pinned above it (red pencil on the dark wood was hard to read)
      const s = T('gestern'), ph = PHONE(), f = fHand(ph ? 26 : 22), w = measure(s, f) + 18, y0 = r.y - 86 - (GK() - 1) * 80, sd = 3870 + A.strSeed(it.uid) % 50;
      gfill(ctx, rectPts(r.x - w / 2, y0, w, ph ? 30 : 26), PAL.paper, sd, { amp: .5, mottle: false, brush: false });
      txt(s, r.x, y0 + (ph ? 22 : 19), f, PAL.red, { align: 'center', rot: -.02 });
    }
  });
}
// v8 §J: a small painted name board on the hut's fascia (decor, not an upgrade): right of the OPEN sign, clear of it and of the order notes.
// v8 §L: in English it says FARM SHOP
function drawHofladen() {
  const o = lay().hut; if (o.wallX < 100) return; // landscape layout only
  const x = o.openX + 210, y = o.fasciaY + 18, w = 232, h = 50, wood = mix(PAL.barn, PAL.paper, .2), s = T('hofladen');
  A.shadow(ctx, x + w / 2 + 4, y + h + 4, w * .5, 3, 4301);
  gfill(ctx, rectPts(x, y, w, h), wood, 4302, { amp: .8, mottle: true });
  A.plane(ctx, rectPts(x, y, w, h), rectPts(x - 4, y + h - 8, w + 8, 12), mix(wood, PAL.ink, .2), 4303);
  A.dot(ctx, x + 10, y + 10, 2, mix(PAL.barn, PAL.ink, .3)); A.dot(ctx, x + w - 10, y + 10, 2, mix(PAL.barn, PAL.ink, .3));
  txt(s, x + w / 2, y + 37, fHand(fitFont(s, fHand, 36, w - 36)), mix(PAL.paper, PAL.ochre, .12), { align: 'center', rot: -.01, alpha: .92 });
}
// v7: the sign says GESCHLOSSEN in the morning; tapped it turns on its strings to OFFEN, the free spots fill and the day plays
function signHit() { const s = lay().sign, h = (A.OFFEN && A.OFFEN.hit) || { x: -72, y: 30, w: 144, h: 94 }, p = Math.max(0, (100 - h.h) / 2); return { x: s.x + h.x, y: s.y + h.y - p, w: h.w, h: h.h + 2 * p }; } // v8.3 §G6: >= 100 tall
function drawSign() {
  const s = lay().sign, v = S.vis;
  let swing = 0;
  const ws = v.wig.sign; if (ws && gnow - ws < 700) swing = Math.sin((gnow - ws) / 70) * .06 * (1 - (gnow - ws) / 700);
  // an idle nudge when the shelf is stocked and nothing happens: the sign wants a tap
  if (S.phase === 'make' && S.view === 'hut' && !S.busy && (S.st.shelf.length || S.st.wagon.length) && gnow - S.lastInput > 6000) { const p = ((gnow - S.lastInput - 6000) % 2400) / 2400; if (p < .3) swing = Math.sin(p / .3 * Math.PI * 3) * .05; }
  if (A.drawOffen) A.drawOffen(ctx, s.x, s.y, 1, S.sign, swing, LANG() === 'en');
  else { const h = signHit(); gfill(ctx, rectPts(h.x, h.y, h.w, h.h), mix(PAL.barn, PAL.paper, .6), 3830, { amp: .8, mottle: false }); txt(S.sign > .5 ? T('signOpen') : T('signClosed'), s.x, h.y + 56, fHand(S.sign > .5 ? 40 : 26), S.sign > .5 ? PAL.ink : PAL.red, { align: 'center' }); }
}
function drawChalkTake() {
  const c = lay().chalk, t = S.vis.take; if (!t) return;
  const up = clamp((gnow - t.t) / 700, 0, 1);
  // v8.3 (Director review): the pale plank hangs only while the day's take is written on it (an empty one read as a blank notice)
  ctx.save(); ctx.globalAlpha *= clamp(up * 3, 0, 1); gfill(ctx, rectPts(c.x, c.y, c.w, c.h), mix(PAL.barn, PAL.paper, .72), 122, { amp: 1.2 }); ctx.restore();
  txt(T('tag') + ' ' + S.st.day, c.x + c.w / 2, c.y + 52, fHand(32), PAL.red, { align: 'center', upto: up * 2 });
  txt(money(t.amount), c.x + c.w / 2, c.y + 104, fHand(fitFont(money(t.amount), fHand, 34, c.w - 10)), PAL.red, { align: 'center', upto: up * 2 - 1 });
}
function drawLog() {
  const v = S.vis, keys = Object.keys(v.log); if (!keys.length) return;
  let y = lay().logXY[1] + 30; const x = lay().logXY[0];
  for (const k of keys) { const e = v.log[k], s = e.n + ' ' + T(k)[e.n > 1 ? 1 : 0]; txt(s, x, y, fHand(34), PAL.red, { upto: clamp((gnow - e.t) / 400, 0, 1), rot: -.01 }); y += 36; }
}
function logAdd(k, n) { const v = S.vis; v.log[k] = v.log[k] || { n: 0, t: gnow }; v.log[k].n += n || 1; }
function drawUpArrow() {
  if (S.cam <= 0 || S.phase !== 'make') return; // v8: fades with the camera during a slide (was: cut on / off)
  const U = lay().upArrow, cx = U.x + 44;
  ctx.save(); ctx.globalAlpha *= S.cam;
  arrowTo(cx, U.y + U.h - 10, cx + 4, U.y + 10, 3950, 1);
  txt(T('toAlp'), cx + 22, U.y + 70, fHand(38), PAL.red);
  ctx.restore();
}

// ---------------------------------------------------------------- HUD: tin (always the true cash), day slip
function drawTin() {
  const v = S.vis, hp = clamp((gnow - (v.tinHop || -1e9)) / 180, 0, 1), t = Object.assign({}, lay().tin); if (hp < 1) t.y -= Math.sin(hp * Math.PI) * 3; // v8.2: a small hop as money counts in
  gfill(ctx, [[t.x + 4, t.y + 10], [t.x + t.w - 4, t.y + 10], [t.x + t.w - 2, t.y + t.h], [t.x + 2, t.y + t.h]], PAL.nickel, 1101, { amp: .8 });
  A.plane(ctx, [[t.x + 4, t.y + 10], [t.x + t.w - 4, t.y + 10], [t.x + t.w - 2, t.y + t.h], [t.x + 2, t.y + t.h]], rectPts(t.x + t.w * .66, t.y, t.w, t.h + 4), mix(PAL.nickel, PAL.ink, .2), 1102);
  gfill(ctx, rectPts(t.x, t.y + 2, t.w, 12), mix(PAL.nickel, PAL.ink, .12), 1103, { amp: .6, mottle: false });
  gfill(ctx, rectPts(t.x + 6, t.y + t.h * .36, t.w - 12, t.h * .44), PAL.paper, 1104, { amp: .6, mottle: false, brush: false });
  const s = money(v.cashShown), fs = fitFont(s, fHand, 34, t.w - 16);
  txt(s, t.x + t.w / 2, t.y + t.h * .36 + t.h * .44 * .78, fHand(fs), PAL.ink, { align: 'center' });
}
function drawSlipHud() {
  if (S.phase === 'title' || S.phase === 'boot') return;
  const s = lay().slipH, st = S.st, ev = S.phase === 'evening', end = S.phase === 'end';
  if (end && !(S.summer && S.summer.doneT)) return;
  if (ev && S.vis.evePending) return; // v8: not at the hut before the slide up (it used to show, vanish and write in again)
  if (!ev && !end) return; // during the day the board's slip says the day; the HUD slip is the evening button
  ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = PAL.shade; lumpy(ctx, rectPts(s.x + 5, s.y + 6, s.w, s.h), 1010, 1); ctx.fill(); ctx.restore();
  gfill(ctx, rectPts(s.x, s.y, s.w, s.h), PAL.paper, 1011, { amp: 1.2, blobs: 4 });
  const label = end ? T('again') : st.day >= E.TUNE.days ? T('alpabzug') : T('night');
  const ph = PHONE(); // v8.3 §G6: >= 12 px on a phone; desktop as build-8.3a
  // v8.3.3 (playtest 13): the phone slip calmer: 26 / 23 px (13.5 / 12 pt; was 30 / 30)
  txt(label, s.x + s.w / 2, s.y + (ph ? (end ? 52 : 42) : 52), fMono(fitFont(label, fMono, ph ? 26 : 28, s.w - 20)), PAL.ink, { align: 'center', upto: clamp((gnow - (S.vis.eveT || 0)) / 400, 0, 1) });
  if (!end) txt(T('dayDone', st.day), s.x + s.w / 2, s.y + s.h - (ph ? 14 : 14), fMono(ph ? fitFont(T('dayDone', st.day), fMono, 23, s.w - 16) : 13), PAL.ink, { align: 'center', alpha: .7 });
}
// the hay line on the evening slip (v6.1 §C): 'Heu: 3 Ballen übrig', red when it won't feed every cow tonight
function drawHeuSlip() {
  if (S.phase !== 'evening' || S.vis.evePending || !S.st) return; // v8: a HUD slip: steady through any slide, shown once the evening is on the alp
  const st = S.st, s = lay().slipH, x = s.x, y = s.y + s.h + 12, w = 224, h = 50, short = st.hay < st.cows.length;
  noteCard(x, y, w, h, 4400, -.008, PAL.paper);
  const ln = T('heuLeft', st.hay);
  txt(ln, x + w / 2, y + 36, fHand(fitFont(ln, fHand, PL() ? 28 : 32, w - 20)), short ? PAL.red : PAL.ink, { align: 'center', upto: clamp((gnow - (S.vis.eveT || 0)) / 500, 0, 1) });
  ctx.restore();
}
