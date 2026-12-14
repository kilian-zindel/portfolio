/* Kässeli: profile.js. What the alp remembers between summers: best score, summers count, mute, language, Ätti's mark; v8.3 best summers (board), volumes.
 *
 * window.KProfile (also module.exports under node):
 *   var p = KProfile.load();   // {v:2, best, summers, mute, lang:'en'|'de' (default en, v7.1), mark, tutDone, bestStars, board, lastName, musicVol, sfxVol, boardV}  (v6: the tutorial is offered until tutDone)
 *   p.summers++; KProfile.save(p);   // true if it reached localStorage
 *   KProfile.reset();          // back to defaults (dev, ?fresh)
 *   KProfile.setMemoryOnly(true)  // ?fresh: never touch storage this session
 * Storage key 'kaesseli.v2' (v1 data, including its built list, is ignored on purpose).
 * v8.3 (bible v8.3 §G3-4): + board [{name, score, stars, date}] (best summers, top 10, real entries only), lastName, musicVol, sfxVol (0..1, default 1), boardV.
 *   KProfile.addScore(p, {name, score, stars, date?}) -> rank 1..10 or -1 (mutates p.board, sets p.lastName); KProfile.rankOf(board, score) -> the rank it would get or -1.
 *   KProfile.merged(p) -> the personal top 10 for the screen (v8.3.3: demo entries removed; demoBoard() -> [] and merged's 2nd argument is ignored; old stored {demo:true} rows are dropped on load).
 *   Migration (once, boardV): an old best > 0 with no board entry becomes {name:'You', score: best, stars: bestStars, date:''}. best / bestStars stay as they were.
 */
(function (root) {
  'use strict';
  var KEY = 'kaesseli.v2';
  var mem = null, memOnly = false;

  var BOARD_MAX = 10, NAME_MAX = 10;
  function defaults() { return { v: 2, best: 0, summers: 0, mute: false, lang: 'en', mark: 400, tutDone: false, bestStars: 0, board: [], lastName: '', musicVol: 1, sfxVol: 1, boardV: 1 }; }
  function vol(x) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(1, x)) : 1; }
  function name(x) { return typeof x === 'string' ? x.replace(/[\u0000-\u001f]/g, '').trim().slice(0, NAME_MAX) : ''; }
  // higher score first; an equal score keeps the older entry above
  function sortBoard(b) { return b.map(function (e, i) { return [e, i]; }).sort(function (x, y) { return y[0].score - x[0].score || x[1] - y[1]; }).map(function (x) { return x[0]; }); }
  function entry(e) {
    if (!e || typeof e !== 'object') return null;
    var o = { name: name(e.name) || 'You', score: num(e.score, 0), stars: Math.min(3, num(e.stars, 0)), date: typeof e.date === 'string' ? e.date.slice(0, 24) : '' };
    if (e.demo) o.demo = true;
    return o;
  }
  function num(x, d) { return typeof x === 'number' && isFinite(x) && x >= 0 ? Math.floor(x) : d; }
  function clean(o) {
    var d = defaults();
    if (!o || typeof o !== 'object') return d;
    d.best = num(o.best, 0); d.summers = num(o.summers, 0); d.mute = !!o.mute;
    d.lang = o.lang === 'de' ? 'de' : 'en'; d.mark = Math.max(400, num(o.mark, 400));
    d.tutDone = !!o.tutDone || d.summers > 0; d.bestStars = Math.min(3, num(o.bestStars, 0));
    d.board = sortBoard((Array.isArray(o.board) ? o.board : []).map(entry).filter(function (e) { return e && !e.demo; })).slice(0, BOARD_MAX);
    d.lastName = name(o.lastName); d.musicVol = vol(o.musicVol); d.sfxVol = vol(o.sfxVol);
    // v8.3 migration, once: the old best becomes a board entry if the board has none with that score
    if (!o.boardV && d.best > 0 && !d.board.some(function (e) { return e.score === d.best; })) d.board = sortBoard(d.board.concat([{ name: 'You', score: d.best, stars: d.bestStars, date: '' }])).slice(0, BOARD_MAX);
    return d;
  }
  function storage() { if (memOnly) return null; try { return root.localStorage || null; } catch (e) { return null; } }
  function load() {
    var s = storage(), raw = null;
    if (s) { try { raw = s.getItem(KEY); } catch (e) { raw = null; } }
    if (raw) { try { mem = clean(JSON.parse(raw)); } catch (e) { mem = mem || defaults(); } }
    else if (!mem) mem = defaults();
    return clean(mem);
  }
  function save(p) {
    mem = clean(p || mem);
    var s = storage();
    if (!s) return false;
    try { s.setItem(KEY, JSON.stringify(mem)); return true; } catch (e) { return false; }
  }
  function reset() {
    mem = defaults();
    var s = storage();
    if (s) { try { s.removeItem(KEY); } catch (e) { /* ignore */ } }
    return clean(mem);
  }
  function setMemoryOnly(b) { memOnly = !!b; }
  function today() { try { return new Date().toISOString().slice(0, 10); } catch (e) { return ''; } }
  // the rank (1..10) a score would take on this board (after equal scores), or -1
  function rankOf(board, score) {
    var r = 1; (board || []).forEach(function (e) { if (e.score >= score) r++; });
    return r <= BOARD_MAX ? r : -1;
  }
  function addScore(p, e) {
    var x = entry(e); if (!x || !p) return -1;
    if (!x.date) x.date = today();
    var b = Array.isArray(p.board) ? p.board.filter(function (z) { return z && !z.demo; }) : [];
    var r = rankOf(b, x.score); if (r < 0) return -1;
    b.splice(r - 1, 0, x); p.board = b.slice(0, BOARD_MAX);
    if (name(e.name)) p.lastName = name(e.name);
    p.boardV = 1;
    return r;
  }
  // v8.3.3: the made-up demo summers are gone (the online board, js/board.js, carries the seeded scores). Kept as no-ops so old callers still work.
  function demoBoard() { return []; }
  function merged(p) { return sortBoard(((p && p.board) || []).filter(function (e) { return e && !e.demo; })).slice(0, BOARD_MAX); }

  var API = { KEY: KEY, BOARD_MAX: BOARD_MAX, NAME_MAX: NAME_MAX, defaults: defaults, clean: clean, load: load, save: save, reset: reset, setMemoryOnly: setMemoryOnly,
    addScore: addScore, rankOf: rankOf, demoBoard: demoBoard, merged: merged };
  if (root) root.KProfile = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
