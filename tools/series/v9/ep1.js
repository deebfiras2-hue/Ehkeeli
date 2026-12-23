// «قهوة مرزوق» episode 1, v9: «محكمة أم مرزوق» (new story, owner's choice). His mother is the judge; the costs are the witnesses. setT(t) renders time t deterministically.
// Needs window.RIG, WORLD, COURT, PROPS, BOARD and window.TL (timeline.json from prep.py). Exposes CUES, MUSIC, END, textBoxes() and keepClear() for render.js.
const R = RIG, P = PROPS, B = BOARD, C = COURT, TL = window.TL, kf = R.kf, E = R.ease, clamp = R.clamp, lerp = R.lerp;
const LN = id => TL.lines.find(l => l.id === id), WO = (id, k) => TL.words.find(w => w.line === id && w.k === k);
const ws = (id, k) => WO(id, k).s, we = (id, k) => WO(id, k).e;
// last shot (LOOP): her gavel goes up again = the first frame, so the reel loops
const LOOP = LN('j7').e + .34, END = +(LOOP + .3).toFixed(2); window.END = END;
const rnd = i => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const mk = '#FFD23F', ink = '#1B1A2E';
const X = (n, o) => Object.assign({ sk: 0, lid: 0, pop: 0, sw: 0 }, R.EX[n], o || {});
// ---------- beats (all derived from the voice timeline) ----------
const G0 = .1;                                                         // first gavel hit
const M1 = LN('m1').s - .06, H1 = LN('h1').s - .08, W1 = ws('h1', 1) - .06, J2 = LN('j2').s - .08;
const IN = LN('h2').s - .06;                                           // cut to the evidence board
const GR = [ // the witnesses: [entrance, word with the amount], money pile level before/after
  { a: LN('p1').s, m: ws('p1', 2), v0: 1, v1: .5, name: 'الإيجار', amt: '-150$', w: 190 },
  { a: LN('p2').s, m: ws('p2', 3), v0: .5, v1: .17, name: 'القهوة', amt: '-100$', w: 170 },
  { a: LN('p3').s, m: ws('p3', 1), v0: .17, v1: 0, name: 'الكهربا', amt: '-50$', w: 200 },
  { a: ws('l08', 0), m: ws('l08', 2), v0: 0, v1: 0, name: 'كاسات الشاي', amt: '-30$', w: 340 }];
const NX0 = LN('n1').s - .14, NX1 = LN('n1').e + .02, HU0 = ws('h2', 1) - .1, HU1 = ws('h2', 5) - .08; // judge: «اللي بعده!»; Hassouba close-ups
const OFF = ws('p3', 3);
const CU = [[IN, HU0, 'H'], [HU1, GR[0].a - .02, 'H'], [GR[0].a + .12, GR[0].m - .04, 'T'], [GR[1].a + .1, GR[1].m - .04, 'T'], [GR[1].m + .36, GR[2].a - .22, 'M'], [GR[2].a + .02, GR[2].m - .06, 'C'], [GR[2].m + .46, LN('p3').e + .06, 'C']];
const cuAt = T => CU.find(c => T >= c[0] && T < c[1]);
const JQ = LN('j3').s - .1, m2A = LN('m2').s - .12, WIDE = ws('m2', 1) - .08, TOTAL = WIDE + .06;  // judge asks; he answers; -30$
const J4 = LN('j4').s - .3, G1 = ws('j4', 0), G2 = ws('j4', 1), GUILT = ws('j4', 2) - .06, CAGE = ws('j4', 3) + .02;
const RULE = LN('j5').s - .28, J6 = LN('j6').s - .1, G3 = we('j6', 4) + .02, SINK = LN('m3').s - .14, MOM = LN('j7').s - .1, FALL = MOM + .32;
const GN = LN('n1').s - .02, HITS = [G0, GN, G1, G2, G3], isNX = T => T >= NX0 && T < NX1;
const isWall = T => T >= IN && T < JQ && !isNX(T) || T >= m2A && T < J4 || T >= RULE && T < J6;
const setOf = T => isWall(T) ? 'wall' : T >= SINK && T < LOOP ? 'kitchen' : 'room';
// which shot: J judge close-up, M dock close-up, H Hassouba, W wide
const shot = T => T < M1 ? 'J' : T < H1 ? 'M' : T < W1 ? 'H' : T < J2 ? 'W' : T < IN || isNX(T) ? 'J' : T < JQ ? 'wall' : T < m2A ? 'J' : T < J4 ? 'wall' : T < GUILT ? 'J' : T < RULE ? 'M' : T < J6 ? 'wall' : T < SINK || T >= LOOP ? 'J' : 'S';
const S = { M1, H1, W1, J2, IN, JQ, WIDE, J4, GUILT, CAGE, RULE, J6, SINK, MOM, GR: GR.map(g => [g.a, g.m]) };
const IF = 1700, IMZ = 4836, IHS = 4176, SX = 4634, CX = 4425, IK = .8;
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
const FROZEN = () => false;
const tf = () => t;                  // pose time (freezes during the record scratch)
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
// ================= the JUDGE «أم مرزوق» =================
function judgePose() {
  const T = t; let up = 0, down = 0;
  for (const h of HITS) { up = Math.max(up, h === G0 ? (T < h ? 1 - E.in(T / h) : 0) : T < h ? kf(T, [[h - .26, 0], [h - .09, 1], [h, 0, 'in']]) : 0); down = Math.max(down, T >= h ? kf(T, [[h, 1], [h + .16, 1], [h + .4, 0]]) : 0); }
  if (T >= LOOP) up = E.io((T - LOOP) / .26);
  const hit = Math.max(...HITS.map(h => pulse(h, .22)));
  const p = { x: 1000, y: 1276, k: .95, robe: 1, wig: 1, breath: T * 2, blink: blink(.5), talk: talkOf('mother'), jump: hit * 14, sq: hit * .05, tilt: Math.sin(T * 1.4) * 1.5, look: [.5, .2], turn: .3 };
  p.angry = kf(T, [[J2, 1], [J2 + .15, 0], [IN, 0], [JQ, .6], [J4 - .01, .6], [J4, 1]]);
  if (isNX(T) || T >= LOOP) p.angry = 1;
  p.face = T < M1 || isNX(T) || T >= LOOP ? X('worried', { by: 2, s: -.6, o: .35 }) : T < J2 ? X('worried', { by: 4, s: -.5 }) : T < IN ? X('confused', { by: -12, mw: .7 }) : T < J4 ? X('neutral', { by: 5, s: -.2, mw: .7 }) : T < J6 ? X('worried', { by: 3, s: -.4, o: .2 }) : kf(T, [[J6, X('worried', { by: 4, s: -.3 })], [ws('j6', 1), X('worried', { by: 4, s: -.3 })], [ws('j6', 1) + .15, X('neutral', { by: 0, s: .9, o: .1 })]]);
  if (T >= J2 && T < IN) { p.tilt += 9 * E.out((T - J2) / .3); p.turn = -.2; p.look = [-1, -.3]; }
  if (T >= JQ && T < m2A) { p.tilt += -6; p.lean = 3 * E.io((T - JQ) / .5); p.look = [1, .3]; }
  if (T >= J6 && T < LOOP) { p.angry = kf(T, [[ws('j6', 1), 1], [ws('j6', 1) + .2, .55]]); }
  const hx = 372, hy = lerp(lerp(395, 190, up), 408, down), L = T >= J2 && T < IN ? [122, 205 + Math.sin(T * 16) * 8] : T >= J6 && T < LOOP && T > ws('j6', 1) - .15 ? kf(T, [[ws('j6', 1) - .15, [110, 440]], [ws('j6', 1) + .1, [88, 250], 'back']]) : [110, 440];
  p.la = R.ik(162, 408, -1, L[0], L[1], L[1] < 390 ? -1 : 1); p.ra = R.ik(298, 408, 1, hx, hy, hy < 370 ? -1 : 1);
  const rot = lerp(lerp(24, -28, up), 82, down); p.propR = q => C.gavel(q.wx, q.wy, rot, .82);
  if (T >= J6 && T < LOOP && T > ws('j6', 1) - .15) p.propTop = `<g transform="translate(${L[0] - 22} ${L[1] - 40}) rotate(-72)">${C.plate(0, 0, 0, .85)}</g>`;
  return p;
}
const impact = (x, y, h) => { const u = (t - h) / .3; if (u < 0 || u > 1) return ''; let s = ''; for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + .5) / 7, r = 46 + 60 * E.out(u); s += `<path d="M${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r * .8).toFixed(1)} l${(Math.cos(a) * 34).toFixed(1)} ${(Math.sin(a) * 28).toFixed(1)}" stroke="${mk}" stroke-width="9" stroke-linecap="round" opacity="${(1 - u).toFixed(2)}"/>`; } return s; };
// ================= MARZOUQ =================
function mzRoom() { // in the dock
  const T = t, p = { x: 1380, y: 1640, k: .72, breath: T * 2.6, blink: blink(.3), talk: talkOf('marzouq'), look: [-1, -.4], turn: -.35, bturn: -.2, tilt: Math.sin(T * 2) * 2, lean: 0, jump: 0, sq: 0 };
  if (T < J2) {
    p.face = kf(T, [[M1, X('worried', { sw: 1, ew: .8, o: .1 })], [ws('m1', 3) - .1, X('worried', { sw: 1, ew: .8, o: .1 })], [ws('m1', 3) + .1, X('excited', { sw: 1, o: .2 })], [H1, X('happy', { sw: .6 })], [W1, X('happy')], [ws('h1', 3), X('confused', { ew: .8, sw: .6 })]]);
    p.look = kf(T, [[M1, [-1, -.5]], [ws('m1', 3), [-1, -.5]], [ws('m1', 3) + .15, [0, 0]]]);
    const sh = Math.sin(T * 38) * 3 * (T < ws('m1', 3) ? 1 : .2), cash = E.back((T - ws('m1', 3) + .15) / .3);
    arms(p, [lerp(120, 62, clamp(cash)), lerp(480, 300, clamp(cash)) + (cash > .9 ? Math.sin(T * 10) * 9 : 0)], [386 + sh, 215 + sh]); // right hand up: the oath
    if (cash > .02) p.propL = q => P.billFan(q.wx, q.wy - 6, 1.35 * Math.min(1, cash), 1) + `<circle cx="${q.wx}" cy="${q.wy}" r="24" fill="${R.C.skin}"/>`;
    p.jump = pulse(ws('m1', 4), .3) * 22 + pulse(ws('m1', 2), .3) * 12; return p;
  }
  // the verdict
  p.face = kf(T, [[GUILT, X('hopeful', { sw: 1 })], [CAGE - .04, X('hopeful', { sw: 1 })], [CAGE + .06, X('pop')], [CAGE + .5, X('pop')], [CAGE + .75, X('worried', { sw: 1, s: -1 })]]);
  p.look = [0, 0]; p.turn = 0; p.bturn = 0; p.jump = pulse(CAGE, .3) * 30; p.sq = pulse(CAGE + .1, .25) * .1;
  const g = kf(T, [[GUILT, [[190, 440], [270, 440]]], [CAGE, [[190, 440], [270, 440]]], [CAGE + .1, [[60, 190], [400, 190]], 'back'], [CAGE + .5, [[60, 190], [400, 190]]], [CAGE + .75, [[148, 440], [312, 440]]]]); arms(p, g[0], g[1]); return p;
}
function mzWall() { // by the evidence table
  const T = t, g = GR, p = { x: IMZ, y: IF, k: IK, breath: T * 2.3, blink: blink(.3), talk: talkOf('marzouq'), look: [0, 0], turn: -.5, bturn: -.3, tilt: Math.sin(T * 1.3) * 1.5, lean: Math.sin(T * .9) * .8, jump: 0, sq: 0, droop: 0 };
  const base = { L: [118, 575], R: [342, 575] }, hold = { L: [126, 470], R: [334, 470] };
  if (T >= RULE) { p.turn = 0; p.bturn = 0; p.face = kf(T, [[RULE, X('worried', { sw: .5 })], [ws('j5', 3), X('think')], [ws('j5', 7), X('worried', { sw: .3 })]]); p.look = kf(T, [[RULE, [-1, -.8]], [ws('j5', 6), [-1, -.8]], [ws('j5', 6) + .2, [0, 0]]]); arms(p, [148, 430], [312, 430]); return p; }
  p.face = kf(T, [[IN, X('confused', { ew: .7 })], [ws('h2', 2), X('excited')], [ws('h2', 4), X('proud')], [ws('h2', 6), X('proud')], [g[0].a, X('happy')], [g[0].m, X('happy', { s: .6 })], [g[0].m + .3, X('worried', { sw: .4 })], [g[1].m, X('worried', { sw: .5 })], [g[1].m + .25, X('shocked', { sw: .7 })], [g[2].m, X('shocked', { sw: .8 })], [g[2].m + .25, X('jaw', { sw: 1 })], [g[3].a + .6, X('jaw', { sw: .8 })], [g[3].m, X('jaw', { sw: 1 })], [g[3].m + .2, X('pop')], [JQ, X('pop')], [m2A, X('worried', { sw: 1, s: -1 })], [TOTAL, X('worried', { sw: 1, s: -1 })], [TOTAL + .12, X('shocked', { sw: 1 })]]);
  p.look = kf(T, [[IN, [-1, -.8]], [ws('h2', 6), [-1, -.8]], [g[0].a - .1, [-1, .3]], [g[2].a, [-1, -.4]], [g[2].m + .3, [-1, .4]], [g[3].m + .3, [-.5, 0]], [m2A, [0, .5]], [WIDE, [0, .5]], [WIDE + .1, [-1, -.8]]]);
  const rk = Math.max(...[0, 1, 2].map(i => pulse(g[i].m - .1, .7))), out = toBox(p, SX + 50, 1490);
  const tg = kf(T, [[IN, base], [g[1].m + .3, base], [g[1].m + .55, hold], [g[2].m + .1, hold], [g[2].m + .3, { L: [60, 180], R: [400, 180] }, 'back'], [g[3].a + .3, { L: [60, 180], R: [400, 180] }], [g[3].a + .7, hold], [m2A - .01, hold], [m2A, { L: [185, 470], R: [275, 470] }], [TOTAL, { L: [185, 470], R: [275, 470] }], [TOTAL + .15, { L: [60, 170], R: [400, 170] }, 'back']]);
  arms(p, rk > .05 && T < g[2].m + .1 ? [lerp(tg.L[0], out[0], rk), lerp(tg.L[1], out[1], rk)] : tg.L, tg.R);
  p.x -= rk * 58; p.lean -= rk * 11; if (T > OFF && T < OFF + .7) p.face = X('pop', { sw: 1 });
  p.sq = g.reduce((a, q) => a + pulse(q.m + .02, .25) * .08, 0); p.jump = pulse(g[2].m + .02, .35) * 26 + pulse(g[3].m + .05, .4) * 24 + pulse(TOTAL, .3) * 20;
  p.zap = T > g[2].m - .05 && T < g[2].m + .7 ? 1 - (T - g[2].m + .05) / .75 : 0; p.droop = after(TOTAL + .1, .5, 'io'); return p;
}
function mzSink() { // the punishment: washing dishes, says the follow line
  const T = t, sc = Math.sin(T * 13), look = ws('m3', 4), F = ws('m3', 7), p = { x: 1000, y: 1316, k: 1.1, breath: T * 2.2, blink: blink(.3), talk: talkOf('marzouq'), turn: 0, bturn: 0, tilt: sc * 2 - 3, lean: sc * 1.2, jump: 0, sq: 0 };
  p.face = kf(T, [[SINK, X('worried', { lid: .4 })], [ws('m3', 5), X('worried', { s: -.3 })], [ws('m3', 5) + .2, X('hopeful', { s: .6 })], [F - .05, X('hopeful', { s: .6 })], [F + .1, X('happy')], [MOM, X('happy')], [MOM + .1, X('pop')]]);
  p.look = kf(T, [[SINK, [0, .9]], [ws('m3', 2), [0, .9]], [ws('m3', 2) + .15, [0, 0]], [MOM, [0, 0]], [MOM + .1, [-1, -.2]]]); if (T > MOM) { p.turn = -.5 * E.out((T - MOM) / .15); p.jump = pulse(MOM, .3) * 34; p.tilt = 0; p.lean = 5 * E.out((T - MOM) / .15); }
  const tg = kf(T, [[SINK, { L: [165, 505], R: [285, 490] }], [F - .1, { L: [165, 505], R: [285, 490] }], [F + .08, { L: [165, 505], R: [402, 190] }, 'back'], [MOM, { L: [165, 505], R: [402, 190] }], [MOM + .12, { L: [70, 190], R: [400, 170] }, 'back']]), scr = T < F - .1 ? 1 : 0;
  arms(p, tg.L, [tg.R[0] + sc * 26 * scr, tg.R[1] + Math.cos(T * 13) * 10 * scr]); if (T < MOM) p.propTop = C.plate(190, 505, -14 + sc * 3, .82) + `<circle cx="165" cy="508" r="24" fill="${mk}"/>` + (scr ? `<rect x="${257 + sc * 26}" y="474" width="58" height="34" rx="9" fill="${mk}" stroke="#C98A00" stroke-width="4"/>` : '');
  return p;
}
// ================= HASSOUBA «حسّوبة»: the lawyer =================
function hsRoom() {
  const T = t, p = { x: 620, y: 1640, k: .72, breath: T * 2.1 + 1, blink: blink(.8), talk: talkOf('hassouba'), look: [1, 0], turn: .45, face: X('smirk'), calc: 'L', tilt: 0 };
  const u = E.back((T - H1 + .02) / .22), pt = [lerp(320, 418, clamp(u)), lerp(540, 330, clamp(u))];
  p.jump = pulse(H1, .35) * 46; p.lean = 8 * clamp(u) - 4 * after(W1, .3); p.face = kf(T, [[H1, X('explain', { o: .15, by: 2 })], [W1, X('explain', { o: .15 })], [ws('h1', 3), X('explain')], [we('h1', 4), X('deadpan')]]);
  const wag = T > ws('h1', 3) - .05 ? [395 + Math.sin(T * 14) * 18, 215] : pt; arms(p, [185, 470], wag, [150, 310], 398, 1); return p;
}
function hsWall() {
  const T = t, p = { x: IHS, y: IF, k: IK, breath: T * 2.1 + 1, blink: blink(.8), talk: talkOf('hassouba'), turn: .5, calc: 'L', chalk: 'R', tilt: Math.sin(T * 1.2 + 1) * 1.5 };
  const up = k => [350 + Math.sin(T * 22) * 9 * k, 150 + Math.cos(T * 17) * 9 * k], writes = [[ws('h2', 0), we('h2', 1)], [ws('h2', 4) - .1, we('h2', 4)], ...GR.map(g => [g.a, g.m + .25]), [TOTAL - .25, TOTAL + .3], [ws('j5', 0) - .2, we('j5', 2)], [ws('j5', 3), we('j5', 6)]];
  let w = 0; for (const [a, b] of writes) w = Math.max(w, Math.min(E.io((T - a + .15) / .2), 1 - E.io((T - b) / .25)));
  const call = T > ws('h2', 5) - .1 && T < GR[0].a ? E.back((T - ws('h2', 5) + .1) / .25) : 0, U = up(w); // «نادوا الشهود!»: calls them with her arm out
  arms(p, [200, 480], call > .05 ? [lerp(320, 415, Math.min(1.1, call)), lerp(560, 300, Math.min(1.1, call))] : [lerp(320, U[0], w), lerp(560, U[1], w)], [150, 310], 398, 1, w > .4 || call > .4 ? -1 : 1);
  p.face = kf(T, [[IN, X('explain')], [ws('h2', 5), X('explain', { o: .4 })], [GR[0].a, X('smirk')], [GR[3].a, X('deadpan')], [GR[3].m, X('smirk')], [m2A, X('deadpan')], [RULE, X('smirk')]]);
  p.look = kf(T, [[IN, [.8, -.8]], [ws('h2', 2), [.6, 0]], [GR[0].a, [1, .2]], [GR[3].m + .3, [1, 0]], [m2A, [.8, -.8]], [ws('j5', 6), [.3, 0]]]); return p;
}
// ================= the COST CHARACTERS (l07-l08): each jumps in from the front, takes money off the stool, jumps out =================
const RAIN = ws('h2', 2) - .05, RN = 26;
const pileLevel = () => { let v = clamp((t - RAIN - .34) / (RN * .035)); for (const g of GR) if (tf() >= g.m) v = g.v1; return v; };
const scaled = (x, y, k, fn) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${fn((hx, hy) => [(hx - x) / k, (hy - y) / k])}</g>`;
function costCast() {
  const T = tf(); let s = ''; if (T < IN || T > GR[3].m + 1.2) return s;
  const yOf = (g, off, end) => kf(T, [[g === GR[0] ? g.a - .08 : g.a - .34, IF + 900], [g === GR[0] ? g.a + .2 : g.a - .02, IF + off, 'back'], [end, IF + off], [end + .3, IF + 900, 'in']]);
  const handOf = (g, from) => { const u = kf(T, [[g.a + .1, 0], [g.m - .02, 1, 'io'], [g.m + .1, 1], [g.m + .38, 0]]); return [lerp(from[0], SX - 34, u), lerp(from[1], 1470, u)]; };
  { const g = GR[0], end = GR[1].a - .62; if (T > g.a - .35 && T < end + .32) { // 1. «أبو الإيجار»
    const p = { x: CX, y: yOf(g, 30, end), k: .74, breath: T * 2.5, look: [1, .4], grin: .15 + talkOf('landlord') * 1.7 + (T > we('p1', 2) ? .8 : 0), keys: 'L', tilt: Math.sin(T * 9) * 3 }, h = toBox(p, ...handOf(g, [CX + 90, p.y - 170])); // the hand travels with the body, so it never stretches in from off screen
    p.la = R.ik(140, 402, -1, 70, 250 + Math.sin(T * 12) * 12, -1); p.ra = R.ik(320, 402, 1, h[0], h[1], 1); if (T > g.m) p.propR = q => P.billFan(q.wx, q.wy - 6, 1.3, 1);
    s += R.landlord(p); face('landlord', p); } }
  { const g = GR[1], end = GR[2].a - .5; if (T > g.a - .35 && T < end + .32) { const y = yOf(g, 40, end), h = handOf(g, [CX + 110, y - 240]); s += scaled(CX - 20, y, 1.55, f => { const q = f(h[0], h[1]); return P.sack(0, 0, q[0], q[1], T < g.m ? 1 : 0, T > g.m, T, Math.abs(Math.sin(T * 14)) * 7, talkOf('sack')); }); } } // 2. «شوال البنّ»
  { const g = GR[2], end = LN('p3').e; if (T > g.a - .1 && T < end + .3) { const a = Math.min(clamp((T - g.a + .1) / .15), clamp((end + .3 - T) / .2)), h = handOf(g, [CX + 90, 1560]); s += P.bolt(CX + 10 + Math.sin(T * 5) * 8, 1330 + Math.sin(T * 7) * 6, h[0], h[1], T < g.m ? 1 : 0, T > g.m, T, a, talkOf('cloud')); } } // 3. «غيمة الكهربا»
  { const g = GR[3], end = JQ + 1; if (T > g.a - .35 && T < end + .32) { // 4. «كاسة الشاي»: shards become a glass, it holds out its hand: nothing left to take
    const y = T < end ? IF + 20 : yOf(g, 20, end), asm = E.io((T - g.a) / (we('l08', 1) - g.a)), hop = T > we('l08', 1) && T < g.m ? Math.abs(Math.sin(T * 12)) * 12 : 0;
    const h = [CX + 120 + Math.sin(T * 9) * 6, 1520];
    s += `<g opacity="${clamp((T - g.a + .2) / .2).toFixed(2)}">` + scaled(CX - 20, y, 2.7, f => { const q = f(h[0], h[1]); return P.teaGlass(0, -26, asm, q[0], q[1], 1, false, T, hop, 1.4); }) + `</g>`; } }
  GR.slice(0, 3).forEach(g => { const u = (T - g.m) / .55; if (u < 0 || u > 1) return; for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * .4, x = SX + Math.cos(a) * 130 * u, y = 1470 + Math.sin(a) * 200 * u + 420 * u * u; s += `<g opacity="${(1 - u).toFixed(2)}">${j % 2 ? P.bill(x, y, u * 400 * (j - 2), .8) : P.coin(x, y, 1, Math.cos(u * 20 + j))}</g>`; } });
  return s;
}
// ================= the board =================
function moneyRain() { let s = ''; for (let i = 0; i < RN; i++) { const u = (t - RAIN - i * .035) / .42; if (u <= 0 || u >= 1) continue; const x0 = SX + (rnd(i) - .5) * 620, x = lerp(x0, SX + (rnd(i + 3) - .5) * 30, E.io(u)), y = lerp(1075, 1490 - Math.min(12, i * .5) * 13, u * u); s += `<g opacity="${clamp(u * 6).toFixed(2)}">${P.bill(x, y, u * 300 * (i % 2 ? 1 : -1), 1.1)}</g>`; } return s; }
function boardSvg() {
  const T = t; if (T >= RULE) return B.rule({ t: T, head: 'قاعدة مرزوق', a: 'الإيراد', b: 'مش ربح', sub: 'الربح = اللي بيضل بالجيبة', tHead: RULE - 1, tA: ws('j5', 0), tB: ws('j5', 1), tSub: ws('j5', 3) });
  return B.ledger({ t: T, title: 'الإيراد', en: 'Revenue', amount: '300$', tTitle: ws('h2', 0), tEn: ws('h2', 1), tAmount: ws('h2', 4), rows: GR.map(g => ({ name: g.name, amt: g.amt, w: g.w, tName: g.a, tAmt: g.m })), total: { name: 'الربح', en: 'Profit', amt: '-30$', bad: true, tLine: GR[3].m + .3, tAmt: TOTAL } });
}
// ================= CAMERA =================
function camera() {
  const T = t, s = shot(T); let c;
  if (s === 'J') { const [a, z0, z1] = T < M1 ? [0, 1.62, 1.72] : T >= LOOP ? [LOOP, 1.62, 1.62] : isNX(T) ? [NX0, 1.8, 1.95] : T < IN ? [J2, 1.72, 1.8] : T < m2A ? [JQ, 1.66, 1.95] : T < GUILT ? [J4, 1.55, 1.62] : [J6, 1.62, 1.74]; c = { x: 1010, y: 920, z: lerp(z0, z1, clamp((T - a) / 1.8)) }; }
  else if (s === 'M') c = T < H1 ? { x: 1375, y: 1378, z: lerp(1.9, 2.05, clamp((T - M1) / 2.5)) } : { x: 1380, y: 1365, z: kf(T, [[GUILT, 1.75], [CAGE, 1.8, 'lin'], [CAGE + .08, 1.98, 'out'], [RULE, 2.05, 'lin']]) };
  else if (s === 'H') c = { x: 640, y: 1378, z: kf(T, [[H1, 1.75], [H1 + .15, 2.05, 'out'], [W1, 2.12, 'lin']]) };
  else if (s === 'W') c = { x: 1000, y: 1010, z: lerp(1.0, 1.05, clamp((T - W1) / 1.8)) };
  else if (s === 'S') c = { x: 1000, y: 890, z: kf(T, [[SINK, 1.15], [MOM, 1.2, 'lin'], [MOM + .12, 1.13, 'out']]) };
  else { c = { x: 4500, y: 1090, z: 1.05 }; for (const g of GR) c.z *= 1 + pulse(g.m, .3) * .03; const q = cuAt(T);
    if (q) { const u = (T - q[0]) / (q[1] - q[0]); c = { x: q[2] === 'M' ? IMZ - 20 : q[2] === 'H' ? IHS + 34 : q[2] === 'C' ? CX + 30 : CX + 10, y: 1522, z: 2 + .12 * u }; }
    else if (T >= m2A && T < WIDE) c = { x: IMZ - 10, y: 1522, z: lerp(2, 2.15, (T - m2A) / (WIDE - m2A)) };
    else if (T >= WIDE && T < J4) c.z *= 1 + pulse(TOTAL + .02, .35) * .035; else if (T >= RULE) c.z = lerp(1.04, 1.07, clamp((T - RULE) / 3.5)); }
  const d = s === 'wall' ? .4 : 1; c.x += Math.sin(T * .7) * 4 * d; c.y += Math.cos(T * .53) * 3 * d; c.r = Math.sin(T * .4) * .25 * d;
  for (const [t0, a] of [[G0, 11], [H1 + .05, 8], [GR[3].m, 5], [OFF, 10], [TOTAL, 9], [G1, 9], [G2, 9], [CAGE + .02, 15], [G3, 10], [MOM + .1, 7], [FALL + .5, 10]]) if (T > t0 && T < t0 + .35) { const q = shake(a * (1 - (T - t0) / .35), 45); c.x += q[0]; c.y += q[1]; }
  if (window.COVER) c.r = 0; return c;
}
// ================= captions (bottom zone only; off while the tags/end card carry the words) =================
const CAP_OFF = new Set(['l08']);
const CAPS = []; (function () {
  let cur = null; TL.words.filter(w => !CAP_OFF.has(w.line)).forEach(w => { if (!cur || cur.line !== w.line || cur.words.length >= 3 || /[،.!؟:]/.test(cur.words[cur.words.length - 1].punct)) { cur = { line: w.line, words: [] }; CAPS.push(cur); } cur.words.push(w); });
  CAPS.forEach((c, i) => { c.s = c.words[0].s - .04; const n = CAPS[i + 1]; const le = LN(c.line).e; const li = TL.lines.findIndex(l => l.id === c.line), nl = TL.lines[li + 1]; c.e = n && n.line === c.line ? n.words[0].s - .04 : Math.min(le + .3, n ? n.words[0].s - .06 : 1e9, nl ? nl.s - .1 : 1e9); });
})();
for (const c of CAPS) for (const b of [M1, H1, J2, IN, JQ, m2A, J4, RULE, J6, SINK, MOM]) if (c.words[0].s < b && c.e > b && c.words[c.words.length - 1].s < b - .1) c.e = b; // a caption never lingers into the next shot
function captionHTML() {
  const c = CAPS.find(c => t >= c.s && t < c.e); if (!c) return '';
  if (/^p/.test(c.line)) { const q = cuAt(t); if (!q || q[2] === 'M') return ''; } // the thieves' words show in their close-ups; in the wide shots the board shows the amount
  const u = E.back((t - c.s) / .18), who = { marzouq: 'mz', hassouba: 'hs', mother: 'na', landlord: 'na', sack: 'na', cloud: 'na' }[c.words[0].who];
  return `<div class="cap ${who}${isWall(t) && !cuAt(t) && !(t >= m2A && t < WIDE) ? ' in' : ''}"><div class="g tx" data-n="caption" data-z="bot" style="transform:scale(${(.88 + .12 * u).toFixed(3)})">${c.words.map(w => `<span class="w${t >= w.s - .02 && t < w.e + .1 ? ' on' : ''}">${w.w}</span>`).join('')}</div></div>`;
}

// ================= render =================
const SETS = { room: C.room(), wall: C.wall(), kitchen: C.kitchen() }; let built = null, CAM = null;
const sweat = (p, sides, t0) => sides.map((sd, i) => { const u = ((t - t0) * 1.3 + i * .4) % 1, [hx, hy] = toW(p, 230 + sd * 120, 170); return P.drop(hx + sd * 50 * u, hy - 30 * u + 150 * u * u, 1.2 * p.k / .8, 1 - u); }).join('');
function setT(tt) {
  t = tt; const T = t, sn = setOf(T), sh = shot(T); if (built !== sn) { document.getElementById('ext').innerHTML = SETS[sn]; built = sn; }
  clipN = 0; defs.length = 0; FACES = []; const cam = CAM = camera(); let dyn = '', ov = '';
  if (sn === 'room') {
    if (sh === 'J' || sh === 'W') { const j = judgePose(), m = R.mother(j); dyn += m.svg; face('judge', j, 90); }
    dyn += C.bench(sh !== 'M'); for (const h of HITS) dyn += impact(1190, 970, h);
    if (sh === 'H') { // «اعتراض!»: burst lines behind her
      let l = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + Math.floor(T * 14) * .11, r0 = 215 + rnd(i + Math.floor(T * 14)) * 60; l += `<path d="M${(640 + Math.cos(a) * r0).toFixed(0)} ${(1300 + Math.sin(a) * r0 * 1.25).toFixed(0)} L${(640 + Math.cos(a - .05) * 900).toFixed(0)} ${(1300 + Math.sin(a - .05) * 900).toFixed(0)} L${(640 + Math.cos(a + .05) * 900).toFixed(0)} ${(1300 + Math.sin(a + .05) * 900).toFixed(0)}Z" fill="#fff" opacity=".8"/>`; }
      dyn += `<rect x="-200" y="200" width="1900" height="2200" fill="#FFC21A"/>` + l; }
    if (sh === 'H' || sh === 'W') { const h = hsRoom(); dyn += R.hassouba(h) + C.dock(620, 1500, 130, 1650); face('hassouba', h); }
    if (sh === 'M' || sh === 'W') { const m = mzRoom(); dyn += R.marzouq(m) + C.dock(1380, 1488, 150, 1650); face('marzouq', m); if (T < H1) { const g0 = ws('m1', 0) - .05, c0 = ws('m1', 1) + .1, off = ws('m1', 3) - .12; // «بعته، وفتحت قهوة»: the gold turns into a coffee cup
        const pop = (a, b) => T < a || T > b + .15 ? 0 : E.back((T - a) / .25) * (1 - E.in((T - b) / .15)), k1 = pop(g0, c0), k2 = pop(c0 + .1, off), y = 1195 + Math.sin(T * 5) * 6;
        if (k1 > .03) dyn += `<g transform="translate(1212 ${y}) scale(${k1.toFixed(3)})">${R.gold(.82, T * .8)}</g>`; if (k2 > .03) dyn += R.fenjan(1212, y + 40, 1.7 * k2, 1, T); }
      if (T < H1 || T > CAGE) dyn += sweat(m, [1, -1], M1);
      if (T >= GUILT) { const y = kf(T, [[CAGE - .16, 300], [CAGE, 1085, 'in'], [CAGE + .07, 1062, 'out'], [CAGE + .14, 1085, 'in']]); dyn += C.cage(1380, y, 172, 550); if (T > CAGE + .7) for (const sd of [-1, 1]) { const [hx, hy] = wrist(m, sd); dyn += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="18" fill="${R.C.skin}"/>`; } } }
    if (sh === 'M' || sh === 'H' || sh === 'W') { const gasp = [ws('h1', 3), CAGE + .05]; dyn += C.audience(1760, i => gasp.reduce((a, g) => a + pulse(g + rnd(i) * .12, .4) * 40, 0) + Math.sin(T * 3 + i) * 3); }
  } else if (sn === 'wall') {
    const mz = mzWall(), q = cuAt(T), onlyMz = T >= m2A && T < WIDE;
    dyn += boardSvg(); if (T < RULE) dyn += P.stool(SX, IF, pileLevel()) + moneyRain();
    if (!q || q[2] === 'M') { dyn += R.marzouq(mz); face('marzouq', mz); if (onlyMz || q) dyn += T > GR[0].m ? sweat(mz, [1, -1], IN) : ''; }
    if (mz.zap > 0 && (!q || q[2] === 'M')) { const [hx, hy] = toW(mz, 230, 60); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35; dyn += `<path d="M${(hx + Math.cos(a) * 54).toFixed(1)} ${(hy + Math.sin(a) * 36 + 40).toFixed(1)} l${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 50).toFixed(1)}" stroke="#2B211C" stroke-width="11" stroke-linecap="round" opacity="${mz.zap.toFixed(2)}"/>`; } }
    if (T >= RULE) { dyn += C.cage(IMZ, 1130, 128, 560); for (const sd of [-1, 1]) { const [hx, hy] = wrist(mz, sd); dyn += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="19" fill="${R.C.skin}"/>`; } }
    if ((!q || q[2] === 'H') && !onlyMz) { const hs = hsWall(); dyn += R.hassouba(hs); face('hassouba', hs); }
    if (T < JQ) dyn += costCast();
    if (T >= RULE) { // the witnesses celebrate with his money
      const st = T * 9, l = { x: 4400, y: IF + 30, k: .74, breath: T * 3, look: [.6, 0], grin: 1, jump: Math.abs(Math.sin(st)) * 22, tilt: Math.sin(st) * 5, keys: 'L', propR: w => P.billFan(w.wx, w.wy - 6, 1.3, 1) }; l.la = R.ik(140, 402, -1, 70, 250, -1); l.ra = R.ik(320, 402, 1, 400, 235, -1); dyn += R.landlord(l); face('landlord', l);
      dyn += scaled(4615, IF + 40, 1.12, f => { const h = f(4690, 1470 + Math.sin(st) * 14); return P.sack(0, 0, h[0], h[1], 0, true, T, Math.abs(Math.cos(st)) * 26, .5); }); }
    if (T < RULE) dyn += T < JQ && !(q && q[2] === 'H') ? C.dock(CX, 1640, 140, 1745) : '';
  } else { // the kitchen: washing dishes for a month
    const mz = mzSink(), fall = T - FALL; dyn += R.marzouq(mz); face('marzouq', mz);
    if (T > MOM - .05) { const mx = kf(T, [[MOM - .05, 300], [MOM + .16, 640, 'back']]), m = { x: mx, y: 1310, k: .98, robe: 1, wig: 1, angry: 1, talk: talkOf('mother'), breath: T * 2, face: X('worried', { by: 2, s: -.6, o: .4 }), look: [1, .1], turn: .7, tilt: 5 + Math.sin(T * 30) * 1.5 }; const dn = kf(T, [[MOM, 0], [FALL - .05, 0], [FALL + .04, 1, 'in']]);
      m.la = R.ik(162, 408, -1, 90, 500, 1); m.ra = R.ik(298, 408, 1, 340, lerp(200, 430, dn), dn > .5 ? 1 : -1); m.propR = w => C.gavel(w.wx, w.wy, lerp(-20, 78, dn), .8); dyn += R.mother(m).svg; face('judge', m, 90); }
    dyn += C.kitchenFront() + `<ellipse cx="1000" cy="1078" rx="250" ry="22" fill="#9FB3BE"/>`;
    for (let i = 0; i < 15; i++) { const x = 790 + i * 30, r = 26 + rnd(i) * 22; dyn += C.bubble(x, 1072 - rnd(i + 4) * 18 + Math.sin(T * 3 + i) * 3, r, 1); }
    for (let i = 0; i < 9; i++) { const u = (T * .45 + i / 9) % 1; dyn += C.bubble((i % 2 ? 730 + rnd(i) * 90 : 1165 + rnd(i) * 60) + Math.sin(u * 9 + i) * 26, 1040 - u * 430, 9 + rnd(i + 2) * 15, Math.sin(u * Math.PI) * .9); }
    for (let i = 0; i < 4; i++) dyn += C.plate(690 + Math.sin(i * 2) * 5, 1058 - i * 24, 0, .85, 0);
    for (let i = 0; i < 15; i++) { // the tower of dirty plates wobbles, then falls on the gavel hit
      const h = 1058 - i * 27, wob = Math.sin(T * 3.2 + i * .12) * i * 1.5, u = Math.max(0, fall - (14 - i) * .012); let x = 1318 + wob + Math.sin(i * 2.7) * 7, y = h, r = wob * .3;
      if (u > 0) { x += (60 + i * 17) * u * 1.3 * (i % 3 ? 1 : -.5); y = h - 260 * u + 1900 * u * u; r += u * 260 * (i % 2 ? 1 : -1); } if (y < 2100) dyn += C.plate(x, y, r, .95); }
    if (T >= SINK + .2) { const u = E.back((T - SINK - .2) / .35), b = 1 + pulse(ws('m3', 7), .4) * .06; ov += `<div class="fol tx" data-n="follow" data-z="top" style="transform:translate(-50%,0) scale(${(u * b).toFixed(3)})"><div class="f1">تابعنا <span style="display:inline-block;font-size:.72em;transform:rotate(${(Math.sin((T - SINK) * 14) * 16).toFixed(1)}deg)">🔔</span></div><div class="f2">@ehkeeli.business</div></div>`; }
  }
  { const out = clamp((H1 - .02 - T) / .12); if (out > 0) ov += `<div class="hook tx" data-n="hook" data-z="top" style="opacity:${out.toFixed(2)};transform:rotate(-1deg) scale(${(.92 + .08 * out + pulse(G0, .3) * .015).toFixed(3)})">ربحت <span class="hl" style="--p:1">300$</span> بأول يوم…<br>ليش إمّي حاكمتني؟</div>`; }
  ov += captionHTML();
  document.getElementById('cam').setAttribute('transform', `translate(540 960) scale(${cam.z.toFixed(4)}) rotate(${cam.r.toFixed(3)}) translate(${(-cam.x).toFixed(1)} ${(-cam.y).toFixed(1)})`);
  document.getElementById('dyn').innerHTML = `<defs>${defs.join('')}</defs>` + dyn;
  const tint = document.getElementById('tint'); tint.style.background = '#FF9A3C'; tint.style.opacity = '.05';
  if (T > OFF && T < OFF + .62) { const k = T - OFF; tint.style.background = '#12122A'; tint.style.opacity = (k < .08 || (k > .16 && k < .5) ? .86 : .15).toFixed(2); }
  document.getElementById('flash').style.opacity = Math.max(pulse(H1 - .03, .16) * .5, pulse(CAGE, .14) * .3).toFixed(3);
  document.getElementById('vig').style.opacity = sh === 'J' || sh === 'M' ? .8 : .5; document.getElementById('ov').innerHTML = ov;
}
// every visible text element with its zone and screen box, plus the faces and the painted shop sign (for the automated overlap check).
// Glyph boxes of SVG text include empty line space above/below: board texts are trimmed to their ink height.
window.textBoxes = () => [...document.querySelectorAll('.tx')].filter(e => +(getComputedStyle(e).opacity || 1) > .04).map(e => { const r = e.getBoundingClientRect(), b = e.dataset.z === 'board', y = b ? r.height * .2 : 0; return { n: e.dataset.n, z: e.dataset.z, x0: +r.left.toFixed(1), y0: +(r.top + y).toFixed(1), x1: +r.right.toFixed(1), y1: +(r.bottom - y).toFixed(1) }; }).filter(b => b.x1 - b.x0 > 2 && b.y1 - b.y0 > 2 && b.x1 > 0 && b.x0 < 1080 && b.y1 > 0 && b.y0 < 1920);
window.keepClear = () => { const s = ([x, y]) => [540 + (x - CAM.x) * CAM.z, 960 + (y - CAM.y) * CAM.z], box = (n, a, b) => { const p = s(a), q = s(b); return { n, x0: p[0], y0: p[1], x1: q[0], y1: q[1] }; };
  const out = FACES.map(([n, a, b]) => box('face:' + n, a, b)); if (setOf(t) === 'room' && shot(t) !== 'M' && shot(t) !== 'H') out.push(box('name plate', [800, 1034], [1200, 1110])); return out; };
// ================= sfx cues =================
const CUES = []; const cue = (tt, f, db = -12) => CUES.push({ t: +Math.max(0, tt).toFixed(3), f, db });
const SF = 'assets/series/marzouq/sfx/', GS = 'assets/sfx/';
(function () {
  HITS.forEach(h => { cue(h, SF + 'gavel.mp3', -5); cue(h, GS + 'hit.mp3', -14); }); cue(.3, SF + 'crowd-murmur.mp3', -20);
  cue(M1 + .05, SF + 'gulp.mp3', -15); cue(ws('m1', 0), SF + 'twinkle.mp3', -16); cue(ws('m1', 2) - .1, SF + 'cup-clink.mp3', -14); cue(ws('m1', 3), SF + 'bills-grab.mp3', -15); cue(ws('m1', 4), SF + 'cash-ching.mp3', -16);
  cue(H1 - .08, SF + 'record-scratch.mp3', -10); cue(H1, GS + 'impact-boom.mp3', -14); cue(ws('h1', 3), SF + 'crowd-gasp.mp3', -17); cue(J2 + .05, SF + 'boing.mp3', -17);
  cue(IN - .05, GS + 'whoosh-fast.mp3', -15); cue(ws('h2', 0), SF + 'chalk.mp3', -16); cue(ws('h2', 1), GS + 'pop.mp3', -17); cue(ws('h2', 4), SF + 'cash-register.mp3', -15); cue(RAIN + .3, SF + 'coins.mp3', -14); cue(HU1, GS + 'whoosh.mp3', -18);
  cue(GR[0].a - .3, SF + 'keys-jingle.mp3', -13); cue(GR[1].a - .35, SF + 'sack-steps.mp3', -13); cue(GR[2].a - .25, SF + 'zap.mp3', -13); cue(GR[2].m, SF + 'zap.mp3', -12); cue(GR[3].a, SF + 'glass-assemble.mp3', -12);
  GR.forEach((g, i) => { cue(g.a, SF + 'chalk.mp3', -20); if (i < 3) cue(g.m - .02, SF + 'bills-grab.mp3', -11); cue(g.m + .03, GS + 'hit.mp3', -18); });
  cue(OFF, SF + 'zap.mp3', -11); cue(OFF + .5, GS + 'pop.mp3', -14); cue(GR[3].m + .3, SF + 'chalk.mp3', -19); cue(JQ + .1, SF + 'tick-roll.mp3', -18); cue(TOTAL, GS + 'impact-boom.mp3', -13); cue(TOTAL + .1, SF + 'sad-trombone.mp3', -14);
  cue(CAGE - .02, GS + 'impact-boom.mp3', -9); cue(CAGE, GS + 'hit.mp3', -9); cue(CAGE + .12, SF + 'crowd-gasp.mp3', -11);
  cue(RULE + .2, SF + 'chalk.mp3', -17); cue(ws('j5', 1), GS + 'snap.mp3', -16); cue(ws('j5', 3), SF + 'chalk.mp3', -17); cue(RULE + .1, SF + 'cheer-pop.mp3', -19);
  cue(ws('j6', 1) - .05, SF + 'cup-clink.mp3', -13); cue(SINK, SF + 'sad-trombone.mp3', -19); cue(SINK + .25, GS + 'pop.mp3', -15); cue(SINK + 1.2, SF + 'cup-clink.mp3', -18); cue(ws('m3', 7), SF + 'twinkle.mp3', -16);
  cue(MOM, GS + 'whoosh-fast.mp3', -13); cue(FALL + .04, SF + 'gavel.mp3', -6); cue(FALL + .4, SF + 'plates-smash.mp3', -5);
})();
window.CUES = CUES; window.S = S; window.setT = setT;
window.MUSIC = { // tense court -> stops on the objection -> playful witnesses -> SILENCE for the question and the answer -> warm rule -> bouncy dishes
  beds: [[0, H1 - .06, 'assets/music/tense-1.mp3', 0, .04], [IN, JQ, 'assets/music/curious-2.mp3', 0, .12], [RULE, SINK, 'assets/music/uplifting-1.mp3', 4, .25], [SINK, MOM, 'assets/music/upbeat-1.mp3', 0, .05]],
  stings: [[J4, 'assets/series/marzouq/sfx/sting-tense.mp3', -14]]
};
