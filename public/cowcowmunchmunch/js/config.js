/* Kässeli client: js/config.js (loaded first, by index.html and rules.html)
 * Owns: the BUILD VARIANT. Three builds ship from one codebase (kilianzindel.dev/<slug>); every difference between them is one row of PRESETS below.
 *   title   the game's name: the drawn title word, <title>, the manifest, the share card, the rulebook heading, the iPhone install card
 *   slug    its folder on the domain; also the localStorage namespace (see STORAGE below)
 *   lang    'en' | 'de'      the language of a first visit (no saved profile yet); the player's saved choice wins after that
 *   lady    'default' | 'sister'   which market woman stands at the stall (her look, js/lady.js LADY_SETS; unknown = 'default')
 *   talk    'flirt' | 'sister'     her exchanges with Kilian (js/lady.js LADY_TALK). A 'sister' woman never gets 'flirt' lines, whatever the URL says.
 *   ladyName  her name where the game names her (rulebook), or null (the market woman)
 *   board   { url, id, key } the online leaderboard (js/board.js): url '' = off (the local list); id 'public' | 'family'; key = its write key
 * Test overrides by URL (repo only; tools/build pins a dist build and ignores them): ?build=alpsummer|lenzi|cowcowmunchmunch (a whole preset), then
 *   ?lang=de|en  ?lady=<id>  ?talk=<id>  ?board=<id>
 * STORAGE: all three builds share one origin, so every localStorage key that starts with 'kaesseli' gets '.' + slug appended in every build but
 *   alpsummer (which keeps today's keys, so today's saves load as before). Done once here, for every script (profile, audio, board, flirt, fs note).
 * Exports: window.KCFG
 */
'use strict';
const KPRESETS = {
  alpsummer: { title: 'Alp Summer', slug: 'alpsummer', lang: 'en', lady: 'sister', talk: 'sister', ladyName: 'Olivia', board: { url: 'https://kaesseli-board.kaesseli-board.workers.dev', id: 'public', key: '' } },
  lenzi: { title: 'Lenzi', slug: 'lenzi', lang: 'de', lady: 'sister', talk: 'sister', ladyName: 'Olivia', board: { url: 'https://kaesseli-board.kaesseli-board.workers.dev', id: 'family', key: '' } },
  cowcowmunchmunch: { title: 'Cow Cow Munch Munch', slug: 'cowcowmunchmunch', lang: 'en', lady: 'default', talk: 'flirt', ladyName: null, board: { url: 'https://kaesseli-board.kaesseli-board.workers.dev', id: 'public', key: '' } }
};
const KBUILD = 'cowcowmunchmunch', KPINNED = true; // tools/build rewrites these two for a dist build
window.KCFG = JSON.parse(JSON.stringify(KPRESETS[KBUILD]));
(function () {
  let q = null; try { q = new URLSearchParams(location.search); } catch (e) { q = null; }
  if (q && !KPINNED) {
    const bu = q.get('build'), l = q.get('lang'), la = q.get('lady'), tk = q.get('talk'), b = q.get('board');
    if (bu && KPRESETS[bu]) window.KCFG = JSON.parse(JSON.stringify(KPRESETS[bu]));
    if (l === 'de' || l === 'en') KCFG.lang = l;
    if (la && /^[\w-]{1,24}$/.test(la)) KCFG.lady = la;
    if (tk && /^[\w-]{1,24}$/.test(tk)) KCFG.talk = tk;
    if (b && /^[\w-]{1,32}$/.test(b)) KCFG.board.id = b;
  }
  if (KCFG.lady === 'sister' || KCFG.talk !== 'flirt') KCFG.talk = 'sister'; // never flirt with the sister; unknown talk = the safe set
  KCFG.ns = KCFG.slug === 'alpsummer' ? '' : '.' + KCFG.slug;
  try { document.title = KCFG.title + (/rules\.html/.test(location.pathname) ? ': rulebook' : ''); const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m) m.setAttribute('content', KCFG.title); } catch (e) { }
  // per-build saves: one choke point for every 'kaesseli*' key
  if (KCFG.ns) try {
    const P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem, ns = KCFG.ns;
    const k = x => (typeof x === 'string' && x.indexOf('kaesseli') === 0 && x.slice(-ns.length) !== ns) ? x + ns : x;
    P.getItem = function (x) { return g.call(this, k(x)); };
    P.setItem = function (x, v) { return s.call(this, k(x), v); };
    P.removeItem = function (x) { return r.call(this, k(x)); };
  } catch (e) { }
})();
