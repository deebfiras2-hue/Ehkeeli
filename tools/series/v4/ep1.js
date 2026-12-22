// «قهوة مرزوق» episode 1 (v4) scene script. setT(t) renders time t deterministically.
// Needs window.RIG (rig.js), window.WORLD (world.js), window.PROPS (props.js), window.TL (timeline.json from prep.py).
// Exposes window.CUES (sfx), window.MUSIC (mood plan), window.END and window.textBoxes() for the automated overlap check.
// Every text element on screen carries class "tx" + data-z (top|mid|bot) so render.js can verify the layout zones on every frame.
const R = RIG, Wd = WORLD, P = PROPS, TL = window.TL, kf = R.kf, E = R.ease, clamp = R.clamp, lerp = R.lerp;
const LN = id => TL.lines.find(l => l.id === id), WO = (id, k) => TL.words.find(w => w.line === id && w.k === k);
const ws = (id, k) => WO(id, k).s, we = (id, k) => WO(id, k).e;
const END = +(LN('l14').e + 0.75).toFixed(2); window.END = END;
const rnd = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const mk = '#FFD23F', ink = '#1B1A2E', red = '#D63A3F', green = '#137A52';
const X = (n, o) => Object.assign({ sk: 0, lid: 0, pop: 0, sw: 0 }, R.EX[n], o || {});
// ---------- beats (all derived from the voice timeline) ----------
const FL = ws('l01', 2) - .06;            // flash: mother hands over the gold
const WH = ws('l01', 4) - .1;             // whip to the café, shutter up
const COIN0 = ws('l01', 6) - .15, CH = ws('l01', 9) + .2; // coins stream; ka-ching (300$)
const FR = LN('l02').s - .02, UF = LN('l03').s;            // record-scratch freeze .. unfreeze
const HS_IN = LN('l04').s - .15;          // Hassouba walks in
const LIFT = LN('l05').s, KISS = ws('l05', 3) + .1, DOWN_ = LN('l05').e + .02;
const FLIP = ws('l06', 0) + .15, PUSH = ws('l06', 7) - .05;
const GR = [ // the money-jar gag: [item word, amount word, from, to]
  { a: ws('l07', 0), m: ws('l07', 1), v0: 300, v1: 150, name: 'الإيجار', amt: '-150$' },
  { a: ws('l07', 2), m: ws('l07', 3), v0: 150, v1: 50, name: 'البنّ', amt: '-100$' },
  { a: ws('l07', 4), m: ws('l07', 5), v0: 50, v1: 0, name: 'الكهربا', amt: '-50$' },
  { a: ws('l08', 0), m: ws('l08', 4), v0: 0, v1: -30, name: 'كاسات الشاي', amt: '-30$' }];
GR.forEach((g, i) => { g.t0 = g.a + .05; g.t1 = Math.min(g.m + .6, GR[i + 1] ? GR[i + 1].a - .03 : 1e9); });
const BACK2 = LN('l09').s - .2, BEAT = LN('l09').e, CLOSE = LN('l10').s - .08, WHIP11 = LN('l11').s - .08, SLAP = ws('l11', 1);
const RULE = LN('l12').s - .03, NIGHT = LN('l13').s - .22, ENDC = LN('l14').s - .08;
const S = { FL, WH, COIN0, CH, FR, UF, HS_IN, LIFT, KISS, FLIP, PUSH, BACK2, BEAT, CLOSE, WHIP11, SLAP, RULE, NIGHT, ENDC, GR: GR.map(g => [g.a, g.m]) };
// ---------- world layout ----------
const JX = 590, JB = 1142, JW = 340, JH = 360, JTOP = JB - JH, MOUTH = [JX, JTOP + 20];
const MZX = 900, HSX = 250, FLOOR = 1340;
// ---------- helpers ----------
let t = 0;
function talkOf(who) {
  const L = TL.lines.find(l => l.who === who && t >= l.s - .02 && t <= l.e + .03); if (!L) return 0;
  const f = Math.round(t * 30), e = TL.env, v = ((e[f - 1] || 0) + 2 * (e[f] || 0) + (e[f + 1] || 0)) / 4; return clamp((v - .1) / .7);
}
function blink(ph, T = t) { const p = 2.6 + (ph * 7 % 1.2), l = (T + ph * 1.7) % p; return l < .15 ? Math.sin(Math.PI * l / .15) : 0; }
const pulse = (t0, d = .35, T = t) => { const u = (T - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u); };
const after = (t0, d = .3, e = 'out', T = t) => E[e]((T - t0) / d);
function shake(a, sp = 40) { return [Math.sin(t * sp) * a + Math.sin(t * sp * 1.7 + 1) * a * .5, Math.cos(t * sp * 1.3) * a * .6]; }
const FROZEN = () => t >= FR && t < UF;
const tf = () => t < FR ? t : t < UF ? FR : t;                  // pose time (freezes during the record scratch)
const tc = () => t < FR ? t : t < UF ? FR : FR + (t - UF);      // continuous time for secondary motion after the freeze
function txt(x, y, s, size, fill, o = {}) { return `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="${size}" fill="${fill}" direction="${o.dir || 'rtl'}" ${o.extra || ''}>${s}</text>`; }
const TXG = (n, z, inner, extra = '') => `<g class="tx" data-n="${n}" data-z="${z}" ${extra}>${inner}</g>`;
// IK in box coords for a rigged character (shoulders follow the 3/4 body turn like the rig does)
function arms(p, L, Rt, sh = [138, 322], sy = 395, bendL, bendR) {
  const bt = p.bturn || 0, sc = 1 - .17 * Math.abs(bt), bx = bt * 16, shx = x => 230 + (x - 230) * sc + bx;
  const bl = bendL != null ? bendL : (L[1] < sy - 20 ? -1 : 1), br = bendR != null ? bendR : (Rt[1] < sy - 20 ? -1 : 1);
  p.la = R.ik(shx(sh[0]), sy, -1, L[0], L[1], bl); p.ra = R.ik(shx(sh[1]), sy, 1, Rt[0], Rt[1], br); return p;
}
const toBox = (p, wx, wy) => [(wx - p.x) / p.k + 230, (wy - (p.y - (p.jump || 0))) / p.k + 730];
const toW = (p, bx, by) => [p.x + (bx - 230) * p.k, p.y - (p.jump || 0) + (by - 730) * p.k];
const wrist = (p, side, sh = [138, 322], sy = 395) => { const bt = p.bturn || 0, sc = 1 - .17 * Math.abs(bt), a = side < 0 ? p.la : p.ra, q = R.armPts(230 + ((side < 0 ? sh[0] : sh[1]) - 230) * sc + bt * 16, sy, side, a[0], a[1], 86 * (a[3] || 1), 84 * (a[3] || 1)); return toW(p, q.wx, q.wy); };
let clipN = 0; const defs = [];
function clipCircle(svg, x, y, r) { const id = 'cc' + (clipN++); defs.push(`<clipPath id="${id}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/></clipPath>`); return `<g clip-path="url(#${id})">${svg}</g>`; }
function clipRect(svg, x, y, w, h) { const id = 'cr' + (clipN++); defs.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`); return `<g clip-path="url(#${id})">${svg}</g>`; }
function sparkles(x, y, r, n, ph = 0, a = 1) { let s = ''; for (let i = 0; i < n; i++) { const q = (t * 1.6 + i / n + ph) % 1, ang = i * 2.4 + ph; s += R.sparkle(x + Math.cos(ang) * r * (.5 + rnd(i) * .6), y + Math.sin(ang) * r * (.5 + rnd(i + 1) * .6), .5 + Math.sin(q * Math.PI) * .9, a * Math.sin(q * Math.PI)); } return s; }
function counterFront() { // the café counter (v4: the cash register is replaced by the money jar)
  let s = `<rect x="450" y="1150" width="660" height="190" fill="#B97A4B"/><rect x="440" y="1140" width="680" height="30" rx="6" fill="#E0A06A"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${470 + i * 108}" y="1190" width="92" height="130" rx="8" fill="${i % 2 ? '#2E6F8E' : '#FAFAF7'}" opacity=".9"/><path d="M${516 + i * 108} 1200 l30 55 l-30 55 l-30 -55Z" fill="${i % 2 ? '#FAFAF7' : '#2E6F8E'}" opacity=".85"/>`;
  return s;
}
// ---------- money value on the jar ----------
function jarValue() {
  const T = tf(); if (T < COIN0) return 0;
  if (T < GR[0].m) return Math.round(300 * E.io((T - COIN0) / (CH - COIN0)));
  let v = 300; for (const g of GR) if (T >= g.m) v = Math.round(lerp(g.v0, g.v1, E.out((T - g.m) / .45))); return v;
}

// ================= MARZOUQ =================
function marzouqPose() {
  const T = tf(); const p = { x: MZX, y: FLOOR, k: .9, breath: T * 2.3, blink: blink(.3, T), talk: talkOf('marzouq'), look: [0, 0], turn: 0, bturn: 0, tilt: Math.sin(T * 1.3) * 1.5, lean: Math.sin(T * .9) * .8, face: X('happy'), sq: 0, jump: 0, droop: 0 };
  const REST = { L: [118, 575], R: [342, 575] };
  if (T < FL) { // HOOK: beaming in front of his café, arms up, fan of dollars
    Object.assign(p, { x: 780, k: 1.0, face: X('excited', { o: .25 }), look: [0, -.3] });
    const b = Math.sin(T * 7) * 6; p.jump = Math.abs(Math.sin(T * 5.5)) * 14; p.sq = -Math.abs(Math.sin(T * 5.5)) * .03;
    arms(p, [70, 150 + b], [392, 140 - b]); p.propR = (q) => P.billFan(q.wx, q.wy - 10, 1.05, 1) + `<circle cx="${q.wx}" cy="${q.wy}" r="24" fill="${R.C.skin}"/>`;
    return p;
  }
  if (T < WH) { // FLASHBACK: the mother hands him her gold
    const g0 = FL + .2;
    Object.assign(p, { x: 480, k: .95, turn: -.6, bturn: -.55, look: [-1, .2], face: kf(T, [[FL, X('hopeful')], [g0 + .45, X('excited', { o: .2 })]]) });
    const tg = kf(T, [[FL, { L: [60, 520], R: [150, 520] }], [g0 + .45, { L: [150, 470], R: [250, 470] }]]); arms(p, tg.L, tg.R, undefined, undefined, 1, 1);
    p.jump = pulse(g0 + .45, .3) * 22;
    if (T > g0 + .45) p.propTop = `<g transform="translate(200 470)">${R.gold(1.15, T * .7)}</g>`;
    return p;
  }
  // behind the counter from here on
  if (T < UF) { // coins stream in; dip and jump at the ka-ching; FREEZE mid-air on the record scratch
    const j0 = CH + .05, j1 = j0 + .18;
    p.face = kf(T, [[WH, X('happy')], [COIN0, X('excited', { o: .2 })], [CH, X('excited', { o: .6 })]]);
    p.look = kf(T, [[WH, [0, 0]], [COIN0, [1, -.4]], [CH - .4, [-1, -.2]], [CH, [0, -.5]]]);
    const tg = kf(T, [[WH, REST], [WH + .3, { L: [60, 160], R: [400, 160] }, 'back'], [COIN0, { L: [60, 160], R: [400, 160] }], [COIN0 + .3, { L: [96, 420], R: [364, 420] }], [j0, { L: [96, 420], R: [364, 420] }], [j1, { L: [40, 120], R: [420, 120] }, 'back']]);
    arms(p, tg.L, tg.R);
    p.sq = kf(T, [[j0 - .2, 0], [j0, .16], [j1, -.14, 'out'], [FR, -.1]]);
    p.jump = kf(T, [[j0 + .02, 0], [FR, 190, 'out']]);
    p.tilt += kf(T, [[j0, 0], [FR, -5]]);
    return p;
  }
  // after the freeze: land, then hug the jar (l03)
  const land = UF + .22, hug = UF + .5;
  if (T < HS_IN + .9) {
    p.jump = kf(T, [[UF, 190], [land, 0, 'in']]); p.sq = kf(T, [[land - .04, -.06], [land + .06, .16], [land + .3, 0]]);
    const hx = kf(T, [[land, MZX], [hug, 872]]); p.x = hx; p.lean = kf(T, [[land, 0], [hug, -4]]); p.bturn = kf(T, [[land, 0], [hug, -.45]]); p.turn = kf(T, [[land, 0], [hug, -.5]]);
    p.face = kf(T, [[UF, X('excited')], [land + .1, X('excited', { o: .5 })], [hug, X('love')], [HS_IN + .2, X('love')], [HS_IN + .45, X('confused', { o: .1 })]]);
    p.look = kf(T, [[UF, [0, -.5]], [hug, [-1, .4]], [HS_IN + .3, [-1, .4]], [HS_IN + .5, [-1, 0]]]);
    const jl = toBox(p, JX - 110, JTOP + 70), jr = toBox(p, JX + 150, JTOP + 150);
    const tg = kf(T, [[UF, { L: [40, 120], R: [420, 120] }], [land + .1, { L: [40, 120], R: [420, 120] }], [hug, { L: jl, R: jr }]]); arms(p, tg.L, tg.R);
    p.tilt += kf(T, [[land, 0], [hug, -10]]) + (T > hug ? Math.sin(T * 6) * 2.5 : 0);
    p.hugHands = T > hug - .05;
    return p;
  }
  if (T < GR[0].a - .3) { // l04 .. l06: listens, cradles the jar like a baby (l05), proud on the definition
    p.x = kf(T, [[HS_IN + .9, 872], [HS_IN + 1.4, 870], [LIFT, 870], [LIFT + .35, 850]]); p.turn = kf(T, [[HS_IN + .9, -.6], [LIFT, -.6], [LIFT + .3, -.2], [DOWN_, -.2], [DOWN_ + .3, -.5]]);
    p.bturn = kf(T, [[HS_IN + .9, -.55], [HS_IN + 1.4, -.3], [LIFT, -.3], [LIFT + .3, -.5], [DOWN_ + .3, -.3]]);
    p.lean = kf(T, [[HS_IN + .9, -9], [HS_IN + 1.4, -2], [LIFT, -2], [LIFT + .3, -6]]) + (T > LIFT + .3 && T < DOWN_ ? Math.sin((T - LIFT) * 5) * 4 : 0);
    p.face = kf(T, [[HS_IN + .9, X('confused', { o: .1 })], [ws('l04', 5), X('confused', { bt: .9 })], [LIFT, X('love', { o: .1 })], [KISS - .15, X('love')], [KISS, X('love', { o: .18, mw: .32, s: .2 })], [KISS + .3, X('love')], [DOWN_ + .2, X('happy')], [FLIP + .2, X('confused', { ew: .7 })], [ws('l06', 3), X('think')], [ws('l06', 6), X('proud')], [PUSH, X('confused', { ew: .9 })]]);
    p.look = kf(T, [[HS_IN + .9, [-1, 0]], [LIFT, [-1, 0]], [LIFT + .3, [-1, .5]], [DOWN_, [-1, .5]], [DOWN_ + .3, [-1, 0]], [FLIP, [-1, .4]], [ws('l06', 2), [-1, 0]], [PUSH, [-.8, .4]]]);
    const J = jarXform();
    const jl = toBox(p, JX - 120 + J.dx, JB - 60 + J.dy), jr = toBox(p, JX + 155 + J.dx, JTOP + 140 + J.dy);
    const tg = kf(T, [[HS_IN + .9, { L: toBox(p, JX - 110, JTOP + 70), R: toBox(p, JX + 150, JTOP + 150) }], [HS_IN + 1.4, { L: [150, 600], R: [320, 600] }], [LIFT, { L: [150, 600], R: [320, 600] }], [LIFT + .3, { L: jl, R: jr }], [DOWN_, { L: jl, R: jr }], [DOWN_ + .3, { L: [150, 600], R: [320, 600] }], [ws('l06', 5), { L: [150, 600], R: [320, 600] }], [ws('l06', 6), { L: [150, 600], R: [270, 470] }], [PUSH, { L: [150, 600], R: [270, 470] }], [PUSH + .3, { L: [150, 600], R: [320, 600] }]]);
    arms(p, tg.L, tg.R); p.hugHands = T > LIFT + .2 && T < DOWN_ + .1;
    p.tilt += [ws('l06', 2), ws('l06', 5)].reduce((a, n) => a + pulse(n, .35, T) * 6, 0) + (T > LIFT + .3 && T < DOWN_ ? Math.sin((T - LIFT) * 5) * 3 : 0);
    if (T > KISS - .2 && T < KISS + .5) p.lean += -pulse(KISS - .2, .7, T) * 5;
    return p;
  }
  if (T < BACK2) { // THE JAR GAG: happy -> worried -> shocked -> eyes popping; he reaches out to stop each hand
    const g = GR; p.x = 880; p.turn = -.35; p.bturn = -.3;
    p.face = kf(T, [[g[0].a - .3, X('happy')], [g[0].m, X('happy', { s: .6 })], [g[0].m + .3, X('worried', { sw: .4 })], [g[1].m, X('worried', { sw: .5 })], [g[1].m + .25, X('shocked', { sw: .7 })], [g[2].m, X('shocked', { sw: .8 })], [g[2].m + .25, X('jaw', { sw: 1 })], [g[3].a + .6, X('jaw', { sw: .8 })], [g[3].m, X('jaw', { sw: 1 })], [g[3].m + .2, X('pop')]]);
    p.look = kf(T, [[g[0].a - .3, [-1, .3]], [g[0].a, [-1, -.6]], [g[0].m + .4, [-1, .5]], [g[1].a, [-1, .6]], [g[2].a, [-.5, -1]], [g[2].m + .3, [-1, .5]], [g[3].a, [-1, .7]], [g[3].m + .3, [-.3, 0]]]);
    const reachK = (i) => pulse(g[i].m - .15, .7, T);
    const out = toBox(p, JX + 120, JTOP + 120);
    const rk = Math.max(...[0, 1, 2, 3].map(reachK));
    const base = { L: [150, 600], R: [320, 600] }, hold = { L: [126, 470], R: [334, 470] };
    const tL = [lerp(150, out[0], rk), lerp(600, out[1], rk)];
    const tg = kf(T, [[g[0].a - .3, base], [g[1].m + .3, base], [g[1].m + .55, hold], [g[2].m + .2, hold], [g[2].m + .4, { L: [60, 180], R: [400, 180] }, 'back'], [g[3].a + .3, { L: [60, 180], R: [400, 180] }], [g[3].a + .7, hold]]);
    arms(p, rk > .05 ? tL : tg.L, tg.R);
    p.sq = [0, 1, 2, 3].reduce((a, i) => a + pulse(g[i].m + .02, .25, T) * .08, 0);
    p.jump = pulse(g[2].m + .02, .35, T) * 26 + pulse(g[3].m + .05, .4, T) * 34;
    p.zap = T > g[2].m - .05 && T < g[2].m + .7 ? 1 - (T - g[2].m + .05) / .75 : 0;
    p.droop = after(g[3].m + .2, .5, 'io', T);
    if (T > g[3].m) { const sh = shake(2.5, 50); p.x += sh[0]; }
    if (window.COVER) { arms(p, toBox(p, JX + 60, JTOP + 60), toBox(p, JX + 165, JTOP + 200)); p.hugHands = true; p.face = X('pop'); p.jump = 0; }
    return p;
  }
  if (T < WHIP11 + .1) { // l09 whisper (hopeful), the beat, l10 (off screen)
    p.x = 870; p.droop = 1;
    p.bturn = kf(T, [[BACK2, -.3], [BACK2 + .4, -.7]]); p.turn = kf(T, [[BACK2, -.35], [BACK2 + .4, -.8]]); p.lean = kf(T, [[BACK2, 0], [BACK2 + .4, -7]]);
    p.face = kf(T, [[BACK2, X('pop')], [BACK2 + .35, X('hopeful')], [BEAT + .2, X('hopeful', { s: .7 })], [CLOSE, X('hopeful', { s: .7 })], [CLOSE + .5, X('worried')]]);
    p.look = kf(T, [[BACK2, [0, 0]], [BACK2 + .4, [-1, -.2]], [BEAT + .05, [-1, -.2]], [BEAT + .15, [0, -1]], [BEAT + .3, [-.6, -.6]], [CLOSE, [-1, 0]]]);
    const tg = kf(T, [[BACK2, { L: [126, 470], R: [334, 470] }], [BACK2 + .4, { L: [162, 288], R: [330, 600] }]]); arms(p, tg.L, tg.R, undefined, undefined, 1); p.handTop = 'L';
    p.talk *= .6; // whisper
    return p;
  }
  if (T < NIGHT) { // l11 forehead slap + l12 (behind the rule card)
    p.x = 900; p.droop = 1; p.bturn = kf(T, [[WHIP11, -.4], [WHIP11 + .25, .2]]); p.turn = kf(T, [[WHIP11, -.5], [WHIP11 + .25, .15]]);
    const tg = kf(T, [[WHIP11, { L: [162, 288], R: [330, 600] }], [WHIP11 + .2, { L: [150, 600], R: [420, 250] }], [SLAP - .06, { L: [150, 600], R: [420, 250] }], [SLAP, { L: [150, 600], R: [250, 135] }, 'in'], [SLAP + .9, { L: [150, 600], R: [250, 135] }], [SLAP + 1.4, { L: [150, 600], R: [262, 200] }]]);
    arms(p, tg.L, tg.R); p.handTop = 'R';
    p.face = kf(T, [[WHIP11, X('worried')], [SLAP - .05, X('worried', { o: .3 })], [SLAP + .02, X('pop', { eh: 0 })], [SLAP + .25, X('worried', { sw: 1, eh: .9 })], [RULE + .8, X('worried', { sw: .7, eh: .9 })], [RULE + 2.4, X('think', { sw: .3 })], [NIGHT - .5, X('think')]]);
    p.tilt += kf(T, [[SLAP - .02, 0], [SLAP + .06, 12, 'out'], [SLAP + .5, 6], [SLAP + 1, 2]]); p.sq = pulse(SLAP, .25, T) * .1;
    p.look = kf(T, [[WHIP11, [0, 0]], [SLAP + .3, [0, -.8]], [RULE + 1, [0, .3]]]);
    p.slap = pulse(SLAP, .35, T);
    return p;
  }
  // l13 NIGHT: hears the mother, eyes pop, ducks behind the counter, peeks
  const hear = ws('l13', 1), duck = ws('l13', 3) - .05, peek = ws('l13', 6) - .1;
  p.x = 900; p.turn = kf(T, [[NIGHT, 0], [hear, 0], [hear + .2, -.8]]); p.bturn = kf(T, [[hear, 0], [hear + .2, -.5]]);
  p.face = kf(T, [[NIGHT, X('think')], [hear, X('think')], [hear + .12, X('pop')], [duck + .4, X('worried', { sw: 1, ew: 1.1 })], [peek, X('worried', { sw: 1, ew: 1.2 })]]);
  p.look = kf(T, [[NIGHT, [0, 0]], [hear + .1, [-1, 0]], [peek, [-1, .2]]]);
  p.jump = kf(T, [[duck, 0], [duck + .1, 30, 'out'], [duck + .35, -470, 'in'], [peek, -470], [peek + .3, -262, 'back']]) + (T > peek + .3 ? Math.sin(T * 30) * 3 : 0);
  p.sq = pulse(duck + .35, .2, T) * .12;
  const tg = kf(T, [[NIGHT, { L: [150, 600], R: [262, 200] }], [NIGHT + .5, { L: [150, 600], R: [320, 600] }], [hear + .15, { L: [70, 200], R: [390, 200] }, 'back'], [duck, { L: [70, 200], R: [390, 200] }], [peek, { L: [150, 330], R: [310, 330] }]]); arms(p, tg.L, tg.R);
  if (T > NIGHT && T < NIGHT + .5) p.handTop = 'R';
  return p;
}
// ================= HASSOUBA «حسّوبة» =================
function hassoubaPose() {
  const T = tf(); const p = { x: HSX, y: FLOOR, k: .9, breath: T * 2.1 + 1, blink: blink(.8, T), talk: talkOf('hassouba'), look: [1, 0], turn: .45, face: X('smirk'), calc: 'L', tilt: Math.sin(T * 1.2 + 1) * 1.5 };
  const SH = [150, 310], SY = 398, CALC = [200, 480], REST = [330, 590];
  const ar = (L, Rt, bl, br) => arms(p, L, Rt, SH, SY, bl, br);
  if (T < HS_IN + .9) { // walks in from the left with a smirk
    p.x = kf(T, [[HS_IN - .3, -170], [HS_IN + .75, HSX, 'out']]); if (T < HS_IN + .75) { p.walk = (T - HS_IN) * 13; p.jump = Math.abs(Math.sin((T - HS_IN) * 13)) * 10; }
    ar(CALC, REST); p.face = X('smirk'); p.look = [1, kf(T, [[HS_IN, 0], [HS_IN + .8, .3]])];
    return p;
  }
  if (T < GR[0].a - .3) {
    p.x = kf(T, [[FLIP - .5, HSX], [FLIP - .1, 290]]);
    const jarB = toBox(p, JX - 60, JTOP + 120), plate = toBox(p, JX - 96, 980), wag = [400, 210];
    const tg = kf(T, [[HS_IN + .9, { L: CALC, R: REST }], [ws('l04', 4) - .25, { L: CALC, R: REST }], [ws('l04', 4), { L: CALC, R: jarB }], [ws('l04', 5) - .1, { L: CALC, R: jarB }], [ws('l04', 5) + .1, { L: CALC, R: wag }], [LIFT, { L: CALC, R: wag }], [LIFT + .3, { L: [300, 470], R: [160, 480] }], [FLIP - .3, { L: [300, 470], R: [160, 480] }], [FLIP, { L: CALC, R: plate }], [FLIP + .45, { L: CALC, R: plate }], [FLIP + .8, { L: CALC, R: REST }], [ws('l06', 5), { L: CALC, R: REST }], [ws('l06', 6), { L: CALC, R: jarB }], [PUSH, { L: CALC, R: jarB }], [PUSH + .3, { L: [230, 330], R: REST }]]);
    ar(tg.L, tg.R); if (T > ws('l04', 5) + .1 && T < LIFT) p.ra = R.ik(310, SY, 1, wag[0] + Math.sin(T * 14) * 18, wag[1], -1);
    p.calc = T > LIFT + .2 && T < FLIP - .1 ? 'L' : 'L';
    p.face = kf(T, [[HS_IN + .9, X('smirk')], [ws('l04', 4), X('explain')], [LIFT, X('deadpan')], [KISS, X('deadpan', { lid: .7 })], [DOWN_, X('smirk')], [FLIP, X('explain')], [PUSH, X('smirk')]]);
    p.look = kf(T, [[HS_IN + .9, [1, 0]], [ws('l04', 4), [1, .5]], [ws('l04', 5), [1, -.2]], [FLIP, [1, .5]], [ws('l06', 2), [.2, 0]], [ws('l06', 6), [1, .4]]]);
    p.tilt += kf(T, [[ws('l04', 5), 0], [ws('l04', 6), -6], [LIFT, 0]]);
    return p;
  }
  if (T < CLOSE - .1) { // gag (mostly off screen) .. l09 .. the beat: deadpan, slow blink
    p.x = 290; ar([230, 330], REST); p.face = kf(T, [[GR[0].a, X('smirk')], [BACK2, X('deadpan')], [BEAT, X('deadpan', { lid: .6 })], [BEAT + .25, X('deadpan', { lid: .95 })], [BEAT + .4, X('deadpan', { lid: .6 })]]);
    p.look = kf(T, [[GR[0].a, [1, .3]], [BACK2 + .3, [1, -.1]], [BEAT + .05, [1, -.1]], [BEAT + .15, [.3, -1]], [BEAT + .32, [1, -.1]]]);
    p.tilt += [0, 1, 2, 3].reduce((a, i) => a + pulse(GR[i].m - .05, .3, T) * 4, 0);
    return p;
  }
  // l10 close-up: deadpan, raises the big calculator next to her face
  p.x = 290; p.calc = null; p.face = kf(T, [[CLOSE - .1, X('deadpan')], [ws('l10', 2), X('deadpan', { lid: .5, s: .15 })]]); p.look = [.15, 0]; p.turn = .1;
  const up = toBox(p, 470, 905);
  const tg = kf(T, [[CLOSE - .1, { L: [230, 330], R: REST }], [CLOSE + .2, { L: [230, 330], R: up }, 'back']]); ar(tg.L, tg.R, undefined, 1);
  p.tilt += pulse(ws('l10', 3), .3, T) * -4;
  return p;
}
function bigCalc(p) { // the calculator she holds up in l10 (prop; the display text is a separate text element)
  const [hx, hy] = wrist(p, 1, [150, 310], 398), u = after(CLOSE - .05, .3, 'back');
  const cx = hx - 10, cy = hy - 120, k = .4 + .6 * u;
  const body = `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${k.toFixed(3)}) rotate(4)"><rect x="-95" y="-130" width="190" height="260" rx="26" fill="${ink}"/><rect x="-78" y="-112" width="156" height="78" rx="12" fill="#BFE8CF"/>
    ${[0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${-72 + j * 52}" y="${-18 + i * 46}" width="40" height="34" rx="9" fill="${i === 2 && j === 2 ? mk : '#FAFAF7'}"/>`).join('')).join('')}</g><circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="24" fill="#D9A27B"/>`;
  const val = t < ws('l10', 2) ? '0' : '-30$', col = val === '0' ? ink : red;
  const disp = u > .9 && t < WHIP11 - .06 ? TXG('calc', 'mid', txt(cx, cy - 50 * k, val, 60, col, { dir: 'ltr', extra: `transform="rotate(4 ${cx.toFixed(1)} ${cy.toFixed(1)})"` })) : '';
  return body + disp;
}
// ================= the jar transform (cradled like a baby in l05) =================
function jarXform() {
  const T = tf(); const up = E.io((T - LIFT) / .3) * (1 - E.io((T - DOWN_) / .28));
  return { dx: up * 40, dy: -up * 70, rot: up * Math.sin((T - LIFT) * 5) * 7 };
}
function jarSvg() {
  const T = tf(), J = jarXform(), v = jarValue();
  const fill = clamp(Math.max(0, v) / 300) * (T < COIN0 ? 0 : 1), crack = after(GR[3].m + .1, .3, 'out', T), web = after(GR[3].m + .35, .5, 'out', T);
  const flash = Math.max(pulse(CH, .3, T), pulse(GR[2].m, .3, T) * 1.4);
  return { J, svg: `<g transform="translate(${J.dx.toFixed(1)} ${J.dy.toFixed(1)}) rotate(${J.rot.toFixed(2)} ${JX} ${JB - 180})">${P.jar({ c: JX, b: JB, w: JW, h: JH, fill, crack, web, flash, t: T })}${plateSvg(v)}</g>`, v };
}
// label on the jar: paper + ONE text element (label word + amount). Flips from «الصندوق» to «الإيراد / Revenue» in l06.
function plateSvg(v) {
  const T = tf(), cx = JX, cy = 990, f = clamp(Math.abs((T - (FLIP + .2)) / .2)), flipping = T > FLIP && T < FLIP + .4, sy = flipping ? Math.max(.02, f) : 1;
  const rev = T >= FLIP + .2, hl = rev ? E.out((T - (FLIP + .45)) / .4) : 0;
  let paper = `<g transform="translate(${cx} ${cy}) scale(1 ${sy.toFixed(3)}) translate(${-cx} ${-cy})"><rect x="${cx - 114}" y="${cy - 104}" width="228" height="208" rx="18" fill="#FAFAF7" stroke="${ink}" stroke-width="6"/><path d="M${cx - 70} ${cy - 104} L${cx - 50} ${cy - 128} M${cx + 70} ${cy - 104} L${cx + 50} ${cy - 128}" stroke="#C9A35B" stroke-width="5"/>`;
  const show = T >= WH && T < BEAT + .22; // the text fades before the close-up and stays off for the rest of the episode
  const a = show ? Math.min(clamp((T - WH) / .12), clamp((BEAT + .22 - T) / .15)) : 0;
  let words = '';
  if (rev) words = `<rect x="${cx - 92 + 184 * (1 - hl)}" y="${cy - 92}" width="${184 * hl}" height="58" rx="10" fill="${mk}"/>` + txt(cx, cy - 46, 'الإيراد', 50, ink) + txt(cx, cy - 4, 'Revenue', 34, '#3A3858', { dir: 'ltr' });
  else words = txt(cx, cy - 30, 'الصندوق', 54, ink);
  const col = v < 0 ? red : v === 0 ? '#3A3858' : green, bump = 1 + Math.max(pulse(CH, .3, T), ...GR.map(g => pulse(g.m, .3, T))) * .18;
  words += `<g transform="translate(${cx} ${cy + 66}) scale(${bump.toFixed(3)}) translate(${-cx} ${-(cy + 66)})">${txt(cx, cy + 84, v + '$', 86, col, { dir: 'ltr' })}</g>`;
  if (a > .04) paper += TXG('plate', 'mid', words, `opacity="${a.toFixed(2)}"`);
  return paper + `</g>`;
}
// ================= customers + coins (l01) =================
const QX = [1070, 1210, 1350];
function customers() {
  const T = tc(); if (T < WH - .1 || T > UF + 1.2) return '';
  let s = '';
  for (let i = 2; i >= 0; i--) {
    const leave = UF + .1 + i * .08, x = T < leave ? QX[i] + Math.sin(T * 3 + i) * 6 : lerp(QX[i], QX[i] + 700, E.in((T - leave) / .9)), walk = T > leave ? T * 13 + i : null;
    const front = i === 0, ra = front ? [70 + Math.sin(T * 9) * 20, 100] : [8, 4];
    s += R.person(i + 1, { x, y: FLOOR, k: .82, walk, breath: T * 2 + i, smile: .9, ra, la: [8, 4], jump: walk != null ? Math.abs(Math.sin(walk)) * 8 : Math.abs(Math.sin(T * 6 + i)) * 4, talk: 0 });
  }
  return s;
}
function coinStream() {
  const T = tf(); if (T < COIN0 - .1 || T > CH + .5) return ''; let s = '';
  for (let i = 0; i < 14; i++) {
    const t0 = COIN0 + i * (CH - COIN0 - .3) / 13, u = (T - t0) / .45; if (u < 0 || u > 1) continue;
    const x0 = 1010 - (i % 3) * 30, y0 = 1060, x = lerp(x0, JX + (i % 3 - 1) * 40, u), y = lerp(y0, JTOP + 40, u) - Math.sin(u * Math.PI) * 260;
    s += i % 2 ? P.bill(x, y, u * 300, .9) : P.coin(x, y, 1.1, Math.cos(u * 16));
  }
  return s;
}
// ================= the grabbers (l07-l08) =================
function grabbers() {
  const T = tf(); let s = '', tags = ''; if (window.COVER) return { s, tags };
  const tagSvg = (g, i, hx, hy) => { // price tag hanging from the grabber (fixed spot above the jar; one at a time)
    if (T < g.t0 || T > g.t1) return '';
    const u = E.back((T - g.t0) / .25), out = clamp((g.t1 - T) / .12), cx = JX - 10, cy = 678, sw = Math.sin(T * 4 + i) * 2.5, k = u * (.6 + .4 * out);
    const str = `<path d="M${cx + 120} ${cy - 50} Q${(cx + 120 + hx) / 2} ${Math.min(cy - 80, hy - 40)} ${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#8A6A3E" stroke-width="4" fill="none" opacity="${out.toFixed(2)}"/>`;
    const w = g.name.length > 8 ? 390 : 290;
    return str + TXG('tag' + (i + 1), 'mid', `<g transform="translate(${cx} ${cy}) rotate(${sw.toFixed(2)}) scale(${k.toFixed(3)}) translate(${-cx} ${-cy})"><path d="M${cx - w / 2} ${cy - 70} H${cx + w / 2 - 30} L${cx + w / 2} ${cy - 40} V${cy + 70} H${cx - w / 2}Z" fill="#FFF6D6" stroke="${ink}" stroke-width="6"/><circle cx="${cx + w / 2 - 26}" cy="${cy - 44}" r="9" fill="none" stroke="${ink}" stroke-width="4"/>
      ${txt(cx, cy - 12, g.name, 50, ink)}${txt(cx, cy + 56, g.amt, 64, red, { dir: 'ltr' })}</g>`, `opacity="${out.toFixed(2)}"`);
  };
  const path = (g, from, dipY = MOUTH[1] + 60) => { // hand position: in from `from`, over the mouth, dip, grab at g.m, back out
    const k = kf(T, [[g.a - .3, 0], [g.a + .2, 1, 'out'], [g.m - .2, 1], [g.m, 2, 'in'], [g.m + .1, 2], [g.m + .55, 3, 'in']]);
    let hx, hy; if (k <= 1) { hx = lerp(from[0], MOUTH[0], k); hy = lerp(from[1], MOUTH[1] - 40, k); } else if (k <= 2) { hx = MOUTH[0]; hy = lerp(MOUTH[1] - 40, dipY, k - 1); } else { hx = lerp(MOUTH[0], from[0], k - 2); hy = lerp(dipY, from[1], k - 2); }
    return { hx: hx + Math.sin(T * 7) * 4, hy, open: k < 1.8 ? 1 : 0, money: T > g.m + .05, on: T > g.a - .3 && T < g.m + .6 };
  };
  // 1. landlord from the top-left
  { const g = GR[0], q = path(g, [180, 330]); if (q.on) s += P.landlord(-120, 160, q.hx, q.hy, q.open, q.money, T); tags += tagSvg(g, 0, q.hx, q.hy); }
  // 2. bean sack hops along the counter from the left and reaches up
  { const g = GR[1]; if (T > g.a - .45 && T < g.m + .9) { const sx = kf(T, [[g.a - .45, 300], [g.a, 385, 'out'], [g.m + .3, 385], [g.m + .8, 250, 'in']]), hop = Math.abs(Math.sin(T * 14)) * (T < g.a || T > g.m + .3 ? 26 : 4); const q = path(g, [sx + 60, JB - 230]); s += P.sack(sx, JB - 2, q.hx, q.hy, q.open, q.money, T, hop); tags += tagSvg(g, 1, q.hx, q.hy); } }
  // 3. lightning bolt from a grumpy cloud (top right)
  { const g = GR[2]; if (T > g.a - .35 && T < g.m + .75) { const a = Math.min(clamp((T - g.a + .35) / .15), clamp((g.m + .75 - T) / .15)); const q = path(g, [JX + 120, 470]); s += P.bolt(JX + 170, 420, q.hx, q.hy, q.open, q.money, T, a); tags += tagSvg(g, 2, q.hx, q.hy); } }
  // 4. the broken tea glasses glue themselves together (l08 words 0-3), hop to the rim, take 30$ and hop away
  { const g = GR[3]; if (T > g.a - .2 && T < g.m + 1.2) { const asm = E.io((T - (g.a + .1)) / (ws('l08', 3) - g.a)); const gx = kf(T, [[g.a, 330], [ws('l08', 3), 330], [ws('l08', 3) + .35, 430, 'out'], [g.m + .45, 430], [g.m + 1.1, 260, 'in']]); const hop = (T > ws('l08', 3) && T < ws('l08', 3) + .35) || T > g.m + .45 ? Math.abs(Math.sin(T * 13)) * 40 : 0;
    let gy = T > ws('l08', 3) + .3 && T < g.m + .45 ? JTOP + 6 : JB - 2, gx2 = T > ws('l08', 3) + .3 && T < g.m + .45 ? JX - 120 : gx;
    if (T >= g.m + .45) { const u = clamp((T - (g.m + .45)) / .65); gx2 = lerp(JX - 120, 250, E.io(u)); gy = u < .55 ? JTOP + 6 : lerp(JTOP + 6, JB - 2, E.in((u - .55) / .45)); }
    const hx = gx2 + 60, hy = kf(T, [[g.m - .25, gy - 60], [g.m, gy + 40, 'in'], [g.m + .2, gy - 40]]);
    s += P.teaGlass(gx2, gy, asm, hx, hy, T < g.m ? 1 : 0, T > g.m + .05, T, hop, 2.6);
    if (T < g.a + .3) for (let i = 0; i < 5; i++) s += `<path d="M${370 + i * 22} ${JB - 4} l10 -14 l8 10Z" fill="#F7E7C8" stroke="#C9A35B" stroke-width="2" opacity="${(1 - clamp((T - g.a) / .3)).toFixed(2)}"/>`;
    tags += tagSvg(g, 3, hx, hy); } }
  // bills burst out of the jar on each grab
  GR.forEach((g, i) => { const u = (T - g.m) / .6; if (u < 0 || u > 1) return; for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .45, x = JX + Math.cos(a) * 260 * u, y = MOUTH[1] + Math.sin(a) * 300 * u + 520 * u * u; s += `<g opacity="${(1 - u).toFixed(2)}">${j % 2 ? P.bill(x, y, u * 400 * (j - 2), .8) : P.coin(x, y, 1, Math.cos(u * 20 + j))}</g>`; } });
  return { s, tags };
}
// ================= the fly (the beat) =================
function flySvg() {
  const T = t; if (T < BEAT - .1 || T > WHIP11 + .2) return '';
  const u = T - (BEAT - .1), x = JX + Math.sin(u * 5.2) * 160 - 60 * u, y = JTOP + 60 - Math.min(1, u * 2) * 160 + Math.sin(u * 8.3) * 60;
  return P.fly(x, y, T, 1.6);
}
// ================= CAMERA =================
function camera() {
  const T = t; let c;
  const TWO = { x: 600, y: 1010, z: 1.12 }, GAG = { x: 655, y: 930, z: 1.45 };
  if (T < FL) c = { x: 780, y: kf(T, [[0, 990], [FL, 980]]), z: kf(T, [[0, 1.22], [FL, 1.3, 'lin']]) };
  else if (T < WH) c = { x: kf(T, [[FL, 330], [WH, 350]]), y: 1000, z: kf(T, [[FL, 1.3], [WH, 1.38, 'lin']]) };
  else if (T < FR) c = { x: kf(T, [[WH, 780], [CH, 760]]), y: 1000, z: kf(T, [[WH, 1.0], [CH - .05, 1.04, 'lin'], [CH + .06, 1.13, 'out'], [CH + .4, 1.05]]) };
  else if (T < UF) c = { x: kf(T, [[FR, 760], [UF, 820]]), y: kf(T, [[FR, 1000], [UF, 930]]), z: kf(T, [[FR, 1.05], [FR + .08, 1.12, 'out'], [UF, 1.22, 'lin']]) };
  else if (T < PUSH) c = { x: kf(T, [[UF, 820], [UF + .6, TWO.x]]), y: kf(T, [[UF, 930], [UF + .6, TWO.y]]), z: kf(T, [[UF, 1.22], [UF + .6, TWO.z], [ws('l04', 5), TWO.z], [ws('l04', 5) + .1, TWO.z * 1.05, 'out'], [ws('l04', 5) + .4, TWO.z], [FLIP, TWO.z], [FLIP + .25, 1.18], [PUSH, 1.16]]) };
  else if (T < BACK2) {
    c = { x: kf(T, [[PUSH, TWO.x], [GR[0].a - .05, GAG.x]]), y: kf(T, [[PUSH, TWO.y], [GR[0].a - .05, GAG.y]]), z: kf(T, [[PUSH, 1.16], [GR[0].a - .05, GAG.z]]) };
    for (const g of GR) c.z *= 1 + pulse(g.m, .3) * .07; // zoom-punch on every grab
    if (T > GR[3].m) c.z *= 1 + after(GR[3].m, .5) * .04;
  }
  else if (T < CLOSE) c = { x: kf(T, [[BACK2, GAG.x], [BACK2 + .5, TWO.x]]), y: kf(T, [[BACK2, GAG.y], [BACK2 + .5, 1000]]), z: kf(T, [[BACK2, GAG.z * 1.04], [BACK2 + .5, 1.15], [CLOSE, 1.2, 'lin']]) };
  else if (T < WHIP11) c = { x: kf(T, [[CLOSE, 600], [CLOSE + .14, 300, 'out']]), y: kf(T, [[CLOSE, 1000], [CLOSE + .14, 870, 'out']]), z: kf(T, [[CLOSE, 1.2], [CLOSE + .14, 1.62, 'out'], [WHIP11, 1.7, 'lin']]) };
  else if (T < NIGHT) c = { x: 1010, y: 930, z: kf(T, [[WHIP11, 1.38], [SLAP, 1.4], [SLAP + .06, 1.52, 'out'], [SLAP + .4, 1.42], [NIGHT, 1.5, 'lin']]) };
  else c = { x: kf(T, [[NIGHT, 680], [ENDC, 700]]), y: kf(T, [[NIGHT, 1010], [ENDC, 1030]]), z: kf(T, [[NIGHT, 1.0], [ENDC, 1.12, 'lin']]) };
  const drama = (T > NIGHT) ? 1.8 : 1; c.x += Math.sin(T * .7) * 4 * drama; c.y += Math.cos(T * .53) * 3 * drama; c.r = Math.sin(T * .4) * .25 * drama;
  if (T > GR[3].m && T < GR[3].m + .4) { const s = shake(9 * (1 - (T - GR[3].m) / .4), 45); c.x += s[0]; c.y += s[1]; }
  if (T > SLAP && T < SLAP + .3) { const s = shake(10 * (1 - (T - SLAP) / .3), 50); c.x += s[0]; c.y += s[1]; }
  if (FROZEN()) { const s = shake(1.5, 30); c.x += s[0]; }
  // whip pans
  let blur = 0;
  for (const [b, dir, d0] of [[WH, 1, 520], [WHIP11, 1, 420]]) {
    const d = T - b, W = .12; if (Math.abs(d) < W) { const u = 1 - Math.abs(d) / W; blur = Math.max(blur, u * 26); c.x += d < 0 ? dir * d0 * E.in(1 - Math.abs(d) / W) : -dir * d0 * E.in(1 - d / W); }
  }
  if (window.COVER) Object.assign(c, { x: 730, y: 930, z: 1.32, r: 0 });
  c.blur = blur; return c;
}
// ================= captions (bottom zone only; off while the tags/end card carry the words) =================
const CAP_OFF = new Set(['l07', 'l08', 'l14']);
const CAPS = []; (function () {
  let cur = null; TL.words.filter(w => !CAP_OFF.has(w.line)).forEach(w => { if (!cur || cur.line !== w.line || cur.words.length >= 3 || /[،.!؟]/.test(cur.words[cur.words.length - 1].punct)) { cur = { line: w.line, words: [] }; CAPS.push(cur); } cur.words.push(w); });
  CAPS.forEach((c, i) => { c.s = c.words[0].s - .04; const n = CAPS[i + 1]; const le = LN(c.line).e; const li = TL.lines.findIndex(l => l.id === c.line), nl = TL.lines[li + 1]; c.e = n && n.line === c.line ? n.words[0].s - .04 : Math.min(le + .3, n ? n.words[0].s - .06 : 1e9, nl ? nl.s - .1 : 1e9); });
})();
function captionHTML() {
  const c = CAPS.find(c => t >= c.s && t < c.e); if (!c) return '';
  const u = E.back((t - c.s) / .18), who = { marzouq: 'mz', hassouba: 'hs', narrator: 'na' }[c.words[0].who];
  return `<div class="cap ${who}"><div class="g tx" data-n="caption" data-z="bot" style="transform:scale(${(.88 + .12 * u).toFixed(3)})">${c.words.map(w => `<span class="w${t >= w.s - .02 && t < w.e + .1 ? ' on' : ''}">${w.w}</span>`).join('')}</div></div>`;
}
// ================= render =================
const EXT = Wd.exterior(); let built = false;
function setT(tt) {
  if (!built) { document.getElementById('ext').innerHTML = EXT; built = true; }
  t = tt; clipN = 0; defs.length = 0; const T = t, cam = camera(); let dyn = '', top = '', ov = '';
  const night = clamp((T - NIGHT) / .35);
  // café front: lights, shutter
  const glow = T < WH ? (T < FL ? .9 : .2) : T < NIGHT ? .75 : lerp(.75, 1, night);
  dyn += Wd.lights(glow, T);
  dyn += Wd.shutter(T < FL ? 1 : T < WH ? .42 : E.out((T - WH - .05) / .55), T > WH && T < WH + .6 ? 1 - Math.abs((T - WH - .35) / .3) : 0);
  if (T < FL) { // HOOK
    const mz = marzouqPose(); dyn += counterFront() + R.marzouq(mz);
    top += sparkles(mz.x + 160, mz.y - 640, 120, 6, 0, 1);
    const out = clamp((FL - .12 - T) / .12);
    ov += `<div class="hook tx" data-n="hook" data-z="top" style="opacity:${out.toFixed(2)};transform:rotate(-1deg) scale(${(.92 + .08 * out).toFixed(3)})"><span class="hl" style="--p:1">300$ بأول يوم…</span><br>وطلع خسران؟</div>`;
  } else if (T < WH) { // FLASHBACK (sepia): the mother hands him her gold in a cloth
    const g0 = FL + .2, mzP = marzouqPose();
    const mp = { x: 210, y: FLOOR, k: .95, breath: T * 1.8, blink: 0, face: X('happy'), turn: .4, look: [1, 0], tilt: 3 };
    const u = E.io((T - g0) / .45), give = { L: [300, 470], R: [380, 470] };
    const tg = kf(T, [[FL, { L: [280, 520], R: [360, 520] }], [g0, give], [g0 + .45, { L: [250, 560], R: [400, 380] }]]); mp.la = R.ik(162, 408, -1, tg.L[0], tg.L[1], 1); mp.ra = R.ik(298, 408, 1, tg.R[0], tg.R[1], tg.R[1] < 390 ? -1 : 1);
    const M = R.mother(mp); dyn += M.svg + R.marzouq(mzP);
    if (u < 1) { const a = toW(mp, 340, 440), b = toW(mzP, 200, 470), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 70; top += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${R.gold(1.1, T * .9)}</g>` + sparkles(x, y - 30, 110, 7, 0, 1); }
    else { const b = toW(mzP, 200, 440); top += sparkles(b[0], b[1], 100, 5, .3, .9); }
  } else if (T < NIGHT) { // CAFÉ (day)
    const mz = marzouqPose(), hs = hassoubaPose(), J = jarSvg();
    // Abu Shukri behind the glass door (l11 sight gag)
    if (T > WHIP11 - .05 && T < RULE + 1.2) {
      const rise = E.back((T - (WHIP11 + .05)) / .35) * (1 - E.in((T - (RULE + .7)) / .4)), ab = R.abuShukri({ x: 1255, y: 1500 - rise * 260, k: .62, laugh: clamp((T - SLAP + .05) / .1), shake: T, shawarma: 1, ra: [40, 150], la: [14, 6], breath: T * 2 });
      dyn += clipRect(ab, 1160, 860, 190, 480) + `<rect x="1160" y="860" width="190" height="480" fill="#8FB3C9" opacity=".28"/><path d="M1180 900 L1240 860 M1180 960 L1290 860" stroke="#fff" stroke-width="10" opacity=".3"/>`;
    }
    dyn += customers();
    dyn += R.marzouq(mz);
    if (mz.zap > 0) { const [hx, hy] = toW(mz, 230, 60); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35; dyn += `<path d="M${(hx + Math.cos(a) * 60).toFixed(1)} ${(hy + Math.sin(a) * 40 + 40).toFixed(1)} l${(Math.cos(a) * 50).toFixed(1)} ${(Math.sin(a) * 70).toFixed(1)}" stroke="#2B211C" stroke-width="12" stroke-linecap="round" opacity="${mz.zap.toFixed(2)}"/>`; } dyn += `<g opacity="${mz.zap.toFixed(2)}">${R.sparkle(hx - 60, hy - 10, 1.3, 1, mk)}${R.sparkle(hx + 70, hy + 10, 1.1, 1, mk)}</g>`; }
    if (mz.slap > 0) { const [hx, hy] = toW(mz, 250, 120); dyn += `<g opacity="${mz.slap.toFixed(2)}" stroke="${ink}" stroke-width="7" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => { const a = -Math.PI * (.15 + i * .17); return `<path d="M${(hx + Math.cos(a) * 70).toFixed(1)} ${(hy + Math.sin(a) * 70).toFixed(1)} l${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 40).toFixed(1)}"/>`; }).join('')}</g>`; }
    dyn += J.svg;
    if (mz.hugHands) { for (const side of [-1, 1]) { const [hx, hy] = wrist(mz, side); dyn += clipCircle(R.marzouq(mz), hx, hy, 30); } }
    dyn += counterFront();
    // sweat drops flying off on the shocks / slap
    for (const [t0, side] of [[GR[1].m + .2, 1], [GR[2].m + .2, -1], [GR[3].m + .2, 1], [SLAP + .05, -1], [SLAP + .1, 1]]) { const u = (T - t0) / .6; if (u > 0 && u < 1) { const [hx, hy] = toW(mz, 230 + side * 120, 150); top += P.drop(hx + side * 120 * u, hy - 80 * u + 200 * u * u, 1.4, 1 - u); } }
    dyn += R.hassouba(hs);
    if (T >= CLOSE - .1 && T < WHIP11 + .05) dyn += bigCalc(hs);
    dyn += coinStream();
    const G = grabbers(); dyn += G.s; top += G.tags;
    // hearts while he hugs / cradles the jar
    for (let i = 0; i < 6; i++) { const t0 = (i < 3 ? UF + .55 : LIFT + .3) + (i % 3) * .35, u = (T - t0) / 1.2; if (u > 0 && u < 1) { const [hx, hy] = toW(mz, 200, 120); top += P.heart(hx - 70 + (i % 3) * 70 + Math.sin(u * 8 + i) * 16, hy - u * 240, .9 + u * .6, 1 - u); } }
    if (T > KISS - .05 && T < KISS + 1) { const u = (T - KISS + .05) / 1; top += P.heart(JX + 140 + 40 * u, JTOP + 60 - 160 * u, 1.6 * E.back(u * 3), 1 - u); }
    top += flySvg();
    // rule card (l12): nothing else on screen except the caption
    if (T >= RULE) {
      const u = (T - RULE) / .28, k = u < 1 ? lerp(1.07, 1, E.in(u)) : 1 - pulse(RULE + .28, .25) * .03, rr = u < 1 ? lerp(-4, -2, E.in(u)) : -2, a = clamp(u * 3) * clamp((NIGHT - T) / .2);
      const hl = E.out((T - ws('l12', 2)) / .45), x = E.out((T - ws('l12', 3)) / .3), sub = E.out((T - ws('l12', 5) + .05) / .3);
      ov += `<div class="dim" style="opacity:${(a * .55).toFixed(2)}"></div><div class="rule tx" data-n="rule" data-z="mid" style="opacity:${a.toFixed(2)};transform:translate(-50%,0) rotate(${rr.toFixed(2)}deg) scale(${k.toFixed(3)})"><div class="rh">قاعدة مرزوق</div><div class="rb"><span class="hl" style="--p:${hl.toFixed(3)}">الإيراد</span> <span class="ms" style="--x:${x.toFixed(3)}">مش ربح</span></div><div class="rs" style="opacity:${sub.toFixed(2)}">الربح = اللي بيضل بالجيبة</div></div>`;
    }
  } else { // NIGHT: the mother's shadow approaches, Marzouq hides behind the counter
    const mz = marzouqPose(), J = jarSvg();
    const sx = kf(T, [[ws('l13', 1) - .25, -60], [ENDC, 430, 'lin']]), walk = (T - NIGHT) * 7;
    const sh = R.mother({ x: sx, y: FLOOR + 10, k: 1.45, walk, bag: 1, breath: 0, face: X('neutral'), la: R.ik(162, 408, -1, 110, 600, 1), ra: R.ik(298, 408, 1, 350, 590 + Math.sin(walk) * 20, 1), turn: .4 });
    dyn += `<g filter="url(#sil)" opacity="${(clamp((T - ws('l13', 1) + .3) / .4) * .8).toFixed(2)}">${sh.svg}</g>`;
    dyn += clipRect(R.marzouq(mz), 300, -400, 1200, 1745) + J.svg + counterFront();
    if (T > ws('l13', 6) + .1) { const [hx, hy] = toW(mz, 340, 140); top += P.drop(hx + 20, hy + ((T * 120) % 60), 1.4, .9); }
    if (T >= ws('l13', 7) - .05 && T < ENDC + .1) { const u = E.back((T - ws('l13', 7) + .05) / .35); ov += `<div class="tbc tx" data-n="yutba" data-z="top" style="transform:translate(-50%,0) rotate(-5deg) scale(${u.toFixed(3)})">يُتبع…</div>`; }
  }
  // end card (iris)
  if (T >= ENDC) {
    const u = E.io((T - ENDC) / .45), r = lerp(0, 1400, u);
    const ap = { x: 540, y: 1690, k: .8, jump: Math.abs(Math.sin((T - ENDC) * 5)) * 26, sq: -Math.abs(Math.sin((T - ENDC) * 5)) * .03, breath: T * 2.3, blink: blink(.2), face: X('happy'), look: [0, 0], talk: 0, tilt: Math.sin(T * 3) * 3 };
    const wv = T > ENDC + .5 ? Math.sin((T - ENDC - .5) * 7) * 30 : 0; arms(ap, [120, 575], kf(T, [[ENDC, [342, 575]], [ENDC + .5, [420, 160], 'back']]).map((v, i) => v + (i === 0 ? wv : 0)));
    const ins = u > .55;
    ov += `<div class="endc" style="clip-path:circle(${r.toFixed(0)}px at 540px 960px)"><svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">${R.marzouq(ap)}</svg>
      ${ins ? `<div class="eA tx" data-n="end-title" data-z="mid"><img src="${window.LOGO}" width="150"><div class="e1">قهوة مرزوق · الحلقة 1</div></div><div class="eB tx" data-n="end-follow" data-z="mid"><div class="e2" style="transform:scale(${(1 + Math.sin((T - ENDC) * 6) * .04).toFixed(3)})">تابعنا <span style="display:inline-block;transform:rotate(${(Math.sin((T - ENDC) * 14) * 18).toFixed(1)}deg)">🔔</span></div><div class="e3">احكيلي بزنس</div></div>` : ''}</div>`;
  }
  ov += captionHTML();
  const camT = `translate(540 960) scale(${cam.z.toFixed(4)}) rotate(${cam.r.toFixed(3)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`;
  document.getElementById('cam').setAttribute('transform', camT);
  document.getElementById('dyn').innerHTML = `<defs>${defs.join('')}<filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 .06  0 0 0 0 .05  0 0 0 0 .14  0 0 0 1 0"/></filter></defs>` + dyn + top;
  const fl = T >= FL && T < WH, frz = FROZEN();
  document.getElementById('svgroot').style.filter = cam.blur > .5 ? `blur(${(cam.blur * .5).toFixed(1)}px)${fl ? ' sepia(.55)' : ''}` : fl ? 'sepia(.6) saturate(.9) contrast(1.05)' : frz ? 'saturate(.35) contrast(1.08)' : 'none';
  const tint = document.getElementById('tint');
  tint.style.background = T >= NIGHT - .05 ? '#3B3F86' : '#FF9A3C'; tint.style.opacity = T >= NIGHT - .05 ? (night * .62).toFixed(3) : (T > WH ? .08 : 0).toFixed(3);
  document.getElementById('flash').style.opacity = Math.max(pulse(FL - .02, .16) * .55, T > FR && T < FR + .1 ? .35 * (1 - (T - FR) / .1) : 0).toFixed(3);
  document.getElementById('vig').style.opacity = fl ? 1 : .5;
  document.getElementById('ov').innerHTML = ov;
}
// every visible text element with its zone and screen box (for the automated overlap check)
window.textBoxes = () => [...document.querySelectorAll('.tx')].filter(e => +(getComputedStyle(e).opacity || 1) > .04 && +(e.getAttribute('opacity') || 1) > .04).map(e => { const r = e.getBoundingClientRect(); return { n: e.dataset.n, z: e.dataset.z, x0: +r.left.toFixed(1), y0: +r.top.toFixed(1), x1: +r.right.toFixed(1), y1: +r.bottom.toFixed(1) }; }).filter(b => b.x1 - b.x0 > 2 && b.y1 - b.y0 > 2);
// ================= sfx cues =================
const CUES = []; const cue = (tt, f, db = -12) => CUES.push({ t: +Math.max(0, tt).toFixed(3), f, db });
const SF = 'assets/series/marzouq/sfx/', GS = 'assets/sfx/';
(function () {
  cue(0.0, SF + 'twinkle.mp3', -14); cue(.35, SF + 'coins.mp3', -18);
  cue(FL - .03, SF + 'flash.mp3', -14); cue(FL + .25, SF + 'twinkle.mp3', -12);
  cue(WH - .12, GS + 'whoosh-fast.mp3', -13); cue(WH + .02, SF + 'shutter-roll.mp3', -12); cue(WH + .1, SF + 'crowd-murmur.mp3', -21);
  cue(COIN0, SF + 'coins-drop.mp3', -13); cue(COIN0 + .05, SF + 'tick-roll.mp3', -18); cue(CH, SF + 'cash-ching.mp3', -11);
  cue(CH + .1, SF + 'boing.mp3', -17); cue(FR - .02, SF + 'record-scratch.mp3', -10);
  cue(UF + .2, GS + 'pop.mp3', -16); [0, 1, 2].forEach(i => cue(UF + .55 + i * .35, SF + 'heart-pop.mp3', -16));
  cue(HS_IN - .1, SF + 'footsteps.mp3', -16); cue(ws('l04', 4), GS + 'tick.mp3', -15);
  cue(LIFT + .05, GS + 'whoosh.mp3', -18); cue(KISS - .05, SF + 'kiss.mp3', -12); cue(DOWN_ + .2, SF + 'cup-clink.mp3', -16);
  cue(FLIP, GS + 'whoosh-fast.mp3', -17); cue(FLIP + .2, GS + 'snap.mp3', -14); cue(PUSH + .05, GS + 'tick.mp3', -14); cue(PUSH + .1, GS + 'riser-short.mp3', -20);
  // the grabs
  cue(GR[0].a - .25, SF + 'keys-jingle.mp3', -14); cue(GR[1].a - .4, SF + 'sack-steps.mp3', -13); cue(GR[2].a - .3, SF + 'zap.mp3', -12); cue(GR[2].m, SF + 'zap.mp3', -12); cue(GR[3].a + .05, SF + 'glass-assemble.mp3', -12);
  GR.forEach(g => { cue(g.m - .02, SF + 'bills-grab.mp3', -11); cue(g.m + .03, GS + 'hit.mp3', -18); cue(g.m + .05, GS + 'tick.mp3', -16); });
  cue(GR[3].m + .5, SF + 'sad-trombone.mp3', -14); cue(GR[3].m + .7, SF + 'sack-steps.mp3', -20);
  cue(BEAT - .08, SF + 'fly-buzz.mp3', -13);
  cue(CLOSE - .05, GS + 'whoosh-fast.mp3', -17); cue(ws('l10', 2), GS + 'tick.mp3', -13);
  cue(WHIP11 - .1, GS + 'whoosh-fast.mp3', -15); cue(SLAP - .02, SF + 'slap.mp3', -9);
  cue(RULE + .2, SF + 'stamp.mp3', -9); cue(ws('l12', 3), GS + 'snap.mp3', -16); cue(ws('l12', 5), GS + 'pop.mp3', -16);
  cue(NIGHT, GS + 'whoosh-deep.mp3', -16); cue(ws('l13', 1) - .3, SF + 'heels.mp3', -12); cue(ws('l13', 1) + .1, SF + 'gulp.mp3', -14); cue(ws('l13', 3) + .05, GS + 'whoosh-fast.mp3', -16); cue(ws('l13', 7) - .03, SF + 'stamp.mp3', -11);
  cue(ENDC, GS + 'whoosh.mp3', -15); cue(ENDC + .5, GS + 'pop.mp3', -15);
})();
window.CUES = CUES; window.S = S; window.setT = setT;
window.MUSIC = { // mood plan: bouncy -> stop on the record scratch -> playful under the jar -> SILENCE on the beat/punchline -> warm rule -> tense cliffhanger -> end
  beds: [[0, FR, 'assets/music/upbeat-1.mp3', 0, .06], [UF, BEAT, 'assets/music/curious-2.mp3', 0, .12], [RULE + .15, NIGHT + .1, 'assets/music/uplifting-1.mp3', 4, .3], [NIGHT, ENDC + .05, 'assets/music/tense-1.mp3', 0, .2], [ENDC, END, 'assets/music/upbeat-1.mp3', 8, .4]],
  stings: [[ws('l13', 7) - .05, 'assets/series/marzouq/sfx/sting-tense.mp3', -11]]
};
