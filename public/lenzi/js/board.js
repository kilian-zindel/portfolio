/* Kässeli client: js/board.js. The online leaderboard (server/leaderboard, a Cloudflare Worker). Owner: systems-engineer.
 * Reads window.KCFG.board = { url: '' | 'https://...workers.dev', id: 'public' | 'family', key: '' } at call time (js/config.js); missing or url '' = disabled.
 * window.KBoard (also module.exports under node). Every call returns a Promise, never throws/rejects, gives up after 5 s:
 *   KBoard.enabled()           -> bool (a url is set)
 *   KBoard.top(n=10)           -> Promise<[{name, score, date}] | null>   best first; null = disabled/offline AND nothing cached; offline with a cache -> the cached list
 *   KBoard.submit(name, score) -> Promise<{ok:true, rank, top} | {ok:false, error} | null>   rank 1..100 or null (did not make the board);
 *                                 error 'name' (rejected name) | 'score' | 'key' | 'slow' (rate limit, 10 s) | 'board'; null = disabled/offline
 *   KBoard.cached()            -> the last top list seen for this board (sync, from localStorage) or null
 * localStorage key 'kaesseli.board.<id>' holds the last list (written by top() and submit()).
 */
(function (root) {
  'use strict';
  var TIMEOUT = 5000;
  function conf() {
    var c = root && root.KCFG && root.KCFG.board;
    if (!c || typeof c.url !== 'string' || !c.url) return null;
    return { url: c.url.replace(/\/+$/, ''), id: typeof c.id === 'string' && c.id ? c.id : 'public', key: typeof c.key === 'string' ? c.key : '' };
  }
  function enabled() { return !!conf(); }
  function cacheKey(c) { return 'kaesseli.board.' + c.id; }
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function clean(list) {
    if (!Array.isArray(list)) return null;
    return list.filter(function (e) { return e && typeof e.name === 'string' && typeof e.score === 'number'; })
      .map(function (e) { return { name: e.name, score: e.score, date: typeof e.date === 'string' ? e.date : '' }; });
  }
  function cached() {
    var c = conf(), s = store(); if (!c || !s) return null;
    try { return clean(JSON.parse(s.getItem(cacheKey(c)))); } catch (e) { return null; }
  }
  function remember(c, list) { var s = store(); if (s && list) { try { s.setItem(cacheKey(c), JSON.stringify(list)); } catch (e) { /* full or blocked */ } } }
  // fetch with a timeout; resolves {status, body} or null (network error, timeout, not JSON)
  function req(url, opts) {
    return new Promise(function (resolve) {
      var done = false, ctl = null, timer;
      function fin(v) { if (!done) { done = true; clearTimeout(timer); resolve(v); } }
      try { ctl = typeof AbortController !== 'undefined' ? new AbortController() : null; } catch (e) { ctl = null; }
      timer = setTimeout(function () { try { if (ctl) ctl.abort(); } catch (e) { } fin(null); }, TIMEOUT);
      try {
        if (typeof root.fetch !== 'function') return fin(null);
        if (ctl) opts.signal = ctl.signal;
        root.fetch(url, opts).then(function (res) {
          return res.json().then(function (b) { fin({ status: res.status, body: b }); }, function () { fin(null); });
        }, function () { fin(null); });
      } catch (e) { fin(null); }
    });
  }
  function top(n) {
    var c = conf(); if (!c) return Promise.resolve(null);
    n = Math.max(1, Math.min(50, Math.floor(+n) || 10));
    var u = c.url + '/top?board=' + encodeURIComponent(c.id) + '&n=' + n + (c.key ? '&key=' + encodeURIComponent(c.key) : '');
    return req(u, { method: 'GET' }).then(function (r) {
      var list = r && r.status === 200 ? clean(r.body) : null;
      if (list) { remember(c, list); return list; }
      var old = cached(); return old ? old.slice(0, n) : null;
    });
  }
  function submit(name, score) {
    var c = conf(); if (!c) return Promise.resolve(null);
    var body = { board: c.id, name: String(name == null ? '' : name).trim(), score: Math.max(0, Math.round(+score) || 0), n: 10 };
    if (c.key) body.key = c.key;
    // text/plain keeps it a "simple" CORS request (no preflight); the worker parses the body as JSON
    return req(c.url + '/submit', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(body) }).then(function (r) {
      if (!r || !r.body || typeof r.body !== 'object') return null;
      if (r.status === 200 && r.body.ok) {
        var list = clean(r.body.top) || [];
        remember(c, list);
        return { ok: true, rank: typeof r.body.rank === 'number' ? r.body.rank : null, top: list };
      }
      if (r.status >= 500) return null;
      return { ok: false, error: typeof r.body.error === 'string' ? r.body.error : 'error' };
    });
  }
  var API = { enabled: enabled, top: top, submit: submit, cached: cached, TIMEOUT: TIMEOUT };
  if (root) root.KBoard = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
