/* Kässeli client: js/core.js
 * Owns: audio guard au(), URL params, fonts, canvas + resize, small utils and pencil lines, the game clock (sleep/tween), state S, layout lay() (v6: one Kessi, centred), camera offsets.
 * Exports (shared classic-script scope): E A PF PAL Q S au fHand fMono txt txtA pline strike arrowTo sleep tween stepClock lay camOff AY GY clamp lerp ease* money
 * Consumes events: none
 */
'use strict';
const E = window.Econ, A = window.KAssets, PF = window.KProfile;
const PAL = A.PAL, hsh = A.hsh, mix = A.mix, gfill = A.gfill, lumpy = A.lumpy, ell = A.ellipsePts, pathOf = A.pathOf;
// ---------------------------------------------------------------- audio, guarded
function au(fn, ...a) { try { const K = window.KAudio; if (K && typeof K[fn] === 'function') return K[fn](...a); } catch (e) { console.warn('audio', fn, e); } }

// ---------------------------------------------------------------- params
const QS = new URLSearchParams(location.search);
const Q = {
  seed: /^\d+$/.test(QS.get('seed') || '') ? (+QS.get('seed')) >>> 0 : null,
  fresh: QS.has('fresh'), dev: QS.has('dev'),
  speed: Math.max(1, Math.min(8, +(QS.get('speed') || 1) || 1)),
  day: /^\d+$/.test(QS.get('day') || '') ? Math.max(1, Math.min(12, +QS.get('day'))) : null,
  tut: QS.has('tut'), notut: QS.has('notut'), // ?tut: start the tutorial at once; ?notut: never offer it
  nodemo: QS.has('nodemo'), // v8.3 §G4: hide the made-up best summers
  phone: QS.has('phone'), // force the phone layout (js/phone.js) and its text sizes on a desktop (test)
  nofs: QS.has('nofs') // a portal handles fullscreen itself: the game never asks for it (js/fullscreen.js)
};
// ?mock=v8: the v8 sprite sheet at 3x (js/mock8.js); the mock scenes are retired: normal play draws the v8 alp (bible-v8 §M)
const MOCK8 = QS.get('mock') === 'v8' ? { scene: 6 } : null;
if (Q.fresh && PF) { try { PF.setMemoryOnly(true); PF.reset(); } catch (e) { } }

// ---------------------------------------------------------------- fonts
const HANDF = "'Nanum Pen Script', cursive", MONOF = "'IBM Plex Mono', monospace";
const fHand = s => `${s}px ${HANDF}`, fMono = s => `500 ${s}px ${MONOF}`;

// ---------------------------------------------------------------- canvas
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W, H, DPR, LW, LH, portrait, scale, offX, offY, RES = 2;
// the notch: CSS env(safe-area-inset-*) read off a hidden probe (index.html #safe); 0 where unsupported
function safeInsets() {
  const el = document.getElementById('safe'); if (!el) return { l: 0, r: 0, t: 0, b: 0 };
  try { const c = getComputedStyle(el), n = k => parseFloat(c[k]) || 0; return { l: n('paddingLeft'), r: n('paddingRight'), t: n('paddingTop'), b: n('paddingBottom') }; } catch (e) { return { l: 0, r: 0, t: 0, b: 0 }; }
}
// a phone (a finger pointer, or ?phone) that is not a tablet: the phone layout (js/phone.js). A tablet keeps the laptop layout:
// an iPad UA, iPadOS posing as a Mac with touch, or any touch screen whose short side is 700 CSS px or more.
const COARSE = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const TABLET = (() => { try { const ua = navigator.userAgent || '', n = navigator.maxTouchPoints || 0, sh = Math.min(screen.width || 0, screen.height || 0);
  return /iPad/.test(ua) || (/Macintosh/.test(ua) && n > 1) || (COARSE && sh >= 700); } catch (e) { return false; } })();
const PHONEL = !!Q.phone || (COARSE && !TABLET);
const PL = () => PHONEL && !portrait; // the phone layout is on (landscape; upright the 'turn your phone' paper shows)
const GK = () => PL() ? 1.25 : 1; // a phone: the goods (cans, wheels, shelf goods, wagon stacks, her goods, buy tags) drawn 1.25x on top of the frame zoom
let SAFE = { x0: 0, x1: 1600, y1: 900 }; // the notch / home-bar safe area in stage px (phone layout)
function resize() {
  DPR = Math.min(PHONEL ? 3 : 2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const p = W / H < 1.1;
  if (p !== portrait) { portrait = p; LY = null; }
  LW = portrait ? 900 : 1600; LH = portrait ? 1600 : 900;
  // fullscreen fix: the stage is the largest fit inside the safe area (no HUD under a notch); paper fills the rest of the screen
  const sa = safeInsets(), fw = Math.max(1, W - sa.l - sa.r), fh = Math.max(1, H - sa.t - sa.b);
  scale = Math.min(fw / LW, fh / LH); offX = sa.l + (fw - LW * scale) / 2; offY = sa.t + (fh - LH * scale) / 2;
  if (PL()) { phoneFit(sa); LY = null; } // the phone frame: the stage's lower part, full width (js/phone.js)
  RES = scale * DPR; A.setRes(RES); layers = {}; bcache = {};
}
// v8.3: a phone-sized canvas (the 1600 x 900 stage drawn under 960 px wide): only then do small texts grow to >= 12 px (desktop keeps build-8.3a sizes)
// v8.3 item 10: a phone = a small canvas AND a coarse (finger) pointer; a small desktop window (hiDPI 2x, browser zoom) keeps build-8.3a sizes
const PHONE = () => scale < .6 && (COARSE || !!Q.phone);
const toLogical = (px, py) => [(px - offX) / scale, (py - offY) / scale];

// ---------------------------------------------------------------- small utils
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeBack = t => { const c = 1.70158 * .35, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
const money = n => n + '.-';

// v8.3 (human): the pen font has no umlauts (Firefox drew a fallback glyph): in the pen font ä ö ü Ä Ö Ü are the base letter plus two ink dots
const UML = { 'ä': 'a', 'ö': 'o', 'ü': 'u', 'Ä': 'A', 'Ö': 'O', 'Ü': 'U' }, UML_RE = /[äöüÄÖÜ]/g;
const penUml = (str, font) => font.indexOf('Nanum') >= 0 && /[äöüÄÖÜ]/.test(str);
function measure(str, font) { str = String(str); if (penUml(str, font)) str = str.replace(UML_RE, c => UML[c]); ctx.save(); ctx.font = font; const w = ctx.measureText(str).width; ctx.restore(); return w; }
function txt(str, x, y, font, color, o) {
  o = o || {}; str = String(str);
  const pen = penUml(str, font), s2 = pen ? str.replace(UML_RE, c => UML[c]) : str;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  const w = (o.upto != null && o.upto < 1) || pen ? ctx.measureText(s2).width : 0, x0 = o.align === 'center' ? -w / 2 : o.align === 'right' ? -w : 0;
  if (o.upto != null && o.upto < 1) { ctx.beginPath(); ctx.rect(x0 - 4, -200, (w + 8) * Math.max(0, o.upto), 400); ctx.clip(); }
  ctx.fillText(s2, 0, 0);
  if (pen) {
    const size = parseFloat(String(font).match(/(\d+(?:\.\d+)?)px/)[1]);
    for (let i = 0; i < str.length; i++) {
      if (!UML[str[i]]) continue;
      ctx.save(); ctx.textAlign = 'left'; const pre = ctx.measureText(s2.slice(0, i)).width, m = ctx.measureText(s2[i]), asc = m.actualBoundingBoxAscent || size * .5; ctx.restore();
      const dy = -asc - size * .1, r = Math.max(1, size * .045);
      A.dot(ctx, x0 + pre + m.width * .3, dy, r, color); A.dot(ctx, x0 + pre + m.width * .7, dy, r, color);
    }
  }
  ctx.restore();
}
// hand lettering with a capital umlaut: the pen font has no Ä, so it is an A with two pencil dots
function txtA(str, x, y, size, color, o) {
  o = o || {}; const i = str.indexOf('Ä'); if (i < 0) return txt(str, x, y, fHand(size), color, o);
  const s2 = str.replace('Ä', 'A'), f = fHand(size), w = measure(s2, f), x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  txt(s2, x0, y, f, color, Object.assign({}, o, { align: 'left' }));
  if (o.upto == null || o.upto > 0) { const ax = x0 + measure(s2.slice(0, i), f), aw = measure('A', f); A.dot(ctx, ax + aw * .36, y - size * .74, size * .05, color); A.dot(ctx, ax + aw * .68, y - size * .74, size * .05, color); }
}
function fitFont(str, maker, size, maxW) { const w = measure(str, maker(size)); return w > maxW ? Math.max(8, Math.floor(size * maxW / w)) : size; }
function wrap(str, font, maxW) {
  const words = String(str).split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (measure(t, font) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
// pencil line, written on (upto 0..1)
// a fresh random summer seed (100..900099); ?seed=N still pins one for tests and harnesses
function freshSeed() { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return (a[0] % 900000) + 100; } catch (e) { return Math.floor(Math.random() * 900000) + 100; } }
function pline(pts, color, w, seed, upto, alpha, dash) {
  if (upto != null && upto <= 0) return;
  let lp = A.lumpyPts(pts, seed | 0, .55, false, 6);
  if (upto != null && upto < 1) {
    let L = 0; const seg = [0]; for (let i = 1; i < lp.length; i++) { L += Math.hypot(lp[i][0] - lp[i - 1][0], lp[i][1] - lp[i - 1][1]); seg.push(L); }
    const lim = L * upto, out = [];
    for (let i = 0; i < lp.length; i++) { if (seg[i] <= lim) out.push(lp[i]); else { const a = lp[i - 1], b = lp[i], f = (lim - seg[i - 1]) / ((seg[i] - seg[i - 1]) || 1); out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); break; } }
    lp = out;
  }
  if (lp.length < 2) return;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round';
  if (alpha != null) ctx.globalAlpha *= alpha; if (dash) ctx.setLineDash(dash);
  pathOf(ctx, lp, false); ctx.stroke(); ctx.restore();
}
function sline(x1, y1, x2, y2) { const n = Math.max(2, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 8)); const p = []; for (let i = 0; i <= n; i++) p.push([lerp(x1, x2, i / n), lerp(y1, y2, i / n)]); return p; }
function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
function strike(x, y, w, seed, upto) { pline(sline(x - 4, y + 2, x + w + 4, y - 3), PAL.red, 2.4, seed, upto); }
function arrowTo(x1, y1, x2, y2, seed, upto) {
  const pts = []; const mx = (x1 + x2) / 2 + (y2 - y1) * .12, my = (y1 + y2) / 2 - (x2 - x1) * .12;
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2]); }
  pline(pts, PAL.red, 2, seed, upto);
  if (upto == null || upto >= 1) {
    const a = Math.atan2(y2 - my, x2 - mx);
    pline([[x2 - Math.cos(a - .45) * 16, y2 - Math.sin(a - .45) * 16], [x2, y2], [x2 - Math.cos(a + .45) * 16, y2 - Math.sin(a + .45) * 16]], PAL.red, 2, seed + 5);
  }
}

// ---------------------------------------------------------------- game clock, sequencer
let now = 0, gnow = 0, last = 0;
// hnow: the helicopter's clock (bible-v8 §L): game speed only, never the tap boost, so a tap never hurries the delivery
let hnow = 0;
const waits = [], tws = [], hwaits = [], htws = [];
function eff() { return S.speed * (S.boost || 1); }
function sleep(ms) { return new Promise(r => waits.push({ until: gnow + ms, r })); }
function tween(ms, fn, ease) { return new Promise(r => { tws.push({ t0: gnow, dur: Math.max(1, ms), fn, ease: ease || (t => t), r }); fn(0); }); }
function hsleep(ms) { return new Promise(r => hwaits.push({ until: hnow + ms, r })); }
function htween(ms, fn, ease) { return new Promise(r => { htws.push({ t0: hnow, dur: Math.max(1, ms), fn, ease: ease || (t => t), r }); fn(0); }); }
function stepList(tl, wl, t) {
  for (let i = tl.length - 1; i >= 0; i--) { const w = tl[i], p = Math.min(1, (t - w.t0) / w.dur); try { w.fn(w.ease(p)); } catch (e) { console.error(e); } if (p >= 1) { tl.splice(i, 1); w.r(); } }
  for (let i = wl.length - 1; i >= 0; i--) if (t >= wl[i].until) { const w = wl.splice(i, 1)[0]; w.r(); }
}
function stepClock() { stepList(tws, waits, gnow); stepList(htws, hwaits, hnow); }

// ---------------------------------------------------------------- state
const S = {
  phase: 'boot', st: null, seed: 0, speed: Q.speed, boost: 1, busy: false, cam: 0, view: 'alp', sliding: false,
  profile: null, vis: null, dayInfo: null, door: 1, dusk: 0, wash: 0, dawnTint: 0, sign: 0, unrendered: [], lastInput: 0,
  heli: null, heliCow: null, ground: {}, settleT: 0, hideCows: new Set(), hideCans: new Set(), summer: null, endWalk: null, tut: null,
  ui: null, turn: false, snap: false, sold: {} // v8.3 §G: the open paper screen (menu.js), the 'turn your phone' overlay, the share-card snapshot, goods sold this summer
};
function loadProfile() { try { return PF ? PF.load() : null; } catch (e) { return null; } }
function saveProfile() { try { if (PF && S.profile) PF.save(S.profile); } catch (e) { } }
S.profile = loadProfile() || { best: 0, summers: 0, mute: false, lang: 'en', mark: 400, tutDone: false, bestStars: 0 };
// v8.3.3 build variants (js/config.js): KCFG.lang is the language of a first visit (no saved profile yet); a saved profile keeps its own
{ let had = false; try { had = !Q.fresh && !!localStorage.getItem('kaesseli.v2'); } catch (e) { } if (!had && window.KCFG && (KCFG.lang === 'de' || KCFG.lang === 'en')) S.profile.lang = KCFG.lang; }

function freshVis() {
  return { rec: {}, spawn: {}, frozen: null, cross: {}, gaps: [], coins: [], hops: [], log: {}, tipA: 0, bhop: 0,
    cashShown: S.st ? S.st.cash : 0, ahops: [], madeT: {}, orderT: {}, foldT: {}, missT: {}, tickT: {}, paid: [], tipping: false, take: null, builtT: {}, flash: {}, wig: {}, msg: null, note1: 0, note2: 0,
    alpQ: [], alpSeen: 0, popup: null, postT: {}, rowX: {}, boxWait: false, stackT: {}, whops: [], heu: null, dry: {}, hungry: {}, leftNote: null, hayShown: null, hayT: {}, hayGone: [], stirT: -1e9 };
}

// ---------------------------------------------------------------- layout (one source of truth)
let LY = null;
function lay() {
  if (LY) return LY;
  if (!portrait) {
    LY = {
      D: 760, horn: { x: 560, y: 150, w: 430, h: 250 }, farY: 300, midY: 392, hillTop: 388, lai: [640, 830, 394],
      barn: { x: 300, y: 488, s: 1 }, roadY: 712,
      hut: { x: 738, y: 250, w: 784, roofY: 250, fasciaY: 334, openX: 960, openW: 520, openY: 425, openH: 310, floorY: 742, wallX: 740 },
      latch: { x: 903, y: 425, w: 57, h: 310 },
      nails: [{ x: 968, y: 339, w: 160, h: 82 }, { x: 1140, y: 339, w: 160, h: 82 }, { x: 1312, y: 339, w: 160, h: 82 }],
      // v8.3 §C (the approved mock): the honesty box on its bench at x 850, the chalk for the day's take on the hut's left wall under the day slip
      box: { x: 850, y: 836, r: 70 }, chalk: { x: 774, y: 612, w: 104, h: 118 }, pile: [968, 874] // v8.3: the chalk lower: the day slip can be 4 lines
    };
  } else {
    LY = {
      D: 1050, horn: { x: 590, y: 160, w: 380, h: 210 }, farY: 300, midY: 372, hillTop: 380, lai: [620, 800, 376],
      barn: { x: 310, y: 470, s: .82 }, roadY: 560,
      hut: { x: 28, y: 576, w: 844, roofY: 576, fasciaY: 652, openX: 90, openW: 720, openY: 755, openH: 535, floorY: 1292, wallX: 30 },
      latch: { x: 30, y: 755, w: 62, h: 535 },
      nails: [{ x: 82, y: 657, w: 238, h: 92 }, { x: 331, y: 657, w: 238, h: 92 }, { x: 580, y: 657, w: 238, h: 92 }],
      box: { x: 800, y: 470, r: 72 }, chalk: { x: 712, y: 232, w: 176, h: 112 }, pile: [820, 548]
    };
  }
  const L = LY, o = L.hut;
  // v7: the hut shelf is one plank of 5 spots (the Unteres Brett is cut), hung at mid height in the opening
  L.shelf = []; const sw = o.openW / 5, sy = o.openY + (portrait ? 200 : 120);
  for (let i = 0; i < 5; i++) L.shelf.push({ x: o.openX + sw * i, y: sy, w: sw, h: 120 });
  L.spots = L.shelf;
  L.open = { x: o.openX, y: o.openY, w: o.openW, h: o.openH };
  // v8.3 §C: the board is gone; the store's 'Alp' arrow sits right of the Poki corner (115 x 155 at 640x360)
  L.upArrow = portrait ? { x: 20, y: 20, w: 130, h: 120 } : { x: 120, y: 22, w: 130, h: 120 };
  // v8.3 §C (mock M83): the open orders as full notes along the top of the store, the day slip on the hut's left wall, the market lady far left, her crate
  L.notes = portrait ? { x0: 16, y: 150, w: 272, h: 188, gap: 16, max: 3 } : { x0: 272, y: 12, w: 272, h: 188, gap: 16, max: 4 };
  L.slipW = { x: 751, y: 440, w: 146, h: 118 };
  L.lady = { x: 250, y: 790 }; L.crate = { x: 450, y: 792, w: 212, h: 34 };
  L.tin = { x: 1500, y: 14, w: 84, h: 92 };
  L.slipH = { x: 1262, y: 14, w: 224, h: 96 };
  L.logXY = [180, 44];
  // the OFFEN sign hangs from a nail on the fascia, where the door used to be (A.OFFEN.hit is relative to the nail)
  L.sign = { x: 1000, y: 338 };
  // screen-space wagon, bottom-left on both views (A.WAGON: 480 x 140 box, deck x 36..464, stacks stand on y 78)
  L.wagon = portrait ? { x: 10, y: LH - 6, s: .9 } : { x: 10, y: 896, s: 1 };
  // v8.3 §C: at the store the cart parks bottom right, mirrored (it rolled in from the right); wagonW() moves it between the two with the camera
  L.wagonHut = portrait ? L.wagon : { x: 1112, y: 896, s: 1 };
  // v8 (bible-v8 §D, §J): the one build on the alp is the Backofen at the barn's right corner (base centre); the fridge and the sign are gone
  L.builds = { ofen: { x: 518, y: 644 } };
  // v7.1: the open orders as small notes in one row along the top (screen space, both views), right-aligned, ending left of the slip and the tin
  L.row = { x1: LW - 352, y: 8, w: 152, h: 82, gap: 10, max: portrait ? 2 : 4 };
  // alp view (= the title framing, cam 0). Everything here moves with the hill layer. v5: two kettles, the fence and cows moved right.
  L.alp = {
    door: [300, 600], cans: { x: 230, y: 700, dx: 44, dy: 58, w: 234 }, // v8: shifted right 26 px so a 2nd row clears the nest
    kettles: [{ x: 660, y: 652 }],
    rack: { x: 14, y: 516, w: 150 },
    downArrow: { x: 120, y: 20, w: 150, h: 120 }, // v8.3 §G: right of the Poki corner, like the store's 'Alp' arrow
    fence: { y: 584, x0: 990, ends: [1220, 1410, 1590] },
    ready: { x: 596, y: 800, w: 186 }, // v8: the Mutschli row ends left of the hay
    slots: [[1070, 660], [1150, 770], [1050, 860], [1300, 670], [1320, 820], [1500, 690], [1494, 858], [1440, 870]], // v7.1: Weide L3 = 7 cows (slots 5, 6 inside the L3 fence end 1590)
    note: [990, 450],
    hay: { x: 880, y: 806, s: .85, bw: 37, bh: 24, per: 4 }, // v8: straight down in front of the tree, above the cows' left edge (A.drawBaleStack anchor, bottom centre), up to TUNE.hayMax
    // v8 garden (bible-v8 §D): the old apple tree where the hay was (trunk base), the nest and the hens' yard in front of the barn, the roost at night
    tree: { x: 880, y: 652 }, nest: { x: 190, y: 716 }, yard: { x0: 210, x1: 450, y0: 714, y1: 752 }, roost: [[160, 724], [192, 719], [224, 726]],
    // v8 §L: the day, a small paper slip on the alp (alp space, slides with it): between DE · EN and the order notes
    daySlip: { x: 372, y: 10, w: 150, h: 40 } // v8.3 §G6: on a phone drawn larger (garden.js drawDaySlip)
  };
  L.alp.kettles.forEach(K => {
    K.drop = { x: K.x - 110, y: K.y - 190, w: 220, h: 200 };
    K.gauge = { x: K.x, y: K.y + 38 };
    // v6.1: picture tags in one row above the kettle, hung from y 334 (hit = A.KESSITAG.hit: 100 x 96 under the hole)
    K.choice = [['mutschli', -120], ['laib', 0], ['berg', 120]].map(([id, dx]) => ({ id, x: K.x + dx - 50, y: 338, w: 100, h: 96, hx: K.x + dx, hy: 334 }));
  });
  if (PL()) phoneLay(LY); // js/phone.js: the HUD and the store moved into the phone frame
  return LY;
}
// v6: the language toggle, top centre on every view (screen space); the wagon body (tap = travel)
// v8.3 §C: at the store DE · EN sits under the tin (the order notes take the top left)
function langRect() { if (PL()) return { x: 100, y: 160, w: 190, h: 100 }; return portrait ? { x: LW / 2 - 80, y: 4, w: 160, h: 46 } : S.cam >= .5 ? { x: 1468, y: 108, w: 132, h: 46 } : { x: 176, y: 0, w: 190, h: 100 }; } // v8.3: title only (in a run: Settings); 100 tall = 40 px at 640 x 360 // v7.1: top left, clear of the order row
// the wagon now: on the alp bottom left, at the store bottom right and mirrored; mid-slide it rolls across and turns (f: x-scale, 1 .. -1)
function wagonW() {
  const L = lay(), a = L.wagon, b = L.wagonHut, c = S.cam || 0; if (a === b) return Object.assign({ f: 1 }, a);
  const f = c <= 0 ? 1 : c >= 1 ? -1 : Math.cos(c * Math.PI);
  return { x: lerp(a.x, b.x, c), y: lerp(a.y, b.y, c), s: lerp(a.s, b.s, c), f };
}
function wagonRect() { const W0 = wagonW(); return { x: W0.x, y: W0.y - 140 * W0.s, w: 480 * W0.s, h: 140 * W0.s }; }
const PARA = { far: .07, horn: .12, mid: .16, hill: .2, ground: 1 };
const camOff = f => (1 - S.cam) * lay().D * f;
const AY = () => camOff(PARA.hill) - lay().D * PARA.hill; // alp-space -> screen
const GY = () => camOff(1);                               // hut-space -> screen
