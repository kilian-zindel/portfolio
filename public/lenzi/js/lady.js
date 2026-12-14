/* Kässeli client: js/lady.js
 * Owns: the market lady (v8.3 mock): a calm stall-keeper after Xiao's drawing (pale round face, pink cheek, small pink lips,
 *   a closed curved eye, long straight black hair with a side-swept fringe), in the hand-cut paper style of Ätti (assets.js).
 *   Registered as KAssets sprites 'lady' (box 100x180, feet 50,176, facing right, like 'atti') and 'lady-head' (portrait, 120x150),
 *   so drawSprite caches them. Her crate of goods: drawLadyCrate.
 *   v8.3 §C: wired in the store on market days (econ st.lady): her crate of 3 goods with price tags, tap a good = buyLady (it flies to the wagon),
 *   too little cash = she shakes her head; she speaks in a note beside her head (arrival once per market day, a line on a tap).
 * Exports (shared classic-script scope): LADY LADY_SCALE LADY_S drawLady drawLadyHead drawLadyCrate ladyRect ladyShown ladySlotX ladyTargets buyLady ladyTap ladyEvent updateLady drawLadyStore drawLadyNote
 * Consumes events: ladyArrives ladyBought ladyLeaves
 */
'use strict';
// ---------------------------------------------------------------- colours (palette mixes; her face uses the morning tint #FBF3E4, already in the bible)
const LADY_C = (() => {
  // skin: Ätti's skin lightened 60% toward the morning tint #FBF3E4 (warm light, lighter than his); lips: a muted magenta, Xiao's (a written exception like the hen's comb)
  const P = PAL, skin = mix(mix(P.blush, P.ochre, .35), '#FBF3E4', .6);
  return {
    skin, skinD: mix(skin, mix(P.blush, P.ochre, .35), .4), cheek: mix(skin, P.blush, .55), lips: mix('#B85C8A', P.blush, .25), eye: mix(P.ink, skin, .22),
    hair: mix(P.ink, P.barn, .12), hair2: mix(P.ink, P.barn, .4),
    legs: mix(P.ink, P.stone, .3), shoe: mix(P.ink, P.barn, .3),
    looks: {
      // a: stone-blue dress, long linen bib apron, hair loose (the reference)
      a: { dress: mix(P.stone, P.paper, .08), dressD: mix(P.stone, P.ink, .3), apron: mix(P.paper, P.nickel, .3), apronD: mix(P.paper, P.nickel, .75), bib: true, tie: 'loose' },
      // b: dark sage dress, short barn-brown half apron, hair loose
      b: { dress: mix(P.sage, P.ink, .32), dressD: mix(P.sage, P.ink, .52), apron: mix(P.barn, P.paper, .3), apronD: mix(P.barn, P.ink, .1), bib: false, tie: 'loose' },
      // c: barn knit cardigan over a stone skirt (Ätti's family of browns), linen apron, hair tied low
      c: { dress: mix(P.stone, P.ink, .12), dressD: mix(P.stone, P.ink, .4), top: P.barn, topD: mix(P.barn, P.ink, .32), apron: mix(P.paper, P.nickel, .3), apronD: mix(P.paper, P.nickel, .75), bib: false, tie: 'tied' }
    }
  };
})();
// ---------------------------------------------------------------- v8.3.4 OLIVIA, Kilian's sister (the 'sister' builds: Alp Summer, Lenzi). EDIT HER HERE.
// She reads as his sibling: his exact skin (his store tint), his brows, eye, mouth and nose (the nose shorter), hair in his brown family but lighter.
// Every colour is a palette mix (PAL: ink paper barn stone sage ochre blush red nickel). Change a value, reload: the sprite cache is rebuilt per page.
const OLIVIA = {
  hairStyle: 'wave',                         // 'wave' = shoulder length with a soft wave | 'bun' = a low loose bun at the nape
  hair: () => mix(PAL.ink, PAL.barn, .65),    // Kilian's hair is mix(ink, barn, .3): the same brown family, a step lighter
  hairLight: () => mix(PAL.barn, PAL.ochre, .15), // the lighter sweep over the top (his is mix(barn, ink, .18))
  brow: () => mix(PAL.ink, PAL.barn, .3),    // strong brows, as dark as his hair
  noseLen: 15,                               // how far the nose sticks out past the brow line (Kilian: 24)
  dress: () => mix(PAL.stone, PAL.sage, .35),  // a calm blue-grey green (today's woman wears sage; a rust ochre was too close to her hair)
  dressShade: () => mix(mix(PAL.stone, PAL.sage, .35), PAL.ink, .3),
  apron: () => mix(PAL.paper, PAL.nickel, .3), apronShade: () => mix(PAL.paper, PAL.nickel, .75), bib: true,
  scarf: () => null                          // a neckerchief colour, e.g. () => mix(PAL.red, PAL.paper, .3), or null for none
};
// Kilian's skin exactly as he stands in the store (assets.js SKIN / SKIN_D with his store fade, warmSkin at fade step 4 = .2)
const KILIAN_SKIN = () => { const s0 = mix(PAL.blush, PAL.ochre, .35), s1 = mix(s0, PAL.barn, .22), f = .2; return [mix(mix(s0, PAL.ochre, .07), PAL.paper, f * .5), mix(mix(s1, PAL.ochre, .07), PAL.paper, f * .5)]; };
LADY_C.looks.s = (() => { const O = OLIVIA, sk = KILIAN_SKIN();
  return { dress: O.dress(), dressD: O.dressShade(), apron: O.apron(), apronD: O.apronShade(), bib: O.bib, tie: 'none', skin: sk[0], skinD: sk[1], hair: O.hair(), hair2: O.hairLight(), brow: O.brow(), scarf: O.scarf() }; })();
const LADY = { box: [100, 180], feet: [50, 176], looks: ['a', 'b', 'c', 's'], poses: ['stand', 'basket', 'offer'], hit: { x: -28, y: -142, w: 56, h: 142 } };
// v8.3 §C (human call): in the store she and Ätti are the same height: her 143 px box figure at 2 = 286 px; ATTI_SCALE.hut (atti.js) matches it
const LADY_SCALE = { hut: 2 };
const ladyRect = (x, y, s) => ({ x: x + LADY.hit.x * s, y: y + LADY.hit.y * s, w: LADY.hit.w * s, h: LADY.hit.h * s });

// closed Catmull-Rom (assets.js keeps its own private copy)
function ladySoft(pts, per) {
  per = per || 5; const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  return out;
}
function lsf(g, pts, color, seed, o) { o = Object.assign({ amp: .5, step: 4 }, o || {}); return A.gfill(g, ladySoft(pts, o.per), color, seed, o); }
const LFLAT = { mottle: false, brush: false };
// a tapered limb from a to b (w0 at a, w1 at b)
function lseg(g, a, b, w0, w1, color, seed) {
  const ang = Math.atan2(-(b[0] - a[0]), b[1] - a[1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  g.save(); g.translate(a[0], a[1]); g.rotate(ang);
  lsf(g, [[-w0 / 2, -w0 * .3], [w0 / 2, -w0 * .3], [w1 / 2, len], [-w1 / 2, len]], color, seed, { mottle: false, per: 3 });
  g.restore();
}
function lhand(g, p, seed, c) { A.gfill(g, A.ellipsePts(p[0], p[1], 3.8, 4.2, 12), c || LADY_C.skin, seed, { amp: .3, mottle: false, brush: false }); }

// ---------------------------------------------------------------- the head (head box 120x130, neck point 58,118, facing right)
function ladyHeadIn(g, seed, look) {
  const C = LADY_C, L = C.looks[look] || C.looks.b;
  g.save(); g.translate(58, 118); g.rotate(-.07); g.translate(-58, -118); // the face tilted a touch upward, as in Xiao's drawing
  // the face: a soft egg, wide at the brow, a tiny nose bump, a small soft chin
  const face = [[40, 40], [58, 30], [76, 30], [88, 38], [95, 50], [98, 59], [101, 62.5], [99, 66.5], [100, 76], [101, 86], [99, 95], [94, 105], [86, 114], [75, 121], [62, 124], [48, 120], [36, 108], [29, 90], [28, 68], [32, 52]];
  lsf(g, face, C.skin, seed + 2, { blobs: 2, amp: .3 });
  // the cheek: a soft pale pink round, low contrast
  A.gfill(g, A.ellipsePts(72, 77, 10.5, 8.5, 16), C.cheek, seed + 3, { amp: .4, mottle: false, brush: false });
  // a closed eye: one thin small curved line, lighter than ink
  A.stroke(g, [[77.5, 57.5], [81.5, 59.2], [86, 58.4]], C.eye, 1.7, seed + 4);
  // small pink-magenta lips
  lsf(g, [[93, 90], [97, 89], [99, 91.6], [97, 94.6], [93, 94], [95, 92]], C.lips, seed + 6, Object.assign({ amp: .15, per: 3 }, LFLAT));
  // the hair: one soft dark mass over the crown and down the back; the hairline runs from the top of the brow diagonally back to the jaw
  const tied = L.tie === 'tied';
  const hair = [[88, 36], [85, 26], [71, 17], [52, 15], [36, 21], [24, 34], [17, 54], [15, 80], [16, 106], [20, 126], [27, 140], [36, 148], [42, 152], [47, 145],
    [53, 138], [55, 128], [58, 108], [61, 90], [66, 72], [73, 55], [81, 42]];
  if (tied) { hair[9] = [19, 116]; hair[10] = [30, 132]; hair[11] = [40, 134]; hair[12] = [46, 133]; hair[13] = [50, 130]; hair[14] = [52, 126]; }
  lsf(g, hair, C.hair, seed + 7, { mottle: false, brush: false, amp: .25 });
  if (tied) A.gfill(g, [[24, 120], [38, 125], [37, 132], [23, 127]], mix(PAL.barn, PAL.paper, .2), seed + 10, { amp: .3, mottle: false, brush: false });
  g.restore();
}
// v8.3.4 Olivia's head (same 120x130 box): Kilian's young face (assets.js attiHeadYoung) with a shorter nose, no moustache, her hair
function sisterHeadIn(g, seed) {
  const L = LADY_C.looks.s, O = OLIVIA, n = O.noseLen, F = { mottle: false, brush: false };
  // the hair behind the head first (the wave falls to the shoulders behind the neck)
  if (O.hairStyle === 'wave') {
    const back = [[40, 60], [30, 72], [22, 92], [16, 112], [12, 130], [18, 144], [28, 150], [40, 151], [50, 146], [56, 138], [52, 128], [54, 118], [48, 104], [44, 90], [42, 76]];
    lsf(g, back, L.hair, seed + 1, F);
    lsf(g, [[18, 128], [26, 120], [34, 130], [30, 142], [20, 143]], mix(L.hair, PAL.ink, .25), seed + 9, Object.assign({ per: 3 }, F)); // a darker inner wave
  } else {
    lsf(g, A.ellipsePts(26, 104, 15, 14, 14), L.hair, seed + 1, F); // the bun at the nape
    A.stroke(g, [[16, 100], [24, 94], [34, 100], [30, 110], [20, 110]], mix(L.hair, PAL.ink, .3), 1.4, seed + 9);
  }
  // the face: his long soft oval; the nose from the brow line forward by noseLen (his: 24), a softer chin
  const face = [[50, 22], [76, 24], [85, 36], [87, 52], [89, 61], [89 + n * .62, 72], [89 + n, 77], [89 + n * 1.04, 80.5], [89 + n * .9, 84], [95, 86], [93, 89],
    [93, 96], [90, 107], [82, 118], [67, 124], [51, 121], [37, 112], [28, 97], [23, 76], [25, 40]];
  lsf(g, face, L.skin, seed + 2, { blobs: 3, amp: .35 });
  // the hair over the crown: a soft side parting, the fringe swept back from the brow, free of the ear
  const top = O.hairStyle === 'wave'
    ? [[90, 32], [86, 20], [73, 11], [55, 8], [37, 12], [24, 24], [17, 42], [16, 62], [22, 80], [30, 92], [38, 96], [44, 90], [38, 80], [35, 68], [38, 58], [46, 50], [54, 40], [64, 33], [76, 31], [84, 33]]
    : [[90, 32], [86, 20], [73, 11], [55, 8], [37, 12], [24, 24], [17, 42], [17, 64], [22, 82], [30, 94], [40, 96], [44, 90], [38, 80], [35, 68], [38, 58], [46, 50], [54, 40], [64, 33], [76, 31], [84, 33]];
  lsf(g, top, L.hair, seed + 3, F);
  lsf(g, [[34, 18], [50, 11], [68, 11], [82, 16], [88, 24], [76, 20], [60, 19], [46, 23], [36, 30]], L.hair2, seed + 4, Object.assign({ per: 3 }, F)); // his lighter sweep over the top
  // a small flat ear (his), just showing at the hair's edge
  lsf(g, [[39, 64], [45, 63], [47, 71], [44, 79], [39, 78]], L.skinD, seed + 6, Object.assign({ per: 3 }, F));
  // his eye and his strong brow; his small red-pencil smile (no moustache)
  A.dot(g, 79, 62, 2.3, PAL.ink);
  A.stroke(g, [[71.5, 54.5], [79, 52.6], [86.5, 53.4]], L.brow, 2.9, seed + 10);
  A.stroke(g, [[85, 97], [89, 99.2], [93.5, 97.6]], PAL.red, 1.8, seed + 15);
}
// ---------------------------------------------------------------- the figure (box 100x180, feet 50,176, facing right)
function ladyBody(g, seed, look, pose) {
  const C = LADY_C, L = C.looks[look] || C.looks.a, top = L.top || L.dress, topD = L.topD || L.dressD, sk = L.skin || C.skin, skD = L.skinD || C.skinD;
  const neck = [54, 68], hs = look === 's' ? .36 : .34, F = Object.assign({ per: 3 }, LFLAT);
  // the long hair hanging down her back sits behind the far arm and the body
  if (L.tie === 'none') { } // v8.3.4 Olivia: her hair is all in the head (sisterHeadIn)
  else if (L.tie !== 'tied') { const tail = [[43, 62], [55, 62], [57, 78], [56, 94], [54, 106], [52, 114], [55, 121], [51, 120], [47, 124], [44, 117], [40, 102], [38, 84]];
    lsf(g, tail, C.hair, seed + 1, { mottle: false, brush: false, amp: .25 });
    lsf(g, [[44, 98], [50, 100], [51, 112], [47, 120], [44, 114]], C.hair2, seed + 9, Object.assign({ per: 3 }, LFLAT)); } // Xiao's slightly lighter under-layer near the tail
  else lsf(g, [[44, 70], [52, 70], [50, 86], [46, 92], [42, 86], [41, 76]], C.hair, seed + 1, { mottle: false, amp: .4 });
  // far arm, hanging behind
  lseg(g, [47, 77], [45, 96], 9, 8, topD, seed + 2); lseg(g, [45, 96], [47, 110], 8, 6.5, topD, seed + 3); lhand(g, [47, 111], seed + 4, skD);
  // legs (stockings) and flat shoes under the hem
  lsf(g, [[45, 148], [50, 148], [50, 170], [45, 170]], mix(C.legs, PAL.ink, .2), seed + 5, F);
  lsf(g, [[54, 148], [59, 148], [59, 170], [54, 170]], C.legs, seed + 6, F);
  lsf(g, [[43, 169], [51, 168], [54, 172], [53, 177], [43, 177]], C.shoe, seed + 7, F);
  lsf(g, [[53, 169], [60, 168], [66, 172], [65, 177], [53, 177]], mix(C.shoe, PAL.barn, .2), seed + 8, F);
  // the skirt: an A-line to below the knee, one shadow plane at the back
  const skirt = [[42, 95], [64, 95], [68, 118], [73, 150], [60, 153], [46, 153], [31, 150], [36, 118]];
  lsf(g, skirt, L.dress, seed + 9, { amp: .6, blobs: 2 });
  A.plane(g, ladySoft(skirt), [[10, 96], [39, 96], [37, 160], [10, 160]], L.dressD, seed + 10);
  // the bodice (or c's knit cardigan, longer, over the skirt top)
  const bod = look === 'c' ? [[42, 74], [51, 70], [60, 72], [65, 80], [67, 98], [66, 108], [42, 108], [40, 90]] : [[43, 74], [51, 70], [60, 72], [64, 80], [65, 94], [63, 100], [43, 100], [41, 88]];
  lsf(g, bod, top, seed + 11, { amp: .5, blobs: 2 });
  A.plane(g, ladySoft(bod), [[20, 66], [45, 66], [43, 116], [20, 116]], topD, seed + 12);
  if (look === 'c') { lsf(g, [[41, 104], [67, 104], [67, 109], [42, 109]], topD, seed + 13, F); for (let i = 0; i < 3; i++) A.dot(g, 63.5 - i * .5, 82 + i * 7, 1, mix(PAL.barn, PAL.paper, .4)); }
  // neck and a small collar
  lsf(g, [[51, 60], [58, 60], [59, 76], [50, 76]], skD, seed + 14, LFLAT);
  lsf(g, [[48, 73], [55, 70], [61, 73], [60, 77], [55, 75], [49, 77]], look === 'c' ? topD : mix(L.dress, PAL.paper, .25), seed + 15, F);
  if (L.scarf) lsf(g, [[47, 70], [55, 67], [62, 70], [61, 76], [57, 82], [54, 76], [48, 76]], L.scarf, seed + 25, F); // v8.3.4 an optional neckerchief
  // the apron: a front panel (a: with a bib), tied at the waist, the bow at her back
  if (L.bib) lsf(g, [[56, 78], [62, 78], [64, 96], [56, 96]], L.apron, seed + 16, { amp: .4, mottle: false });
  const ap = L.bib ? [[54, 94], [66, 94], [71, 120], [75, 148], [62, 150], [53, 150], [52, 120]] : look === 'c' ? [[54, 106], [67, 106], [70, 120], [72, 132], [61, 134], [53, 134], [52, 120]] : [[54, 98], [66, 98], [69, 114], [71, 128], [60, 130], [53, 130], [52, 114]];
  lsf(g, ap, L.apron, seed + 17, { amp: .5, blobs: 2 });
  A.plane(g, ladySoft(ap), [[48, 90], [57, 90], [57, 160], [48, 160]], mix(L.apron, L.apronD, .45), seed + 18);
  const wy = look === 'c' ? 104 : L.bib ? 93 : 96;
  lsf(g, [[41, wy], [66, wy], [66, wy + 3.5], [41, wy + 3.5]], L.apronD, seed + 19, F);
  lsf(g, [[41, wy + 2], [35, wy - 2], [34, wy + 5], [40, wy + 4], [36, wy + 11], [42, wy + 6]], L.apronD, seed + 20, Object.assign({ per: 2 }, LFLAT));
  // the head (small, like Ätti's: about a fifth of her height)
  g.save(); g.translate(neck[0], neck[1]); g.scale(hs, hs); g.translate(-58, -118); if (look === 's') sisterHeadIn(g, seed + 40); else ladyHeadIn(g, seed + 40, look); g.restore();
  // near arm by pose
  const sh = [55, 77], sl = mix(top, PAL.paper, .07);
  if (pose === 'basket') { // forearm forward, a basket hanging from it
    const el = [56, 97], hd = [69, 92];
    lseg(g, sh, el, 9.5, 8.5, sl, seed + 21);
    drawLadyBasket(g, 66, 112, seed + 30);
    lseg(g, el, hd, 8.5, 7, sl, seed + 22); lhand(g, [71, 92], seed + 23, sk);
  } else if (pose === 'offer') { // the hand held out, an apple on the palm
    const el = [60, 96], hd = [75, 90];
    lseg(g, sh, el, 9.5, 8.5, sl, seed + 21); lseg(g, el, hd, 8.5, 7, sl, seed + 22);
    if (A.G8) A.G8.drawApple(g, 77, 88, { seed: 851, scale: .8 });
    lhand(g, [77, 90], seed + 23, sk);
  } else { // stand: hands folded in front of the apron
    const el = [56, 98];
    lseg(g, sh, el, 9.5, 8.5, sl, seed + 21); lseg(g, el, [65, 102], 8.5, 7, sl, seed + 22);
    lhand(g, [66.5, 102], seed + 23, sk); lhand(g, [63, 104.5], seed + 24, skD);
  }
}
// a small willow basket on her arm: handle, body, two eggs peeking
function drawLadyBasket(g, x, y, seed) {
  const W = mix(PAL.ochre, PAL.barn, .45), WD = mix(PAL.ochre, PAL.barn, .7);
  A.stroke(g, [[x - 10, y - 4], [x - 7, y - 20], [x + 2, y - 24], [x + 9, y - 17], [x + 10, y - 4]], WD, 2.2, seed);
  A.gfill(g, A.ellipsePts(x - 4, y - 3, 3.6, 4.4, 12), mix(PAL.paper, PAL.stone, .06), seed + 1, { amp: .2, mottle: false, brush: false });
  A.gfill(g, A.ellipsePts(x + 3, y - 3.6, 3.4, 4.2, 12), mix(PAL.paper, PAL.ochre, .12), seed + 2, { amp: .2, mottle: false, brush: false });
  lsf(g, [[x - 13, y - 2], [x + 13, y - 2], [x + 10, y + 9], [x - 10, y + 9]], W, seed + 3, { amp: .4, mottle: false });
  for (let i = 0; i < 3; i++) A.stroke(g, [[x - 11 + i, y + 1 + i * 3], [x + 11 - i, y + 1 + i * 3]], WD, .9, seed + 4 + i);
}
// sprite registration (cached like every other sprite); variant = 1 + look + pose * 3
(function () {
  const M = A.MANIFEST;
  M.lady = { id: 'lady', box: LADY.box, anchor: [.5, 176 / 180], src: null, img: null, draw: (g, s, p, v) => { const k = (v || 1) - 1, nl = LADY.looks.length; ladyBody(g, s || 8300, LADY.looks[k % nl], LADY.poses[((k / nl) | 0) % 3]); } };
  // portrait head on shoulders, box 120x150 (for a later note or dialogue)
  M['lady-head'] = { id: 'lady-head', box: [120, 150], anchor: [.5, .5], src: null, img: null, draw: (g, s, p, v) => {
    const look = LADY.looks[((v || 1) - 1) % LADY.looks.length], L = LADY_C.looks[look];
    if (look !== 's') lsf(g, [[24, 118], [38, 104], [52, 108], [52, 130], [47, 140], [41, 147], [37, 141], [28, 134]], LADY_C.hair, (s || 8300) + 52, { mottle: false, brush: false, amp: .25 });
    lsf(g, [[18, 150], [22, 134], [34, 122], [52, 116], [72, 117], [90, 125], [100, 139], [102, 150]], L.top || L.dress, (s || 8300) + 50, { blobs: 2 });
    lsf(g, [[44, 104], [70, 104], [72, 120], [44, 122]], L.skinD || LADY_C.skinD, (s || 8300) + 51, LFLAT);
    if (look === 's') sisterHeadIn(g, (s || 8300) + 40); else ladyHeadIn(g, (s || 8300) + 40, look);
  } };
})();
// (x, y) = her feet; o: {look:'a'|'b'|'c', pose:'stand'|'basket'|'offer', facing: 1|-1, seed}
function drawLady(g, x, y, scale, o) {
  o = o || {}; const sc = scale || 1, li = Math.max(0, LADY.looks.indexOf(o.look || 'b')), pi = Math.max(0, LADY.poses.indexOf(o.pose || 'stand'));
  A.shadow(g, x + 2 * sc * (o.facing < 0 ? -1 : 1), y - 1, 28 * sc, Math.max(2, 4.5 * sc), 8399);
  return A.drawSprite(g, 'lady', x, y, { seed: o.seed || 8300, scale: sc, variant: 1 + li + pi * LADY.looks.length, flip: o.facing < 0, res: o.res });
}
function drawLadyHead(g, x, y, scale, o) { o = o || {}; return A.drawSprite(g, 'lady-head', x, y, { seed: o.seed || 8300, scale: scale || 1, variant: 1 + Math.max(0, LADY.looks.indexOf(o.look || 'b')), flip: o.facing < 0, res: o.res }); }

// her crate: a low slatted crate (x = centre, y = ground, h default 46), its top at y - h*sc; returns the top's y
function drawLadyCrate(g, x, y, sc, w, h) {
  sc = sc || 1; w = w || 120; h = h || 46; const hw = w / 2, wood = mix(PAL.barn, PAL.paper, .32), woodD = mix(PAL.barn, PAL.paper, .12);
  g.save(); g.translate(x, y); g.scale(sc, sc);
  A.shadow(g, 4, -1, hw + 8, 5, 8401);
  A.gfill(g, rectPts(-hw, -h, w, h), wood, 8402, { amp: .7, blobs: 3 });
  for (let i = 0; i < Math.max(2, Math.floor(h / 15)); i++) A.gfill(g, rectPts(-hw + 4, -h + 6 + i * 14, w - 8, 3.2), woodD, 8403 + i, { amp: .2, mottle: false, brush: false });
  A.gfill(g, rectPts(-hw, -h, 8, h), woodD, 8407, { amp: .3, mottle: false, brush: false }); A.gfill(g, rectPts(hw - 8, -h, 8, h), woodD, 8408, { amp: .3, mottle: false, brush: false });
  g.restore();
  return y - h * sc;
}

// ---------------------------------------------------------------- v8.3 §C: the market lady in the store (econ st.lady; every price and rule comes from econ)
// v8.3.3 build variants (js/config.js KCFG.lady): which woman stands at the stall, her look and her lines. A second woman = one entry here + one draw function.
// flirt: the exchanges with Kilian (playtest 13), a fixed order that loops; each line [speaker 'K' | 'L', English, German]
const LADY_SETS = {
  default: {
    draw: (g, x, y, s, o) => drawLady(g, x, y, s, Object.assign({ look: 'b', pose: 'basket' }, o)),
    text: {
      en: { arrive: 'Market day! Short for an order?', brought: g => 'I brought ' + g + '.', tap: 'Anything for your orders. A bit dearer.', thanks: 'Thank you!', nocash: 'Not enough in the tin.' },
      de: { arrive: 'Markttag! Fehlt dir was für eine Bestellung?', brought: g => 'Ich hab ' + g + ' dabei.', tap: 'Alles für deine Bestellungen. Etwas teurer.', thanks: 'Merci vielmal!', nocash: 'Zu wenig in der Kasse.' }
    },
  },
  // v8.3.4 Olivia, Kilian's sister (Alp Summer, Lenzi): her look is OLIVIA above; her lines are a sister's (never the flirt set)
  sister: {
    draw: (g, x, y, s, o) => drawLady(g, x, y, s, Object.assign({ look: 's', pose: 'basket' }, o)),
    name: 'Olivia',
    text: {
      en: { arrive: 'Market day! Short for an order?', brought: g => 'I brought ' + g + '.', tap: 'Family price. A bit dearer.', thanks: 'Thanks, brother.', nocash: 'No credit. Not even for you.' },
      de: { arrive: 'Markttag! Fehlt dir was für eine Bestellung?', brought: g => 'Ich hab ' + g + ' dabei.', tap: 'Familienpreis. Etwas teurer.', thanks: 'Merci, Bruderherz.', nocash: 'Kein Kredit. Auch nicht für dich.' }
    }
  }
};
// the exchanges with Kilian in the store on her days (playtest 13): a fixed order that loops; each line [speaker 'K' | 'L', English, German]
const LADY_TALK = {
  flirt: [
      [['K', "You're early today.", 'Heute bist du früh da.'], ['L', 'The view is better early.', 'Früh ist die Aussicht schöner.']],
      [['L', 'Your cheese smells like the alp.', 'Dein Käse riecht nach Alp.'], ['K', "Nicest thing anyone's said to it.", 'Das Schönste, was man je zu ihm sagte.']],
      [['K', 'I saved you the best wheel.', 'Ich hab dir den besten Laib aufgehoben.'], ['L', 'You say that every market day.', 'Das sagst du jeden Markttag.']],
      [['L', 'Do you ever come down to the village?', 'Kommst du auch mal ins Dorf?'], ['K', "Only when there's a reason.", 'Nur wenn es einen Grund gibt.']],
      [['K', 'Nice dress. Sage?', 'Schönes Kleid. Salbeigrün?'], ['L', 'You noticed. Hm.', 'Das ist dir aufgefallen. Hm.']],
      [['L', "You've got hay in your hair.", 'Du hast Heu im Haar.'], ['K', '...Still?', '...Immer noch?']],
      [['K', 'Want to meet the cows sometime?', 'Willst du mal die Kühe kennenlernen?'], ['L', 'Do you ask all the market women that?', 'Fragst du das alle Marktfrauen?']],
      [['L', 'Same time Saturday?', 'Samstag, gleiche Zeit?'], ['K', "I'll bring the good Mutschli.", 'Ich bring die guten Mutschli.']]
  ],
  sister: [
    [['L', 'You smell like cows.', 'Du riechst nach Kuh.'], ['K', 'Thank you. Took all summer.', 'Danke. Hat den ganzen Sommer gedauert.']],
    [['L', 'Do you even sleep up there?', 'Schläfst du da oben überhaupt?'], ['K', 'When the cows let me.', 'Wenn die Kühe mich lassen.']],
    [['L', 'Hay in your hair again.', 'Schon wieder Heu im Haar.'], ['K', "It's a look.", 'Das ist Absicht.']],
    [['K', 'I saved you the best wheel.', 'Ich hab dir den besten Laib aufgehoben.'], ['L', 'Last time it was the smallest.', "Letztes Mal war's der kleinste."]],
    [['L', 'Your Mutschli are lopsided.', 'Deine Mutschli sind schief.'], ['K', "Handmade. That's the charm.", 'Handarbeit. Das ist der Charme.']],
    [['K', 'Selling much today?', "Läuft's heute?"], ['L', 'More than you.', 'Besser als bei dir.']],
    [['L', "Sunday dinner. Don't be late.", 'Sonntag Znacht. Sei pünktlich.'], ['K', "I'm never late. The cows are.", 'Ich bin nie zu spät. Die Kühe schon.']],
    [['K', 'Want a cow? I have a spare.', 'Willst du eine Kuh? Ich hab eine übrig.'], ['L', 'Where would I put a cow?', 'Wo soll ich denn eine Kuh hinstellen?']]
  ]
};
const LADY_SET = () => LADY_SETS[(window.KCFG && KCFG.lady) || 'default'] || LADY_SETS.default;
// the flirt set only with today's woman AND talk 'flirt'; anything else (the sister, an unknown talk) gets the sister's lines
const LADY_LINES = () => (window.KCFG && KCFG.talk === 'flirt' && LADY_SET() !== LADY_SETS.sister) ? LADY_TALK.flirt : LADY_TALK.sister;
function LT(k, ...a) { const t = LADY_SET().text, v = (t[LANG()] || t.en)[k]; return typeof v === 'function' ? v(...a) : v; }
// the exchanges: the next one's index lives in localStorage (it carries on across days and summers; ?fresh keeps it in memory)
const FLIRT_KEY = 'kaesseli.flirt', FL = { s: null, t: -1e9, q: [], n: 0, log: [] }, FLIRT_GAP = 1900; // ms of real time before the reply
function flirtState() {
  if (FL.s) return FL.s; let o = null;
  if (!Q.fresh) try { o = JSON.parse(localStorage.getItem(FLIRT_KEY)); } catch (e) { o = null; }
  FL.s = o && typeof o.i === 'number' ? { i: o.i | 0, met: !!o.met } : { i: 0, met: false }; return FL.s;
}
function flirtSave() { if (Q.fresh) return; try { localStorage.setItem(FLIRT_KEY, JSON.stringify(FL.s)); } catch (e) { } }
// only where both stand facing each other: the store on her day, Kilian at his crate spot (a phone keeps him on the alp on her days)
function flirtOn() {
  const sh = ladyShown(); if (!sh || !sh.live || S.view !== 'hut' || S.sliding || S.tut) return false;
  if (typeof attiHutOn !== 'function' || !attiHutOn()) return false; const p = attiHutSpot(); return !!(p && p.id === 'crate');
}
function flirtPlay() {
  const st = flirtState(), set = LADY_LINES(), k = ((st.i % set.length) + set.length) % set.length, ex = set[k];
  st.i = (k + 1) % set.length; st.met = true; flirtSave();
  FL.t = now; FL.n++; FL.log.push(k); FL.q = ex.map((ln, j) => ({ who: ln[0], en: ln[1], de: ln[2], at: now + 200 + j * FLIRT_GAP }));
  return k;
}
function flirtStep() {
  while (FL.q.length && now >= FL.q[0].at) {
    const ln = FL.q.shift(); if (!flirtOn()) { FL.q.length = 0; return; }
    const text = LANG() === 'de' ? ln.de : ln.en;
    if (ln.who === 'L') { LADY_S.line = [text]; LADY_S.lineT = now; }
    else { ATTI_S.where = 'hut'; ATTI_S.line = text; ATTI_S.lineT = now; ATTI_S.tipT = gnow; }
  }
}
// a tap on her or on him: the next exchange (a tap while the reply is still coming is only the hum)
function flirtTap() { au('sfx', 'attiHum'); if (FL.q.length) return true; flirtPlay(); return true; }
const LADY_S = { seed: null, said: 0, line: null, lineT: -1e9, shakeT: -1e9, leaveT: -1e9, seenT: -1e9, last: null, coins: [] };
function ladyReset() { if (LADY_S.seed === S.seed && LADY_S.st0 === (S.st && S.st.seed)) return; Object.assign(LADY_S, { seed: S.seed, st0: S.st && S.st.seed, said: 0, line: null, lineT: -1e9, shakeT: -1e9, leaveT: -1e9, seenT: -1e9, last: null, coins: [] }); }
// what stands at the stall now: the live stock, or (after close) her last stock while she walks off left
function ladyShown() {
  const st = S.st; if (!st || portrait) return null; ladyReset();
  if (st.lady && st.lady.stock) { LADY_S.last = { stock: st.lady.stock.map(x => Object.assign({}, x)), day: st.day }; LADY_S.seenT = gnow; return { stock: st.lady.stock, a: 1, dx: 0, live: true }; }
  const L0 = LADY_S.last; if (!L0 || L0.day !== st.day || S.phase === 'evening' || S.phase === 'night') return null;
  if (LADY_S.leaveT < LADY_S.seenT) return { stock: L0.stock, a: 1, dx: 0 }; // closed, her leaving not played yet
  const p = clamp((gnow - LADY_S.leaveT) / 900, 0, 1); if (p >= 1) return null;
  return { stock: L0.stock, a: 1 - p, dx: -p * 90, walk: true };
}
function ladySlotX(i, n) { const C = lay().crate, dx = C.w / Math.max(3, n || 3); return C.x - C.w / 2 + dx * (i + .5); }
const ladyTop = () => lay().crate.y - lay().crate.h;
const ladyScaleOf = sp => (sp === 'kanne' ? .8 : sp === 'eier' ? .62 : .72) * GK();
function ladyTargets() {
  const sh = ladyShown(); if (!sh || !sh.live || S.phase !== 'make' || S.view !== 'hut') return [];
  const C = lay().crate, n = sh.stock.length, dx = C.w / Math.max(3, n), top = ladyTop(), out = [];
  sh.stock.forEach((it, i) => { if (!it.sold) out.push({ id: 'lady-' + it.good, kind: 'lady', good: it.good, x: ladySlotX(i, n) - dx / 2, y: top - 78, w: dx, h: 78 + 56 }); });
  const P = lay().lady; out.push(Object.assign({ id: 'ladyfig', kind: 'ladyfig' }, ladyRect(P.x, P.y, LADY_SCALE.hut)));
  return out;
}
function ladySay(lines) { FL.q.length = 0; LADY_S.line = [].concat(lines); LADY_S.lineT = now + 200; if (ATTI_S.where === 'hut') ATTI_S.line = null; } // one voice at a time in the store
const LADY_GOOD = g => T('lg_' + g);
// arrival: once per market day, the first time the player is in the store
function updateLady() {
  flirtStep();
  const st = S.st; if (!st || !st.lady || S.tut) return;
  if (S.view === 'hut' && !S.sliding && S.phase === 'make' && LADY_S.said !== st.day && gnow > S.settleT) {
    LADY_S.said = st.day;
    // v8.3.3: with Kilian facing her, the next exchange plays once on arrival; her very first market day first says what she is for
    if (flirtOn() && flirtState().met) flirtPlay();
    else { const g = (st.lady.stock.find(x => !x.sold) || st.lady.stock[0] || {}).good; ladySay(g ? [LT('arrive'), LT('brought', LADY_GOOD(g))] : [LT('arrive')]); au('sfx', 'note'); flirtState().met = true; flirtSave(); }
  }
}
function ladyTap() { if (!ladyShown()) return false; if (flirtOn()) return flirtTap(); ladySay([LT('tap')]); au('sfx', 'attiHum'); return true; } // v8.3.3: her tap sounds like his
// tap a good in her crate: econ buyLady; the good flies to the wagon, a coin goes from the tin to her
function buyLady(good) {
  if (S.phase !== 'make' || S.busy || S.sliding || S.view !== 'hut') return false;
  const st = S.st, stock = st.lady && st.lady.stock, i = stock ? stock.findIndex(x => x.good === good && !x.sold) : -1; if (i < 0) return false;
  const r = apply({ t: 'buyLady', good });
  if (!r.ok) { if (/cash|money|geld/i.test(r.why || '') || st.cash < stock[i].price) { LADY_S.shakeT = gnow; ladySay([LT('nocash')]); } au('sfx', 'refuse'); return false; }
  for (const e of r.events) if (e.type === 'ladyBought') ladyEvent(e, i, stock.length); else unrendered(e);
  return true;
}
function ladyEvent(e, i, n) {
  const v = S.vis;
  if (e.type === 'ladyBought') {
    const x = ladySlotX(i, n), y = ladyTop() + 2, sp = goodSprite(e.good), si = Math.max(0, stackIndexOf(e.good));
    (v.wagonHide = v.wagonHide || new Set()).add(e.uid);
    whop(sp[0], sp[1], [x, y], stackPos(si), { s: .9, arc: 120, dur: 560 });
    sleep(560).then(() => { v.wagonHide && v.wagonHide.delete(e.uid); v.stackT[e.good] = gnow; v.wagonT = gnow; au('sfx', 'wagon'); });
    const tin = lay().tin; for (let c = 0; c < 2; c++) LADY_S.coins.push({ t: gnow + c * 110, x0: tin.x + tin.w / 2, y0: tin.y + 40, x1: lay().lady.x + 40, y1: lay().lady.y - 170 });
    for (let c = 0; c < 2; c++) sleep(c * 110).then(() => au('coin', c, 'round'));
    v.payLbl = { t: gnow, s: '-' + money(e.price) }; v.tinHop = gnow;
    ladySay([LT('thanks')]);
  } else if (e.type === 'ladyArrives') { LADY_S.said = 0; }
  else if (e.type === 'ladyLeaves') { LADY_S.leaveT = gnow; LADY_S.line = null; }
}
function drawLadyStore() {
  const sh = ladyShown(); if (!sh) return;
  const P = lay().lady, C = lay().crate, n = sh.stock.length, top = ladyTop();
  ctx.save(); ctx.globalAlpha *= sh.a; ctx.translate(sh.dx, 0);
  drawLadyCrate(ctx, C.x, C.y, 1, C.w, C.h);
  const k = (gnow - LADY_S.shakeT) / 700, rot = k >= 0 && k < 1 ? Math.sin(k * Math.PI * 6) * .035 * (1 - k) : 0;
  ctx.save(); ctx.translate(P.x, P.y - 250); ctx.rotate(rot); ctx.translate(-P.x, -(P.y - 250)); // she shakes her head (the figure sways from the neck)
  LADY_SET().draw(ctx, P.x, P.y, LADY_SCALE.hut, { facing: 1 }); // v8.3.3: the build's woman (KCFG.lady)
  ctx.restore();
  ctx.restore();
  ctx.save(); ctx.globalAlpha *= sh.a; ctx.translate(sh.dx, 0);
  sh.stock.forEach((it, i) => {
    const x = ladySlotX(i, n), sp = goodSprite(it.good);
    if (it.sold) { pline(ell(x, top + 1, 24, 6, 14).concat([[x + 24, top + 1]]), PAL.ink, 1.3, 8345 + i, 1, .35, [5, 5]); return; } // sold out: an empty spot, no tag
    A.drawSprite(ctx, sp[0], x, top + 2, { seed: 8340 + i, variant: sp[1], scale: ladyScaleOf(sp[0]) });
    priceTag(x, top + 6, it.price, 8350 + i * 5);
  });
  ctx.restore();
  // her coins: from the tin to her hand
  LADY_S.coins = LADY_S.coins.filter(c => gnow < c.t + 520);
  for (const c of LADY_S.coins) { const p = (gnow - c.t) / 520; if (p < 0) continue; const q = easeInOut(p), x = lerp(c.x0, c.x1, q), y = lerp(c.y0, c.y1, q) - Math.sin(p * Math.PI) * 60;
    ctx.fillStyle = PAL.blush; lumpy(ctx, ell(x, y, 10, 5, 12), 1260, .6); ctx.fill(); ctx.fillStyle = mix(PAL.blush, PAL.ink, .2); lumpy(ctx, ell(x, y + 2.5, 10, 2.5, 10), 1261, .4); ctx.fill(); }
}
// her line: an Ätti-style note beside her head, 4 s of real time (hut space)
function drawLadyNote() {
  if (!LADY_S.line || now - LADY_S.lineT >= 4000 || !ladyShown()) return;
  const P = lay().lady, lines = LADY_S.line, f = fHand(30), fl = flirtOn(), w = Math.min(fl ? 400 : 440, Math.max(...lines.map(l => measure(l, f))) + 36), h = 20 + lines.length * 34;
  // v8.3.3: facing Kilian, her note sits over her own head, on one row with his (left of x 540; his starts at 560)
  const x = fl ? clamp(P.x - w / 2 + 30, 20, 540 - w) : P.x + 52, y = fl ? 380 : P.y - 348;
  const fade = clamp((4000 - (now - LADY_S.lineT)) / 400, 0, 1), up = clamp((now - LADY_S.lineT) / 500, 0, 1);
  ctx.save(); ctx.globalAlpha *= fade;
  noteCard(x, y, w, h, 8370, -.01, PAL.paper);
  lines.forEach((ln, i) => txt(ln, x + w / 2, y + 40 + i * 34, fHand(fitFont(ln, fHand, 30, w - 24)), PAL.ink, { align: 'center', upto: clamp(up * lines.length - i, 0, 1) }));
  ctx.restore(); ctx.restore();
}
