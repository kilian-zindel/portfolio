/* Kässeli client: js/text.js
 * Owns: every UI string in both languages (bible v5 §G). German is the original; English keeps the Swiss names. No em dashes.
 * Exports (shared classic-script scope): T(key, ...args) LANG() setLang(l) GOODN(good) BOARDN(good) BUYERN(buyer)
 * Consumes events: none
 */
'use strict';
const TXT = {
  de: {
    // v8.3 §G: menu, rulebook, pause, settings, best summers, share card, phone (menu.js)
    ordersWaitingS: n => '+' + n + ' warten',
    ordersWaiting: n => n === 1 ? '1 weitere Bestellung wartet' : n + ' weitere Bestellungen warten',
    bakeTomorrow: (g, p) => g + ' morgen' + (p ? ', ' + p : ''),
    m_play: 'Spielen', m_tut: 'Anleitung', m_rules: 'Regelheft', m_board: 'Rangliste', p_title: 'Pause', p_resume: 'Weiter', p_settings: 'Einstellungen', p_restart: 'Neu anfangen',
    s_title: 'Einstellungen', s_music: 'Musik', s_sound: 'Klang', s_lang: 'Sprache', s_done: 'Fertig', close: 'Schliessen', c_q: 'Neu anfangen?', c_sub: 'Dieser Sommer ist dann weg.', yes: 'Ja', no: 'Nein',
    n_head: 'Unter den besten zehn!', n_rank: r => 'Platz ' + r + '. Dein Name?', ok: 'OK', b_title: 'Rangliste', b_none: 'Noch keine Sommer.', n_ask: 'Dein Name?', n_bad: 'Nicht erlaubt. Ein anderer?', b_load: 'lädt', b_off: 'offline', b_name: 'Name nicht erlaubt', b_slow: 'gleich nochmal', e_save: 'Bild speichern', e_share: 'Teilen', e_menu: 'Menü',
    fs_tap: 'Tippen für Vollbild', fs_tap2: 'Die Alp wartet.', fs_home1: 'Für Vollbild:', fs_home2: 'Teilen, dann Zum Home-Bildschirm', fs_h: 'Im Vollbild spielen', fs_s1: 'Tippe auf Teilen', fs_s2: 'Tippe auf "Zum Home-Bildschirm"', fs_s3: () => 'Öffne ' + GAME_TITLE() + ' auf dem Home-Bildschirm', fs_later: 'Später', p_home: 'Vollbild', p_fs: 'Vollbild', p_fsOff: 'Vollbild beenden',
    turn: 'Dreh dein Handy', turn2: 'Die Alp ist breit.', card_summer: d => 'Sommer, ' + d, card_points: 'Punkte', card_days: n => n + ' Tage', card_sold: 'Am meisten verkauft', r_page: (a, b) => a + ' / ' + b,
    // v8.3: tutorial, day slip, market woman, Kilian's hints (§E, §C, §F, §H)
    t_laib2: ['Mach einen Laib. Er reift im Keller.'], tapAny: 'irgendwo tippen',
    sl_tomorrow: 'morgen', sl_today: 'heute', sl_last: 'letzter Tag', k_sunday: 'Sonntag', k_rain: 'Regen', k_market: 'Markt', marketSlip: 'Markt',
    lg_milch: 'Milch', lg_mutschli: 'Mutschli', lg_jung: 'jungen Käse', lg_halbhart: 'halbharten Käse', lg_alt: 'alten Käse', lg_berg: 'Bergkäse', lg_zopf: 'Zopf', lg_waehe: 'Wähe', lg_eier: 'Eier',
    hi_lady: 'Sie hat, was deiner Bestellung fehlt.', hi_zopf: 'Morgen ist Sonntag. Zopf geht am besten.', hi_basket: 'Vier Eier geben einen Korb.', hi_feed: 'Ein Apfel für eine Kuh, eine Kanne mehr.',
    hi_shake: 'Der Baum hat Äpfel. Schüttel ihn.', hi_laib: 'Zwei Kannen geben einen Laib. Im Keller wird er besser.', hi_berg: 'Drei Kannen geben Bergkäse. Er braucht vier Tage.',
    hi_waehe: 'Milch, Ei und ein Apfel geben eine Wähe.', hi_atti: 'Ein Apfel für mich? Ich sag nicht nein.', hi_ofen: 'Ein Ofen beim Stall. Milch und Ei geben Zopf.', hi_huhn: 'Der Ofen will Eier. Kauf ein Huhn.',
    hi_kessi: 'Ein grösserer Kessi nimmt mehr Kannen.', hi_keller: 'Ein grösserer Keller hält mehr Laibe.', hi_weide: 'Mehr Weide, Platz für mehr Kühe.', zopfSunday: p => 'Sonntag ' + p,
    // goods
    g_milch: 'Milch', g_mutschli: 'Mutschli', g_jung: 'jung', g_halbhart: 'halb', g_alt: 'alt', g_berg: 'Bergkäse', g_reift: 'reift',
    b_berg: 'Berg', g_zopf: 'Zopf', g_waehe: 'Apfelwähe', g_ei: 'Ei', g_apfel: 'Apfel', g_eier: 'Eier', nestFull: 'voll', attiBox: 'Kasse',
    attiAte: ['Danke. Der ist süss.', 'Den hab ich gebraucht.', 'Fast so gut wie Käse.', 'Ein Apfel am Tag. Sagt meine Mutter.', 'Du verwöhnst mich.'],
    // v8 garden: the oven's buy, the learner's notes on a tap (bible-v8 §H, §J), the name board
    up_ofen: 'Ofen', ofen: 'Ofen', huhn: 'Huhn', oNoMilk: 'Keine Milch', oNoEgg: 'Keine Eier', oNoApple: ['Keine Äpfel:', 'schüttel den Baum'], oNoAppleYet: 'Noch keine Äpfel',
    hofladen: 'HOFLADEN', a_ofen: 'Milch und Ei gibt einen Zopf.',
    // v8 half 2: Kilian's garden hints, once, when each first matters (garden.js gardenHints)
    h_oven: 'Tipp den Ofen. Milch und Ei kommen rein.', h_hens: 'Der Ofen will Eier. Kauf ein Huhn.', h_egg: 'Das erste Ei. Es hält fünf Tage.', h_bake: 'Jetzt such aus, was gebacken wird.',
    h_tree: 'Der Baum ist schwer. Schüttel ihn.', h_tart: 'Mit einem Apfel geht auch eine Wähe.',
    // alp
    kessiFull: 'Kessi voll für heute', needN: n => n + ' Kannen', kellerFull: 'Keller voll', shelfFull: 'Gestell voll', locked: 'Keller 2 nötig',
    mutschli: 'Mutschli', laib: 'Laib', berg: 'Bergkäse', oneCan: '1 Kanne', nCans: n => n + ' Kannen',
    morgen: 'morgen', reift: 'reift', alt: 'alt', keller: 'Keller', toHut: 'Hütte', toAlp: 'Alp', wagonEmpty: 'Wagen leer',
    // hut
    tag: 'TAG', sunday: 'SONNTAG +2', rain: 'REGEN -2', tomorrow: 'MORGEN', normal: 'NORMAL', lastDay: 'LETZTER TAG',
    gestern: 'gestern', notNow: 'erst am Morgen',
    // log
    sour: ['Milch sauer', 'Milch sauer'], back: ['Laib zurück in den Keller', 'Laibe zurück in den Keller'], kitchen: ['Mutschli in die Küche', 'Mutschli in die Küche'],
    spilled: ['Kanne verschüttet', 'Kannen verschüttet'], kitchenBake: ['Gebäck in die Küche', 'Gebäck in die Küche'], kitchenEgg: ['Korb Eier in die Küche', 'Körbe Eier in die Küche'], unsold: ['blieb liegen', 'blieben liegen'],
    // slip
    night: 'GUTE NACHT >', alpabzug: 'ALPABZUG >', again: 'NOCHMAL >', dayDone: d => 'TAG ' + d + ' FERTIG',
    // orders
    until: d => 'bis Tag ' + d, dueShort: d => 'bis ' + d, pays: m => 'bezahlt ' + m, newOrder: 'neue Bestellung', orderLate: 'verpasst',
    // upgrades
    up_kessi2: 'Kamin', up_kessi3: 'Kessi', up_keller: 'Keller', up_weide: 'Weide',
    up_kessiB: 'Kessi 2', weideFull: 'Weide voll', needKessi3: 'erst Kessi gross', more: 'Ausbau',
    cowTomorrow: n => n + ', morgen',
    // notes (Gion's pencil)
    atti1: () => 'Kilian schaffte ' + money(E.TUNE.stars[0]) + ' in einem Sommer.', atti2: 'Schaffst du mehr?', attiMark: m => 'Kilian schaffte ' + m + ' in einem Sommer.',
    noteUp: 'Hinauf zur Alp.', noteAlp1: 'Milch in den Kessi', noteAlp2: 'oder auf den Wagen.', noteHut1: 'Vom Wagen ins Gestell,', noteHut2: 'dann das Schild umdrehen.',
    // end
    alpabzugT: 'Alpabzug', kasse: 'Kasse', kellerN: n => 'Keller, ' + n + (n === 1 ? ' Laib' : ' Laibe'), sommer: 'Sommer', best: m => 'Bestes ' + m,
    attiM: m => 'Kilian ' + m, nextSummer: 'nächsten Sommer', newMark: 'neue Marke',
    // title
    titleMark: (m, b) => 'KILIAN: ' + m + (b ? '  DEIN BESTES: ' + b : ''), tap: 'tippen',
    // v6
    anleitung: 'Anleitung', skip: 'Überspringen', noMilk: 'heute nichts', hungry: 'hungrig', heuLeft: n => 'Heu: ' + n + (n === 1 ? ' Ballen übrig' : ' Ballen übrig'), up_heu: 'Heu', heuStack: n => n + ' Ballen', heuFull: 'voll',
    kellerVoll: ['Laib bleibt auf dem Wagen, Keller voll', 'Laibe bleiben auf dem Wagen, Keller voll'],
    heu: (n, m) => 'Heu ' + n + (n === 1 ? ' Kuh -' : ' Kühe -') + m, heuShort: m => 'nur ' + m + ' in der Kasse', cowGoes: n => n + ' geht morgen.',
    cowGone1: n => n + ' ist gegangen.', cowGone2: 'Es fehlte das Heu.',
    einkommen: 'Einkommen', hof: 'Hof', geld: 'Geld', hofTotal: 'Hof total', zusammen: 'Zusammen', punkte: 'Punkte', fillLine: (a, b, p) => 'Bestellungen ' + a + '/' + b + ' = ' + p + '%', nextStars: (n, s) => 'Noch ' + n + ' bis ' + s + (s === 1 ? ' Stern' : ' Sterne'), ruf: p => 'Ruf ' + p + '% x3', ordersFilled: (a, b) => 'Bestellungen erfüllt ' + a + ' / ' + b,
    kessiRate: n => 'Kessi-Leistung ' + n + ' Kannen / Tag', shake: 'Kilian schüttelt den Kopf.', close1: m => 'Fast. Kilian wartet auf ' + m + '.-',
    star1: 'Kilian nickt.', star2: 'Kilian lacht.', star3: 'Kilian zieht den Hut.',
    tips: ['Sonntags kommen mehr Leute.', 'Milch und Ei gibt einen Zopf.', 'Stammkunden zahlen mehr.', 'Mit einem Apfel wird es eine Wähe.',
      'Heu wird im August teurer.', 'Bergkäse braucht vier Tage.', 'Alter Käse zahlt am meisten.', 'Bei Regen kommen weniger.',
      'Eine Kuh gibt null bis zwei Kannen.', 'Mutschli halten zwei Tage.', 'Tipp die Kuh an.', 'Der Wagen fährt, wenn man ihn antippt.',
      'Kilian weiss mehr, als er sagt.', 'Ein voller Keller ist ein guter Keller.', 'Bestellungen stapeln sich im August.'],
    // tutorial (Kilian speaks; at most two short lines)
    t_up: ['Rauf zur Alp.', 'Die Kühe warten.'], t_kessi: ['Tipp den Kessi: Milch hinein.'], t_mutschli: ['2 Kannen geben 2 Mutschli.'],
    t_load: ['Tipp Kannen und Mutschli: auf den Wagen.'], t_wagon: ['Tipp den Wagen: ab zur Hütte.'],
    t_shelf: ['Füll den Laden.'], t_sign: ['Dreh das Schild um: verkaufen.'], t_day: ['Jeder Verkauf zahlt weniger.', 'Die Tafel zeigt es.'], t_box: ['Das ist die Kasse.', 'Tipp sie an.'], t_cow: ['Am Abend: kauf eine Kuh.'], t_greet: ['Allegra! Willkommen auf meiner Alp.', 'Ich zeig dir, wie es geht.'], t_morning: ['Guten Morgen.', 'Am Morgen füllst du den Laden.'],
    t_order: ['Eine Bestellung!', 'Tipp irgendwo.'], t_row: ['Lad 2 Mutschli für die Bestellung oben.'], t_laib: ['Gib 2 Kannen in den Kessi.'], t_load2: ['Die Mutschli und die Milch', 'auf den Wagen.'],
    t_fill: ['Tipp die Bestellung oben.'], t_alt: ['Lad den Laib aus dem Keller.'], t_shelf2: ['Den Rest in den Laden.'], t_free: ['Mach, was du willst.', 'Dann zur Hütte.'],
    t_done: ['Erledigt! Dreh das Schild um.'], t_kessi2: ['Kauf den grösseren Kessi.'], t_end: () => ['Kilian schaffte ' + money(E.TUNE.stars[0]) + ' in einem Sommer.', 'Schaffst du mehr?'],
    t_night: ['Tipp GUTE NACHT. Milch wird über Nacht sauer.'], t_hay: ['Kauf 3 Ballen Heu.'], t_hay3: ['Heu für heute Nacht. Ein Tipp, ein Ballen.'],
    t_kessi3: ['Gib die Milch in den Kessi.'], t_make3: ['Mutschli oder Laib? Du wählst.'], t_load3: ['Milch auf den Wagen, sonst wird sie sauer.'],
    // Kilian on the farm (tap him)
    a_tips: ['Ein Ballen Heu pro Kuh und Nacht.', 'Ein Laib im Keller wird jeden Tag besser.', 'Bergkäse ab Keller 2.',
      'Am Sonntag kommt das Dorf.', 'Die Weide hat Platz für ' + E.TUNE.meadow[E.TUNE.meadow.length - 1] + ' Kühe.', 'Stammkunden geben ein Häkchen mehr.', 'Ein grösserer Kessi, mehr Käse.', 'Frank jagt wieder Mäuse.', 'Mit einem Apfel wird es eine Wähe.', 'Eier halten fünf Tage.', 'Schüttel den Baum, wenn er voll ist.'],
    a_due: (b, g) => b + ' wartet auf ' + g + '.', a_dueToday: 'Heute ist Schluss.', a_dueTomorrow: 'Morgen ist Schluss.',
    a_heu: (m) => 'Heu heute Abend: ' + m + '.', a_kellerFull: 'Der Keller ist voll. Verkauf einen Laib.', a_kessi: 'Der Kessi ist noch nicht voll.',
    a_shelf: 'Das Regal ist leer.', signClosed: 'GESCHLOSSEN', signOpen: 'OFFEN', a_hay: n => 'Heu fehlt für heute Nacht: ' + n + ' Ballen.', a_hungry: n => n + ' ist hungrig. Kauf Heu.', a_cans: 'Die Milch wird sonst sauer.'
  },
  en: {
    // v8.3 §G: menu, rulebook, pause, settings, best summers, share card, phone (menu.js)
    ordersWaitingS: n => '+' + n + ' waiting',
    ordersWaiting: n => n === 1 ? '1 more order waiting' : n + ' more orders waiting',
    bakeTomorrow: (g, p) => g + ' tomorrow' + (p ? ', ' + p : ''),
    m_play: 'Play', m_tut: 'Tutorial', m_rules: 'Rulebook', m_board: 'Leaderboard', p_title: 'Paused', p_resume: 'Resume', p_settings: 'Settings', p_restart: 'Restart',
    s_title: 'Settings', s_music: 'Music', s_sound: 'Sound', s_lang: 'Language', s_done: 'Done', close: 'Close', c_q: 'Start over?', c_sub: 'This summer will be lost.', yes: 'Yes', no: 'No',
    n_head: 'Top ten!', n_rank: r => 'Place ' + r + '. Your name?', ok: 'OK', b_title: 'Leaderboard', b_none: 'No summers yet.', n_ask: 'Your name?', n_bad: 'Not allowed. Another name?', b_load: 'loading', b_off: 'offline', b_name: 'name not allowed', b_slow: 'try again shortly', e_save: 'Save picture', e_share: 'Share', e_menu: 'Menu',
    fs_tap: 'Tap to play fullscreen', fs_tap2: 'The alp is waiting.', fs_home1: 'For full screen:', fs_home2: 'Share, then Add to Home Screen', fs_h: 'Play full screen', fs_s1: 'Tap Share', fs_s2: 'Tap "Add to Home Screen"', fs_s3: () => 'Open ' + GAME_TITLE() + ' from your home screen', fs_later: 'Not now', p_home: 'Full screen', p_fs: 'Fullscreen', p_fsOff: 'Leave fullscreen',
    turn: 'Turn your phone', turn2: 'The alp is wide.', card_summer: d => 'Summer of ' + d, card_points: 'points', card_days: n => n + ' days', card_sold: 'Sold most', r_page: (a, b) => a + ' / ' + b,
    t_laib2: ['Make a wheel. It ripens in the cellar.'], tapAny: 'tap anywhere',
    sl_tomorrow: 'tomorrow', sl_today: 'today', sl_last: 'last day', k_sunday: 'Sunday', k_rain: 'rain', k_market: 'market', marketSlip: 'market',
    lg_milch: 'milk', lg_mutschli: 'Mutschli', lg_jung: 'young cheese', lg_halbhart: 'half-aged cheese', lg_alt: 'old cheese', lg_berg: 'Alpine cheese', lg_zopf: 'Zopf', lg_waehe: 'a tart', lg_eier: 'eggs',
    hi_lady: 'She has what your order needs.', hi_zopf: 'Tomorrow is Sunday. Zopf sells best.', hi_basket: 'Four eggs make a basket.', hi_feed: 'An apple to a cow, one more can.',
    hi_shake: 'The tree has apples. Shake it.', hi_laib: 'Two cans make a wheel. It gets better in the cellar.', hi_berg: 'Three cans make Alpine cheese. It needs four days.',
    hi_waehe: 'Milk, an egg and an apple make a tart.', hi_atti: 'An apple for me? I would not say no.', hi_ofen: 'An oven by the barn. Milk and an egg make a Zopf.', hi_huhn: 'The oven wants eggs. Get a hen.',
    hi_kessi: 'A bigger Kessi takes more cans.', hi_keller: 'A bigger cellar holds more wheels.', hi_weide: 'More pasture, room for more cows.', zopfSunday: p => 'Sunday ' + p,
    g_milch: 'Milk', g_mutschli: 'Mutschli', g_jung: 'young', g_halbhart: 'half', g_alt: 'old', g_berg: 'Alpine', g_reift: 'ripening',
    b_berg: 'Alpine', g_zopf: 'Zopf', g_waehe: 'Apple tart', g_ei: 'Egg', g_apfel: 'Apple', g_eier: 'Eggs', nestFull: 'full', attiBox: 'cash box',
    attiAte: ['Thanks. A sweet one.', 'I needed that.', 'Almost as good as cheese.', 'An apple a day. My mother says so.', 'You spoil me.'],
    up_ofen: 'Oven', ofen: 'Oven', huhn: 'Hen', oNoMilk: 'No milk', oNoEgg: 'No eggs yet', oNoApple: ['No apples:', 'shake the tree'], oNoAppleYet: 'No apples yet',
    hofladen: 'FARM SHOP', a_ofen: 'Milk and an egg make a Zopf.',
    h_oven: 'Tap the oven. Milk and an egg go in.', h_hens: 'The oven wants eggs. Get a hen.', h_egg: 'The first egg. It keeps five days.', h_bake: 'Now pick what to bake.',
    h_tree: 'The tree is heavy. Give it a shake.', h_tart: 'With an apple in, you can bake a tart.',
    kessiFull: 'Kessi full for today', needN: n => n + ' cans', kellerFull: 'cellar full', shelfFull: 'shelf full', locked: 'needs Keller 2',
    mutschli: 'Mutschli', laib: 'Wheel', berg: 'Alpine', oneCan: '1 can', nCans: n => n + ' cans',
    morgen: 'tomorrow', reift: 'ripening', alt: 'old', keller: 'Keller', toHut: 'Hut', toAlp: 'Alp', wagonEmpty: 'wagon empty',
    tag: 'DAY', sunday: 'SUNDAY +2', rain: 'RAIN -2', tomorrow: 'TOMORROW', normal: 'NORMAL', lastDay: 'LAST DAY',
    gestern: 'yesterday', notNow: 'only in the morning',
    sour: ['milk soured', 'milk soured'], back: ['wheel back to the cellar', 'wheels back to the cellar'], kitchen: ['Mutschli to the kitchen', 'Mutschli to the kitchen'],
    spilled: ['can spilled', 'cans spilled'], kitchenBake: ['bake to the kitchen', 'bakes to the kitchen'], kitchenEgg: ['basket of eggs to the kitchen', 'baskets of eggs to the kitchen'], unsold: ['left over', 'left over'],
    night: 'GOOD NIGHT >', alpabzug: 'DOWN THE ALP >', again: 'AGAIN >', dayDone: d => 'DAY ' + d + ' DONE',
    until: d => 'by day ' + d, dueShort: d => 'by ' + d, pays: m => 'pays ' + m, newOrder: 'new order', orderLate: 'missed',
    up_kessi2: 'Chimney', up_kessi3: 'Kessi', up_keller: 'Keller', up_weide: 'Pasture',
    up_kessiB: 'Kessi 2', weideFull: 'pasture full', needKessi3: 'big Kessi first', more: 'more',
    cowTomorrow: n => n + ', tomorrow',
    atti1: () => 'Kilian made ' + money(E.TUNE.stars[0]) + ' in one summer.', atti2: 'Can you make more?', attiMark: m => 'Kilian made ' + m + ' in one summer.',
    noteUp: 'Up to the alp.', noteAlp1: 'Milk into the Kessi', noteAlp2: 'or onto the wagon.', noteHut1: 'From the wagon to the shelf,', noteHut2: 'then flip the sign.',
    alpabzugT: 'Down the alp', kasse: 'Cash', kellerN: n => 'Keller, ' + n + (n === 1 ? ' wheel' : ' wheels'), sommer: 'Summer', best: m => 'Best ' + m,
    attiM: m => 'Kilian ' + m, nextSummer: 'next summer', newMark: 'new mark',
    titleMark: (m, b) => 'KILIAN: ' + m + (b ? '  YOUR BEST: ' + b : ''), tap: 'tap',
    anleitung: 'How to play', skip: 'Skip', noMilk: 'none today', hungry: 'hungry', heuLeft: n => 'Hay: ' + n + (n === 1 ? ' bale left' : ' bales left'), up_heu: 'Hay', heuStack: n => n + (n === 1 ? ' bale' : ' bales'), heuFull: 'full',
    kellerVoll: ['wheel stays on the wagon, cellar full', 'wheels stay on the wagon, cellar full'],
    heu: (n, m) => 'Hay ' + n + (n === 1 ? ' cow -' : ' cows -') + m, heuShort: m => 'only ' + m + ' in the tin', cowGoes: n => n + ' leaves tomorrow.',
    cowGone1: n => n + ' has left.', cowGone2: 'There was no hay.',
    einkommen: 'Income', hof: 'Farm', geld: 'Money', hofTotal: 'Farm total', zusammen: 'Together', punkte: 'Points', fillLine: (a, b, p) => 'Orders ' + a + '/' + b + ' = ' + p + '%', nextStars: (n, s) => n + ' more for ' + s + (s === 1 ? ' star' : ' stars'), ruf: p => 'Trust ' + p + '% x3', ordersFilled: (a, b) => 'Orders filled ' + a + ' / ' + b,
    kessiRate: n => 'Kessi ' + n + ' cans / day', shake: 'Kilian shakes his head.', close1: m => 'Close. Kilian waits for ' + m + '.-',
    star1: 'Kilian nods.', star2: 'Kilian laughs.', star3: 'Kilian raises his hat.',
    tips: ['More people come on Sundays.', 'Milk and an egg make a Zopf.', 'Regulars pay more.', "Add an apple and it's a tart.",
      'Hay gets dearer in August.', 'Alpine cheese needs four days.', 'Old cheese pays the most.', 'Fewer people come in the rain.',
      'A cow gives zero to two cans.', 'Mutschli keep two days.', 'Tap a cow.', 'Tap the wagon and it goes.',
      'Kilian knows more than he says.', 'A full cellar is a good cellar.', 'Orders pile up in August.'],
    t_up: ['Up to the alp.', 'The cows are waiting.'], t_kessi: ['Tap the Kessi to pour in milk.'], t_mutschli: ['2 cans make 2 Mutschli.'],
    t_load: ['Tap the cans and Mutschli to load them.'], t_wagon: ['Tap the wagon to go down.'],
    t_shelf: ['Stock the store.'], t_sign: ['Flip the sign to sell.'], t_day: ['Every sale pays less.', 'The board shows it.'], t_box: ['This is the cash box.', 'Tap it.'], t_cow: ['Evening: buy a cow.'], t_greet: ['Allegra! Welcome to my alp.', 'I will show you how it goes.'], t_morning: ['Good morning.', 'Stock the store in the morning.'],
    t_order: ['An order!', 'Tap anywhere.'], t_row: ['Load 2 Mutschli for the order up top.'], t_laib: ['Pour 2 cans into the Kessi.'], t_load2: ['The Mutschli and the milk', 'onto the wagon.'],
    t_fill: ['Tap the order up top.'], t_alt: ['Load the wheel from the cellar.'], t_shelf2: ['Stock the rest.'], t_free: ['Do as you like.', 'Then down to the hut.'],
    t_done: ['Done! Flip the sign.'], t_kessi2: ['Buy the bigger Kessi.'], t_end: () => ['Kilian made ' + money(E.TUNE.stars[0]) + ' in one summer.', 'Can you make more?'],
    t_night: ['Tap GOOD NIGHT. Milk sours overnight.'], t_hay: ['Buy 3 bales of hay.'], t_hay3: ['Hay for tonight. One tap, one bale.'],
    t_kessi3: ['Pour the milk into the Kessi.'], t_make3: ['Mutschli or a wheel? You pick.'], t_load3: ['Load the milk, or it sours.'],
    a_tips: ['One bale of hay per cow a night.', 'A wheel in the cellar gets better every day.', 'Alpine cheese from Keller 2.',
      'On Sunday the village comes.', 'The pasture has room for ' + E.TUNE.meadow[E.TUNE.meadow.length - 1] + ' cows.', 'Regulars give one more tick.', 'A bigger Kessi, more cheese.', 'Frank is hunting mice again.', "Add an apple and it's a tart.", 'Eggs keep five days.', "Shake the tree when it's full."],
    a_due: (b, g) => b + ' is waiting for ' + g + '.', a_dueToday: 'Today is the last day.', a_dueTomorrow: 'Tomorrow is the last day.',
    a_heu: (m) => 'Hay tonight: ' + m + '.', a_kellerFull: 'The cellar is full. Sell a wheel.', a_kessi: 'The Kessi is not full yet.',
    a_shelf: 'The shelf is empty.', signClosed: 'CLOSED', signOpen: 'OPEN', a_hay: n => 'Not enough hay for tonight: ' + n + ' bales short.', a_hungry: n => n + ' is hungry. Buy hay.', a_cans: 'Otherwise the milk sours.'
  }
};
// v8.3.4: the build's name (js/config.js KCFG.title)
const GAME_TITLE = () => (window.KCFG && KCFG.title) || 'Alp Summer';
function LANG() { return S.profile && S.profile.lang === 'de' ? 'de' : 'en'; } // v7.1: English by default; a saved 'de' wins
function setLang(l) { S.profile.lang = l === 'en' ? 'en' : 'de'; saveProfile(); }
function T(key, ...a) {
  const v = TXT[LANG()][key] != null ? TXT[LANG()][key] : TXT.de[key];
  if (v == null) { console.warn('T: missing', key); return key; }
  return typeof v === 'function' ? v(...a) : v;
}
const GOODN = g => T('g_' + g);
// v8 §L: a buyer's name in English: the place and the name stay, the German word for who they are goes ('Familie Caflisch' -> 'the Caflisch family')
const BUYER_EN = { 'Familie Caflisch': 'Caflisch family', 'Pfarrhaus Lantsch': 'Lantsch rectory' };
const BUYERN = b => LANG() === 'en' && BUYER_EN[b] ? BUYER_EN[b] : b;
const BOARDN = g => g === 'berg' ? T('b_berg') : T('g_' + g);
