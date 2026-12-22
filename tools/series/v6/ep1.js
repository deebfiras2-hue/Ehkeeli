// «قهوة مرزوق» episode 1 (v6: chase opening, talking cost characters, close-ups, Marzouq says the follow line from his hiding spot) scene script. setT(t) renders time t deterministically.
// Needs window.RIG (rig.js), window.WORLD (world.js), window.PROPS (props.js), window.TL (timeline.json from prep.py).
// Exposes window.CUES (sfx), window.MUSIC (mood plan), window.END and window.textBoxes() for the automated overlap check.
// Every text element on screen carries class "tx" + data-z (top|mid|bot) so render.js can verify the layout zones on every frame.
const R = RIG, Wd = WORLD, P = PROPS, B = BOARD, TL = window.TL, kf = R.kf, E = R.ease, clamp = R.clamp, lerp = R.lerp;
const LN = id => TL.lines.find(l => l.id === id), WO = (id, k) => TL.words.find(w => w.line === id && w.k === k);
const ws = (id, k) => WO(id, k).s, we = (id, k) => WO(id, k).e;
const END = +(LN('l14').e + 0.95).toFixed(2); window.END = END;
const rnd = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const mk = '#FFD23F', ink = '#1B1A2E', red = '#D63A3F', green = '#137A52';
const X = (n, o) => Object.assign({ sk: 0, lid: 0, pop: 0, sw: 0 }, R.EX[n], o || {});
// ---------- beats (all derived from the voice timeline) ----------
const CO = LN('a1').e + .04;               // the chase freezes: "how did he end up losing?"
const FL = LN('a3').s - .05;              // flashback: mother hands over the gold
const WH = ws('a3', 3) - .08;             // whip to the café, shutter up
const COIN0 = WH + .3, UF = LN('l03').s, CH = UF - .32, FR = UF; // coins stream into the register; ka-ching (300$); jump
const HS_IN = LN('l04').s - .15;          // Hassouba walks in
const KISS = LN('l03').e - .02;
const IN = LN('l06').s - .06;             // whip INSIDE: the board
const GR = [ // the cost characters: [entrance, word with the amount], money pile level before/after
  { a: LN('p1').s, m: ws('p1', 3), v0: 1, v1: .5, name: 'الإيجار', amt: '-150$', w: 190 },
  { a: LN('p2').s, m: ws('p2', 3), v0: .5, v1: .17, name: 'البنّ', amt: '-100$', w: 110 },
  { a: LN('p3').s, m: ws('p3', 1), v0: .17, v1: 0, name: 'الكهربا', amt: '-50$', w: 200 },
  { a: ws('l08', 0), m: ws('l08', 3), v0: 0, v1: 0, name: 'كاسات الشاي', amt: '-30$', w: 340 }];
const OFF = ws('p3', 3);                  // the cloud switches the lights off
// close-ups during the robbery: [from, to, camera]
const CU = [[GR[0].a + .12, GR[0].m - .04, 'T'], [GR[0].m + .42, GR[1].a - .28, 'M'], [GR[1].a + .1, GR[1].m - .04, 'T'], [GR[1].m + .36, GR[2].a - .22, 'M'], [GR[2].a + .02, GR[2].m - .06, 'C'], [GR[2].m + .46, LN('p3').e + .06, 'C']];
const cuAt = T => CU.find(c => T >= c[0] && T < c[1]);
const BACK2 = LN('l09').s - .2, BEAT = LN('l09').e, CLOSE = LN('l10').s - .3, WIDE = ws('l10', 2) - .05, TOTAL = ws('l10', 3) - .05, REV = ws('l14', 8) - .12, SLAP = ws('l11', 1);
const RULE = LN('l12').s - .2, NIGHT = LN('l13').s - .22, ENDC = 1e9, SAY = LN('l14').s - .05;
const S = { CO, FL, WH, COIN0, CH, FR, UF, HS_IN, KISS, IN, BACK2, BEAT, CLOSE, WIDE, TOTAL, SLAP, RULE, NIGHT, ENDC, GR: GR.map(g => [g.a, g.m]) };
// ---------- world layout ----------
const MZX = 640, HSX = 250, FLOOR = 1340, REGX = 990;           // street: behind the counter, register on the right
const IF = 1700, IMZ = 4836, IHS = 4176, SX = 4634, CX = 4425, IK = .8; // inside: Marzouq right, Hassouba left, stool + cost characters in the middle, all BELOW the board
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
const FROZEN = () => t >= CO && t < FL;
const tf = () => t < CO ? t : t < FL ? CO : t;                  // pose time (freezes during the record scratch)
const tc = tf;      // continuous time for secondary motion after the freeze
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
// face boxes (screen px) of everyone drawn this frame, for the "no text over faces" check
let FACES = []; const face = (n, p, y0 = 110) => { FACES.push([n, toW(p, 150, y0), toW(p, 310, 335)]); };
// ================= MARZOUQ =================
function marzouqPose() {
  const T = tf(); const p = { x: MZX, y: FLOOR, k: .9, breath: T * 2.3, blink: blink(.3, T), talk: talkOf('marzouq'), look: [0, 0], turn: 0, bturn: 0, tilt: Math.sin(T * 1.3) * 1.5, lean: Math.sin(T * .9) * .8, face: X('happy'), sq: 0, jump: 0, droop: 0 };
  const REST = { L: [118, 575], R: [342, 575] };
  if (T < FL) { // THE CHASE: he runs after the thieves, arms out, screaming
    const st = T * 17; Object.assign(p, { x: runX(T) + 335 - 40 * E.io(T / CO), y: RUNY, k: .8, walk: st, jump: Math.abs(Math.sin(st)) * 26, lean: -13, tilt: -4 + Math.sin(st) * 4, turn: -.8, bturn: -.5, look: [-1, -.1], face: X('pop', { sw: 1, o: 1 }), blink: 0 });
    arms(p, [-40 + Math.sin(T * 21) * 26, 300 + Math.cos(T * 21) * 20], [120 + Math.sin(T * 19) * 26, 250], undefined, undefined, -1, -1); return p;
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
    p.look = kf(T, [[WH, [0, 0]], [COIN0, [1, .3]], [CH - .4, [1, .3]], [CH, [0, -.5]]]);
    const tg = kf(T, [[WH, REST], [WH + .3, { L: [60, 160], R: [400, 160] }, 'back'], [COIN0, { L: [60, 160], R: [400, 160] }], [COIN0 + .3, { L: [96, 420], R: [364, 420] }], [j0, { L: [96, 420], R: [364, 420] }], [j1, { L: [40, 120], R: [420, 120] }, 'back']]);
    arms(p, tg.L, tg.R);
    p.sq = kf(T, [[j0 - .2, 0], [j0, .16], [j1, -.14, 'out'], [FR, -.1]]);
    p.jump = kf(T, [[j0 + .02, 0], [FR, 120, 'out']]);
    p.tilt += kf(T, [[j0, 0], [FR, -5]]);
    return p;
  }
  // after the freeze: land, hug the bundle of dollars (l03), rock and kiss it like a baby (l05)
  const land = UF + .22, hug = UF + .5, base = { L: [150, 600], R: [320, 600] };
  if (T < IN) {
    p.jump = kf(T, [[UF, 120], [land, 0, 'in']]); p.sq = kf(T, [[land - .04, -.06], [land + .06, .16], [land + .3, 0]]);
    p.turn = kf(T, [[HS_IN, 0], [HS_IN + .5, -.6]]); p.bturn = kf(T, [[HS_IN, 0], [HS_IN + .5, -.35]]);
    p.face = kf(T, [[UF, X('excited')], [land + .1, X('excited', { o: .5 })], [hug, X('love')], [HS_IN + .2, X('love')], [HS_IN + .45, X('confused', { o: .1 })], [ws('l04', 3), X('confused', { bt: .9 })], ]);
    if (T > KISS - .12 && T < HS_IN + .3) p.face = X('love', { o: .2, mw: .34, s: .2 });
    p.look = kf(T, [[UF, [0, -.5]], [hug, [0, .6]], [HS_IN + .3, [0, .6]], [HS_IN + .5, [-1, 0]]]);
    const rock = T > hug && T < HS_IN + .4 ? Math.sin((T - hug) * 8) : 0, kiss = pulse(KISS - .2, .5, T);
    const by = kf(T, [[land, 640], [hug, 452, 'back']]) - kiss * 46, bx = 230 + rock * 14;
    const tg = kf(T, [[UF, { L: [40, 120], R: [420, 120] }], [land, { L: [120, 600], R: [340, 600] }], [hug, { L: [bx - 74, by + 18], R: [bx + 74, by + 18] }]]);
    arms(p, tg.L, tg.R, undefined, undefined, 1, 1);
    if (T > land) p.propTop = P.bundle(bx, by, rock * 13 + Math.sin(T * 6) * 2, 1);
    p.hands = T > land + .1; p.tilt += kf(T, [[land, 0], [hug, -7], [HS_IN + .2, -7], [HS_IN + .5, 0]]) + rock * 6 + kiss * 5; p.lean = rock * 3;
    return p;
  }
  // ---- INSIDE, right of the stool, always below the board ----
  if (T < NIGHT) {
    const g = GR; Object.assign(p, { x: IMZ, y: IF, k: IK, turn: -.5, bturn: -.3 });
    p.face = kf(T, [[IN, X('happy')], [ws('l06', 1), X('confused', { ew: .7 })], [ws('l06', 2), X('think')], [ws('l06', 4), X('proud')], [g[0].a, X('happy')], [g[0].m, X('happy', { s: .6 })], [g[0].m + .3, X('worried', { sw: .4 })], [g[1].m, X('worried', { sw: .5 })], [g[1].m + .25, X('shocked', { sw: .7 })], [g[2].m, X('shocked', { sw: .8 })], [g[2].m + .25, X('jaw', { sw: 1 })], [g[3].a + .6, X('jaw', { sw: .8 })], [g[3].m, X('jaw', { sw: 1 })], [g[3].m + .2, X('pop')], [BACK2 + .1, X('pop')], [BACK2 + .4, X('hopeful')], [WIDE, X('hopeful')], [TOTAL + .1, X('shocked', { sw: 1 })], [SLAP - .05, X('worried', { o: .3 })], [SLAP + .02, X('pop', { eh: 0 })], [SLAP + .3, X('worried', { sw: 1, eh: .9 })], [RULE + .8, X('worried', { sw: .5 })], [RULE + 1.6, X('think')], [ws('l12', 5), X('think')], [ws('l12', 9), X('hopeful', { ew: .6 })]]);
    p.look = kf(T, [[IN, [-1, -.8]], [ws('l06', 4), [-1, -.8]], [g[0].a - .1, [-1, .3]], [g[2].a, [-1, -.4]], [g[2].m + .3, [-1, .4]], [g[3].m + .3, [-.5, 0]], [BACK2 + .4, [-1, 0]], [WIDE, [-1, -.8]], [SLAP, [0, -.6]], [RULE + .5, [-1, -.8]]]);
    const rk = Math.max(...[0, 1, 2].map(i => pulse(g[i].m - .1, .7, T))), out = toBox(p, SX + 50, 1490), hold = { L: [126, 470], R: [334, 470] };
    const tg = kf(T, [[IN, base], [g[1].m + .3, base], [g[1].m + .55, hold], [g[2].m + .1, hold], [g[2].m + .3, { L: [60, 180], R: [400, 180] }, 'back'], [g[3].a + .3, { L: [60, 180], R: [400, 180] }], [g[3].a + .7, hold], [BACK2, hold], [BACK2 + .4, { L: [170, 470], R: [290, 470] }], [WIDE, { L: [170, 470], R: [290, 470] }], [TOTAL + .1, { L: [150, 600], R: [420, 250] }], [SLAP - .06, { L: [150, 600], R: [420, 250] }], [SLAP, { L: [150, 600], R: [250, 135] }, 'in'], [SLAP + .9, { L: [150, 600], R: [250, 135] }], [SLAP + 1.4, { L: [150, 600], R: [262, 330] }]]);
    arms(p, rk > .05 && T < g[2].m + .1 ? [lerp(tg.L[0], out[0], rk), lerp(tg.L[1], out[1], rk)] : tg.L, tg.R);
    p.x -= rk * 58; p.lean += -rk * 11 + kf(T, [[BACK2, 0], [BACK2 + .4, -7], [WIDE, -7], [WIDE + .2, 0]]); // lunges to hold on to his money
    if (T > OFF && T < OFF + .7) p.face = X('pop', { sw: 1 });
    if (T > TOTAL) p.handTop = 'R';
    p.tilt += kf(T, [[BACK2, 0], [BACK2 + .4, -8], [WIDE, -8], [WIDE + .2, 0], [SLAP - .02, 0], [SLAP + .06, 12, 'out'], [SLAP + .5, 6], [SLAP + 1, 2]]) + [ws('l06', 2), ws('l06', 4)].reduce((a, n) => a + pulse(n, .35, T) * 6, 0);
    p.sq = [0, 1, 2, 3].reduce((a, i) => a + pulse(g[i].m + .02, .25, T) * .08, 0) + pulse(SLAP, .25, T) * .1;
    p.jump = pulse(g[2].m + .02, .35, T) * 26 + pulse(g[3].m + .05, .4, T) * 24 + pulse(TOTAL, .3, T) * 20;
    p.zap = T > g[2].m - .05 && T < g[2].m + .7 ? 1 - (T - g[2].m + .05) / .75 : 0; p.droop = after(TOTAL + .1, .5, 'io', T); p.slap = pulse(SLAP, .35, T);
    return p;
  }
  // l13 NIGHT: hears the mother, ducks; l14: peeks out and whispers the follow line; then she is right there
  const hear = ws('l13', 1), duck = ws('l13', 4) - .05, peek = SAY - .12;
  p.x = MZX; p.turn = kf(T, [[NIGHT, 0], [hear, 0], [hear + .2, -.8], [peek, -.8], [peek + .3, 0], [REV - .02, 0], [REV + .1, -.8]]); p.bturn = kf(T, [[hear, 0], [hear + .2, -.5], [peek, -.3], [peek + .3, 0]]);
  p.face = kf(T, [[NIGHT, X('think')], [hear, X('think')], [hear + .12, X('pop')], [peek, X('worried', { sw: 1, ew: 1.1 })], [peek + .3, X('hopeful', { sw: 1, mw: .7 })], [ws('l14', 6), X('hopeful', { sw: 1, mw: .7 })], [ws('l14', 7), X('happy', { sw: 1, mw: .8 })], [REV, X('happy', { sw: 1 })], [REV + .1, X('pop')]]);
  p.look = kf(T, [[NIGHT, [0, 0]], [hear + .1, [-1, 0]], [peek, [-1, 0]], [peek + .3, [0, 0]], [ws('l14', 3), [0, 0]], [ws('l14', 3) + .1, [-1, 0]], [ws('l14', 4), [-1, 0]], [ws('l14', 4) + .1, [0, 0]], [REV, [0, 0]], [REV + .08, [-1, -.4]]]);
  const gone = LN('l14').e + .05;
  p.jump = kf(T, [[duck, 0], [duck + .1, 30, 'out'], [duck + .35, -470, 'in'], [peek, -470], [peek + .28, -118, 'back'], [REV, -118], [REV + .12, -40, 'back'], [gone, -40], [gone + .25, -480, 'in']]) + (T > REV && T < gone ? Math.sin(T * 60) * 4 : 0);
  p.sq = pulse(duck + .35, .2, T) * .12; p.lean = T > peek + .3 && T < REV ? Math.sin(T * 3) * 2 : 0;
  const tg = kf(T, [[NIGHT, { L: [150, 600], R: [262, 200] }], [NIGHT + .3, { L: [150, 600], R: [320, 600] }], [hear + .15, { L: [70, 200], R: [390, 200] }, 'back'], [duck, { L: [70, 200], R: [390, 200] }], [peek, { L: [150, 420], R: [310, 420] }], [peek + .3, { L: [150, 420], R: [330, 300] }], [ws('l14', 7) - .1, { L: [150, 420], R: [330, 300] }], [ws('l14', 7) + .1, { L: [150, 420], R: [395, 120] }, 'back'], [REV, { L: [150, 420], R: [395, 120] }], [REV + .12, { L: [70, 180], R: [390, 180] }, 'back']]); arms(p, tg.L, tg.R);
  return p;
}
// ================= HASSOUBA «حسّوبة» =================
function hassoubaPose() {
  const T = tf(); const p = { x: HSX, y: FLOOR, k: .9, breath: T * 2.1 + 1, blink: blink(.8, T), talk: talkOf('hassouba'), look: [1, 0], turn: .45, face: X('smirk'), calc: 'L', tilt: Math.sin(T * 1.2 + 1) * 1.5 };
  const SH = [150, 310], SY = 398, CALC = [200, 480], REST = [330, 590], ar = (L, Rt, bl, br) => arms(p, L, Rt, SH, SY, bl, br);
  if (T < IN) { // street: walks in, points at the money, wags her finger, then the deadpan stare
    p.x = kf(T, [[HS_IN - .3, -170], [HS_IN + .75, HSX, 'out']]); if (T < HS_IN + .75) { p.walk = (T - HS_IN) * 13; p.jump = Math.abs(Math.sin((T - HS_IN) * 13)) * 10; }
    const point = toBox(p, 470, 1050), wag = [400, 210];
    const tg = kf(T, [[HS_IN, { L: CALC, R: REST }], [ws('l04', 2) - .25, { L: CALC, R: REST }], [ws('l04', 2), { L: CALC, R: point }], [ws('l04', 3) - .1, { L: CALC, R: point }], [ws('l04', 3) + .1, { L: CALC, R: wag }], [IN, { L: CALC, R: wag }]]);
    if (T > ws('l04', 3) + .1 && T < IN) tg.R = [wag[0] + Math.sin(T * 14) * 18, wag[1]]; ar(tg.L, tg.R);
    p.face = kf(T, [[HS_IN, X('smirk')], [ws('l04', 2), X('explain')], [we('l04', 4), X('deadpan')]]);
    p.look = kf(T, [[HS_IN, [1, .2]], [ws('l04', 2), [1, .4]], [ws('l04', 3), [1, -.1]]]);
    return p;
  }
  // inside: chalk in hand, writes on the board above her
  Object.assign(p, { x: IHS, y: IF, k: IK, chalk: 'R' });
  const up = (k) => [350 + Math.sin(T * 22) * 9 * k, 150 + Math.cos(T * 17) * 9 * k], writes = [[ws('l06', 0), we('l06', 1)], [ws('l06', 4) - .1, we('l06', 4)], ...GR.map(g => [g.a, g.m + .25]), [BACK2 + .3, BACK2 + .9], [TOTAL - .25, TOTAL + .3], [ws('l12', 2) - .2, we('l12', 4)], [ws('l12', 5), we('l12', 7)]];
  let w = 0; for (const [a, b] of writes) w = Math.max(w, Math.min(E.io((T - a + .15) / .2), 1 - E.io((T - b) / .25)));
  const wipe = T > RULE && T < RULE + .6; if (wipe) w = 1;
  const R0 = [320, 560], U = up(w); ar(CALC, [lerp(R0[0], U[0], w), lerp(R0[1], U[1], w)], 1, w > .4 ? -1 : 1);
  p.face = kf(T, [[IN, X('explain')], [ws('l06', 5), X('smirk')], [GR[2].m, X('smirk')], [GR[3].a, X('deadpan')], [GR[3].m, X('smirk')], [BACK2, X('deadpan')], [BEAT, X('deadpan', { lid: .6 })], [BEAT + .2, X('deadpan', { lid: .95 })], [BEAT + .38, X('deadpan', { lid: .6 })], [SLAP + .3, X('deadpan')], [RULE + .2, X('explain')]]);
  p.look = kf(T, [[IN, [.8, -.8]], [ws('l06', 2), [.6, 0]], [GR[0].a, [1, .2]], [BACK2 + .3, [1, 0]], [BEAT + .05, [1, 0]], [BEAT + .15, [.1, 0]], [WIDE, [.1, 0]], [WIDE + .1, [.8, -.8]], [SLAP, [1, 0]], [RULE, [.8, -.8]], [ws('l12', 5), [.3, 0]]]);
  p.turn = kf(T, [[IN, .5], [BEAT + .05, .5], [BEAT + .2, .1], [WIDE, .1], [WIDE + .15, .5]]);
  return p;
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
    const x0 = 1150 - (i % 3) * 40, y0 = 1060, x = lerp(x0, REGX + (i % 3 - 1) * 24, u), y = lerp(y0, 1040, u) - Math.sin(u * Math.PI) * 220;
    s += i % 2 ? P.bill(x, y, u * 300, .9) : P.coin(x, y, 1.1, Math.cos(u * 16));
  }
  return s;
}
// ================= the COST CHARACTERS (l07-l08): each jumps in from the front, takes money off the stool, jumps out =================
const pileLevel = () => { let v = 1; for (const g of GR) if (tf() >= g.m) v = g.v1; return v; };
const scaled = (x, y, k, fn) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${fn((hx, hy) => [(hx - x) / k, (hy - y) / k])}</g>`;
function costCast() {
  const T = tf(); let s = ''; if (T < IN || T > BACK2 + .6) return s;
  const yOf = (g, off, end) => kf(T, [[g === GR[0] ? g.a - .08 : g.a - .34, IF + 900], [g === GR[0] ? g.a + .2 : g.a - .02, IF + off, 'back'], [end, IF + off], [end + .3, IF + 900, 'in']]);
  const handOf = (g, from) => { const u = kf(T, [[g.a + .1, 0], [g.m - .02, 1, 'io'], [g.m + .1, 1], [g.m + .38, 0]]); return [lerp(from[0], SX - 34, u), lerp(from[1], 1470, u)]; };
  { const g = GR[0], end = GR[1].a - .62; if (T > g.a - .35 && T < end + .32) { // 1. «أبو الإيجار»
    const p = { x: CX, y: yOf(g, 30, end), k: .74, breath: T * 2.5, look: [1, .4], grin: .15 + talkOf('landlord') * 1.7 + (T > we('p1', 3) ? .8 : 0), keys: 'L', tilt: Math.sin(T * 9) * 3 }, h = toBox(p, ...handOf(g, [CX + 90, p.y - 170])); // the hand travels with the body, so it never stretches in from off screen
    p.la = R.ik(140, 402, -1, 70, 250 + Math.sin(T * 12) * 12, -1); p.ra = R.ik(320, 402, 1, h[0], h[1], 1); if (T > g.m) p.propR = q => P.billFan(q.wx, q.wy - 6, 1.3, 1);
    s += R.landlord(p); face('landlord', p); } }
  { const g = GR[1], end = GR[2].a - .5; if (T > g.a - .35 && T < end + .32) { const y = yOf(g, 40, end), h = handOf(g, [CX + 110, y - 240]); s += scaled(CX - 20, y, 1.55, f => { const q = f(h[0], h[1]); return P.sack(0, 0, q[0], q[1], T < g.m ? 1 : 0, T > g.m, T, Math.abs(Math.sin(T * 14)) * 7, talkOf('sack')); }); } } // 2. «شوال البنّ»
  { const g = GR[2], end = LN('p3').e; if (T > g.a - .1 && T < end + .3) { const a = Math.min(clamp((T - g.a + .1) / .15), clamp((end + .3 - T) / .2)), h = handOf(g, [CX + 90, 1560]); s += P.bolt(CX + 10 + Math.sin(T * 5) * 8, 1330 + Math.sin(T * 7) * 6, h[0], h[1], T < g.m ? 1 : 0, T > g.m, T, a, talkOf('cloud')); } } // 3. «غيمة الكهربا»
  { const g = GR[3], end = BACK2 + .15; if (T > g.a - .35 && T < end + .32) { // 4. «كاسة الشاي»: shards become a glass, it holds out its hand: nothing left to take
    const y = T < end ? IF + 20 : yOf(g, 20, end), asm = E.io((T - g.a) / (we('l08', 1) - g.a)), hop = T > we('l08', 1) && T < g.m ? Math.abs(Math.sin(T * 12)) * 12 : 0;
    const h = [CX + 120 + Math.sin(T * 9) * 6, 1520];
    s += `<g opacity="${clamp((T - g.a + .2) / .2).toFixed(2)}">` + scaled(CX - 20, y, 2.7, f => { const q = f(h[0], h[1]); return P.teaGlass(0, -26, asm, q[0], q[1], 1, false, T, hop, 1.4); }) + `</g>`; } }
  GR.slice(0, 3).forEach(g => { const u = (T - g.m) / .55; if (u < 0 || u > 1) return; for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .4, x = SX + Math.cos(a) * 130 * u, y = 1470 + Math.sin(a) * 200 * u + 420 * u * u; s += `<g opacity="${(1 - u).toFixed(2)}">${j % 2 ? P.bill(x, y, u * 400 * (j - 2), .8) : P.coin(x, y, 1, Math.cos(u * 20 + j))}</g>`; } });
  return s;
}
function flySvg() { const T = t; if (T < GR[3].m + .2 || T > SLAP) return ''; const u = T - GR[3].m; return P.fly(SX + Math.sin(u * 5.2) * 60, 1440 - Math.min(1, u) * 40 + Math.sin(u * 8.3) * 26, T, 1.7); }
// ================= THE CHASE (cold open): the cost characters run off with his money along the street =================
const RUNY = 1590, runX = T => 2520 - 640 * T;
function chase() {
  const T = tf(), cx = runX(T); let s = '';
  for (let i = 0; i < 9; i++) { const u = (T * 1.1 + i / 9 + rnd(i)) % 1, x = cx - 260 + 90 * (i % 4) + u * 520, y = 1090 + rnd(i + 2) * 200 + u * 260; s += `<g opacity="${(1 - u).toFixed(2)}">${P.bill(x, y, u * 500 * (i % 2 ? 1 : -1), .95)}</g>`; }
  const st = T * 16, L = { x: cx - 325, y: RUNY, k: .8, walk: st, jump: Math.abs(Math.sin(st)) * 24, lean: -9, tilt: Math.sin(st) * 4, look: [-1, 0], grin: 1, breath: T * 3, keys: 'L', propR: q => P.billFan(q.wx, q.wy - 8, 1.5, 1) };
  L.la = R.ik(140, 402, -1, 40, 420 + Math.sin(st) * 30, 1); L.ra = R.ik(320, 402, 1, 410, 190 + Math.sin(st) * 16, -1);
  const hop = Math.abs(Math.sin(st * .8)) * 60, sx = cx - 95, sy = RUNY + 20 - hop;
  s += P.bolt(cx + 95, 1010 + Math.sin(T * 9) * 14, cx + 60, 1235, 0, true, T, 1, .7) + R.marzouq(marzouqPose()); face('marzouq', marzouqPose());
  s += scaled(sx, sy, 1.4, f => { const q = f(sx + 90, sy - 300); return P.sack(0, 0, q[0], q[1], 0, true, T, 0, .6); }) + R.landlord(L); face('landlord', L);
  const mz = marzouqPose(); for (let i = 0; i < 4; i++) { const u = (T * 1.8 + i / 4) % 1, [hx, hy] = toW(mz, 330, 170); s += P.drop(hx + 90 * u, hy - 60 * u + 120 * u * u, 1.3, 1 - u); }
  return s;
}
// ================= the board =================
function boardSvg() {
  const T = tf(); if (T >= RULE + .55) return B.rule({ t: T, head: 'قاعدة مرزوق', a: 'الإيراد', b: 'مش ربح', sub: 'الربح = اللي بيضل بالجيبة', tHead: RULE + .55, tA: ws('l12', 2), tB: ws('l12', 3), tSub: ws('l12', 5) });
  const led = B.ledger({ t: T, title: 'الإيراد', en: 'Revenue', amount: '300$', tTitle: ws('l06', 0), tEn: ws('l06', 1), tAmount: ws('l06', 4), rows: GR.map(g => ({ name: g.name, amt: g.amt, w: g.w, tName: g.a, tAmt: g.m })), total: { name: 'الربح', en: 'Profit', amt: '-30$', bad: true, tLine: BACK2 + .15, tAmt: TOTAL } });
  if (T < RULE) return led;
  const u = E.io((T - RULE) / .5), x = lerp(4960, 4050, u); // eraser, right to left
  return clipRect(led, 4040, 300, Math.max(1, x - 4040), 730) + B.eraser(x, 640 + Math.sin(u * 22) * 230);
}
// ================= CAMERA =================
function camera() {
  const T = t; let c;
  if (T < FL) { const q = tf(); c = { x: runX(q), y: 1070, z: kf(T, [[0, .95], [CO, .95], [CO + .1, .99, 'out'], [FL, 1.02, 'lin']]) }; if (T < CO) { c.y += Math.sin(T * 32) * 5; } }
  else if (T < WH) c = { x: 345, y: 950, z: kf(T, [[FL, 1.24], [WH, 1.3, 'lin']]) };
  else if (T < UF) c = { x: 785, y: 1000, z: kf(T, [[WH, 1.0], [CH - .05, 1.03, 'lin'], [CH + .06, 1.12, 'out'], [UF, 1.08]]) };
  else if (T < IN) c = { x: kf(T, [[UF, 785], [UF + .3, 700], [HS_IN, 700], [HS_IN + .6, 625]]), y: kf(T, [[UF, 1000], [HS_IN, 1000]]), z: kf(T, [[UF, 1.08], [HS_IN, 1.24], [HS_IN + .6, 1.04], [ws('l04', 3), 1.04], [ws('l04', 3) + .1, 1.08, 'out'], [ws('l04', 3) + .4, 1.04], [IN, 1.08, 'lin']]) };
  else if (T < CLOSE) { c = { x: 4500, y: kf(T, [[IN, 1070], [GR[0].a, 1090]]), z: kf(T, [[IN, 1.03], [GR[0].a, 1.06]]) }; for (const g of GR) c.z *= 1 + pulse(g.m, .3) * .03;
    const q = cuAt(T); if (q) { const u = (T - q[0]) / (q[1] - q[0]); c = q[2] === 'M' ? { x: IMZ - 20, y: 1522, z: 2 + .12 * u } : q[2] === 'C' ? { x: CX + 30, y: 1522, z: 2 + .12 * u } : { x: CX + 10, y: 1522, z: 2 + .12 * u }; } }
  else if (T < WIDE) c = { x: 4215, y: 1405, z: kf(T, [[CLOSE, 2.2], [WIDE, 2.3, 'lin']]) };
  else if (T < NIGHT) c = { x: 4500, y: 1090, z: 1.06 * (1 + pulse(TOTAL + .1, .35) * .035 + pulse(SLAP, .3) * .03) };
  else c = { x: kf(T, [[NIGHT, 640], [SAY, 588]]), y: 1010, z: kf(T, [[NIGHT, 1.04], [SAY, .99], [REV, .985, 'lin'], [REV + .1, 1.0, 'out']]) };
  const inside = T >= IN && T < NIGHT, d = inside ? .4 : T > NIGHT ? 1.8 : 1; c.x += Math.sin(T * .7) * 4 * d; c.y += Math.cos(T * .53) * 3 * d; c.r = Math.sin(T * .4) * .25 * d;
  for (const [t0, a] of [[GR[3].m, 5], [TOTAL + .1, 9], [SLAP, 8], [OFF, 10], [REV, 9]]) if (T > t0 && T < t0 + .35) { const s = shake(a * (1 - (T - t0) / .35), 45); c.x += s[0]; c.y += s[1]; }
  let blur = 0; for (const [b, d0] of [[FL, 520], [WH, 520], [IN, 420]]) { const q = T - b, W = .12; if (Math.abs(q) < W) { const u = 1 - Math.abs(q) / W; blur = Math.max(blur, u * 26); c.x += (q < 0 ? 1 : -1) * d0 * E.in(u); } }
  if (window.COVER) Object.assign(c, { y: 1070, z: 1.0, r: 0 });
  c.blur = blur; return c;
}
// ================= captions (bottom zone only; off while the tags/end card carry the words) =================
const CAP_OFF = new Set(['l08']);
const CAPS = []; (function () {
  let cur = null; TL.words.filter(w => !CAP_OFF.has(w.line)).forEach(w => { if (!cur || cur.line !== w.line || cur.words.length >= 3 || /[،.!؟:]/.test(cur.words[cur.words.length - 1].punct)) { cur = { line: w.line, words: [] }; CAPS.push(cur); } cur.words.push(w); });
  CAPS.forEach((c, i) => { c.s = c.line === 'l11' ? SLAP - .14 : c.words[0].s - .04; /* l11 waits until Abu Shukri has landed */ const n = CAPS[i + 1]; const le = LN(c.line).e; const li = TL.lines.findIndex(l => l.id === c.line), nl = TL.lines[li + 1]; c.e = n && n.line === c.line ? n.words[0].s - .04 : Math.min(le + .3, n ? n.words[0].s - .06 : 1e9, nl ? nl.s - .1 : 1e9); });
})();
function captionHTML() {
  const c = CAPS.find(c => t >= c.s && t < c.e); if (!c) return '';
  if (/^p/.test(c.line)) { const q = cuAt(t); if (!q || q[2] === 'M') return ''; } // the thieves' words show in their close-ups; in the wide shots the board shows the amount
  const u = E.back((t - c.s) / .18), who = { marzouq: 'mz', hassouba: 'hs', narrator: 'na', landlord: 'na', sack: 'na', cloud: 'na' }[c.words[0].who];
  return `<div class="cap ${who}${t >= IN && t < CLOSE && !cuAt(t) || t >= WIDE && t < NIGHT ? ' in' : ''}"><div class="g tx" data-n="caption" data-z="bot" style="transform:scale(${(.88 + .12 * u).toFixed(3)})">${c.words.map(w => `<span class="w${t >= w.s - .02 && t < w.e + .1 ? ' on' : ''}">${w.w}</span>`).join('')}</div></div>`;
}
// ================= render =================
const EXT = Wd.exterior(), INT = Wd.interior(); let built = null, CAM = null;
function setT(tt) {
  const inside = tt >= IN && tt < NIGHT; if (built !== inside) { document.getElementById('ext').innerHTML = inside ? INT : EXT; built = inside; }
  t = tt; clipN = 0; defs.length = 0; FACES = []; const T = t, cam = CAM = camera(); let dyn = '', top = '', ov = '';
  const night = clamp((T - NIGHT) / .35);
  // café front: lights, shutter
  const glow = T < WH ? (T < FL ? .9 : .2) : T < NIGHT ? .75 : lerp(.75, 1, night);
  if (!inside) dyn += Wd.lights(glow, T) + Wd.shutter(T < FL ? 1 : T < WH ? .42 : E.out((T - WH - .05) / .55), T > WH && T < WH + .6 ? 1 - Math.abs((T - WH - .35) / .3) : 0);
  if (T < FL) { dyn += Wd.counter(0) + chase();
  } else if (T < WH) { // FLASHBACK (sepia): the mother hands him her gold in a cloth
    const g0 = FL + .2, mzP = marzouqPose();
    const mp = { x: 210, y: FLOOR, k: .95, breath: T * 1.8, blink: 0, face: X('happy'), turn: .4, look: [1, 0], tilt: 3 };
    const u = E.io((T - g0) / .45), give = { L: [300, 470], R: [380, 470] };
    const tg = kf(T, [[FL, { L: [280, 520], R: [360, 520] }], [g0, give], [g0 + .45, { L: [250, 560], R: [400, 380] }]]); mp.la = R.ik(162, 408, -1, tg.L[0], tg.L[1], 1); mp.ra = R.ik(298, 408, 1, tg.R[0], tg.R[1], tg.R[1] < 390 ? -1 : 1);
    const M = R.mother(mp); dyn += M.svg + R.marzouq(mzP); face('mother', mp); face('marzouq', mzP);
    if (u < 1) { const a = toW(mp, 340, 440), b = toW(mzP, 200, 470), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 70; top += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${R.gold(1.1, T * .9)}</g>` + sparkles(x, y - 30, 110, 7, 0, 1); }
    else { const b = toW(mzP, 200, 440); top += sparkles(b[0], b[1], 100, 5, .3, .9); }
  } else if (T < IN) { // STREET (day)
    const mz = marzouqPose(), hs = hassoubaPose();
    dyn += customers() + R.marzouq(mz); face('marzouq', mz);
    if (mz.hands) for (const side of [-1, 1]) { const [hx, hy] = wrist(mz, side); dyn += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="${24 * mz.k}" fill="${R.C.skin}"/>`; }
    dyn += Wd.counter(T > COIN0 ? kf(T, [[COIN0, 0], [COIN0 + .15, 1], [CH, 1], [CH + .1, 0]]) : 0) + coinStream();
    if (T > HS_IN - .3) { dyn += R.hassouba(hs); face('hassouba', hs); }
    for (let i = 0; i < 6; i++) { const t0 = (i < 3 ? UF + .55 : 1e9) + (i % 3) * .3, u = (T - t0) / 1.1; if (u > 0 && u < 1) { const [hx, hy] = toW(mz, 230, 330), sd = i % 2 ? 1 : -1; top += P.heart(hx + sd * (150 + 30 * u) + Math.sin(u * 8 + i) * 12, hy - u * 230, 1 + u * .6, 1 - u); } }
  } else if (T < NIGHT) { // INSIDE: the board on top, everybody below it
    const mz = marzouqPose(), hs = hassoubaPose();
    dyn += boardSvg() + P.stool(SX, IF, pileLevel()) + flySvg() + (cuAt(T) && cuAt(T)[2] !== 'M' ? '' : R.marzouq(mz)); face('marzouq', mz);
    if (mz.zap > 0) { const [hx, hy] = toW(mz, 230, 60); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35; dyn += `<path d="M${(hx + Math.cos(a) * 54).toFixed(1)} ${(hy + Math.sin(a) * 36 + 40).toFixed(1)} l${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 50).toFixed(1)}" stroke="#2B211C" stroke-width="11" stroke-linecap="round" opacity="${mz.zap.toFixed(2)}"/>`; } }
    if (mz.slap > 0) { const [hx, hy] = toW(mz, 250, 120); dyn += `<g opacity="${mz.slap.toFixed(2)}" stroke="${mk}" stroke-width="8" stroke-linecap="round">${[0, 1, 2, 3, 4].map(i => { const a = -Math.PI * (.15 + i * .17); return `<path d="M${(hx + Math.cos(a) * 62).toFixed(1)} ${(hy + Math.sin(a) * 62).toFixed(1)} l${(Math.cos(a) * 36).toFixed(1)} ${(Math.sin(a) * 36).toFixed(1)}"/>`; }).join('')}</g>`; }
    for (const [t0, side] of [[GR[1].m + .2, 1], [GR[2].m + .2, -1], [GR[3].m + .2, 1], [SLAP + .05, -1], [SLAP + .1, 1]]) { const u = (T - t0) / .6; if (u > 0 && u < 1) { const [hx, hy] = toW(mz, 230 + side * 120, 170); top += P.drop(hx + side * 60 * u, hy - 40 * u + 200 * u * u, 1.4, 1 - u); } }
    { const q = cuAt(T); if (!q || q[2] === 'M') { dyn += R.hassouba(hs); face('hassouba', hs); } } dyn += costCast(); // out of the thieves' close-ups (no half faces at the edge)
    if (T > SLAP - .42) { // «أبو شكري» pops up between them laughing, then stays and learns the rule too
      const y = kf(T, [[SLAP - .42, IF + 900], [SLAP - .16, IF - 10, 'back']]), ab = { x: 4470, y, k: .74, laugh: kf(T, [[RULE + .4, 1], [RULE + 1.1, .1]]), shake: T < RULE + .6 ? T : 0, shawarma: 1, ra: [40, 150], la: [14, 6], breath: T * 2 };
      dyn += R.abuShukri(ab); face('abushukri', ab); }
  } else { // NIGHT: the mother's shadow approaches, Marzouq hides behind the counter
    const mz = marzouqPose();
    const sx = kf(T, [[ws('l13', 1) - .3, -120], [ws('l13', 6), 225, 'out'], [REV, 238, 'lin']]), walk = Math.min(T, ws('l13', 6)) * 7, rev = T >= REV;
    const sh = R.mother({ x: sx, y: FLOOR + 10, k: 1.22, walk, bag: 1, breath: 0, face: rev ? X('worried', { by: 6, s: -.5 }) : X('neutral'), look: [1, .4], tilt: rev ? 5 : 0, la: R.ik(162, 408, -1, 110, 600, 1), ra: rev ? R.ik(298, 408, 1, 300, 560, 1) : R.ik(298, 408, 1, 350, 590 + Math.sin(walk) * 20, 1), turn: .4, jump: pulse(REV, .25) * 24 });
    dyn += `<ellipse cx="230" cy="960" rx="520" ry="560" fill="url(#glow)" opacity="${(night * .95).toFixed(2)}"/><g ${rev ? '' : 'filter="url(#sil)"'} opacity="${(clamp((T - ws('l13', 1) + .3) / .3) * (rev ? 1 : .94)).toFixed(2)}">${sh.svg}</g>`;
    dyn += clipRect(R.marzouq(mz), 300, -400, 1200, 1545) + Wd.counter(0); if (toW(mz, 230, 335)[1] < 1160) face('marzouq', mz);
    if (T > ws('l13', 6) + .1) { const [hx, hy] = toW(mz, 340, 140); top += P.drop(hx + 20, hy + ((T * 120) % 60), 1.4, .9); }
    if (T >= SAY + .15) { const u = E.back((T - SAY - .15) / .35), b = 1 + pulse(ws('l14', 7), .4) * .06; ov += `<div class="fol tx" data-n="follow" data-z="top" style="transform:translate(-50%,0) scale(${(u * b).toFixed(3)})"><div class="f1">تابعنا <span style="display:inline-block;font-size:.72em;transform:rotate(${(Math.sin((T - SAY) * 14) * 16).toFixed(1)}deg)">🔔</span></div><div class="f2">@ehkeeli.business</div></div>`; }
  }
  // hook: over the whole chase and the freeze frame
  { const out = clamp((FL - .02 - T) / .12); if (out > 0) ov += `<div class="hook tx" data-n="hook" data-z="top" style="opacity:${out.toFixed(2)};transform:rotate(-1deg) scale(${(.92 + .08 * out).toFixed(3)})"><span class="hl" style="--p:1">300$ بأول يوم…</span><br>وطلع خسران؟</div>`; }
  // the day's takings (top zone, above the sign)
  if (T >= COIN0 && T < UF + .25) { const v = Math.round(300 * E.io((tf() - COIN0) / (CH - COIN0))), k = E.back((T - COIN0) / .25) * (1 + pulse(CH, .3) * .15), a = clamp((UF + .25 - T) / .15); ov += `<div class="money tx" data-n="takings" data-z="top" style="opacity:${a.toFixed(2)};transform:translate(-50%,0) scale(${k.toFixed(3)})">${v}$</div>`; }
  // end card (iris)
  if (T >= ENDC) {
    const u = E.io((T - ENDC) / .45), r = lerp(0, 1400, u);
    const ap = { x: 540, y: 1730, k: .7, jump: Math.abs(Math.sin((T - ENDC) * 5)) * 26, sq: -Math.abs(Math.sin((T - ENDC) * 5)) * .03, breath: T * 2.3, blink: blink(.2), face: X('happy'), look: [0, 0], talk: 0, tilt: Math.sin(T * 3) * 3 };
    const wv = T > ENDC + .5 ? Math.sin((T - ENDC - .5) * 7) * 30 : 0; arms(ap, [120, 575], kf(T, [[ENDC, [342, 575]], [ENDC + .5, [420, 160], 'back']]).map((v, i) => v + (i === 0 ? wv : 0)));
    const ins = u > .55;
    ov += `<div class="endc" style="clip-path:circle(${r.toFixed(0)}px at 540px 960px)"><svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0">${R.marzouq(ap)}</svg>
      ${ins ? `<div class="eA tx" data-n="end-title" data-z="mid"><img src="${window.LOGO}" width="150"><div class="e1">قهوة مرزوق · الحلقة 1</div><div class="eq">بدّك تعرف أكتر عن البزنس<br>ومصطلحاته؟</div></div><div class="eB tx" data-n="end-follow" data-z="mid"><div class="e2" style="transform:scale(${(1 + Math.sin((T - ENDC) * 6) * .04).toFixed(3)})">تابعنا <span style="display:inline-block;font-size:.68em;transform:rotate(${(Math.sin((T - ENDC) * 14) * 18).toFixed(1)}deg)">🔔</span></div><div class="e3" dir="ltr">@ehkeeli.business</div></div>` : ''}</div>`;
  }
  ov += captionHTML();
  const camT = `translate(540 960) scale(${cam.z.toFixed(4)}) rotate(${cam.r.toFixed(3)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`;
  document.getElementById('cam').setAttribute('transform', camT);
  document.getElementById('dyn').innerHTML = `<defs>${defs.join('')}<filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 .06  0 0 0 0 .05  0 0 0 0 .14  0 0 0 1 0"/></filter></defs>` + dyn + top;
  const fl = T >= FL && T < WH, frz = FROZEN() && !window.COVER;
  document.getElementById('svgroot').style.filter = cam.blur > .5 ? `blur(${(cam.blur * .5).toFixed(1)}px)${fl ? ' sepia(.55)' : ''}` : fl ? 'sepia(.6) saturate(.9) contrast(1.05)' : frz ? 'saturate(.35) contrast(1.08)' : 'none';
  const tint = document.getElementById('tint');
  tint.style.background = T >= NIGHT - .05 ? '#3B3F86' : '#FF9A3C'; tint.style.opacity = T >= NIGHT - .05 ? (night * (T > REV ? .34 : .6)).toFixed(3) : (T > WH && !inside ? .08 : 0).toFixed(3);
  if (T > OFF && T < OFF + .62) { const k = T - OFF; tint.style.background = '#12122A'; tint.style.opacity = (k < .08 || (k > .16 && k < .5) ? .86 : .15).toFixed(2); }
  document.getElementById('flash').style.opacity = Math.max(pulse(FL - .02, .16) * .22, T > CO && T < CO + .1 ? .35 * (1 - (T - CO) / .1) : 0).toFixed(3);
  document.getElementById('vig').style.opacity = fl ? 1 : .5;
  document.getElementById('ov').innerHTML = ov;
}
// every visible text element with its zone and screen box, plus the faces and the painted shop sign (for the automated overlap check).
// Glyph boxes of SVG text include empty line space above/below: board texts are trimmed to their ink height.
window.textBoxes = () => [...document.querySelectorAll('.tx')].filter(e => +(getComputedStyle(e).opacity || 1) > .04).map(e => { const r = e.getBoundingClientRect(), b = e.dataset.z === 'board', y = b ? r.height * .2 : 0; return { n: e.dataset.n, z: e.dataset.z, x0: +r.left.toFixed(1), y0: +(r.top + y).toFixed(1), x1: +r.right.toFixed(1), y1: +(r.bottom - y).toFixed(1) }; }).filter(b => b.x1 - b.x0 > 2 && b.y1 - b.y0 > 2 && b.x1 > 0 && b.x0 < 1080 && b.y1 > 0 && b.y0 < 1920);
window.keepClear = () => { if (t >= ENDC) return []; const s = ([x, y]) => [540 + (x - CAM.x) * CAM.z, 960 + (y - CAM.y) * CAM.z], out = FACES.map(([n, a, b]) => { const p = s(a), q = s(b); return { n: 'face:' + n, x0: p[0], y0: p[1], x1: q[0], y1: q[1] }; }); if (t < FL) for (const [a, b] of [[[1475, 575], [2065, 675]], [[2165, 575], [2825, 665]]]) { const p = s(a), q = s(b); out.push({ n: 'shop sign', x0: p[0], y0: p[1], x1: q[0], y1: q[1] }); }
  if (!(t >= IN && t < NIGHT)) { const p = s([460, 550]), q = s([1100, 670]); out.push({ n: 'shop sign', x0: p[0], y0: p[1], x1: q[0], y1: q[1] }); } return out; };
// ================= sfx cues =================
const CUES = []; const cue = (tt, f, db = -12) => CUES.push({ t: +Math.max(0, tt).toFixed(3), f, db });
const SF = 'assets/series/marzouq/sfx/', GS = 'assets/sfx/';
(function () {
  cue(0.0, SF + 'sack-steps.mp3', -12); cue(0.02, SF + 'keys-jingle.mp3', -15); cue(.5, SF + 'footsteps.mp3', -13); cue(.9, SF + 'coins.mp3', -17); cue(CO - .03, SF + 'record-scratch.mp3', -9); cue(FL - .12, GS + 'whoosh-fast.mp3', -13); cue(FL + .2, SF + 'twinkle.mp3', -12);
  cue(WH - .12, GS + 'whoosh-fast.mp3', -13); cue(WH + .02, SF + 'shutter-roll.mp3', -12); cue(WH + .1, SF + 'crowd-murmur.mp3', -21);
  cue(COIN0, SF + 'coins-drop.mp3', -13); cue(COIN0 + .05, SF + 'tick-roll.mp3', -18); cue(CH, SF + 'cash-ching.mp3', -11); cue(CH + .1, SF + 'boing.mp3', -17);
  cue(UF + .2, GS + 'pop.mp3', -16); [0, 1, 2].forEach(i => cue(UF + .55 + i * .35, SF + 'heart-pop.mp3', -16));
  cue(HS_IN - .1, SF + 'footsteps.mp3', -16); cue(ws('l04', 2), GS + 'tick.mp3', -15); cue(KISS - .05, SF + 'kiss.mp3', -12);
  cue(IN - .12, GS + 'whoosh-fast.mp3', -14); cue(ws('l06', 0), SF + 'chalk.mp3', -16); cue(ws('l06', 1), GS + 'pop.mp3', -17); cue(ws('l06', 4), SF + 'cash-register.mp3', -15); cue(ws('l06', 5), GS + 'riser-short.mp3', -20);
  cue(GR[0].a - .3, SF + 'keys-jingle.mp3', -13); cue(GR[1].a - .35, SF + 'sack-steps.mp3', -13); cue(GR[2].a - .25, SF + 'zap.mp3', -13); cue(GR[2].m, SF + 'zap.mp3', -12); cue(GR[3].a, SF + 'glass-assemble.mp3', -12);
  GR.forEach((g, i) => { cue(g.a, SF + 'chalk.mp3', -20); if (i < 3) cue(g.m - .02, SF + 'bills-grab.mp3', -11); cue(g.m + .03, GS + 'hit.mp3', -18); });
  cue(GR[3].m + .2, SF + 'sad-trombone.mp3', -14); cue(BACK2 + .2, SF + 'chalk.mp3', -18); cue(BEAT - .08, SF + 'fly-buzz.mp3', -13);
  cue(WIDE - .05, GS + 'whoosh-fast.mp3', -17); cue(TOTAL, SF + 'stamp.mp3', -9); cue(SLAP - .02, SF + 'slap.mp3', -9);
  cue(RULE, GS + 'whoosh.mp3', -16); cue(RULE + .55, GS + 'pop.mp3', -15); cue(ws('l12', 2) - .2, SF + 'chalk.mp3', -17); cue(ws('l12', 3), GS + 'snap.mp3', -16); cue(ws('l12', 5), SF + 'chalk.mp3', -17);
  cue(OFF, SF + 'zap.mp3', -11); cue(OFF + .5, GS + 'pop.mp3', -14); cue(NIGHT, GS + 'whoosh-deep.mp3', -16); cue(ws('l13', 1) - .3, SF + 'heels.mp3', -12); cue(ws('l13', 1) + .1, SF + 'gulp.mp3', -14); cue(ws('l13', 4), GS + 'whoosh-fast.mp3', -16); cue(SAY + .1, GS + 'pop.mp3', -15); cue(ws('l14', 7), SF + 'twinkle.mp3', -17); cue(REV, SF + 'stamp.mp3', -9); cue(LN('l14').e + .08, SF + 'boing.mp3', -14);
})();
window.CUES = CUES; window.S = S; window.setT = setT;
window.MUSIC = { // mood plan: bouncy -> stop on the record scratch -> playful at the board -> SILENCE on the beat/punchline -> warm rule -> tense cliffhanger -> end
  beds: [[0, CO, 'assets/music/upbeat-1.mp3', 0, .04], [FL, BEAT, 'assets/music/curious-2.mp3', 0, .12], [RULE + .15, NIGHT + .1, 'assets/music/uplifting-1.mp3', 4, .3], [NIGHT, REV, 'assets/music/tense-1.mp3', 0, .05], [REV + .1, END, 'assets/music/upbeat-1.mp3', 8, .3]],
  stings: [[REV, 'assets/series/marzouq/sfx/sting-tense.mp3', -11]]
};
