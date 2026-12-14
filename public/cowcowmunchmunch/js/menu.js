/* Kässeli client: js/menu.js
 * Owns (bible v8.3 §G): the start menu, the rulebook link (rules.html, new tab), the pause button + pause menu, settings (volumes, language), the restart confirm,
 * best summers (local board), the name entry after a top-10 summer, the share card, the end screen's buttons, the phone 'turn' overlay.
 * Every screen is a paper card on the canvas; its taps are plain rects in uiTargets() (kind 'ui', act()) or sliders (kind 'slider').
 * Exports (shared classic-script scope): inGame gamePaused uiTargets menuTargets pauseRect drawMenu drawUI drawPauseBtn drawTurn openPause uiBack uiClose
 *   openRulebook openBoard toMenu endTargets drawEndButtons endAfter shareCardCanvas snapAlp nameSubmit uiKey sliderSet isTouch
 * Consumes events: none
 */
'use strict';
// ---------------------------------------------------------------- state
const inGame = () => S.phase !== 'title' && S.phase !== 'boot';
// game time stands still while a paper screen is open over a run, or the phone is held upright
function gamePaused() { return !!S.turn || !!S.fsAsk || !!S.fsNote || (!!S.ui && inGame() && S.phase !== 'end'); } // the season's end has nothing left to run: its slips keep writing
// v8.3.3 (playtest 13): the menu's own sound, au('sfx', 'menu', k): 0 open, 1 back / close, 2 a setting changed
function uiOpen(kind, extra) { S.ui = Object.assign({ kind, back: S.ui, t: now }, extra || {}); au('sfx', 'menu', 0); return true; }
function uiBack() { const u = S.ui; if (!u) return false; if (u.kind === 'name') return false; S.ui = u.back || null; if (S.ui) S.ui.t = now; au('sfx', 'menu', 1); return true; }
function uiClose() { if (S.ui) au('sfx', 'menu', 1); S.ui = null; return true; }
function openPause() { if (!inGame() || S.ui) return false; return uiOpen('pause'); }
function openBoard(hi) { uiOpen('board', { hi: hi || 0 }); if (boardOnline()) boardFetch(S.ui); return true; }
// v8.3.3: the online board (js/board.js, KBoard; the build's KCFG.board). Off (no url, or no board.js) = the local personal list as before.
const boardOnline = () => typeof KBoard !== 'undefined' && !!KBoard.enabled && KBoard.enabled();
function boardFetch(u) {
  u.on = { state: 'load', rows: (KBoard.cached && KBoard.cached()) || null };
  KBoard.top(10).then(list => { if (!u.on || u.on.state !== 'load') return; if (list) u.on = { state: 'ok', rows: list }; else u.on.state = 'off'; });
}
// the place a score would take in the online top 10 seen last (cached), or -1
function onlineRankOf(score) { const L = (typeof KBoard !== 'undefined' && KBoard.cached && KBoard.cached()) || []; const i = L.findIndex(e => score > e.score); return i >= 0 ? i + 1 : L.length < 10 ? L.length + 1 : -1; }
// the pause button: top right under the tin, never top left (Poki pill)
function pauseRect() { return { x: LW - 104, y: 108, w: 100, h: 100 }; }
const isTouch = (() => { try { return matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(hover: hover)').matches); } catch (e) { return false; } })();

// back to the start menu (Restart): every pending sequence of the old run is dropped with the game clock's queues
function toMenu() {
  waits.length = 0; tws.length = 0; hwaits.length = 0; htws.length = 0;
  S.ui = null; S.tut = null; S.busy = false; S.sliding = false; S.boost = 1; S.heli = null; S.titleOutT = 0; drag = null;
  const seed = Q.seed != null ? Q.seed : freshSeed();
  startRun(seed); S.phase = 'title'; S.cam = 0; S.view = 'alp'; S.titleT = gnow; S.tipIdx = Math.floor(Math.random() * 1e6);
  au('loop', 'fire', false); au('setMode', 'title');
  return true;
}

// ---------------------------------------------------------------- small drawing helpers (logical px, the main ctx)
function card(x, y, w, h, seed) { noteCard(x, y, w, h, seed, -.004, PAL.paper); } // caller restores
function wash() { ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = PAL.paper; ctx.fillRect(-offX / scale, -offY / scale, W / scale, H / scale); ctx.restore(); }
function ink(s, x, y, size, color, o) { txtA(s, x, y, size, color || PAL.ink, o); }
function under(x, y, w, seed, color) { pline(sline(x, y, x + w, y - 2), color || PAL.red, 2, seed, 1, .85); }
function rowLabel(r, s, size, color, seed, line) {
  const cx = r.x + r.w / 2, y = r.y + r.h / 2 + size * .3; ink(s, cx, y, size, color, { align: 'center' });
  if (line) { const w = measure(s, fHand(size)); under(cx - w / 2, y + 10, w, seed, color); }
}
function slipBtn(r, s, size, seed, color) {
  ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = PAL.shade; lumpy(ctx, rectPts(r.x + 5, r.y + 6, r.w, r.h - 8), seed + 1, 1); ctx.fill(); ctx.restore();
  gfill(ctx, rectPts(r.x, r.y + 4, r.w, r.h - 8), PAL.paper, seed, { amp: 1.1, blobs: 3 });
  ink(s, r.x + r.w / 2, r.y + r.h / 2 + size * .32, fitFont(s, fHand, size, r.w - 24), color || PAL.ink, { align: 'center' });
}
function chevron(cx, cy, dir, seed) { pline([[cx - 14 * dir, cy - 26], [cx + 14 * dir, cy], [cx - 14 * dir, cy + 26]], PAL.ink, 3, seed); }
const T_ = (id, r, act, extra) => Object.assign({ kind: 'ui', act }, r, extra || {}, { id: 'ui-' + id });

// ---------------------------------------------------------------- the start menu (title phase, no screen open)
// v8.3 (human): no card: just the words, condensed; an item turns red and underlined under the pointer or the keyboard focus
function menuRows() {
  const ph = PHONE(), pitch = ph ? 100 : 74, y0 = ph ? 450 : 470;
  return ['play', 'tut', 'rules', 'board'].map((id, i) => ({ id, x: 600, y: y0 + i * pitch, w: 320, h: pitch }));
}
// an iPhone: 'Full screen' top right on the title opens the Add to Home Screen card again (fullscreen.js)
function homeRect() { return PL() ? { x: 1180, y: 160, w: 320, h: 100 } : { x: LW - 340, y: 0, w: 320, h: 100 }; }
function menuTargets() {
  const acts = { play: () => begin(false), tut: () => begin(true), rules: () => openRulebook(), board: () => openBoard() };
  const out = menuRows().map(r => T_(r.id, r, acts[r.id]));
  if (fsHomeWanted()) out.push(T_('home', homeRect(), () => fsNoteOpen()));
  return out;
}
function drawMenu() {
  if (S.ui) return;
  const lab = { play: T('m_play'), tut: T('m_tut'), rules: T('m_rules'), board: T('m_board') }, size = PHONE() ? 50 : 44;
  menuRows().forEach((r, i) => {
    const on = S.hover === 'ui-' + r.id || S.menuFocus === i;
    rowLabel(r, lab[r.id], size, on ? PAL.red : PAL.ink, 9120 + i, on);
  });
  if (fsHomeWanted()) { const r = homeRect(), on = S.hover === 'ui-home'; rowLabel(r, T('p_home'), 44, on ? PAL.red : PAL.ink, 9129, true); }
}
// the rulebook is a page of its own (rules.html, built from econ.js), in a new tab
function openRulebook() { let w = null; try { w = window.open('rules.html', '_blank'); } catch (e) { } S.rulebookN = (S.rulebookN || 0) + 1; au('sfx', 'slip'); return !!w; }
// ---------------------------------------------------------------- the paper screens
// a phone (js/phone.js) sees y 150..900: its cards start at y 158 or lower
// v8.3.3 (playtest 13: 'too big and bulky'): on a desktop the pause, settings and confirm cards and their words are drawn at MK() = .74, centred; a phone keeps 1
const MK = () => PL() || PHONE() ? 1 : .74;
const mkCard = (w, h, y1) => { const k = MK(); return k === 1 ? { x: 800 - w / 2, y: y1, w, h, k } : { x: 800 - w * k / 2, y: Math.round(450 - h * k / 2), w: w * k, h: h * k, k }; };
const CARDS = {
  get pause() { const p = PL(); return pauseFsRow() || fsHomeWanted() ? mkCard(480, 700, p ? 158 : 100) : mkCard(480, 590, p ? 190 : 140); }, // + 'Fullscreen' on a desktop
  get settings() { return mkCard(700, 590, PL() ? 180 : 140); }, get confirm() { return mkCard(520, 370, 250); },
  get board() { return PL() ? { x: 430, y: 158, w: 740, h: 734 } : { x: 430, y: 24, w: 740, h: 852 }; }, name: { x: 470, y: 220, w: 660, h: 430 }
};
// the pause menu's rows; 'Fullscreen' only on a desktop (a phone is always fullscreen) where the browser allows it
function pauseFsRow() { return !isTouch && fsAllowed() && fsApi(); }
function pauseRows() { return pauseFsRow() || fsHomeWanted() ? ['resume', 'rules', 'settings', 'fs', 'restart'] : ['resume', 'rules', 'settings', 'restart']; } // an iPhone: 'Full screen' opens the Add to Home Screen card
function uiTargets() {
  const u = S.ui; if (!u) return [];
  const C = CARDS[u.kind], out = [];
  if (u.kind === 'pause') {
    const acts = pauseRows().map(id => [id, { resume: () => uiClose(), rules: () => openRulebook(), settings: () => uiOpen('settings'), fs: () => { if (fsHomeWanted()) return fsNoteOpen(); toggleFullscreen(); return true; }, restart: () => uiOpen('confirm') }[id]]);
    const k = C.k; acts.forEach(([id, f], i) => out.push(T_(id, { x: C.x + 20 * k, y: C.y + (110 + i * 110) * k, w: C.w - 40 * k, h: 100 * k }, f)));
  } else if (u.kind === 'settings') {
    const k = C.k;
    ['music', 'sound'].forEach((id, i) => out.push({ id: 'ui-' + id, kind: 'slider', bus: id, x: C.x + 250 * k, y: C.y + (110 + i * 110) * k, w: C.w - 290 * k, h: 100 * k }));
    out.push(T_('lang', { x: C.x + 250 * k, y: C.y + 330 * k, w: C.w - 290 * k, h: 100 * k }, () => { setLang(LANG() === 'en' ? 'de' : 'en'); au('sfx', 'menu', 2); }));
    out.push(T_('done', { x: C.x + 20 * k, y: C.y + 460 * k, w: C.w - 40 * k, h: 100 * k }, () => uiBack()));
  } else if (u.kind === 'confirm') {
    const k = C.k;
    out.push(T_('yes', { x: C.x + 50 * k, y: C.y + 230 * k, w: 190 * k, h: 100 * k }, () => toMenu()));
    out.push(T_('no', { x: C.x + C.w - 240 * k, y: C.y + 230 * k, w: 190 * k, h: 100 * k }, () => uiBack()));
  } else if (u.kind === 'board') {
    out.push(T_('close', { x: C.x + C.w - 210, y: C.y + 14, w: 190, h: 100 }, () => uiBack()));
  } else if (u.kind === 'name') {
    out.push(T_('ok', { x: C.x + C.w / 2 - 120, y: C.y + 300, w: 240, h: 100 }, () => nameSubmit()));
  }
  return out;
}
// a slider: 0..1 from the pointer's x over the track (the hit row is the track plus a margin)
function sliderTrack(t) { const k = t.h / 100; return { x0: t.x + 30 * k, x1: t.x + t.w - 30 * k, y: t.y + 50 * k }; }
function sliderSet(t, x) {
  const k = sliderTrack(t), v = Math.round(clamp((x - k.x0) / (k.x1 - k.x0), 0, 1) * 20) / 20;
  if (t.bus === 'music') { S.profile.musicVol = v; au('setMusicVol', v); } else { S.profile.sfxVol = v; au('setSfxVol', v); }
  return v;
}
function volOf(bus) { const v = bus === 'music' ? S.profile.musicVol : S.profile.sfxVol; return typeof v === 'number' ? v : 1; }
function applyVolumes() { au('setMusicVol', volOf('music')); au('setSfxVol', volOf('sound')); }

function drawUI() {
  const u = S.ui; if (!u) return;
  wash();
  const C = CARDS[u.kind], ts = uiTargets(), by = id => ts.find(t => t.id === 'ui-' + id);
  card(C.x, C.y, C.w, C.h, 9200 + u.kind.length);
  const q = C.k || 1, z = n => Math.round(n * q); // v8.3.3: the desktop's smaller cards (MK)
  if (u.kind === 'pause') {
    ink(T('p_title'), C.x + C.w / 2, C.y + z(80), z(58), PAL.ink, { align: 'center' });
    const lab = { resume: 'p_resume', rules: 'm_rules', settings: 'p_settings', fs: fsHomeWanted() ? 'p_home' : fsOn() ? 'p_fsOff' : 'p_fs', restart: 'p_restart' };
    pauseRows().forEach((id, i) => rowLabel(by(id), T(lab[id]), z(i ? 48 : 56), i ? PAL.ink : PAL.red, 9210 + i, i === 0));
  } else if (u.kind === 'settings') {
    ink(T('s_title'), C.x + C.w / 2, C.y + z(80), z(58), PAL.ink, { align: 'center' });
    ['music', 'sound'].forEach((id, i) => {
      const t = by(id), k = sliderTrack(t), v = volOf(id), kx = lerp(k.x0, k.x1, v), r = 20 * q;
      ink(T(id === 'music' ? 's_music' : 's_sound'), C.x + z(40), t.y + z(64), z(46));
      pline(sline(k.x0, k.y, k.x1, k.y), PAL.ink, 3 * q, 9230 + i, 1, .45);
      if (v > 0) pline(sline(k.x0, k.y, kx, k.y), PAL.red, 5 * q, 9240 + i, 1);
      gfill(ctx, ell(kx, k.y, r, r, 9250 + i), PAL.paper, 9250 + i, { amp: .5, mottle: false, brush: false });
      pline(ell(kx, k.y, r, r, 9260 + i).concat([[kx + r, k.y]]), PAL.ink, 2.4 * q, 9260 + i);
      txt(Math.round(v * 100) + '%', k.x1 + 4, k.y - z(30), fMono(z(30)), PAL.ink, { align: 'right', alpha: .6 });
    });
    const L = by('lang'), en = LANG() === 'en', cx = L.x + L.w / 2, y = L.y + z(62), fl = z(40);
    ink(T('s_lang'), C.x + z(40), L.y + z(64), z(46));
    txt('DE · EN', cx, y, fMono(fl), PAL.ink, { align: 'center' });
    const w = measure('DE', fMono(fl)), half = measure('DE · EN', fMono(fl)) / 2, ux = en ? cx + half - w : cx - half;
    pline(sline(ux - 2, y + z(10), ux + w + 2, y + z(9)), PAL.red, 3 * q, 9270 + (en ? 1 : 0));
    rowLabel(by('done'), T('s_done'), z(52), PAL.red, 9280, true);
  } else if (u.kind === 'confirm') {
    ink(T('c_q'), C.x + C.w / 2, C.y + z(110), z(64), PAL.ink, { align: 'center' });
    ink(T('c_sub'), C.x + C.w / 2, C.y + z(170), z(38), PAL.ink, { align: 'center', alpha: .75 });
    rowLabel(by('yes'), T('yes'), z(56), PAL.red, 9290, true); rowLabel(by('no'), T('no'), z(56), PAL.ink, 9291, false);
  } else if (u.kind === 'board') drawBoardCard(C, u, by);
  else if (u.kind === 'name') drawName(C, u);
  ctx.restore();
}

// ---------------------------------------------------------------- best summers
function boardRows() { return PF && PF.merged ? PF.merged(S.profile) : []; }
// rows: the online top 10 when the board is on (loading: the cached list; quiet one-word states under the title), else the personal list.
// The summer just named is red and underlined; online rows have no stars (the server keeps name, score, date)
function drawBoardCard(C, u, by) {
  const x = C.x + 50, on = u.on, rows = on ? (on.rows || []).slice(0, 10) : boardRows();
  ink(T('b_title'), x, C.y + 92, 64, PAL.red); under(x, C.y + 104, measure(T('b_title'), fHand(64)), 9400);
  rowLabel(by('close'), T('close'), 44, PAL.ink, 9401, false);
  const note = on ? (on.state === 'load' ? T('b_load') : on.state === 'off' ? T('b_off') : on.msg ? T(on.msg) : '') : '';
  if (note) txt(note, x + measure(T('b_title'), fHand(64)) + 24, C.y + 90, fMono(22), PAL.ink, { alpha: .55 });
  if (!rows.length) { if (!on || on.state !== 'load') ink(on && on.state === 'off' ? T('b_off') : T('b_none'), C.x + C.w / 2, C.y + 300, 44, PAL.ink, { align: 'center', alpha: .7 }); return; }
  const y0 = C.y + 186, rh = Math.min(64, Math.floor((C.y + C.h - 40 - y0) / Math.max(1, rows.length - 1))); // a phone's shorter card: closer rows
  const named = S.summer && S.summer.named, sc = S.summer && S.summer.e && S.summer.e.score;
  let hiDone = false;
  rows.forEach((r, i) => {
    const y = y0 + i * rh, mine = !!(u.hi && !hiDone && named && r.name === named && r.score === sc), col = mine ? PAL.red : PAL.ink; if (mine) hiDone = true;
    txt(String(i + 1), x + 30, y, fMono(32), col, { align: 'right', alpha: mine ? 1 : .7 });
    ink(r.name, x + 70, y, fitFont(r.name, fHand, 46, on ? 400 : 300), col);
    if (!on) for (let k = 0; k < 3; k++) { const sx = x + 380 + k * 40; if (A.drawStar) A.drawStar(ctx, sx, y - 14, 34, k < r.stars, 9410 + i * 3 + k); }
    ink(String(r.score), C.x + C.w - 50, y, 48, col, { align: 'right' });
    if (mine) pline(sline(x + 60, y + 12, C.x + C.w - 46, y + 10), PAL.red, 2.4, 9450 + i, clamp((now - u.t) / 500, 0, 1));
  });
}

// ---------------------------------------------------------------- name entry after a top-10 summer (a DOM input styled as a pencil line on paper)
let nameEl = null;
function nameInput() {
  if (nameEl) return nameEl;
  nameEl = document.getElementById('nameIn');
  if (nameEl) nameEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); nameSubmit(); } e.stopPropagation(); });
  return nameEl;
}
function nameOpen(rank) {
  uiOpen('name', { rank }); S.ui.back = null;
  const el = nameInput(); if (!el) return;
  el.value = S.profile.lastName || ''; el.maxLength = PF && PF.NAME_MAX || 10; el.style.display = 'block'; placeName();
  try { el.focus({ preventScroll: true }); el.select(); } catch (e) { }
}
function placeName() {
  const el = nameEl; if (!el || el.style.display === 'none') return;
  const C = CARDS.name, x = C.x + 110, y = C.y + 168, w = C.w - 220, h = 92;
  Object.assign(el.style, { left: (offX + x * scale) + 'px', top: (offY + y * scale) + 'px', width: (w * scale) + 'px', height: (h * scale) + 'px', fontSize: Math.round(64 * scale) + 'px' });
}
function nameSubmit(name) {
  const u = S.ui; if (!u || u.kind !== 'name') return false;
  const el = nameInput(); let nm = name != null ? name : el ? el.value : '';
  nm = String(nm || '').trim() || S.profile.lastName || 'You';
  if (el) { el.style.display = 'none'; try { el.blur(); } catch (e) { } }
  const u0rank = u.rank, E0 = S.summer, r = PF && PF.addScore ? PF.addScore(S.profile, { name: nm, score: E0.e.score, stars: E0.ta.stars }) : -1;
  saveProfile(); E0.rank = r; E0.named = nm;
  S.ui = null; au('sfx', 'chalk');
  if (boardOnline()) { // v8.3.3: the summer goes to the online board; the card shows its top 10 when the answer lands
    uiOpen('board', { hi: 1 }); const u = S.ui; u.on = { state: 'load', rows: (KBoard.cached && KBoard.cached()) || null };
    KBoard.submit(nm, E0.e.score).then(res => {
      if (!u.on) return;
      if (res && res.ok) { u.on = { state: 'ok', rows: res.top || u.on.rows }; E0.onlineRank = res.rank; u.t = now; }
      else if (res && res.error === 'name' && S.ui === u) { // v8.3.5: a rejected name asks again (the local entry is taken back, so the retry adds it once)
        if (E0.rank > 0 && Array.isArray(S.profile.board)) { const i = S.profile.board.findIndex(e => e && e.name === nm && e.score === E0.e.score); if (i >= 0) S.profile.board.splice(i, 1); saveProfile(); }
        nameOpen(u0rank); S.ui.bad = 1;
      }
      else if (res && res.error) { u.on.state = 'ok'; u.on.msg = res.error === 'name' ? 'b_name' : res.error === 'slow' ? 'b_slow' : 'b_off'; KBoard.top(10).then(l => { if (l && u.on) u.on.rows = l; }); }
      else u.on.state = 'off';
    });
    return true;
  }
  if (r > 0) openBoard(r);
  return true;
}
function drawName(C, u) {
  ink(T('n_head'), C.x + C.w / 2, C.y + 86, 62, PAL.red, { align: 'center' });
  ink(u.bad ? T('n_bad') : u.rank > 0 ? T('n_rank', u.rank) : T('n_ask'), C.x + C.w / 2, C.y + 146, 44, PAL.ink, { align: 'center' });
  pline(sline(C.x + 110, C.y + 262, C.x + C.w - 110, C.y + 260), PAL.ink, 2.4, 9500);
  rowLabel(uiTargets()[0], T('ok'), 56, PAL.red, 9501, true);
  placeName();
}

// ---------------------------------------------------------------- the end screen: name, card, buttons
// after the receipt has counted up: a top-10 summer asks for a name; the share card is drawn once
function endAfter() {
  const E0 = S.summer; if (!E0) return;
  try { E0.card = shareCardCanvas(); } catch (e) { console.error(e); E0.card = null; }
  E0.canShare = false;
  if (E0.card && E0.card.toBlob) E0.card.toBlob(b => {
    if (!b) return; E0.blob = b;
    try { const f = new File([b], ((window.KCFG && KCFG.slug) || 'alpsummer') + '-summer.png', { type: 'image/png' }); E0.file = f; E0.canShare = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { E0.canShare = false; }
  }, 'image/png');
  const r = PF && PF.rankOf ? PF.rankOf(S.profile.board, E0.e.score) : -1;
  if (boardOnline()) { // v8.3.3: online, the place in the top 10 seen last; a summer that makes neither list asks nothing
    const o = onlineRankOf(E0.e.score); if (o > 0 || r > 0) nameOpen(o > 0 ? o : -1); return;
  }
  if (r <= 0) return;
  nameOpen(r);
}
function endBtnRects() {
  const s = lay().slipH, E0 = S.summer, out = [{ id: 'board', y: 0 }, { id: 'save', y: 1 }];
  if (E0 && E0.canShare) out.push({ id: 'share', y: 2 });
  return out.map(b => ({ id: b.id, x: s.x, y: s.y + s.h + 18 + b.y * 112, w: s.w, h: 100 }));
}
function endTargets() {
  if (!S.summer || !S.summer.doneT || S.ui) return [];
  const acts = { board: () => openBoard(S.summer.rank > 0 ? S.summer.rank : 0), save: () => savePicture(), share: () => sharePicture() };
  return endBtnRects().map(r => T_(r.id, r, acts[r.id]));
}
function drawEndButtons() {
  const E0 = S.summer; if (!E0 || !E0.doneT || S.snap) return;
  const lab = { board: T('m_board'), save: T('e_save'), share: T('e_share') }, a = clamp((gnow - E0.doneT) / 500, 0, 1);
  ctx.save(); ctx.globalAlpha *= a;
  endBtnRects().forEach((r, i) => slipBtn(r, lab[r.id], 42, 9600 + i * 3, PAL.ink));
  ctx.restore();
}
function savePicture() {
  const E0 = S.summer; if (!E0 || !E0.card) return false;
  const go = url => { const a = document.createElement('a'); a.href = url; a.download = ((window.KCFG && KCFG.slug) || 'alpsummer') + '-summer.png'; document.body.appendChild(a); a.click(); a.remove(); };
  if (E0.blob) { const url = URL.createObjectURL(E0.blob); go(url); setTimeout(() => URL.revokeObjectURL(url), 4000); }
  else go(E0.card.toDataURL('image/png'));
  au('sfx', 'slip'); S.saved = (S.saved || 0) + 1; return true;
}
function sharePicture() {
  const E0 = S.summer; if (!E0 || !E0.file || !navigator.share) return false;
  navigator.share({ files: [E0.file], title: GAME_TITLE() }).catch(() => { }); au('sfx', 'slip'); return true;
}

// ---------------------------------------------------------------- the share card (1200 x 630): the alp as it stood, the score, the stars, the best sellers
// the alp without HUD, drawn once at 1600 x 900 into the main canvas and copied (the frame is redrawn before the browser paints)
function snapAlp() {
  const keep = { W, H, DPR, endWalk: S.endWalk, dusk: S.dusk, cam: S.cam };
  let out = null;
  try {
    W = 1600; H = 900; DPR = 1; cv.width = 1600; cv.height = 900; portrait = false; LY = null; LW = 1600; LH = 900; scale = 1; offX = 0; offY = 0; RES = 1; A.setRes(1); layers = {}; bcache = {}; bgKey = '';
    S.endWalk = null; S.dusk = 0; S.cam = 0; S.snap = true;
    draw();
    out = document.createElement('canvas'); out.width = 1600; out.height = 900; out.getContext('2d').drawImage(cv, 0, 0);
  } finally {
    S.snap = false; S.endWalk = keep.endWalk; S.dusk = keep.dusk; S.cam = keep.cam; bgKey = ''; resize(); try { draw(); } catch (e) { console.error(e); }
  }
  return out;
}
function soldTop() {
  const n = Object.assign({}, S.sold || {});
  ((S.st && S.st.orders) || []).forEach(o => { if (o.status === 'filled') o.items.forEach(it => { n[it.good] = (n[it.good] || 0) + 1; }); });
  return Object.keys(n).filter(g => n[g] > 0).sort((a, b) => n[b] - n[a]).slice(0, 3).map(g => ({ good: g, n: n[g] }));
}
function cardGoodName(g) { const s = g === 'waehe' ? T('g_waehe') : T('lg_' + g); return s.charAt(0).toUpperCase() + s.slice(1); }
function shareCardCanvas() {
  const E0 = S.summer, alp = snapAlp(), c = document.createElement('canvas'); c.width = 1200; c.height = 630;
  const g = c.getContext('2d'), ta = E0.ta, keepRes = RES;
  const gl = (pts, col, w, seed, alpha) => { const lp = A.lumpyPts(pts, seed, .55, false, 6); g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (alpha != null) g.globalAlpha = alpha; pathOf(g, lp, false); g.stroke(); g.restore(); };
  const gt = (s, x, y, font, col, align) => { g.save(); g.font = font; g.fillStyle = col; g.textAlign = align || 'left'; g.fillText(s, x, y); g.restore(); };
  // a hand word with an umlaut: the pen font has no Ä (and Firefox no ä), so the plain letter with two pencil dots (as txtA)
  const gtA = (s, x, y, size, col) => { const i = s.search(/[Ää]/); if (i < 0) return gt(s, x, y, fHand(size), col); const cap = s[i] === 'Ä', s2 = s.slice(0, i) + (cap ? 'A' : 'a') + s.slice(i + 1); gt(s2, x, y, fHand(size), col);
    g.save(); g.font = fHand(size); const ax = x + g.measureText(s2.slice(0, i)).width, m = g.measureText(cap ? 'A' : 'a'), aw = m.width, asc = m.actualBoundingBoxAscent || size * .5; g.restore();
    const dy = asc + size * .1; A.dot(g, ax + aw * .3, y - dy, size * .045, col); A.dot(g, ax + aw * .7, y - dy, size * .045, col); }; // the dots just above the letter, whatever its height in this browser's font
  A.setRes(1.5);
  try {
    g.fillStyle = PAL.paper; g.fillRect(0, 0, 1200, 630);
    // the photo of the alp, pencil framed
    const px = 452, py = 34, pw = 712, ph = 400;
    g.drawImage(alp, 0, 0, 1600, 900, px, py, pw, ph);
    gl(rectPts(px, py, pw, ph).concat([[px, py]]), PAL.ink, 2.4, 9701);
    // the name, the summer, the score, the stars
    // v8.3.4: the build's name; a long one shrinks to the column (x 40..420), two lines if one would go under 76 px
    { const t = GAME_TITLE(), cw = 380, fit = s => { g.save(); g.font = fHand(100); const w = g.measureText(s).width; g.restore(); return Math.min(104, 100 * cw / Math.max(1, w)); };
      const one = fit(t), ws = t.split(' ');
      if (one >= 76 || ws.length < 2) gtA(t, 40, 118, Math.max(40, one), PAL.ink);
      else { const h = Math.ceil(ws.length / 2), a = ws.slice(0, h).join(' '), b = ws.slice(h).join(' '), sz = Math.min(72, fit(a), fit(b)); gtA(a, 40, 62, sz, PAL.ink); gtA(b, 40, 62 + sz * .92, sz, PAL.ink); } }
    const d = new Date(), ds = d.toLocaleDateString(LANG() === 'de' ? 'de-CH' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    gt(T('card_summer', ds), 44, 168, fHand(38), PAL.ink);
    gt(String(E0.e.score), 40, 290, fHand(120), PAL.red); g.save(); g.font = fHand(120); const sw = g.measureText(String(E0.e.score)).width; g.restore();
    gt(T('card_points'), 52 + sw, 290, fHand(44), PAL.red);
    for (let k = 0; k < 3; k++) if (A.drawStar) A.drawStar(g, 74 + k * 80, 356, 62, k < ta.stars, 9710 + k);
    gt(T('card_days', E.TUNE.days), 44, 440, fHand(40), PAL.ink);
    // the best sellers: sprite + count, along the bottom
    gl(sline(40, 476, 1164, 472), PAL.ink, 1.4, 9720, .5);
    const top = soldTop(); if (top.length) gt(T('card_sold'), 44, 540, fHand(40), PAL.ink);
    top.forEach((s, i) => {
      const x = 330 + i * 290, sp = goodSprite(s.good);
      A.drawSprite(g, sp[0], x + 40, 574, { seed: 9730 + i, scale: sp[0] === 'kanne' ? .8 : .9, variant: sp[1] });
      gt('× ' + s.n, x + 100, 552, fHand(50), PAL.red);
      gt(cardGoodName(s.good), x + 100, 590, fHand(32), PAL.ink);
    });
    gt('LANTSCH/LENZ', 1164, 458, fMono(16), PAL.ink, 'right');
  } finally { A.setRes(keepRes); }
  return c;
}

// ---------------------------------------------------------------- the pause button + the phone overlay
function drawPauseBtn() {
  if (!inGame() || S.ui || S.snap) return;
  const r = pauseRect(), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  gfill(ctx, rectPts(cx - 30, cy - 30, 60, 60), PAL.paper, 9801, { amp: .8, mottle: false, blobs: 2 });
  pline(sline(cx - 9, cy - 16, cx - 9, cy + 16), PAL.ink, 4, 9802); pline(sline(cx + 9, cy - 16, cx + 9, cy + 16), PAL.ink, 4, 9803);
}
function drawTurn() {
  if (!S.turn) return;
  ctx.save(); ctx.fillStyle = PAL.paper; ctx.fillRect(-offX / scale, -offY / scale, W / scale, H / scale); ctx.restore();
  const cx = LW / 2, cy = LH / 2 - 60, t = (now % 4000) / 4000, a = Math.sin(clamp(t * 1.6, 0, 1) * Math.PI / 2) * Math.PI / 2 * (t < .8 ? 1 : clamp((1 - t) * 5, 0, 1));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-a);
  pline(rectPts(-90, -160, 180, 320).concat([[-90, -160]]), PAL.ink, 3, 9901); pline(sline(-24, 132, 24, 132), PAL.ink, 3, 9902);
  ctx.restore();
  arrowTo(cx + 150, cy - 170, cx + 190, cy + 10, 9903, 1);
  ink(T('turn'), cx, cy + 300, 72, PAL.ink, { align: 'center' });
  ink(T('turn2'), cx, cy + 370, 46, PAL.red, { align: 'center' });
}
// keys: Esc / P / Space pause and resume (or step back), arrows flip the rulebook
function uiKey(e) {
  const k = e.key, u = S.ui;
  if (u && u.kind === 'name') return false;
  if (k === ' ' || k === 'ArrowUp' || k === 'ArrowDown') e.preventDefault();
  // the start menu by keyboard: arrows / Tab move the focus, Enter opens
  if (!u && S.phase === 'title') {
    const n = menuRows().length;
    if (k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) { e.preventDefault(); S.menuFocus = S.menuFocus == null ? 0 : (S.menuFocus + 1) % n; return true; }
    if (k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) { e.preventDefault(); S.menuFocus = S.menuFocus == null ? n - 1 : (S.menuFocus + n - 1) % n; return true; }
    if ((k === 'Enter' || k === ' ') && S.menuFocus != null) { e.preventDefault(); menuTargets()[S.menuFocus].act(); return true; }
  }
  if (k === 'Escape' || k === 'p' || k === 'P' || k === ' ') {
    if (u) { if (u.kind === 'pause') uiClose(); else uiBack(); return true; }
    if (inGame()) return openPause();
  }
  return false;
}
