/* Kässeli client: js/fullscreen.js
 * Owns: the browser's fullscreen in ONE place (a portal that handles fullscreen itself: ?nofs or window.KFS_OFF = true turns all of it off),
 *   the landscape lock, the phone's 'Tap to play fullscreen' paper (left fullscreen mid-run), the iPhone's 'Play full screen' card (Add to Home Screen, 3 steps):
 *   first visit, then again from 'Full screen' on the title and in the pause menu. iPhone only (UA iPhone / iPod); an iPad (or iPadOS as Mac) never sees it.
 * Exports (shared classic-script scope): FS IPHONE fsAllowed fsApi fsOn goFullscreen exitFullscreen toggleFullscreen fsTapWanted fsAskNow fsBoot fsHomeWanted fsNoteOpen fsNoteClose
 *   fsNoteRect fsNoteNotNow fsNoteKeep drawFsAsk drawFsNote
 * Consumes events: none
 */
'use strict';
const FS = { was: false, broken: false, reqN: 0, okN: 0, failN: 0, noteSeen: false };
const FS_KEY = 'kaesseli.fsnote';
function fsAllowed() { return !Q.nofs && !window.KFS_OFF; }
function fsMethod() { const e = document.documentElement; return !!(e && (e.requestFullscreen || e.webkitRequestFullscreen)); }
function fsApi() { return fsMethod() && document.fullscreenEnabled !== false && document.webkitFullscreenEnabled !== false; }
function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
function fsStandalone() { try { return !!navigator.standalone || matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } }
function lockLandscape() { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').catch(() => { }); } catch (e) { } }
// enter fullscreen (must run inside a tap or key handler); resolves true when the page is fullscreen
function goFullscreen() {
  if (!fsAllowed() || !fsApi()) return Promise.resolve(false);
  if (fsOn()) return Promise.resolve(true);
  const e = document.documentElement; FS.reqN++;
  let p;
  try { p = e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen(); } catch (err) { p = Promise.reject(err); }
  return Promise.resolve(p).then(() => { FS.okN++; FS.was = true; FS.broken = false; lockLandscape(); return true; },
    () => { FS.failN++; FS.broken = !fsOn(); return false; }); // refused (no gesture, iframe without allowfullscreen): never trap the player behind the paper
}
function exitFullscreen() {
  if (!fsOn()) return Promise.resolve(true);
  try { const p = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen(); return Promise.resolve(p).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
}
function toggleFullscreen() { au('sfx', 'menu', 2); return fsOn() ? exitFullscreen() : goFullscreen(); }
// a phone: fullscreen is required; any tap while it is off asks for it (the title, the first tutorial tap, the paper below, the 'turn' paper)
function fsTapWanted() { return isTouch && fsAllowed() && fsApi() && !fsOn(); }
// the phone left fullscreen during a run (system back, swipe): the calm paper until a tap brings it back
function fsAskNow() { return isTouch && fsAllowed() && fsApi() && FS.was && !FS.broken && !fsOn() && inGame() && !S.turn; }
function fsChanged() { if (fsOn()) FS.was = true; resize(); placeName(); }
document.addEventListener('fullscreenchange', fsChanged);
document.addEventListener('webkitfullscreenchange', fsChanged);
// an iPhone (Safari has no Fullscreen API there), not already a home-screen app, not in a portal frame: the 'Play full screen' card.
// An iPad says 'iPad' (or 'Macintosh' on iPadOS): it never matches and keeps the normal layout.
const IPHONE = (() => { try { const u = navigator.userAgent || ''; return /iPhone|iPod/.test(u) && !/iPad/.test(u); } catch (e) { return false; } })();
function fsTop() { try { return window.top === window; } catch (e) { return false; } }
function fsHomeWanted() { return IPHONE && fsAllowed() && !fsStandalone() && fsTop(); }
function fsBoot() {
  try { FS.noteSeen = !Q.fresh && localStorage.getItem(FS_KEY) === '1'; } catch (e) { }
  if (fsHomeWanted() && !FS.noteSeen) S.fsNote = { t: now }; // the first visit
}
function fsNoteOpen() { if (!fsHomeWanted()) return false; S.ui = null; S.fsNote = { t: now }; au('sfx', 'note'); return true; } // again from 'Full screen'
function fsNoteClose() {
  if (!S.fsNote) return false;
  S.fsNote = null; FS.noteSeen = true; au('sfx', 'slip');
  try { if (!Q.fresh) localStorage.setItem(FS_KEY, '1'); } catch (e) { }
  return true;
}
// ---------------------------------------------------------------- drawing (logical px, the main ctx)
function fsCorners(cx, cy, w, h, seed) { // four pencil corners: the 'full screen' mark
  const k = 34;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => {
    const x = cx + sx * w / 2, y = cy + sy * h / 2;
    pline([[x - sx * k, y], [x, y], [x, y - sy * k]], PAL.ink, 4, seed + i);
  });
}
function drawFsAsk() {
  if (!S.fsAsk) return;
  ctx.save(); ctx.fillStyle = PAL.paper; ctx.fillRect(-offX / scale, -offY / scale, W / scale, H / scale); ctx.restore();
  const cx = LW / 2, cy = LH / 2 - 70, b = 1 + .03 * Math.sin(now / 600);
  fsCorners(cx, cy, 300 * b, 170 * b, 9950);
  txtA(T('fs_tap'), cx, cy + 230, 76, PAL.ink, { align: 'center' });
  txtA(T('fs_tap2'), cx, cy + 300, 46, PAL.red, { align: 'center' });
}
// the card: a title, three numbered steps with a small ink picture each, 'Not now' at the foot (a tap there or outside the card closes it)
function fsNoteRect() { return { x: LW / 2 - 420, y: 96, w: 840, h: 624 }; }
function fsNoteNotNow() { const r = fsNoteRect(); return { x: r.x + r.w / 2 - 160, y: r.y + r.h - 118, w: 320, h: 104 }; }
function fsNoteKeep(x, y) { return inRect(x, y, fsNoteRect()) && !inRect(x, y, fsNoteNotNow()); } // a tap on the card itself (not on 'Not now') keeps it
// iOS share: a box open at the top, an arrow up out of it
function fsIconShare(cx, cy, sd) {
  pline([[cx - 14, cy - 12], [cx - 28, cy - 12], [cx - 28, cy + 34], [cx + 28, cy + 34], [cx + 28, cy - 12], [cx + 14, cy - 12]], PAL.ink, 3.4, sd);
  pline(sline(cx, cy + 12, cx, cy - 36), PAL.ink, 3.4, sd + 1);
  pline([[cx - 13, cy - 23], [cx, cy - 37], [cx + 13, cy - 23]], PAL.ink, 3.4, sd + 2);
}
// Add to Home Screen: a square with a plus
function fsIconAdd(cx, cy, sd) {
  pline(rectPts(cx - 30, cy - 30, 60, 60).concat([[cx - 30, cy - 30]]), PAL.ink, 3.4, sd);
  pline(sline(cx, cy - 15, cx, cy + 15), PAL.ink, 3.4, sd + 1); pline(sline(cx - 15, cy, cx + 15, cy), PAL.ink, 3.4, sd + 2);
}
// the home screen: a phone on its side, four app squares, Kässeli's in red
function fsIconHome(cx, cy, sd) {
  pline(rectPts(cx - 40, cy - 26, 80, 52).concat([[cx - 40, cy - 26]]), PAL.ink, 3, sd);
  for (let i = 0; i < 4; i++) { const x = cx - 28 + i * 15; if (i === 1) gfill(ctx, rectPts(x, cy - 7, 11, 11), PAL.red, sd + 5, { amp: .3, mottle: false, brush: false }); else pline(rectPts(x, cy - 7, 11, 11).concat([[x, cy - 7]]), PAL.ink, 1.8, sd + 1 + i); }
}
function drawFsNote() {
  if (!S.fsNote) return;
  const r = fsNoteRect(), a = clamp((now - S.fsNote.t) / 300, 0, 1);
  ctx.save(); ctx.globalAlpha *= a * .55; ctx.fillStyle = PAL.paper; ctx.fillRect(-offX / scale, -offY / scale, W / scale, H / scale); ctx.restore();
  ctx.save(); ctx.globalAlpha *= a;
  noteCard(r.x, r.y, r.w, r.h, 9960, -.008, PAL.paper);
  txtA(T('fs_h'), r.x + r.w / 2, r.y + 96, 70, PAL.ink, { align: 'center' });
  const steps = [[T('fs_s1'), fsIconShare], [T('fs_s2'), fsIconAdd], [T('fs_s3'), fsIconHome]], x0 = r.x + 60, tx = r.x + 250, tw = r.x + r.w - 36 - tx;
  steps.forEach(([s, ic], i) => {
    const y = r.y + 210 + i * 118;
    txt((i + 1) + '.', x0, y + 14, fMono(44), PAL.red);
    ic(r.x + 180, y, 9970 + i * 10);
    const fz = fitFont(s, fHand, 50, tw); // v8.3.4: a long game name (step 3) wraps onto two rows instead of shrinking
    if (fz >= 40) txt(s, tx, y + 16, fHand(fz), PAL.ink);
    else { const ls = wrap(s, fHand(42), tw).slice(0, 2); ls.forEach((l, k) => txt(l, tx, y + 16 + (k - (ls.length - 1) / 2) * 46, fHand(fitFont(l, fHand, 42, tw)), PAL.ink)); }
  });
  const n = fsNoteNotNow(), s = T('fs_later'), w = measure(s, fHand(46)), cy = n.y + n.h / 2 + 14;
  txt(s, n.x + n.w / 2, cy, fHand(46), PAL.ink, { align: 'center', alpha: .8 });
  pline(sline(n.x + n.w / 2 - w / 2, cy + 10, n.x + n.w / 2 + w / 2, cy + 8), PAL.ink, 2, 9990, 1, .6);
  ctx.restore();
  ctx.restore(); // noteCard's save
}
