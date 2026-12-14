/* Kässeli: js/rulebook.js. The rulebook page (rules.html, opened in a new tab from the menu and the pause menu).
 * Every number is read from econ.js (E.TUNE, E.priceOf, E.ladyPrice, E.orderPay, E.heuPer) and every picture is drawn by the game's own
 * sprite code (assets.js, js/garden-art.js), so the page can never drift from the game. Language: ?lang=de|en, else the player's profile.
 */
(function () {
  'use strict';
  const E = window.Econ, A = window.KAssets, U = E.TUNE;
  const q = new URLSearchParams(location.search);
  let lang = q.get('lang'); if (lang !== 'de' && lang !== 'en') { let had = false; try { had = !!localStorage.getItem('kaesseli.v2'); } catch (e) { } try { lang = had ? window.KProfile.load().lang : (window.KCFG && KCFG.lang) || 'en'; } catch (e) { lang = 'en'; } } // v8.3.3: a first visit reads the build's language (js/config.js)
  const de = lang === 'de', L = (en, d) => de ? d : en;
  // v8.3.4 builds (js/config.js): the game's name; the market woman by her name where the build gives her one (Olivia, the sister builds)
  const CF = window.KCFG || {}, TITLE = CF.title || 'Alp Summer', LN = CF.ladyName || null, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const WOMAN = LN ? esc(LN) : L('the market woman', 'die Marktfrau'), WOMAN_H = LN ? esc(LN) : L('Market woman', 'Marktfrau'), BQ = q.get('build') ? '&build=' + encodeURIComponent(q.get('build')) : '';
  document.title = TITLE + ': ' + L('rulebook', 'Regelheft');
  document.documentElement.lang = lang;
  const m = n => n + '.-', pct = x => Math.round(x * 100) + '%';
  const NAME = {
    milch: L('Milk (1 can)', 'Milch (1 Kanne)'), mutschli: 'Mutschli', jung: L('Young cheese', 'Junger Käse'), halbhart: L('Half-aged cheese', 'Halbharter Käse'),
    alt: L('Old cheese', 'Alter Käse'), berg: L('Alpine cheese', 'Bergkäse'), zopf: 'Zopf', waehe: L('Apple tart', 'Apfelwähe'), eier: L('Basket of eggs', 'Korb Eier')
  };
  const SPR = { milch: ['kanne', 1], mutschli: ['mutschli', 1], jung: ['laib', 1], halbhart: ['laib', 2], alt: ['laib', 3], berg: ['berg', 4], zopf: ['zopf', 1], waehe: ['waehe', 1], eier: ['eier', 1] };
  // a small picture from the game's sprite code, fitted into w x h css px
  const LIGHT = { egg: 1 };
  function pic(id, variant, w, h, o) {
    const c = document.createElement('canvas'), r = 2, M = A.MANIFEST[id]; c.width = w * r; c.height = h * r; c.style.width = w + 'px'; c.style.height = h + 'px'; c.className = 'pic';
    if (!M) return c;
    const g = c.getContext('2d'); g.scale(r, r);
    const bw = M.box[0], bh = M.box[1], sc = Math.min((w - 4) / bw, (h - 4) / bh), ax = M.anchor[0], ay = M.anchor[1];
    const px = w / 2 + (ax - .5) * bw * sc, py = h / 2 + (ay - .5) * bh * sc, so = Object.assign({ scale: sc, variant: variant || 1, seed: 7 }, o || {});
    try {
      A.setRes(r);
      if (LIGHT[id]) { // a pale sprite (the egg) on paper: its ground shadow and a thin ink edge, as it reads in the nest in game
        const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tg = t.getContext('2d'); tg.scale(r, r); A.drawSprite(tg, id, px, py, so);
        const sil = document.createElement('canvas'); sil.width = c.width; sil.height = c.height; const sg = sil.getContext('2d'); sg.drawImage(t, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#2B2626'; sg.fillRect(0, 0, sil.width, sil.height);
        if (A.shadow) A.shadow(g, px + 1, py - 1, bw * sc * .36, Math.max(2, bh * sc * .07), 99);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .55; for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) g.drawImage(sil, dx, dy); g.globalAlpha = 1; g.drawImage(t, 0, 0); g.restore();
      } else A.drawSprite(g, id, px, py, so);
    } catch (e) { }
    return c;
  }
  const html = [], el = document.getElementById('page');
  const h2 = t => html.push('<h2>' + t + '</h2>');
  const p = t => html.push('<p>' + t + '</p>');
  const ul = items => html.push('<ul>' + items.map(t => '<li>' + t + '</li>').join('') + '</ul>');
  const table = (head, rows, num) => html.push('<table><tr>' + head.map((h, i) => '<th' + (num && num[i] ? ' class="n"' : '') + '>' + h + '</th>').join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map((c, i) => '<td' + (num && num[i] ? ' class="n"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</table>');
  const slot = (id, v, w, h) => '<span data-pic="' + id + '|' + (v || 1) + '|' + (w || 44) + '|' + (h || 36) + '"></span>';

  const sun = U.sundays[0], stSun = { rain: [] }, stRain = { rain: [2] }, stNorm = { rain: [] }, normDay = 3;
  const sunK = E.priceOf(stSun, 'alt', sun) - U.price.alt, rainK = E.priceOf(stRain, 'alt', 2) - U.price.alt;
  const lady = g => E.ladyPrice ? E.ladyPrice(g) : Math.round(U.price[g] * U.ladyK);
  const cans = { milch: 1, mutschli: 1, jung: 2, halbhart: 2, alt: 2, berg: 3 }; // the recipes in econ act 'make' (1 / 2 / 3 cans)

  // v8.3.3 (playtest 13): an iPhone home-screen app opens this page in the same window with no browser bar: a way back, always shown (harmless in a tab)
  html.push('<a class="back" id="back" href="index.html">' + L('Back to the game', 'Zurück zum Spiel') + '</a>');
  html.push('<div class="lang"><a href="?lang=de' + BQ + '"' + (de ? ' class="on"' : '') + ' data-lang>DE</a> · <a href="?lang=en' + BQ + '"' + (de ? '' : ' class="on"') + ' data-lang>EN</a></div>');
  html.push('<h1>' + esc(TITLE.toUpperCase()) + '</h1><p class="sub">' + L('The rulebook. Every number here comes straight from the game.', 'Das Regelheft. Jede Zahl hier kommt direkt aus dem Spiel.') + '</p>');
  html.push('<div class="pics">' + [['cow', 1, 'Kuh', 'Cow'], ['kanne', 1, 'Kanne', 'Can'], ['mutschli', 1, 'Mutschli', 'Mutschli'], ['laib', 3, 'Laib', 'Wheel'], ['berg', 4, 'Bergkäse', 'Alpine'], ['zopf', 1, 'Zopf', 'Zopf'], ['waehe', 1, 'Wähe', 'Tart'], ['egg', 1, 'Ei', 'Egg'], ['apple', 2, 'Apfel', 'Apple'], ['hen', 1, 'Huhn', 'Hen'], ['ofen', 1, 'Ofen', 'Oven']]
    .map(a => '<div>' + slot(a[0], a[1], 64, 52) + '<br>' + (de ? a[2] : a[3]) + '</div>').join('') + '</div>');

  // v8.3 item 12: the introduction: the game, the goal, a good strategy (what the sim's best player does); numbers from E.TUNE
  const hs = U.heu.filter(h => h[0] < U.days).map(h => h[0]);
  h2(L('The game', 'Das Spiel'));
  p(L('You run Kilian\'s alp for one summer of ' + U.days + ' days: milk the cows, make cheese, sell it at the farm shop, fill orders, grow the farm.',
    'Du führst Kilians Alp einen Sommer lang, ' + U.days + ' Tage: Kühe melken, Käse machen, im Hofladen verkaufen, Bestellungen erfüllen, den Hof vergrössern.'));
  h2(L('The goal', 'Das Ziel'));
  p(L('Your score = (cash + everything you own) × (1 + share of orders filled). Stars at ' + U.stars.join(' / ') + ' points. Beat Kilian\'s ' + U.target + ' and your own best.',
    'Deine Punkte = (Geld + alles, was dir gehört) × (1 + Anteil erfüllter Bestellungen). Sterne ab ' + U.stars.join(' / ') + ' Punkten. Schlag Kilians ' + U.target + ' und deinen eigenen Rekord.'));
  h2(L('A good strategy', 'Eine gute Strategie'));
  ul([L('Mutschli pay now, wheels pay more. Put cans into wheels early and let them age: old cheese earns ' + (U.price.alt / 2) + ' per can, a Mutschli ' + U.price.mutschli + '.',
      'Mutschli zahlen sofort, Laibe mehr. Giess früh Kannen in Laibe und lass sie reifen: alter Käse bringt ' + (U.price.alt / 2) + ' pro Kanne, ein Mutschli ' + U.price.mutschli + '.'),
    L('Fill every order you can: they pay ' + U.orderPayK + '× and multiply your whole score. Keep what open orders still need instead of selling it.',
      'Erfüll jede Bestellung, die du kannst: sie zahlen ' + U.orderPayK + '× und vervielfachen deine ganzen Punkte. Behalte, was offene Bestellungen noch brauchen, statt es zu verkaufen.'),
    L('Buy the bigger Kessi and Keller early, while there is summer left to pay them back. More cows only when you can feed them and use their milk.',
      'Kauf den grösseren Kessi und Keller früh, solange der Sommer sie noch zurückzahlt. Mehr Kühe nur, wenn du sie füttern und ihre Milch verarbeiten kannst.'),
    L('Buy hay before the price steps up after days ' + hs.join(' and ') + '.', 'Kauf Heu, bevor der Preis nach Tag ' + hs.join(' und ') + ' steigt.'),
    L('On a Saturday, bake a Zopf for Sunday (' + m(U.zopfSunday) + '). On market days ' + WOMAN + ' sells what your orders miss: worth it when it completes an order.',
      'Am Samstag einen Zopf für den Sonntag backen (' + m(U.zopfSunday) + '). An Markttagen verkauft ' + WOMAN + ', was deinen Bestellungen fehlt: lohnt sich, wenn es eine Bestellung vollmacht.'),
    L('Nothing is worth keeping on the last day: sell everything.', 'Am letzten Tag lohnt sich nichts mehr zum Aufheben: verkauf alles.')]);
  h2(L('1. The summer', '1. Der Sommer'));
  ul([L(U.days + ' days on the alp. You start with ' + m(U.startCash) + ', ' + U.startCows.length + ' cows and ' + U.startHay + ' bales of hay.', U.days + ' Tage auf der Alp. Du startest mit ' + m(U.startCash) + ', ' + U.startCows.length + ' Kühen und ' + U.startHay + ' Ballen Heu.'),
    L('A day: morning on the alp (milk, cheese, oven), down to the store (stock the shelf, fill orders), flip the sign: everything on the shelf sells. Evening: buy, then Good night.',
      'Ein Tag: Morgen auf der Alp (Milch, Käse, Ofen), runter zum Laden (Gestell füllen, Bestellungen erfüllen), Schild drehen: alles auf dem Gestell wird verkauft. Abend: kaufen, dann Gute Nacht.'),
    L('<b>Score = (cash + farm) × (1 + share of orders filled).</b> Farm = every upgrade, cow and hen at the price paid (starting cows at ' + m(U.cowCost) + '). With no orders posted the share counts as 100%.',
      '<b>Punkte = (Geld + Hof) × (1 + Anteil erfüllter Bestellungen).</b> Hof = jeder Ausbau, jede Kuh und jedes Huhn zum bezahlten Preis (Startkühe zu ' + m(U.cowCost) + '). Ohne Bestellungen zählt der Anteil als 100%.')]);
  table([L('Stars', 'Sterne'), L('Points', 'Punkte')], U.stars.map((s, i) => [(i + 1) + L(i ? ' stars' : ' star', i ? ' Sterne' : ' Stern'), L('from ', 'ab ') + s]), [0, 1]);
  p(L('Kilian made ' + m(U.target) + ' in one summer.', 'Kilian hat ' + m(U.target) + ' in einem Sommer gemacht.'));

  h2(L('2. Cows and milk', '2. Kühe und Milch'));
  table([L('Cans a cow gives each morning', 'Kannen pro Kuh und Morgen'), L('Chance', 'Chance')], [['0', pct(U.cansOdds[0])], ['1', pct(U.cansOdds[1] - U.cansOdds[0])], ['2', pct(1 - U.cansOdds[1])]], [0, 1]);
  ul([L('The first morning of a summer brings at least ' + U.day1MinCans + ' cans.', 'Der erste Morgen bringt mindestens ' + U.day1MinCans + ' Kannen.'),
    L('An apple fed to a cow: ' + U.cowApple + ' more can next morning (not if she went hungry).', 'Ein Apfel für eine Kuh: am nächsten Morgen ' + U.cowApple + ' Kanne mehr (nicht wenn sie hungrig war).'),
    L('Every cow eats 1 bale of hay each night. A cow without hay gives no milk next morning; ' + U.hungryLeave + ' hungry nights in a row and she leaves (never the last cow).',
      'Jede Kuh frisst pro Nacht 1 Ballen Heu. Ohne Heu gibt sie am Morgen keine Milch; ' + U.hungryLeave + ' hungrige Nächte hintereinander und sie geht (nie die letzte Kuh).'),
    L('Milk keeps one day: a can still out at night sours.', 'Milch hält einen Tag: eine Kanne, die nachts noch draussen ist, wird sauer.')]);
  const heuRows = []; let from = 1; U.heu.forEach(h => { const to = Math.min(h[0], U.days); if (from <= to) heuRows.push([L('day ', 'Tag ') + from + (to > from ? L(' to ', ' bis ') + to : ''), m(h[1])]); from = to + 1; });
  table([L('Hay, 1 bale', 'Heu, 1 Ballen'), L('Price', 'Preis')], heuRows, [0, 1]);
  p(L('The hayloft holds ' + U.hayMax + ' bales. A cow costs ' + m(U.cowCost) + ' and arrives next morning by helicopter.', 'Der Heuboden hält ' + U.hayMax + ' Ballen. Eine Kuh kostet ' + m(U.cowCost) + ' und kommt am nächsten Morgen mit dem Helikopter.'));

  h2(L('3. Cheese', '3. Käse'));
  p(L('Pour cans into the Kessi, then pick a tag. The Kessi takes a limited number of cans per day.', 'Giess Kannen in den Kessi und wähl ein Schild. Der Kessi nimmt pro Tag nur so viele Kannen.'));
  table([L('Make', 'Machen'), L('Cans', 'Kannen'), L('Ready', 'Fertig'), L('Keeps', 'Hält'), L('Price', 'Preis'), L('Per can', 'Pro Kanne')], [
    [slot('kanne', 1) + L('Milk, sold raw', 'Milch, roh verkauft'), 1, L('now', 'sofort'), L('1 day', '1 Tag'), m(U.price.milch), m(U.price.milch)],
    [slot('mutschli', 1) + 'Mutschli', 1, L('next morning', 'am Morgen'), U.mutschliKeeps + L(' days', ' Tage'), m(U.price.mutschli), m(U.price.mutschli)],
    [slot('laib', 1) + L('Wheel (in the cellar)', 'Laib (im Keller)'), 2, L('ages, see below', 'reift, siehe unten'), L('as long as you like', 'beliebig'), m(U.price.jung) + ' / ' + m(U.price.halbhart) + ' / ' + m(U.price.alt), (U.price.jung / 2) + ' / ' + (U.price.halbhart / 2) + ' / ' + (U.price.alt / 2)],
    [slot('berg', 4) + L('Alpine cheese', 'Bergkäse'), 3, L('after ' + U.bergAge + ' days', 'nach ' + U.bergAge + ' Tagen'), L('as long as you like', 'beliebig'), m(U.price.berg), (Math.round(U.price.berg / 3 * 10) / 10)]
  ], [0, 1, 0, 0, 1, 1]);
  table([L('Wheel age (days in the cellar)', 'Alter des Laibs (Tage im Keller)'), L('Sells as', 'Verkauft als'), L('Price', 'Preis')], U.tiers.map(t => [t[1] > 999 ? t[0] + '+' : t[0] + (t[1] > t[0] ? ' - ' + t[1] : ''), slot('laib', { jung: 1, halbhart: 2, alt: 3 }[t[2]]) + NAME[t[2]], m(U.price[t[2]])]), [0, 0, 1]);
  ul([L('Alpine cheese needs Keller level ' + U.bergKeller + '. Under ' + U.bergAge + ' days it is still ripening and cannot be sold.', 'Bergkäse braucht Keller Stufe ' + U.bergKeller + '. Unter ' + U.bergAge + ' Tagen reift er noch und ist unverkäuflich.'),
    L('A wheel that does not sell goes back to the cellar (or stays on the wagon when the cellar is full). Mutschli older than ' + U.mutschliKeeps + ' days goes to the kitchen.', 'Ein Laib, der nicht verkauft wird, geht zurück in den Keller (oder bleibt auf dem Wagen, wenn der Keller voll ist). Mutschli älter als ' + U.mutschliKeeps + ' Tage geht in die Küche.')]);

  h2(L('4. Prices at the store', '4. Preise im Laden'));
  p(L('The shelf has ' + U.shelf[0] + ' spots. Flip the sign and everything on it sells at its price. Sundays: days ' + U.sundays.join(', ') + '. Rain: ' + U.rainDays + ' days a summer, shown the day before.',
    'Das Gestell hat ' + U.shelf[0] + ' Plätze. Dreh das Schild und alles darauf wird zu seinem Preis verkauft. Sonntage: Tag ' + U.sundays.join(', ') + '. Regen: ' + U.rainDays + ' Tage pro Sommer, am Vortag angesagt.'));
  const goods = ['milch', 'mutschli', 'jung', 'halbhart', 'alt', 'berg', 'zopf', 'waehe', 'eier'];
  table([L('Good', 'Ware'), L('Normal', 'Normal'), L('Sunday', 'Sonntag'), L('Rain', 'Regen'), WOMAN_H], goods.map(g => {
    const n = E.priceOf(stNorm, g, normDay), s = E.priceOf(stSun, g, sun), r = E.priceOf(stRain, g, 2), lp = U.price[g] != null ? m(lady(g)) : '';
    return [slot(SPR[g][0], SPR[g][1]) + NAME[g], m(n), s !== n ? '<span class="r">' + m(s) + '</span>' : m(s), r !== n ? '<span class="r">' + m(r) + '</span>' : m(r), lp];
  }), [0, 1, 1, 1, 1]);
  p(L('Sunday: cheese and milk ' + (sunK > 0 ? '+' : '') + sunK + ', a Zopf ' + m(U.zopfSunday) + '. Rain: cheese and milk ' + rainK + '. Bakes and eggs otherwise never change.', 'Sonntag: Käse und Milch ' + (sunK > 0 ? '+' : '') + sunK + ', ein Zopf ' + m(U.zopfSunday) + '. Regen: Käse und Milch ' + rainK + '. Gebäck und Eier sonst nie anders.'));

  h2(L('5. Upgrades', '5. Ausbauten'));
  const up = (id, name, what) => U.ups[id].costs.map((c, i) => [name + ' ' + L('level ', 'Stufe ') + (U.ups[id].lv0 + i + 1), m(c), what(U.ups[id].lv0 + i)]);
  table([L('Buy (evening)', 'Kaufen (abends)'), L('Cost', 'Preis'), L('What it does', 'Was es bringt')], [].concat(
    [[L('Kessi level 1 (start)', 'Kessi Stufe 1 (Start)'), '', U.kettle[0] + L(' cans a day', ' Kannen pro Tag')]],
    up('kessi', 'Kessi', l => U.kettle[l] + L(' cans a day', ' Kannen pro Tag')),
    [[L('Keller level 1 (start)', 'Keller Stufe 1 (Start)'), '', U.cellar[0] + L(' wheels', ' Laibe')]],
    up('keller', 'Keller', l => U.cellar[l] + L(' wheels', ' Laibe') + (l + 1 === U.bergKeller ? L(', Alpine cheese', ', Bergkäse') : '')),
    [[L('Pasture level 1 (start)', 'Weide Stufe 1 (Start)'), '', U.meadow[0] + L(' cows', ' Kühe')]],
    up('weide', L('Pasture', 'Weide'), l => U.meadow[l] + L(' cows', ' Kühe')),
    [[slot('ofen', 1) + L('Oven', 'Ofen'), m(U.ups.ofen.costs[0]), L('bakes Zopf and tarts overnight', 'backt über Nacht Zopf und Wähe')],
      [slot('hen', 1) + L('Hen', 'Huhn'), m(U.huhnCost), L('eggs (up to ', 'Eier (bis ') + U.hensMax + L(' hens, oven first)', ' Hühner, erst mit Ofen)')],
      [slot('cow', 1) + L('Cow', 'Kuh'), m(U.cowCost), L('milk, needs room on the pasture', 'Milch, braucht Platz auf der Weide')],
      [slot('bale', 1) + L('Hay, 1 bale', 'Heu, 1 Ballen'), L('by day, see 2', 'nach Tag, siehe 2'), L('one cow, one night', 'eine Kuh, eine Nacht')]]), [0, 1, 0]);

  h2(L('6. Oven, hens and the apple tree', '6. Ofen, Hühner und Apfelbaum'));
  table([L('In the oven', 'Im Ofen'), L('Bakes', 'Backt'), L('Price', 'Preis')], [
    [L('milk + egg', 'Milch + Ei'), slot('zopf', 1) + 'Zopf', m(U.fixed.zopf) + L(', on a Sunday ', ', am Sonntag ') + '<span class="r">' + m(U.zopfSunday) + '</span>'],
    [L('milk + egg + apple', 'Milch + Ei + Apfel'), L('Zopf or ', 'Zopf oder ') + slot('waehe', 1) + L('apple tart', 'Apfelwähe'), m(U.fixed.zopf) + ' / ' + m(U.fixed.waehe)]], [0, 0, 1]);
  ul([L('Pick tonight\'s bake on its tag; the choice is final. It is ready next morning and keeps ' + U.bakeKeeps + ' days. A Zopf baked on Saturday night sells on Sunday at ' + m(U.zopfSunday) + '.',
      'Wähl das Gebäck am Schild; die Wahl gilt. Es ist am Morgen fertig und hält ' + U.bakeKeeps + ' Tage. Ein Zopf vom Samstagabend bringt am Sonntag ' + m(U.zopfSunday) + '.'),
    L('Hens lay at most one egg a morning (a new hen: certain on her first morning). Eggs keep ' + U.eggKeeps + ' days; ' + U.eggMax + ' eggs make a basket that sells for ' + m(U.fixed.eier) + '.',
      'Hühner legen höchstens ein Ei pro Morgen (ein neues Huhn: sicher am ersten Morgen). Eier halten ' + U.eggKeeps + ' Tage; ' + U.eggMax + ' Eier geben einen Korb für ' + m(U.fixed.eier) + '.'),
    L('The tree starts with ' + U.treeStart + ' apples and grows one a night, up to ' + U.treeMax + '. Shake it: all fall. Apples on the ground keep ' + U.appleKeeps + ' days.',
      'Der Baum hat zu Beginn ' + U.treeStart + ' Äpfel und bekommt einen pro Nacht, bis ' + U.treeMax + '. Schüttel ihn: alle fallen. Äpfel am Boden halten ' + U.appleKeeps + ' Tage.')]);
  table([L('Hens', 'Hühner'), L('Chance of an egg each morning', 'Chance auf ein Ei pro Morgen')], U.eggOdds.map((o, i) => [i + 1, pct(o)]), [1, 1]);

  h2(L('7. Orders', '7. Bestellungen'));
  ul([L('New orders from day ' + U.orderFirst + ': every second day, daily from day ' + U.orderDaily + ', one or two a day from day ' + U.orderDouble + ' (' + pct(U.orderDoubleP) + ' two), none after day ' + U.orderLast + '. At most ' + U.orderOpenMax + ' open at once.',
      'Neue Bestellungen ab Tag ' + U.orderFirst + ': jeden zweiten Tag, ab Tag ' + U.orderDaily + ' täglich, ab Tag ' + U.orderDouble + ' eine oder zwei (' + pct(U.orderDoubleP) + ' zwei), nach Tag ' + U.orderLast + ' keine mehr. Höchstens ' + U.orderOpenMax + ' gleichzeitig offen.'),
    L('Each is due ' + U.orderDue[0] + ' to ' + U.orderDue[1] + ' days after it is posted. Fill it at the store from the shelf, the wagon or the cellar. A missed order lowers your fill share.',
      'Jede ist ' + U.orderDue[0] + ' bis ' + U.orderDue[1] + ' Tage nach dem Eintreffen fällig. Erfüll sie im Laden aus dem Gestell, vom Wagen oder aus dem Keller. Eine verpasste Bestellung senkt deinen Anteil.'),
    L('<b>Pay = the goods at their normal prices × (' + U.orderPayK + ' + ' + U.orderTrustK + ' × trust)</b>, rounded to 5. Paid the moment it is filled.',
      '<b>Lohn = die Waren zu Normalpreisen × (' + U.orderPayK + ' + ' + U.orderTrustK + ' × Vertrauen)</b>, auf 5 gerundet. Bezahlt, sobald sie erfüllt ist.'),
    L('Trust: each buyer starts at 0 and gains 1 per filled order (up to 3). From trust 2 their orders ask for one more good.',
      'Vertrauen: jede Kundschaft beginnt bei 0 und gewinnt 1 pro erfüllter Bestellung (bis 3). Ab Vertrauen 2 wollen ihre Bestellungen eine Ware mehr.')]);
  table([L('Example order', 'Beispiel'), L('Trust 0', 'Vertrauen 0'), L('Trust 1', 'Vertrauen 1'), L('Trust 2', 'Vertrauen 2'), L('Trust 3', 'Vertrauen 3')],
    [['mutschli', 'mutschli', 'jung'], ['halbhart', 'halbhart'], ['alt', 'alt', 'halbhart']].map(gs => [gs.map(g => NAME[g]).join(', '), m(E.orderPay(gs, 0)), m(E.orderPay(gs, 1)), m(E.orderPay(gs, 2)), m(E.orderPay(gs, 3))]), [0, 1, 1, 1, 1]);

  h2(LN ? L('8. ' + esc(LN) + ' at the market', '8. ' + esc(LN) + ' am Markt') : L('8. The market woman', '8. Die Marktfrau'));
  ul([L('Market days: ' + U.marketDays.join(', ') + '. The day slip says it the day before.', 'Markttage: ' + U.marketDays.join(', ') + '. Der Tageszettel sagt es am Vortag.'),
    ...(LN ? [L(esc(LN) + ' is Kilian\'s sister. She has a stall in the village and comes by the store on market days.', esc(LN) + ' ist Kilians Schwester. Sie hat einen Stand im Dorf und kommt an Markttagen beim Laden vorbei.')] : []),
    L('She brings up to ' + U.ladyMax + ' different goods, one of each: first the goods your open orders still miss (the order due soonest first, then the dearest good), then from this list: ' + U.ladyTopUp.map(g => NAME[g]).join(', ') + '.',
      'Sie bringt bis zu ' + U.ladyMax + ' verschiedene Waren, je eine: zuerst, was deinen offenen Bestellungen fehlt (die zuerst fällige zuerst, dann die teuerste Ware), dann aus dieser Liste: ' + U.ladyTopUp.map(g => NAME[g]).join(', ') + '.'),
    L('Her price is ' + U.ladyK + '× the normal price (no Sunday or rain change). Tap a good in her crate before you flip the sign; it goes onto your wagon. Her Alpine cheese is ripe.',
      'Ihr Preis ist ' + U.ladyK + '× der Normalpreis (ohne Sonntag oder Regen). Tipp eine Ware in ihrer Kiste, bevor du das Schild drehst; sie kommt auf deinen Wagen. Ihr Bergkäse ist reif.')]);

  el.innerHTML = html.join('\n');
  // the pictures, drawn by the game's sprite code once the page is laid out
  el.querySelectorAll('[data-pic]').forEach(s => { const a = s.getAttribute('data-pic').split('|'); s.replaceWith(pic(a[0], +a[1], +a[2], +a[3])); });
  // back: the game page this came from (history), else close a tab the game opened, else load the game
  const back = document.getElementById('back');
  if (back) back.addEventListener('click', e => {
    e.preventDefault(); let ref = ''; try { ref = document.referrer ? new URL(document.referrer).origin === location.origin && !/rules\.html/.test(document.referrer) ? document.referrer : '' : ''; } catch (x) { }
    window.__RULES.back = ref && history.length > 1 ? 'history' : window.opener && !window.opener.closed ? 'close' : 'index';
    if (window.__RULES.back === 'history') { history.back(); return; }
    if (window.__RULES.back === 'close') { try { window.close(); } catch (x) { } setTimeout(() => { if (!window.closed) location.href = 'index.html'; }, 300); return; }
    location.href = 'index.html';
  });
  // the language switch replaces this page (no extra history step for 'back')
  el.querySelectorAll('a[data-lang]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); location.replace(a.getAttribute('href')); }));
  window.__RULES = { ok: true, pics: el.querySelectorAll('canvas.pic').length, lang };
})();
