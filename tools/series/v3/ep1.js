// «قهوة مرزوق» episode 1 (v3) scene script. setT(t) renders time t deterministically.
// Needs window.RIG (rig.js), window.WORLD (world.js), window.TL (timeline.json from prep.py). Exposes window.CUES (sfx cue list) and window.END.
const R = RIG, Wd = WORLD, TL = window.TL, kf = R.kf, ex = R.ex, E = R.ease, clamp = R.clamp, lerp = R.lerp;
const LN = id => TL.lines.find(l => l.id === id), WO = (id, k) => TL.words.find(w => w.line === id && w.k === k);
const ws = (id, k) => WO(id, k).s, we = (id, k) => WO(id, k).e;
const VEND = TL.voice_end, END = +(LN('l17').e + 1.6).toFixed(2); window.END = END;
const rnd = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const mk = '#FFD23F', ink = '#1B1A2E';
// ---------- scene boundaries ----------
const S = {
  mom: LN('l02').s - .12, open: LN('l04').s - .1, money: LN('l05').s - .02, lulu: LN('l06').s - .1, lesson: LN('l08').s - .12,
  bell: LN('l13').s - .1, bill: LN('l14').s - .14, back: ws('l14', 4) - .1, yamma: LN('l15').s - .04, cliff: LN('l16').s - .1, end: LN('l17').s - .08
};
const WHIP = .16; // half-length of a whip pan
// ---------- sfx cues (single source of truth with the visuals) ----------
const CUES = []; const cue = (t, f, db = -12) => CUES.push({ t: +t.toFixed(3), f, db });
const SF = 'assets/series/marzouq/sfx/', GS = 'assets/sfx/';
// ---------- helpers ----------
let t = 0, F = 0;
function talkOf(who) {
  const L = TL.lines.find(l => (l.who === who || (who === 'ghaida' && false)) && t >= l.s - .02 && t <= l.e + .03); if (!L) return 0;
  const f = Math.round(t * 30), e = TL.env, v = ((e[f - 1] || 0) + 2 * (e[f] || 0) + (e[f + 1] || 0)) / 4; return clamp((v - .1) / .7);
}
function blink(ph) { const p = 2.6 + (ph * 7 % 1.2), l = (t + ph * 1.7) % p; return l < .15 ? Math.sin(Math.PI * l / .15) : 0; }
const pulse = (t0, d = .35) => { const u = (t - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); };
const after = (t0, d = .3, e = 'out') => E[e]((t - t0) / d);
const toW = (p, q) => ({ x: p.x + (q.wx - 230) * p.k, y: p.y + (q.wy - 730) * p.k });
function shake(a, sp = 40) { return [Math.sin(t * sp) * a + Math.sin(t * sp * 1.7 + 1) * a * .5, Math.cos(t * sp * 1.3) * a * .6]; }
function confetti(t0, x, y, n = 46, spread = 520) {
  const u = t - t0; if (u < 0 || u > 2.2) return ''; let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rnd(i) - .5) * 2.4, v = 900 + rnd(i + 3) * 900, px = x + Math.cos(a) * v * u * .6, py = y + Math.sin(a) * v * u + 1300 * u * u * .9;
    const c = [mk, '#D63A3F', '#3E7CB1', '#137A52', '#FAFAF7'][i % 5], r = (u * 720 * (rnd(i + 5) - .5)) | 0;
    s += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="18" height="10" rx="3" fill="${c}" transform="rotate(${r} ${px.toFixed(1)} ${py.toFixed(1)})" opacity="${clamp(2.2 - u).toFixed(2)}"/>`;
  }
  return s;
}
function coinsJump(t0, x, y) {
  const u = t - t0; if (u < 0 || u > .9) return ''; let s = '';
  for (let i = 0; i < 5; i++) { const vx = (i - 2) * 110, vy = -520 - rnd(i + t0) * 200, px = x + vx * u, py = y + vy * u + 1500 * u * u; s += `<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${Math.abs(Math.cos(u * 14 + i)).toFixed(2)} 1)"><circle r="16" fill="#F5B400" stroke="#C98A00" stroke-width="4"/><text y="7" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="20" fill="#8A5A00">$</text></g>`; }
  return s;
}
function sparkles(x, y, r, n, ph = 0, a = 1) { let s = ''; for (let i = 0; i < n; i++) { const q = (t * 1.6 + i / n + ph) % 1, ang = i * 2.4 + ph; s += R.sparkle(x + Math.cos(ang) * r * (.5 + rnd(i) * .6), y + Math.sin(ang) * r * (.5 + rnd(i + 1) * .6), .5 + Math.sin(q * Math.PI) * .9, a * Math.sin(q * Math.PI)); } return s; }
function txt(x, y, s, size, fill, o = {}) { return `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="${size}" fill="${fill}" ${o.dir === 'ltr' ? 'direction="ltr"' : 'direction="rtl"'} ${o.extra || ''}>${s}</text>`; }
// chalk-write reveal: clip a text box from right to left (RTL) or left to right
let clipN = 0; const clipDefs = [];
function reveal(svg, x0, y0, w, h, u, rtl = true) {
  if (u <= 0) return ''; if (u >= 1) return svg; const id = 'c' + (clipN++); const ww = w * u;
  clipDefs.push(`<clipPath id="${id}"><rect x="${rtl ? x0 + w - ww : x0}" y="${y0}" width="${ww}" height="${h}"/></clipPath>`);
  return `<g clip-path="url(#${id})">${svg}</g>`;
}
const pop = (t0, d = .32) => E.back((t - t0) / d);
const popG = (svg, x, y, t0, d) => { const k = pop(t0, d); return k <= .001 ? '' : `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})">${svg}</g>`; };

// ================= MARZOUQ track (whole episode) =================
const HOLD = [15, -60], DOWN = [12, 4], CHEER = [150, 165], HEAD = [160, 213], THUMB = [40, 160, 1], CHIN = [20, 198], SHRUG = [35, 110];
const goldTop = (sh) => `<g transform="translate(230 505)">${R.gold(1.25, sh)}</g>`;
function marzouqPose() {
  const T = t; let p = { k: .9, flip: 0, breath: T * 2.3, blink: blink(.3), talk: talkOf('marzouq'), look: [0, 0], turn: 0, tilt: 0, la: DOWN, ra: DOWN, face: ex('happy'), sq: 0, jump: 0, lean: 0, droop: 0 };
  p.tilt = Math.sin(T * 1.3) * 1.5; p.lean = Math.sin(T * .9) * .8;
  if (T < S.mom) { // S1 hook: gold in front of half-open shutter
    Object.assign(p, { x: 760, y: 1340, la: HOLD, ra: HOLD, face: kf(T, [[0, ex('excited')], [1.0, ex('excited')], [1.5, ex('proud')], [2.6, ex('proud')], [3.1, ex('excited', { o: .2 })]]),
      look: kf(T, [[0, [0, 0]], [.9, [0, 0]], [1.2, [0, 1]], [2.3, [0, 1]], [2.6, [.2, -.2]]]), propTop: goldTop(T * .7), tilt: kf(T, [[0, -4], [1.2, 3], [2.5, -2], [3.4, 2]]) });
  } else if (T < S.open) { // S2 mother hands over the gold (l02) + promise (l03)
    const g = ws('l02', 5) + .1; // «الله يوفقك»: hand-over
    p.x = 560; p.y = 1340; p.turn = kf(T, [[S.mom, -.55], [LN('l03').s, -.55], [LN('l03').s + .4, -.15]]); p.look = kf(T, [[S.mom, [-1, -.3]], [g + .4, [-1, .3]], [g + 1.0, [-.6, -.1]], [LN('l03').s + .3, [0, 0]]]);
    p.la = kf(T, [[S.mom, DOWN], [g - .5, DOWN], [g, [32, 62]], [g + .55, [32, 62]], [g + 1.0, HOLD]]);
    p.ra = kf(T, [[S.mom, DOWN], [g + .55, DOWN], [g + 1.0, HOLD], [ws('l03', 4) - .1, HOLD], [ws('l03', 4) + .3, THUMB, 'back'], [ws('l03', 8) + .5, THUMB], [ws('l03', 8) + .9, [30, 150, 1]]]);
    p.face = kf(T, [[S.mom, ex('neutral', { s: .2, bt: .5 })], [g, ex('neutral', { s: .3, bt: .6 })], [g + .6, ex('happy')], [LN('l03').s, ex('proud')], [ws('l03', 4), ex('excited', { o: .1 })], [ws('l03', 8), ex('excited')], [ws('l03', 8) + .3, ex('happy')]]);
    p.tilt = kf(T, [[S.mom, -2], [ws('l03', 0), -2], [ws('l03', 1), 6], [ws('l03', 3), -3], [ws('l03', 8), 5]]) + Math.sin(T * 1.3) * 1.2;
    p.jump = pulse(ws('l03', 8), .4) * 26; p.sq = -pulse(ws('l03', 8), .4) * .08 + pulse(ws('l03', 8) + .35, .2) * .06;
  } else if (T < S.lulu) { // S3/S4 behind the counter
    Object.assign(p, { x: 740, y: 1340, k: .84 });
    const op = S.open + .55, j1 = ws('l05', 4) - .1, jz = j1 + .25; // anticipation dip before the jump
    p.la = kf(T, [[S.open, DOWN], [op, DOWN], [op + .4, CHEER, 'back'], [op + 1.1, CHEER], [op + 1.5, [20, -40]], [S.money, [20, -40]], [ws('l05', 0) + .5, [25, 60]], [j1 - .2, [25, 60]], [j1, [8, -10]], [jz, CHEER, 'back'], [S.lulu, CHEER]]);
    p.ra = kf(T, [[S.open, DOWN], [op, DOWN], [op + .4, CHEER, 'back'], [op + 1.1, CHEER], [op + 1.5, [70, 95]], [ws('l04', 4) - .3, [70, 95]], [ws('l04', 4), [80, 80]], [ws('l04', 6) - .3, [70, 95]], [ws('l04', 6), [80, 80]], [S.money, [40, 60]], [ws('l05', 0) + .5, [25, 60]], [j1 - .2, [25, 60]], [j1, [8, -10]], [jz, CHEER, 'back'], [S.lulu, CHEER]]);
    p.face = kf(T, [[S.open, ex('happy')], [op, ex('excited')], [op + 1.4, ex('happy')], [S.money, ex('excited', { o: .2 })], [ws('l05', 0) + .9, ex('excited', { o: .6 })], [j1, ex('happy')], [S.lulu, ex('excited')]]);
    p.look = kf(T, [[S.open, [0, 0]], [ws('l04', 4) - .2, [1, .6]], [ws('l04', 6) + .4, [1, .4]], [S.money, [0, -1]], [ws('l05', 1), [0, -1]], [ws('l05', 3), [0, 0]]]);
    // jump: dip (squash) -> up (stretch) -> land (squash) -> second hop that freezes when Lulu says «استنّى»
    const d = (T - j1); p.sq = kf(T, [[j1 - .25, 0], [j1, .14], [jz, -.12, 'out'], [jz + .4, 0], [jz + .55, .1], [jz + .75, 0]]);
    p.jump = kf(T, [[jz - .02, 0], [jz + .3, 150, 'out'], [jz + .55, 0, 'in'], [jz + .8, 0], [S.lulu, 90, 'out']]);
    p.droop = 0; p.tilt += kf(T, [[jz, 0], [jz + .3, -6], [jz + .6, 4], [jz + .9, 0]]);
  } else if (T < S.lesson) { // S5 Lulu: freeze mid-hop, land, turn; l07 shrug
    Object.assign(p, { x: 740, y: 1340, k: .84 });
    const fr = ws('l06', 0) + .05, land = ws('l06', 2) + .1;
    p.jump = kf(T, [[S.lulu, 90], [fr, 120, 'out'], [land - .25, 124], [land, 0, 'in'], [land + .3, 0]]) + (T < land - .25 ? Math.sin(T * 60) * 2 : 0);
    p.sq = kf(T, [[land - .05, -.05], [land + .05, .14], [land + .3, 0]]);
    p.la = kf(T, [[S.lulu, CHEER], [land - .1, CHEER], [land + .4, DOWN], [LN('l07').s - .2, DOWN], [LN('l07').s + .15, SHRUG, 'back'], [S.lesson, SHRUG]]);
    p.ra = kf(T, [[S.lulu, CHEER], [land - .1, CHEER], [land + .4, DOWN], [LN('l07').s - .2, DOWN], [LN('l07').s + .15, SHRUG, 'back'], [S.lesson, SHRUG]]);
    p.face = kf(T, [[S.lulu, ex('excited')], [fr, ex('shocked', { o: .3 })], [land + .2, ex('confused', { o: 0 })], [ws('l06', 5), ex('confused', { bt: .9 })], [LN('l07').s, ex('confused')]]);
    p.turn = kf(T, [[fr, 0], [fr + .4, .7]]); p.look = kf(T, [[fr, [0, 0]], [fr + .3, [1, 0]]]);
    p.tilt = kf(T, [[LN('l07').s, 0], [ws('l07', 1), 8], [S.lesson, 6]]);
  } else if (T < S.bill) { // S6 lesson (interior): reacting at the right of the board
    Object.assign(p, { x: 4900, y: 1730, k: .78, turn: -.6 });
    const b = (id, k) => ws(id, k);
    p.look = kf(T, [[S.lesson, [-1, -1]], [b('l09', 0), [-1, -.6]], [b('l10', 4), [-1, -.2]], [b('l11', 1), [-1, -.4]], [b('l12', 1), [-.6, 0]], [S.bell + .2, [1, -.5]]]);
    p.la = kf(T, [[S.lesson, SHRUG], [S.lesson + .5, DOWN], [b('l08', 3), DOWN], [b('l08', 3) + .4, CHIN], [b('l09', 0), CHIN], [b('l09', 0) + .3, DOWN], [b('l10', 4), DOWN], [b('l10', 4) + .3, [30, 175]], [b('l11', 0), [30, 175]], [b('l11', 0) + .4, DOWN]]);
    p.ra = kf(T, [[S.lesson, SHRUG], [S.lesson + .5, DOWN], [b('l12', 4) - .2, DOWN], [b('l12', 4) + .2, THUMB, 'back'], [S.bell, THUMB], [S.bell + .4, DOWN]]);
    p.face = kf(T, [[S.lesson, ex('confused')], [b('l08', 3), ex('think')], [b('l09', 10), ex('think')], [b('l09', 10) + .2, ex('excited')], [b('l10', 0), ex('excited', { o: .1 })], [b('l10', 4), ex('worried')], [b('l10', 8) + .2, ex('worried', { sw: .7 })], [b('l11', 1), ex('confused', { ew: .8 })], [b('l11', 6), ex('think')], [b('l12', 1), ex('proud')], [S.bell, ex('happy')], [ws('l13', 1), ex('shocked', { o: .1 })]]);
    const nods = [b('l09', 2), b('l09', 6), b('l09', 9), b('l09', 13), b('l12', 3)];
    p.tilt = nods.reduce((a, n) => a + pulse(n, .35) * 6, 0) + Math.sin(T * 1.1) * 1.5;
    p.jump = pulse(ws('l13', 1) + .02, .3) * 30; p.turn = kf(T, [[S.bell, -.6], [ws('l13', 1) + .1, .7]]);
    if (T > S.bell) { const wk0 = ws('l13', 2), wk1 = wk0 + .7; p.x = kf(T, [[wk0, 4900], [wk1, 4830]]); if (T > wk0 && T < wk1) p.walk = T * 12; p.look = kf(T, [[ws('l13', 1), [1, -.6]], [ws('l13', 2) + .4, [1, 1]]]); }
  } else if (T < S.cliff) { // S8 bill (exterior, evening) on the threshold
    Object.assign(p, { x: 980, y: 1340, k: .9 });
    const jaw = ws('l14', 4) + .05;
    p.la = kf(T, [[S.bill, HOLD], [S.yamma, HOLD], [S.yamma + .18, HEAD, 'back']]); p.ra = p.la;
    p.face = kf(T, [[S.bill, ex('confused', { o: 0 })], [ws('l14', 1), ex('confused', { ew: .9 })], [ws('l14', 2), ex('shocked', { o: .2 })], [jaw, ex('shocked')], [jaw + .4, ex('jaw')], [S.yamma, ex('jaw')], [S.yamma + .2, ex('shocked', { sw: 1, o: .5 })]]);
    p.look = kf(T, [[S.bill, [0, 1]], [jaw, [0, 1]], [jaw + .3, [0, 0]]]); p.droop = after(jaw, .6, 'io');
    const sh = T > jaw ? shake(T > S.yamma ? 4 : 2, 50) : [0, 0]; p.x += sh[0]; p.lean = T > jaw ? sh[1] : 0;
    p.sq = kf(T, [[jaw, 0], [jaw + .25, .07], [S.yamma, .07], [S.yamma + .2, -.06], [S.yamma + .5, 0]]);
  } else { // S10 cliffhanger: worried, hand on chin
    Object.assign(p, { x: 980, y: 1340, k: .9, droop: 1 });
    p.la = kf(T, [[S.cliff, HEAD], [S.cliff + .5, DOWN]]); p.ra = kf(T, [[S.cliff, HEAD], [S.cliff + .5, CHIN]]);
    p.face = kf(T, [[S.cliff, ex('shocked', { sw: 1 })], [S.cliff + .5, ex('worried', { sw: .6 })], [ws('l16', 8), ex('worried', { sw: 1, bt: 1 })]]);
    p.look = kf(T, [[S.cliff, [0, 0]], [S.cliff + .6, [-.8, -1]], [ws('l16', 10), [-.8, -1]], [ws('l16', 10) + .3, [0, 0]]]);
    p.tilt = kf(T, [[S.cliff, 0], [S.cliff + .8, -6]]);
  }
  return p;
}
// ================= LULU =================
function luluPose() {
  const T = t; const p = { k: .86, breath: T * 2.1 + 1, blink: blink(.8), talk: talkOf('lulu'), look: [-1, 0], turn: -.5, face: ex('smirk'), la: [18, -30], ra: DOWN, calc: 'L', tilt: Math.sin(T * 1.2 + 1) * 1.5 };
  if (T < S.lesson) {
    const a0 = S.lulu - .25, a1 = ws('l06', 2);
    p.x = kf(T, [[a0, 1560], [a1, 1200, 'out']]); p.y = 1340; p.walk = T < a1 ? (T - a0) * 13 : null;
    p.jump = T < a1 ? Math.abs(Math.sin((T - a0) * 13)) * 10 : 0;
    p.ra = kf(T, [[a0, DOWN], [ws('l06', 4) - .2, DOWN], [ws('l06', 4) + .1, [70, 150]], [ws('l06', 6) - .1, [70, 150]], [ws('l06', 6) + .2, [100, 130]], [LN('l07').s, [100, 130]], [LN('l07').s + .4, DOWN]]);
    p.face = kf(T, [[a0, ex('smirk')], [ws('l06', 6), ex('explain')], [LN('l07').s, ex('smirk')]]);
    p.tilt += kf(T, [[ws('l06', 4), 0], [ws('l06', 5), -6], [ws('l06', 7), 3]]);
    return p;
  }
  // lesson: left of the board, chalk in her right hand
  Object.assign(p, { x: 4140, y: 1730, k: .8, turn: .5, look: [1, -1], calc: kf(T, [[0, 0]]) ? null : null, chalk: 'R', calc2: null });
  p.calc = (T > ws('l09', 0) - .2 && T < ws('l09', 13)) ? 'L' : null;
  const b = (id, k) => ws(id, k);
  const POINT = [120, 140], POINTLOW = [95, 110], UP = [150, 175], OPEN = [60, 120];
  p.ra = kf(T, [[S.lesson, DOWN], [S.lesson + .4, POINT, 'back'], [b('l08', 2), POINT], [b('l08', 3), POINTLOW], [b('l08', 9) + .3, POINTLOW],
    [b('l09', 1), POINT], [b('l09', 7), POINT], [b('l09', 10), [130, 150]], [b('l09', 13), POINT], [b('l10', 4), POINTLOW], [b('l10', 6), POINT], [b('l10', 8), POINTLOW],
    [b('l11', 0), OPEN], [b('l11', 5), OPEN], [b('l11', 7), POINT], [b('l12', 0) - .1, POINT], [b('l12', 0) + .2, UP, 'back'], [b('l12', 1), UP], [b('l12', 3), POINT], [S.bell, POINT], [S.bell + .4, DOWN]]);
  p.la = kf(T, [[S.lesson, [18, -30]], [b('l09', 0) - .2, [18, -30]], [b('l09', 0) + .2, [30, -70]], [b('l09', 13), [30, -70]], [b('l09', 13) + .3, [12, 4]], [b('l11', 0), [12, 4]], [b('l11', 0) + .3, [40, 100]], [b('l11', 5), [40, 100]], [b('l11', 5) + .3, [12, 4]]]);
  p.face = kf(T, [[S.lesson, ex('explain')], [b('l10', 0), ex('explain', { s: .3 })], [b('l11', 5), ex('smirk')], [b('l12', 0), ex('explain')], [b('l12', 4), ex('smirk')], [S.bell, ex('smirk')], [ws('l13', 1), ex('shocked', { o: .3 })]]);
  p.look = kf(T, [[S.lesson, [1, -1]], [b('l08', 3), [1, 0]], [b('l09', 0), [1, -.5]], [b('l12', 0), [0, 0]], [ws('l13', 1), [1, -.6]]]);
  p.tilt += [b('l09', 9), b('l10', 4), b('l10', 6), b('l10', 8)].reduce((a, n) => a + pulse(n, .3) * 5, 0);
  return p;
}
// ================= customers (S3/S4) =================
const SALE = [ws('l04', 4) - .15, ws('l04', 6) - .1, LN('l05').s + .4]; // cup slides at these times
const LEAVE = SALE.map(s => s + .55);
const SLOTS = [[1210, 1340, .8], [1380, 1560, .84], [1540, 1600, .86], [1700, 1640, .88], [1900, 1640, .88]];
function customers() {
  const T = t; if (T < S.open || T > S.lulu + .3) return { back: '', front: '' }; let back = '', front = '';
  const enter = ws('l04', 2) - .2;
  for (let i = 3; i >= 0; i--) {
    let left = LEAVE.filter(l => l < T).length, rank = i - left, x, y, k, walk = null, cup = '', p = {};
    if (T < enter) { const s = SLOTS[Math.min(i + 1, 4)]; [x, y, k] = [s[0] + 500, s[1], s[2]]; }
    else if (rank >= 0) {
      const lastMove = Math.max(enter, ...LEAVE.filter(l => l < T)), u = E.io((T - lastMove) / .55), prevRank = (T - enter < .9 && lastMove === enter) ? null : rank + 1;
      const s1 = SLOTS[Math.min(rank, 4)], s0 = prevRank == null ? [SLOTS[Math.min(i, 4)][0] + 500, SLOTS[Math.min(i, 4)][1], SLOTS[Math.min(i, 4)][2]] : SLOTS[Math.min(prevRank, 4)];
      const uu = prevRank == null ? E.out((T - enter) / .9) : u;
      x = lerp(s0[0], s1[0], uu); y = lerp(s0[1], s1[1], uu); k = lerp(s0[2], s1[2], uu); if (uu < 1) walk = T * 13 + i;
    } else { // leaving with the cup: down the steps, out to the left
      const u = clamp((T - LEAVE[i]) / 1.3); if (u >= 1) continue; x = lerp(1210, 360, E.in(u)); y = lerp(1340, 1680, E.out(u * 1.6)); k = lerp(.8, .95, u); walk = T * 13;
      cup = 1;
    }
    const sale = SALE[i] || 99, hasCup = T > sale + .42 || cup;
    p = { x, y, k, walk, breath: T * 2 + i, smile: .9, ra: hasCup ? [25, -40] : (rank === 0 ? [30, 60] : [8, 4]), la: rank > 0 && i === 2 ? [20, 150] : [8, 4], jump: walk != null ? Math.abs(Math.sin(walk)) * 8 : 0 };
    let svg = R.person(i, p);
    if (hasCup) { const q = R.armPts(300, 400, 1, p.ra[0], p.ra[1]); const w = { x: x + (q.wx - 230) * k, y: y - (p.jump || 0) + (q.wy - 730) * k }; svg += R.fenjan(w.x, w.y - 18, .9, 1, T + i); }
    if (y > 1500) front += svg; else back += svg;
  }
  return { back, front };
}
// cups sliding on the counter
function cupsOnCounter() {
  let s = ''; SALE.forEach((t0, i) => { const u = (t - t0) / .42; if (u < -.6 || u >= 1) return; const x = u < 0 ? 760 : lerp(760, 1090, E.out(u)); const a = u < 0 ? E.out((u + .6) / .3) : 1; s += `<g opacity="${a.toFixed(2)}">${R.fenjan(x, 1146, 1, 1, t + i)}${u > 0 && u < .9 ? `<path d="M${x - 50} 1120 h-${60 * (1 - u)} M${x - 50} 1136 h-${90 * (1 - u)}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>` : ''}</g>`; }); return s;
}
// ================= BILL paper =================
const BILL0 = S.bill + .05, FALL = ws('l14', 1), RUN0 = FALL + .55, RUN1 = ws('l14', 3) + .75;
const EDGE = () => kf(t, [[RUN0, 1060], [RUN1, 3420, 'io']]);
const COSTS = [['إيجار', '-900$'], ['كهربا', '-180$'], ['بنّ', '-250$'], ['رواتب', '-600$'], ['ماي', '-40$'], ['صيانة', '-120$'], ['ضريبة', '-90$'], ['إنترنت', '-30$']];
function billPaper(pose) {
  if (t < BILL0) return { back: '', front: '' };
  const hx = pose.x, hy = pose.y + (505 - 730) * pose.k; // between his hands
  const open = after(BILL0, .35);
  let front = `<g transform="translate(${hx} ${hy})"><rect x="${-70}" y="-16" width="140" height="30" rx="8" fill="#FAFAF7" stroke="#D8D2C2" stroke-width="3" transform="scale(${(.4 + .6 * open).toFixed(2)} 1)"/></g>`;
  if (t < FALL - .1) { // envelope opening
    const a = 1 - after(FALL - .4, .3); front += `<g opacity="${a.toFixed(2)}" transform="translate(${hx} ${hy - 30})"><rect x="-80" y="-50" width="160" height="100" rx="8" fill="#F3E3C3" stroke="#C9B48A" stroke-width="4"/><path d="M-80 -50 L0 ${10 - 70 * open} L80 -50" fill="#E7D2A4" stroke="#C9B48A" stroke-width="4"/></g>`;
    return { back: '', front };
  }
  // the hanging part: from hands down to the threshold, down the 3 steps, then along the sidewalk to EDGE
  const fall = E.in((t - FALL + .1) / .45), endY = lerp(hy, 1338, fall);
  let back = '', d = `M${hx - 60} ${hy} L${hx - 60} ${endY}`;
  const flutter = Math.sin(t * 18) * 6;
  front += `<path d="M${hx - 62} ${hy + 8} Q${hx - 62 + flutter} ${(hy + endY) / 2} ${hx - 62} ${endY} L${hx + 62} ${endY} Q${hx + 62 + flutter} ${(hy + endY) / 2} ${hx + 62} ${hy + 8}Z" fill="#FAFAF7" stroke="#D8D2C2" stroke-width="3"/>`;
  for (let i = 0; i < 6; i++) { const y = hy + 40 + i * 40; if (y < endY - 20) front += `<rect x="${hx - 48}" y="${y}" width="${54 + (i * 37) % 40}" height="9" rx="4" fill="#B8B1A2"/><rect x="${hx + 18}" y="${y}" width="30" height="9" rx="4" fill="#D63A3F"/>`; }
  if (t < RUN0 - .2) return { back, front };
  // on the steps and the sidewalk (drawn as a band lying on the ground)
  const edge = EDGE(), sy = 1338; let st = `M${hx - 62} ${sy}`;
  const stepPath = [[hx - 62, 1362], [hx - 40, 1362], [hx - 40, 1415], [hx - 18, 1415], [hx - 18, 1468], [hx + 4, 1468], [hx + 4, 1520]];
  // band polygon: top edge y 1560, bottom y 1640 along the sidewalk from hx to edge
  const steps = `<path d="M${hx - 62} 1338 L${hx + 62} 1338 L${hx + 70} 1362 L${hx + 92} 1415 L${hx + 114} 1468 L${hx + 136} 1520 L${hx + 160} 1600 L${hx - 20} 1600 L${hx - 30} 1520 L${hx - 40} 1468 L${hx - 50} 1415 L${hx - 58} 1362Z" fill="#F4F1E8" stroke="#D8D2C2" stroke-width="3"/>`;
  const runLen = Math.max(0, edge - (hx + 100));
  let band = `<path d="M${hx - 20} 1560 L${hx + 100 + runLen} 1560 L${hx + 100 + runLen} 1650 L${hx + 160} 1650 L${hx - 20} 1600Z" fill="#FAFAF7" stroke="#D8D2C2" stroke-width="3"/>`;
  // cost lines on the band (flash as they get revealed)
  COSTS.forEach(([n, v], i) => {
    const cx = hx + 320 + i * 330; if (cx > hx + 100 + runLen - 60) return; const tr = kf(cx, [[1060, RUN0], [3420, RUN1]]); // time the edge passed this x
    const fl = pulse(tr + .05, .5);
    band += `<rect x="${cx - 135}" y="1572" width="270" height="66" rx="10" fill="#D63A3F" opacity="${(fl * .25).toFixed(2)}"/>` + txt(cx + 120, 1622, n, 42, ink, { a: 'end' }) + txt(cx - 125, 1622, v, 42, '#D63A3F', { a: 'start', dir: 'ltr' });
  });
  // the roll at the leading edge (rolling, shrinking)
  const rr = lerp(46, 26, clamp((edge - 1060) / 2360)), rot = edge * 1.6;
  band += `<g transform="translate(${hx + 100 + runLen} 1604) rotate(${rot.toFixed(0)})"><circle r="${rr.toFixed(1)}" fill="#FAFAF7" stroke="#D8D2C2" stroke-width="4"/><path d="M0 0 m-${(rr * .5).toFixed(1)} 0 a${(rr * .5).toFixed(1)} ${(rr * .5).toFixed(1)} 0 1 1 ${(rr * .5).toFixed(1)} ${(rr * .5).toFixed(1)}" stroke="#C9C1AE" stroke-width="4" fill="none"/></g>`;
  // final curl flutter when the roll stops
  if (t > RUN1) { const u = clamp((t - RUN1) / .8); band += `<path d="M${hx + 100 + runLen} 1560 q40 ${-60 * Math.sin(u * 9) * (1 - u)} 70 -10" stroke="#D8D2C2" stroke-width="4" fill="none"/>`; }
  back = steps + band;
  return { back, front };
}
// ================= CAMERA =================
function camera() {
  const T = t; let c;
  if (T < S.mom) c = { x: 760, y: kf(T, [[0, 1010], [S.mom, 1000]]), z: kf(T, [[0, 1.22], [S.mom, 1.34, 'lin']]) };
  else if (T < S.open) c = { x: kf(T, [[S.mom, 430], [LN('l03').s, 470], [S.open, 520, 'lin']]), y: kf(T, [[S.mom, 1080], [S.open, 1060]]), z: kf(T, [[S.mom, 1.16], [ws('l02', 5), 1.22], [LN('l03').s, 1.26], [ws('l03', 8) - .05, 1.3], [ws('l03', 8) + .1, 1.42, 'out'], [ws('l03', 8) + .5, 1.32]]) };
  else if (T < S.money) c = { x: kf(T, [[S.open, 820], [ws('l04', 2), 900], [ws('l04', 4), 900], [S.money, 880]]), y: kf(T, [[S.open, 1060], [ws('l04', 4), 1100]]), z: kf(T, [[S.open, 1.0], [S.open + .9, 1.0], [ws('l04', 4), 1.06], [S.money, 1.1, 'lin']]) };
  else if (T < S.lulu) { const p = ws('l05', 0) + .9; c = { x: kf(T, [[S.money, 880], [S.money + .6, 760]]), y: kf(T, [[S.money, 1100], [S.money + .6, 1040], [S.lulu, 1040]]), z: kf(T, [[S.money, 1.1], [p - .05, 1.18], [p + .08, 1.32, 'out'], [p + .5, 1.2], [S.lulu, 1.16]]) }; }
  else if (T < S.lesson) c = { x: kf(T, [[S.lulu, 760], [ws('l06', 2), 960], [S.lesson, 980]]), y: 1040, z: kf(T, [[S.lulu, 1.16], [ws('l06', 2), 1.04], [LN('l07').s, 1.06], [S.lesson, 1.12, 'lin']]) };
  else if (T < S.bell) {
    const b = (id, k) => ws(id, k);
    c = { x: kf(T, [[S.lesson, 4520], [b('l09', 1), 4520], [b('l09', 2), 4540], [b('l11', 0), 4520]]), y: kf(T, [[S.lesson, 1000], [b('l09', 0), 1000], [b('l09', 1), 920], [b('l10', 3), 920], [b('l10', 4), 960], [b('l11', 0), 960], [b('l11', 1), 1000], [b('l12', 0), 1000]]),
      z: kf(T, [[S.lesson, 1.0], [b('l08', 1), 1.03], [b('l09', 1), 1.03], [b('l09', 2), 1.1], [b('l09', 10) - .05, 1.12], [b('l09', 10) + .08, 1.22, 'out'], [b('l09', 10) + .5, 1.12], [b('l10', 3), 1.1], [b('l10', 4), 1.06], [b('l11', 1), 1.02], [b('l12', 0), 1.02], [S.bell, 1.06, 'lin']]) };
  }
  else if (T < S.bill) c = { x: kf(T, [[S.bell, 4520], [ws('l13', 1) - .1, 4860]]), y: kf(T, [[S.bell, 1000], [ws('l13', 2) + .4, 1200], [S.bill, 1360]]), z: kf(T, [[S.bell, 1.06], [ws('l13', 1) - .1, 1.14], [ws('l13', 2) + .4, 1.2], [S.bill, 1.6, 'in']]) };
  else if (T < S.back) { const e = EDGE(); c = { x: kf(T, [[S.bill, 980], [RUN0, 1000], [RUN0 + .3, Math.max(1000, e - 280)]]), y: kf(T, [[S.bill, 1060], [FALL, 1060], [RUN0, 1160]]), z: kf(T, [[S.bill, 1.25], [FALL, 1.2], [RUN0, 1.05]]) }; if (T > RUN0 + .3) c.x = Math.max(1000, e - 280); }
  else if (T < S.cliff) { const pz = ws('l14', 5); c = { x: 980, y: kf(T, [[S.back, 1040], [S.yamma, 1000], [S.yamma + .3, 900]]), z: kf(T, [[S.back, 1.2], [pz - .05, 1.24], [pz + .1, 1.38, 'out'], [S.yamma - .05, 1.32], [S.yamma + .1, 1.55, 'out'], [S.cliff, 1.45]]) }; }
  else c = { x: kf(T, [[S.cliff, 980], [S.cliff + .8, 900]]), y: kf(T, [[S.cliff, 900], [S.cliff + .8, 920]]), z: kf(T, [[S.cliff, 1.45], [S.cliff + .8, 1.25], [ws('l16', 10), 1.42, 'lin']]) };
  // handheld drift always; more on drama
  const drama = (T > S.back && T < S.end) ? 2.2 : 1; c.x += Math.sin(T * .7) * 4 * drama; c.y += Math.cos(T * .53) * 3 * drama; c.r = Math.sin(T * .4) * .25 * drama;
  if (T > S.yamma && T < S.yamma + .6) { const s = shake(14 * (1 - (T - S.yamma) / .6), 45); c.x += s[0]; c.y += s[1]; }
  // whip pans: blur + offset around scene cuts
  let blur = 0;
  for (const [b, dir] of [[S.mom, -1], [S.open, 1], [S.lesson, 1], [S.bill, -1], [S.back, -1]]) {
    const d = T - b; if (Math.abs(d) < WHIP) { const u = 1 - Math.abs(d) / WHIP; blur = Math.max(blur, u * 26); c.x += dir * Math.sign(d || 1) * (d < 0 ? -1 : 1) * 0 + (d < 0 ? dir * 520 * E.in(1 - Math.abs(d) / WHIP) : -dir * 520 * E.in(1 - d / WHIP)); }
  }
  c.blur = blur; return c;
}
// ================= captions =================
const CAPS = []; (function () {
  let cur = null; TL.words.forEach(w => { if (!cur || cur.line !== w.line || cur.words.length >= 3 || /[،.!؟]/.test(cur.words[cur.words.length - 1].punct)) { cur = { line: w.line, words: [] }; CAPS.push(cur); } cur.words.push(w); });
  CAPS.forEach((c, i) => { c.s = c.words[0].s - .04; const n = CAPS[i + 1]; const le = LN(c.line).e; c.e = n && n.line === c.line ? n.words[0].s - .04 : Math.min(le + .35, n ? n.words[0].s - .06 : 1e9); });
})();
function captionHTML() {
  const c = CAPS.find(c => t >= c.s && t < c.e); if (!c || t > S.end - .1 && false) return '';
  const u = E.back((t - c.s) / .18), who = { marzouq: 'mz', lulu: 'lu', mother: 'mo', narrator: 'na' }[c.words[0].who];
  return `<div class="cap ${who}${t > RUN0 - .1 && t < S.back ? ' top' : ''}"><div class="g" style="transform:scale(${(.85 + .15 * u).toFixed(3)})">${c.words.map(w => `<span class="w${t >= w.s - .02 && t < w.e + .1 ? ' on' : ''}">${w.w}</span>`).join('')}</div></div>`;
}
// ================= render =================
const EXT = Wd.exterior(), INT = Wd.interior();
let built = false;
function build() {
  document.getElementById('ext').innerHTML = EXT; document.getElementById('int').innerHTML = INT; built = true;
}
function setT(tt) {
  if (!built) build(); t = tt; F = Math.round(t * 30); clipN = 0; clipDefs.length = 0;
  const T = t, cam = camera(); const interior = T >= S.lesson && T < S.bill; let ov = '', dyn = '', top = '';
  document.getElementById('ext').style.display = interior ? 'none' : ''; document.getElementById('int').style.display = interior ? '' : 'none';
  const evening = T >= S.bill ? 1 : 0, sunset = clamp((T - S.open) / 30);
  const mz = marzouqPose(); const mzSvg = R.marzouq(mz);
  if (!interior) {
    // shutter: half open in hook/mother, rolls up on l04, half down at evening
    const up = T < S.open ? .42 : T < S.bill ? E.out((T - S.open - .1) / .7) : .55, blurSh = T > S.open && T < S.open + .7 ? 1 - Math.abs((T - S.open - .45) / .35) : 0;
    const glow = T < S.open + .6 ? .15 : T < S.bill ? lerp(.3, .9, E.out((T - S.open - .6) / .4)) : 1;
    dyn += Wd.lights(glow, T);
    dyn += Wd.shutter(up, blurSh);
    if (T >= S.bill) dyn += Wd.counter(0);
    // sign lights up on «أول يوم»
    const sg = pulse(S.open + .7, .6); if (sg > 0) dyn += `<rect x="440" y="530" width="680" height="160" rx="24" fill="${mk}" opacity="${(sg * .35).toFixed(2)}"/>`;
    // mother in the doorway (S2)
    let goldW = null;
    if (T >= S.mom - .2 && T < S.open) {
      const g = ws('l02', 5) + .1;
      const mp = { x: 236, y: 1340, k: .86, breath: T * 1.8, lean: kf(T, [[S.mom, 0], [g, 4], [g + 1, 0]]), la: kf(T, [[S.mom, [22, 60]], [ws('l02', 1), [40, 70]], [g - .3, [40, 70]], [g + .3, [58, 78]], [g + .9, [58, 78]], [g + 1.5, [25, 150]]]), ra: kf(T, [[S.mom, [22, 60]], [ws('l02', 1), [40, 80]], [g - .3, [40, 80]], [g + .3, [58, 90]], [g + .9, [58, 90]], [g + 1.5, [22, 145]]]) };
      const M = R.mother(mp); dyn += M.svg;
      const mh = toW(mp, { wx: (M.la.wx + M.ra.wx) / 2, wy: (M.la.wy + M.ra.wy) / 2 - 20 });
      const hand = { x: mz.x + (-.5 * 0) - 160 * mz.k * 0, y: 0 };
      const mzh = { x: mz.x, y: mz.y + (505 - 730) * mz.k };
      const u = E.io((T - (g + .1)) / .7);
      if (u < 1) goldW = { x: lerp(mh.x, mzh.x - 150 * (1 - u) * 0, u), y: lerp(mh.y, mzh.y, u) - Math.sin(u * Math.PI) * 60, k: lerp(.86, .9, u) * 1.25 };
      if (u >= 1) mz.propTop = goldTop(T * .7);
    }
    if (T >= S.mom && T < S.open) dyn += R.marzouq(mz); else if (T >= S.open && T < S.lesson) { /* behind counter */ }
    else if (T < S.mom) dyn += mzSvg;
    // shutter + interior counter area
    if (T >= S.open && T < S.lesson) {
      const cs = customers();
      dyn += R.marzouq(mz);
      dyn += Wd.counter(Math.max(...SALE.map(s => pulse(s + .42, .5))));
      dyn += cupsOnCounter();
      SALE.forEach(s => dyn += coinsJump(s + .45, 990, 1100));
      dyn += cs.back;
      // Lulu
      if (T > S.lulu - .3) dyn += R.hassouba(luluPose());
      dyn += cs.front;
      // big money number (l05)
      if (T >= S.money - .1 && T < S.lulu + .4) {
        const u = E.out((T - LN('l05').s) / .95), n = Math.round(300 * u), a = clamp((S.lulu + .4 - T) / .3), k = 1 + pulse(LN('l05').s + .95, .3) * .25;
        ov += `<div class="num" style="opacity:${a.toFixed(2)};transform:scale(${(E.back((T - S.money) / .3) * k).toFixed(3)})">${n}$</div>`;
      }
      dyn += confetti(ws('l05', 4) + .15, 760, 880);
    }
    if (T < S.open && T >= S.mom) {
      // ×2 sticker
    }
    if (goldW) top += `<g transform="translate(${goldW.x.toFixed(1)} ${goldW.y.toFixed(1)})">${R.gold(goldW.k, T * .7)}</g>` + sparkles(goldW.x, goldW.y - 30, 110, 6, 0, 1);
    if (T < S.mom) top += sparkles(mz.x, mz.y + (480 - 730) * mz.k, 150, 7, 0, 1);
    if (T >= S.mom && T < S.open && mz.propTop) top += sparkles(mz.x, mz.y + (480 - 730) * mz.k, 120, 4, .3, .8);
    // the bill sequence
    if (T >= S.bill) {
      // cat on the old building step (jumps when the roll arrives), motorbike passing
      const catUp = pulse(kf(3000, [[1060, RUN0], [3420, RUN1]]) - .1, .5) * 120; dyn += Wd.cat(3010, 1520, .9, T * 3, catUp);
      const mb = clamp((T - (FALL + .2)) / 2.4); if (mb > 0 && mb < 1) top += Wd.motorbike(lerp(3700, 1200, mb), 1840, .95, T);
      const bp = billPaper(mz); dyn += bp.back + R.marzouq(mz) + bp.front;
    } else if (T >= S.lesson) { }
    // thought bubble (cliffhanger)
    if (T >= S.cliff) {
      const a = E.back((T - (S.cliff + .5)) / .4), bx = 700, by = 640, gU = E.io((T - ws('l16', 7)) / .4);
      if (a > 0) top += `<g transform="translate(${bx} ${by}) scale(${a.toFixed(3)})"><circle cx="190" cy="250" r="16" fill="#FAFAF7" stroke="${ink}" stroke-width="5"/><circle cx="150" cy="200" r="24" fill="#FAFAF7" stroke="${ink}" stroke-width="5"/>
        <ellipse cx="0" cy="40" rx="190" ry="140" fill="#FAFAF7" stroke="${ink}" stroke-width="7"/>
        <g opacity="${(1 - gU).toFixed(2)}">${txt(0, 70, '300$', 96, '#137A52', { dir: 'ltr' })}${txt(0, 130, '−  ؟؟؟', 52, '#D63A3F', { dir: 'ltr' })}</g>
        <g opacity="${gU.toFixed(2)}" transform="translate(0 70)">${R.gold(1.1, T * .5)}${sparkles(0, -30, 90, 4, .2, gU)}</g></g>`;
    }
    // evening tint handled in overlay div
  } else {
    // ===== interior: lesson + bell =====
    dyn += board();
    dyn += R.hassouba(luluPose());
    dyn += R.marzouq(mz);
    const bang = T > ws('l13', 1) - .05 ? Math.sin((T - ws('l13', 1)) * 40) * 24 * clamp(1 - (T - ws('l13', 1)) / 1.1) : 0;
    dyn += Wd.bell(5137, 500, bang);
    if (Math.abs(bang) > 2) dyn += `<path d="M5080 520 q-20 20 0 40 M5060 510 q-30 30 0 60 M5194 520 q20 20 0 40 M5214 510 q30 30 0 60" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    // envelope slides under the door
    const eu = E.out((T - (ws('l13', 2) + .25)) / .6); if (eu > 0) dyn += `<g transform="translate(${lerp(5150, 4990, eu)} ${1700}) rotate(${lerp(-4, 6, eu)})"><ellipse cx="0" cy="14" rx="110" ry="12" fill="#000" opacity=".2"/><g transform="scale(1 ${lerp(.4, 1, eu)})"><rect x="-100" y="-40" width="200" height="56" rx="6" fill="#FAFAF7" stroke="${ink}" stroke-width="5"/><path d="M-100 -40 L0 0 L100 -40" fill="none" stroke="${ink}" stroke-width="4"/><circle cx="64" cy="-6" r="14" fill="#D63A3F"/></g></g>`;
  }
  // stamp card (l12) + freeze «يُتبع»
  if (T >= ws('l12', 1) - .05 && T < S.bell + .3) {
    const u = (T - (ws('l12', 1) - .05)) / .28, k = u < 1 ? lerp(2.2, 1, E.in(u)) : 1 + pulse(ws('l12', 1) + .23, .25) * -.04, a = clamp((S.bell + .3 - T) / .3) * clamp(u * 3);
    const hl = E.out((T - ws('l12', 3)) / .5), x = E.out((T - ws('l12', 4)) / .3);
    ov += `<div class="rule" style="opacity:${a.toFixed(2)};transform:translate(-50%,0) rotate(-3deg) scale(${k.toFixed(3)})"><div class="rh">قاعدة مرزوق</div><div class="rb"><span class="hl" style="--p:${hl.toFixed(3)}">الإيراد</span> <span class="ms" style="--x:${x.toFixed(3)}">مش ربح</span></div><div class="rf">احكيلي بزنس · الحلقة 1</div></div>`;
  }
  if (T >= ws('l16', 10) - .05 && T < S.end + .2) { const u = E.back((T - ws('l16', 10) + .05) / .35); ov += `<div class="tbc" style="transform:translate(-50%,0) rotate(-6deg) scale(${u.toFixed(3)})">يُتبع…</div>`; }
  // hook card (frame 0)
  if (T < S.mom + .1) { const out = E.in((T - (S.mom - .35)) / .4); ov += `<div class="hook" style="transform:translateY(${(-out * 620).toFixed(1)}px) rotate(-2deg)"><span class="hl" style="--p:1">باع ذهب إمّه…</span><br>ليفتح قهوة؟</div>`; }
  // ×2 sticker (l03 «دبل»)
  if (T > ws('l03', 8) - .05 && T < S.open) ov += `<div class="x2" style="direction:ltr;transform:scale(${E.back((T - ws('l03', 8) + .05) / .3).toFixed(3)}) rotate(-10deg)">×2</div>`;
  // end card (iris in)
  if (T >= S.end - .05) {
    const u = E.io((T - S.end + .05) / .5), r = lerp(0, 1500, u);
    const ap = { x: 540, y: 1560, k: .72, breath: T * 2.3, blink: blink(.2), face: ex('happy'), la: [12, 4], ra: kf(T, [[S.end, [12, 4]], [S.end + .4, [150, 170], 'back']]), tilt: Math.sin(T * 3) * 4, talk: 0, propR: (q) => `<g transform="translate(${q.wx} ${q.wy - 70}) rotate(${Math.sin(T * 3) * 6})"><rect x="-70" y="-70" width="140" height="140" rx="30" fill="${ink}"/><image href="${window.LOGO2}" x="-56" y="-56" width="112" height="112"/></g>` };
    ap.ra = kf(T, [[S.end, [12, 4]], [S.end + .5, [150, 170], 'back']]); if (T > S.end + .5) ap.ra = [150 + Math.sin((T - S.end - .5) * 5) * 14, 170 + Math.sin((T - S.end - .5) * 5) * 18];
    ov += `<div class="endc" style="clip-path:circle(${r.toFixed(0)}px at 540px 1000px)"><div class="e0"><img src="${window.LOGO}" width="150"></div><div class="e1">قهوة مرزوق</div><div class="e2">الحلقة 1</div><div class="e3">احكيلي بزنس</div><div class="e4">الحلقة الجاية: شو بيضل من الـ300$؟</div>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">${R.marzouq(ap)}</svg></div>`;
  }
  ov += captionHTML();
  // compose
  const camT = `translate(540 960) scale(${cam.z.toFixed(4)}) rotate(${cam.r.toFixed(3)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`;
  document.getElementById('cam').setAttribute('transform', camT);
  document.getElementById('dyn').innerHTML = `<defs>${clipDefs.join('')}</defs>` + dyn + top;
  document.getElementById('svgroot').style.filter = cam.blur > .5 ? `blur(${(cam.blur * .5).toFixed(1)}px)` : (T >= ws('l16', 10) - .05 && T < S.end ? 'saturate(.35) contrast(1.05)' : 'none');
  document.getElementById('tint').style.opacity = evening && T < S.end ? (.42).toFixed(2) : (T > S.open ? (sunset * .12).toFixed(3) : 0);
  document.getElementById('tint').style.background = evening ? '#5A5BA0' : '#FF9A3C';
  document.getElementById('ov').innerHTML = ov;
}
// ================= chalkboard lesson =================
function board() {
  const T = t, b = (id, k) => ws(id, k); let s = '';
  const wipe = E.io((T - (b('l11', 0) - .1)) / .5); // eraser wipe before the companies part
  const A = 1 - (T > b('l11', 0) - .1 ? clamp(wipe * 1.4) : 0);
  let g = '';
  // title
  const ti = E.out((T - (b('l08', 0) - .05)) / .6);
  g += `<rect x="${4600 + 300 * (1 - E.out((T - b('l08', 0) - .45) / .4))}" y="372" width="${300 * E.out((T - b('l08', 0) - .45) / .4)}" height="86" rx="12" fill="${mk}" opacity="${T > b('l08', 0) + .45 ? .95 : 0}"/>`;
  g += reveal(txt(4750, 445, 'الإيراد', 96, T > b('l08', 0) + .5 ? ink : '#FAFAF7'), 4590, 350, 330, 120, ti);
  g += popG(txt(4420, 440, 'Revenue', 72, mk, { dir: 'ltr', extra: 'font-style="normal"' }), 4420, 420, b('l08', 1) - .05, .35);
  // definition, word by word
  const du = clamp((T - b('l08', 3) + .05) / (we('l08', 9) - b('l08', 3)));
  g += reveal(txt(4500, 545, 'كل المصاري اللي دخلت عالصندوق من البيع', 50, '#FAFAF7'), 4080, 490, 840, 80, du);
  // formula (RTL): [☕ 100] [×] [3$] [=] [300$] ; then «= الإيراد»
  const cupI = (cx, cy) => R.fenjan(cx, cy, 1.1, 0, T);
  const part = (svg, cx, cy, t0) => popG(svg, cx, cy, t0, .3);
  const hit = (t0) => 1 + pulse(t0, .3) * .25;
  const pulseG = (svg, cx, cy, t0) => { const k = hit(t0); return k === 1 ? svg : `<g transform="translate(${cx} ${cy}) scale(${k.toFixed(3)}) translate(${-cx} ${-cy})">${svg}</g>`; };
  g += part(pulseG(txt(4775, 690, '100', 92, '#FAFAF7', { dir: 'ltr' }) + cupI(4910, 694), 4840, 660, b('l09', 7)), 4840, 660, b('l09', 1) - .05);
  g += part(pulseG(txt(4672, 686, '×', 92, mk), 4672, 660, b('l09', 8)), 4672, 660, b('l09', 5) - .1);
  g += part(pulseG(txt(4570, 690, '3$', 92, '#FAFAF7', { dir: 'ltr' }), 4570, 660, b('l09', 9)), 4570, 660, b('l09', 5));
  g += part(txt(4460, 686, '=', 92, mk), 4460, 660, b('l09', 10) - .1);
  g += part(`<rect x="4210" y="606" width="200" height="104" rx="18" fill="#137A52"/>` + txt(4310, 690, '300$', 88, '#FAFAF7', { dir: 'ltr' }), 4310, 660, b('l09', 10));
  g += part(`<rect x="4360" y="730" width="290" height="90" rx="16" fill="${mk}"/>` + txt(4505, 800, '= الإيراد', 66, ink), 4505, 775, b('l09', 13) - .05);
  // costs not paid yet: three icons with «؟»
  const COST = [['الإيجار', 4, 4790, 'rent'], ['البنّ', 6, 4520, 'bean'], ['الكهربا', 8, 4250, 'bolt']];
  COST.forEach(([n, k, cx, ic]) => {
    let icon = ic === 'rent' ? `<path d="M${cx - 44} ${900} L${cx} ${862} L${cx + 44} ${900} V${950} H${cx - 44}Z" fill="#FAFAF7"/><rect x="${cx - 12}" y="918" width="24" height="32" fill="#22352D"/>`
      : ic === 'bean' ? `<ellipse cx="${cx}" cy="905" rx="30" ry="42" fill="#B97A4B" transform="rotate(25 ${cx} 905)"/><path d="M${cx - 8} 870 Q${cx + 14} 905 ${cx + 6} 942" stroke="#6B4433" stroke-width="6" fill="none"/>`
        : `<path d="M${cx + 8} 860 L${cx - 26} 912 L${cx - 2} 912 L${cx - 12} 952 L${cx + 26} 896 L${cx + 2} 896Z" fill="${mk}"/>`;
    icon += txt(cx + 54, 890, '؟', 64, '#FF6B6B') + txt(cx, 990, n, 38, '#FAFAF7');
    g += part(icon, cx, 920, b('l10', k) - .05);
  });
  // strike/fade old content and erase
  if (A < 1) g = `<g opacity="${A.toFixed(2)}">${g}</g>`;
  s += g;
  if (wipe > 0 && wipe < 1) { const ex_ = lerp(4960, 4040, wipe); s += `<g transform="translate(${ex_} ${620 + Math.sin(wipe * 20) * 120})"><rect x="-60" y="-34" width="120" height="68" rx="12" fill="#8A5A3B"/><rect x="-60" y="10" width="120" height="24" rx="8" fill="#5A7B9E"/></g>`; }
  // big companies (l11)
  if (T > b('l11', 1) - .2) {
    const tw = (cx, h, i) => { const u = E.out((T - (b('l11', 1) + i * .12)) / .45), hh = h * u; let w = `<rect x="${cx - 55}" y="${930 - hh}" width="110" height="${hh}" rx="6" fill="#FAFAF7" opacity=".9"/>`; for (let r = 0; r < hh / 40 - 1; r++) for (let c = 0; c < 3; c++) w += `<rect x="${cx - 40 + c * 30}" y="${930 - hh + 16 + r * 40}" width="18" height="22" rx="3" fill="${(r + c + i) % 3 ? '#22352D' : mk}"/>`; return w; };
    s += tw(4320, 300, 0) + tw(4500, 420, 1) + tw(4680, 340, 2);
    s += popG(txt(4500, 1000, 'شركات كبيرة', 48, '#FAFAF7'), 4500, 985, b('l11', 2));
    s += popG(`<rect x="4300" y="380" width="400" height="84" rx="16" fill="#137A52"/>` + txt(4500, 440, 'إيراد: مليارات $', 54, '#FAFAF7'), 4500, 420, b('l11', 4) - .05);
    s += popG(`<rect x="4720" y="${540}" width="200" height="84" rx="16" fill="${mk}"/>` + txt(4820, 600, 'وبيضل؟', 54, ink), 4820, 580, b('l11', 7) - .05);
    s += popG(txt(4220, 640, '؟', 150, '#FF6B6B'), 4220, 600, b('l11', 6));
  }
  return s;
}
// ================= sfx cues =================
(function () {
  const b = ws;
  cue(0.02, SF + 'twinkle.mp3', -13); cue(b('l01', 2), SF + 'twinkle.mp3', -14);
  cue(S.mom - .15, GS + 'whoosh-fast.mp3', -14); cue(S.mom + .3, SF + 'footsteps.mp3', -18);
  cue(b('l02', 5) + .1, SF + 'twinkle.mp3', -12); cue(b('l03', 4) + .1, GS + 'pop.mp3', -14); cue(b('l03', 8) - .05, SF + 'coins.mp3', -14); cue(b('l03', 8), GS + 'pop.mp3', -12);
  cue(S.open - .15, GS + 'whoosh-fast.mp3', -14); cue(S.open + .05, SF + 'shutter-roll.mp3', -11); cue(S.open + .7, GS + 'snap.mp3', -15);
  cue(b('l04', 2) - .2, SF + 'crowd-murmur.mp3', -20); cue(b('l04', 2) - .1, SF + 'footsteps.mp3', -18);
  SALE.forEach(s => { cue(s, SF + 'cup-clink.mp3', -13); cue(s + .42, SF + 'drawer.mp3', -14); cue(s + .5, SF + 'coins.mp3', -16); });
  cue(LN('l05').s, GS + 'counter-roll.mp3', -15); cue(LN('l05').s + .95, GS + 'hit.mp3', -15);
  cue(b('l05', 4) - .1, SF + 'boing.mp3', -17); cue(b('l05', 4) + .15, SF + 'cheer-pop.mp3', -12);
  cue(S.lulu - .2, SF + 'footsteps.mp3', -16); cue(b('l06', 0), SF + 'record-scratch.mp3', -16); cue(b('l06', 2) + .1, GS + 'pop.mp3', -17);
  cue(S.lesson - .15, GS + 'whoosh-fast.mp3', -14);
  cue(b('l08', 0) - .05, SF + 'chalk.mp3', -16); cue(b('l08', 1) - .05, GS + 'pop.mp3', -15); cue(b('l08', 3), SF + 'chalk.mp3', -19);
  [[1, -.05], [5, -.1], [5, 0], [10, -.1], [13, -.05]].forEach(([k, d]) => cue(b('l09', k) + d, GS + 'pop.mp3', -15)); cue(b('l09', 10), SF + 'coins.mp3', -14);
  [4, 6, 8].forEach(k => cue(b('l10', k) - .05, GS + 'tick.mp3', -13));
  cue(b('l11', 0) - .1, SF + 'paper-unroll.mp3', -24); cue(b('l11', 1), GS + 'riser-short.mp3', -18); cue(b('l11', 4), GS + 'pop.mp3', -15); cue(b('l11', 7), GS + 'pop.mp3', -15);
  cue(b('l12', 1) + .2, SF + 'stamp.mp3', -9); cue(b('l12', 4), GS + 'snap.mp3', -15);
  cue(b('l13', 1) - .03, SF + 'bell-shake.mp3', -10); cue(b('l13', 2) + .25, SF + 'envelope.mp3', -12);
  cue(S.bill - .15, GS + 'whoosh-fast.mp3', -14); cue(BILL0 + .05, SF + 'envelope.mp3', -14); cue(FALL - .1, SF + 'paper-unroll.mp3', -11); cue(RUN0 + .1, SF + 'paper-unroll.mp3', -12); cue(RUN0 + 1.5, SF + 'paper-unroll.mp3', -13);
  cue(FALL + .2, SF + 'motorbike.mp3', -17); cue(RUN1 - .15, SF + 'boing.mp3', -13);
  cue(S.back - .15, GS + 'whoosh-fast.mp3', -14); cue(b('l14', 5) + .05, GS + 'hit.mp3', -13); cue(b('l14', 6), SF + 'gulp.mp3', -14);
  cue(S.yamma - .02, GS + 'impact-boom.mp3', -15);
  cue(S.cliff + .55, GS + 'pop.mp3', -16); cue(b('l16', 7), SF + 'twinkle.mp3', -14); cue(b('l16', 10) - .05, SF + 'stamp.mp3', -11);
  cue(S.end - .05, GS + 'whoosh.mp3', -14); cue(S.end + .5, GS + 'pop.mp3', -14);
})();
window.CUES = CUES; window.S = S; window.setT = setT;
window.MUSIC = { // music plan (mood-following): [start, end, file, offset, gain] ; silence before the bill
  beds: [[0, S.lesson + .2, 'assets/music/upbeat-1.mp3', 0], [S.lesson - .2, LN('l12').e + .08, 'assets/music/curious-1.mp3', 4], [S.bill + .2, S.end, 'assets/music/tense-1.mp3', 0], [S.end - .1, END, 'assets/music/uplifting-1.mp3', 10]],
  stings: [[LN('l12').e + .02, 'assets/series/marzouq/sfx/record-scratch.mp3', -14], [S.yamma - .02, 'assets/series/marzouq/sfx/sting-tense.mp3', -10]]
};
