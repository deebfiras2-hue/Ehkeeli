// Episode 1 v2 «بهالمدينة… الفلوس» : 7 rules, one shot each. window.setT(t) renders time t (3D + DOM text layer). Times come from timeline.json.
// v2: SSAO + bloom + warm grade (post.js); characters get squash/stretch + overlapping action from their own pose history (H1/H2 below);
// rule 2 big chips; rule 3 in sequence (poster -> it flips to the calculator -> cash sign); rule 6 hammock + money plant;
// window.__signBoxes() gives the screen boxes of all painted 3D text for tools/overlap_check.js.
import * as THREE from 'three';
import { BRAND, Dude, E, seg, clamp, lerp, box, mk, mat, plane, signTex, coin, wedge, cash, canvasTex, fillTextQA, signBoxes } from './kit.js';
import { buildTown } from './town.js';
import { makePost } from './post.js';
const TL = window.TL, LN = id => TL.lines.find(l => l.id === id), WS = (id, k) => LN(id).words[Math.min(k, LN(id).words.length - 1)].s, WE = (id, k) => LN(id).words[Math.min(k, LN(id).words.length - 1)].e;
const END = window.END = TL.END;
// ---------- renderer / light ----------
const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, canvas: document.getElementById('gl') }); R.setSize(W, H, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .3, 400);
const sun = new THREE.DirectionalLight('#FFF0D8', 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; sun.shadow.radius = 3;
const hemi = new THREE.HemisphereLight('#CFE8FF', '#E8C890', 1.15), fill = new THREE.DirectionalLight('#BFD8FF', .5); fill.position.set(20, 10, 30);
const rim = new THREE.DirectionalLight('#FFD9A8', .9); rim.position.set(-30, 14, -30); // warm back light for edges
sc.add(sun, sun.target, hemi, fill, rim); sc.fog = new THREE.Fog('#DCEFF8', 60, 190);
const T = buildTown(sc);
const POST = makePost(R, sc, cam, W, H, { aoRadius: .8, aoStrength: 1.0, bloom: .2, bloomThreshold: .96 });
window.POST = POST;
// ---------- cast ----------
const sami = new Dude(sc, { shirt: '#2F7DD1', hair: '#2A1A12', pants: '#2E3A59' });
const owner = new Dude(sc, { shirt: BRAND.rise, apron: 1, hat: 'chef', moustache: 1, skin: '#D9A273', pants: '#3A2A22' });
const rent = new Dude(sc, { shirt: '#5A5F73', hair: '#555', skin: '#E2B48A' });
const goods = new Dude(sc, { shirt: '#E07A2E', hat: 'cap', capc: '#2F7DD1', skin: '#C98E62' });
const bills = new Dude(sc, { shirt: '#8E5BD6', hair: '#1B1A2E', skin: '#F0C49E' });
const lina = new Dude(sc, { shirt: '#E85D9A', hair: '#3B2416', skin: '#EFC39B', pants: '#1B1A2E' });
box(lina.hat, 1.04, 1.1, .3, '#3B2416', 0, .42, -.4, .1);
const barista = new Dude(sc, { shirt: '#8A5233', hair: '#1B1A2E', skin: '#D9A273', apron: 1 });
const cousin = new Dude(sc, { shirt: '#F2B233', hat: 'cap', capc: BRAND.drop, moustache: 1, skin: '#E2AD7E', pants: '#2F6FB5' });
const walkers = [new Dude(sc, { shirt: '#9BCB3C', hair: '#2A1A12' }), new Dude(sc, { shirt: '#FAFAF7', hat: 'cap', capc: BRAND.ink, skin: '#C98E62' }), new Dude(sc, { shirt: '#F28C28', hair: '#555', skin: '#EFC39B' })];
const ALL = [sami, owner, rent, goods, bills, lina, barista, cousin, ...walkers];
// ---------- props ----------
const G = () => { const g = new THREE.Group(); sc.add(g); return g; };
const bigCoin = G(); coin(bigCoin, 1.15, .32);
const slicer = G(); box(slicer, 2.4, 1.6, 2.2, BRAND.ink, 0, .8, 0, .15); box(slicer, 2.5, .3, 2.3, BRAND.marker, 0, 1.2, 0, .06); box(slicer, 2.8, .25, 2.6, '#3A3950', 0, 1.72, 0, .06);
const blade = new THREE.Group(); slicer.add(blade); box(blade, .18, 3.2, 2.6, '#C9D3DD', 0, 1.6, 0, .04); box(blade, .5, .5, .5, BRAND.drop, 0, 3.3, 0, .1); box(slicer, .3, 4.2, .3, '#3A3950', 0, 2.1, -1.35, .05);
slicer.position.set(-14.8, .25, -3.3);
const wedges = G(); [[0, Math.PI, BRAND.rise], [Math.PI, Math.PI * 1.6, BRAND.marker], [Math.PI * 1.6, Math.PI * 2, BRAND.drop]].forEach(([a, b, c]) => { const o = wedge(wedges, 1.15, .4, a, b, c); o.userData.mid = (a + b) / 2; });
const pile = G(); const bricks = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 4 - l; i++) for (let j = 0; j < 2; j++) { const b = cash(pile); b.position.set(-1.6 + i * 1.15 + l * .57, .15 + l * .32, j * .6 - .3); bricks.push(b); } pile.position.set(0, 1.35, -1.1);
const carried = [0, 1, 2].map(() => { const g = G(); for (let i = 0; i < 3; i++) cash(g).position.y = i * .32; return g; });
const cashSign = G(); box(cashSign, 2.0, 1.4, .1, BRAND.ink, 0, 0, -.06, .06); plane(cashSign, signTex('كاش', { w: 640, h: 440, bg: BRAND.rise, fg: BRAND.paper, size: .4, sub: '1,000$' }), 1.86, 1.28, 0, 0, 0); box(cashSign, .12, 1.6, .12, '#3A3A4A', 0, -1.4, -.1, .03);
const cup = G(); mk(new THREE.CylinderGeometry(.42, .32, 1.05, 24), mat('#FAFAF7', .4), 0, .52, 0, cup); mk(new THREE.CylinderGeometry(.46, .46, .14, 24), mat('#5B3A22', .5), 0, 1.1, 0, cup); mk(new THREE.CylinderGeometry(.43, .38, .42, 24, 1, true), mat(BRAND.marker, .5), 0, .55, 0, cup);
const tag4 = plane(cup, signTex('4$', { w: 256, h: 160, bg: BRAND.marker, size: .7 }), .5, .31, 0, .56, .44);
const tagY = plane(cup, signTex('1,460$', { w: 512, h: 260, bg: BRAND.ink, fg: BRAND.marker, size: .5, sub: 'بالسنة' }), .66, .335, 0, .56, .44); tagY.visible = false;
const sandwich = G(); box(sandwich, .3, .3, .9, '#F4E2B8', 0, 0, 0, .12); box(sandwich, .32, .1, .8, '#3FA066', 0, .1, 0, .04);
const bill = G(); { const tx = canvasTex(600, 820, (g, w, h) => { g.fillStyle = BRAND.paper; g.fillRect(0, 0, w, h); g.fillStyle = BRAND.drop; g.fillRect(0, 0, w, 170); g.fillStyle = BRAND.paper; g.font = "800 104px 'Baloo Bhaijaan 2'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; fillTextQA(g, 'الفاتورة', w / 2, 88); g.fillStyle = '#C9C4B8'; for (let i = 0; i < 7; i++) { g.fillRect(70, 230 + i * 66, 300 - (i * 37 % 120), 24); g.fillRect(430, 230 + i * 66, 100, 24); } g.fillStyle = BRAND.ink; g.fillRect(60, 720, 480, 10); for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * 50, h); g.lineTo(k * 50 + 25, h - 26); g.lineTo(k * 50 + 50, h); g.fill(); } }); plane(bill, tx, 3.0, 4.1, 0, 0, .03); box(bill, 3.0, 4.1, .04, BRAND.paper, 0, 0, 0, .01); }
// money plant: pot, trunk, branches whose "leaves" are gold coins
const plant = G(); { mk(new THREE.CylinderGeometry(.75, .55, 1.0, 20), mat('#C4683A', .7), 0, .5, 0, plant); box(plant, 1.6, .16, 1.6, '#A8552E', 0, 1.0, 0, .06); mk(new THREE.CylinderGeometry(.68, .68, .06, 20), mat('#5B3A22', .9), 0, .99, 0, plant); }
const stem = mk(new THREE.CylinderGeometry(.09, .13, 1, 8), mat('#2F7A3A', .6), 0, 1, 0, plant); stem.geometry.translate(0, .5, 0);
const branches = [], pcoins = [], leaves = [];
for (let i = 0; i < 6; i++) { const b = new THREE.Group(); plant.add(b); box(b, .9, .09, .09, '#2F7A3A', .45, 0, 0, .03); branches.push(b);
  const l = new THREE.Group(); b.add(l); l.position.x = .45; box(l, .55, .06, .3, i % 2 ? '#3FA066' : '#2F9E55', 0, .08, 0, .03); leaves.push(l);
  const c = new THREE.Group(); b.add(c); c.position.x = .98; coin(c, .3, .09); c.rotation.x = Math.PI / 2; pcoins.push(c); }
const topCoin = new THREE.Group(); plant.add(topCoin); coin(topCoin, .42, .11); topCoin.rotation.x = Math.PI / 2;
const zz = [0, 1, 2].map(i => { const o = plane(sc, signTex('Z', { w: 128, h: 128, bg: 'none', fg: BRAND.paper, size: .9 }), .6, .6, 0, 0, 0, 0, { deco: true }); o.material.depthWrite = false; return o; });
// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const camAt = (p, q) => { cam.position.copy(p); cam.lookAt(q); };
const kcam = (u, K) => { let i = 1; while (i < K.length - 1 && u > K[i][0]) i++; const [a, pa, qa] = K[i - 1], [b, pb, qb, e] = K[i], k = E[e || 'io']((u - a) / (b - a)); camAt(pa.clone().lerp(pb, k), qa.clone().lerp(qb, k)); };
const PROPS = [bigCoin, slicer, wedges, pile, ...carried, cashSign, cup, sandwich, bill, plant, ...zz];
const hideAll = () => { for (const d of ALL) d.root.visible = false; for (const o of PROPS) o.visible = false; T.hammock.visible = false; };
// pose history for squash/stretch + drag: the shot is evaluated at t-2DT and t-DT first (record only), then at t
const DT = 1 / 30; let REC = null; const H1 = new Map(), H2 = new Map();
const show = (d, p) => { if (REC) { REC.set(d, p); return; } d.root.visible = true; d.pose(p, H1.get(d), H2.get(d), DT); };
const blinkF = (t, ph, f) => ((t + ph) % 3.1) < .12 ? 'blink' : f;
function light(day) { // day 1 = noon, 0 = sunset
  const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), 1 - day);
  T.sky('#' + c('#4FA9EC', '#2D2F78').getHexString(), '#' + c('#9BD3F5', '#F08A5D').getHexString(), '#' + c('#E4F2F7', '#FFD08A').getHexString());
  sun.color = c('#FFF0D8', '#FF9A5A'); sun.intensity = lerp(2.0, 2.7, day); hemi.color = c('#CFE8FF', '#8C7FC8'); hemi.intensity = lerp(.8, 1.15, day); sc.fog.color = c('#DCEFF8', '#F6B888');
  rim.intensity = lerp(1.6, .9, day); for (const w of T.win) w.material.emissiveIntensity = (1 - day) * 1.4; R.toneMappingExposure = lerp(1.0, 1.05, day);
}
const sunAt = (fx, fz, day) => { sun.target.position.set(fx, 0, fz); sun.position.set(fx - 14 + (1 - day) * -16, lerp(9, 30, day), fz + 20); };
const fronds = t => { for (const p of [...T.hamPalms]) p.userData.fronds.forEach((f, i) => f.children[0].rotation.x = .45 + Math.sin(t * 1.7 + i) * .04); };
// ---------- DOM text layer ----------
const ov = document.getElementById('ov');
ov.innerHTML = `<div id="title" class="title">بهالمدينة…</div><div id="chips" class="chips"></div><div id="chips2" class="chips row2"></div><div id="cap" class="cap"><div class="g"></div></div><div id="small" class="small"></div><div id="follow" class="follow">تابعنا <b dir="ltr">@ehkeeli.business</b></div>`;
const $ = id => document.getElementById(id);
const phrases = []; for (const L of TL.lines) { const ws = L.words.map(w => ({ ...w, w: w.w.replace(/[.،]+$/, '') })), out = []; let cur = [];
  for (let i = 0; i < ws.length; i++) { cur.push(ws[i]); const brk = /[،.؟…]$/.test(L.words[i].w) && !/^بهالمدينة/.test(ws[i].w) && cur.length >= 2; if (cur.length === 3 || brk) { out.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && out.length && out.at(-1).length < 4) out.at(-1).push(cur[0]); else out.push(cur); }
  out.forEach((p, i) => phrases.push({ ws: p, s: Math.max(L.scene_s, p[0].s - .05), e: i < out.length - 1 ? out[i + 1][0].s - .05 : L.e + .35 })); }
let lastP = null;
function captions(t) { const p = phrases.find(p => t >= p.s && t < p.e), c = $('cap'); c.style.opacity = p ? 1 : 0; if (!p) return; if (p !== lastP) { c.firstChild.innerHTML = p.ws.map(w => `<span class="w">${w.w}</span>`).join(''); lastP = p; }
  const k = p.ws.findLastIndex(w => t >= w.s - .03); [...c.firstChild.children].forEach((el, i) => el.classList.toggle('on', i === k)); const u = clamp((t - p.s) / .12); c.style.transform = `scale(${.9 + .1 * E.back(u)})`; }
function chips(t, list, id = 'chips') { if (REC) return; // list: [{t0, html, cls}]
  const bx = $(id), html = list.map(c => `<span class="chip ${c.cls || ''}" style="opacity:${clamp((t - c.t0) / .1)};transform:scale(${Math.max(.3, E.spring((t - c.t0) / .5))})">${c.html}</span>`).join(''); if (bx.innerHTML !== html) bx.innerHTML = html; bx.style.display = list.length ? 'flex' : 'none'; }
// ---------- shots ----------
const S = TL.lines.map(l => l.scene_s); S.push(END);
const WIDE = [V(27, 10.5, 13), V(-4, 2.6, -5.5)], CRANE = .55; // units/s, the same crane opens and closes the reel (loop)
function shot1(t) { const L = 'r1', tl = t - S[0], tFall = WS(L, 4) + .05, tLand = WE(L, 4) + .02, tToss = WS(L, 5) + .25, tSplit = tToss + .45;
  window.CUE_COIN = tLand; window.CUE_SPLIT = tSplit;
  const tCut = WE(L, 0); // wide establishing crane (already moving on frame 0), hard cut to the bank on the first word
  if (tl < tCut) camAt(WIDE[0].clone().add(V(0, CRANE * tl, 0)), WIDE[1]); else kcam(tl, [[tCut, V(-16.4, 5.4, 11.4), V(-16.3, 3.0, -3.3)], [1.9, V(-16.3, 5.4, 10.8), V(-16.3, 3.0, -3.3), 'out'], [tSplit - .2, V(-16.1, 5.5, 10.3), V(-16.2, 3.0, -3.3)], [S[1], V(-15.9, 5.6, 9.9), V(-16.1, 3.0, -3.3)]]);
  sunAt(-14, -3, 1);
  slicer.visible = true; const chop = seg(t, tSplit - .14, tSplit, 'in') - seg(t, tSplit + .1, tSplit + .5); blade.position.y = -1.4 * chop;
  // coin: falls on «راتبك» -> lands in his hands right after the word -> tossed onto the slicer -> split
  const hp = V(-17.75, 2.05, -1.9), sp = V(-14.8, 2.15, -3.3);
  if (t < tSplit) { bigCoin.visible = t > tFall; const fall = seg(t, tFall, tLand, 'in'), toss = seg(t, tToss, tSplit - .02, 'io');
    const p = hp.clone(); p.y = lerp(15, hp.y, fall); if (toss > 0) { p.lerp(sp, toss); p.y += Math.sin(Math.PI * toss) * 2.2; }
    bigCoin.position.copy(p); bigCoin.scale.setScalar(.85); bigCoin.rotation.set(lerp(Math.PI / 2, 0, toss), 0, t < tLand ? t * 9 : (toss ? toss * Math.PI * 2 : Math.sin(t * 3) * .08));
    const imp = clamp((t - tLand) / .3); bigCoin.scale.set(.85 + .2 * Math.sin(Math.PI * imp) * (1 - imp), .85 - .16 * Math.sin(Math.PI * imp) * (1 - imp), .85); }
  else { wedges.visible = true; const up2 = E.spring((t - tSplit - .2) / .6); wedges.position.copy(sp).add(V(-1.05 * up2, 1.0 * up2, .8 * up2)); wedges.rotation.set(1.25 * up2, 0, 0); wedges.children.forEach((w, i) => { const k = E.back((t - tSplit - i * .18) / .35); w.position.set(Math.sin(w.userData.mid) * k * .35, k * .1 + Math.sin(Math.PI * clamp((t - tSplit - i * .18) / .35)) * .5, Math.cos(w.userData.mid) * k * .35); }); }
  // Sami: looks up (anticipation) -> catches (knees give) -> winds up and tosses -> cheers with a bounce
  const up = seg(t, tFall - .1, tFall + .2), catchK = seg(t, tLand - .12, tLand + .05), give = Math.sin(Math.PI * clamp((t - tLand) / .35)) * (1 - clamp((t - tLand) / .35));
  const wind = seg(t, tToss - .25, tToss) - seg(t, tToss, tToss + .15, 'out'), cheer = t > tSplit + .15;
  const armUp = t < tToss ? lerp(.15, 1.85, Math.max(up * .6, catchK)) + wind * .6 : t < tSplit + .15 ? lerp(2.2, .4, seg(t, tToss, tToss + .2)) : 2.5 + Math.sin((t - tSplit) * 13) * .25;
  show(sami, { x: -17.8, z: -3.4, ry: t > tToss - .3 && !cheer ? .7 : .15, armL: armUp, armR: cheer ? 2.5 + Math.sin((t - tSplit) * 13 + 1.3) * .25 : armUp, elbowL: cheer ? .5 : .25 + wind * .9, elbowR: cheer ? .5 : .25 + wind * .9,
    jump: (cheer ? Math.abs(Math.sin((t - tSplit - .15) * 7)) * .5 : 0) - give * .25, lean: -wind * .2 + give * .25, nod: -up * .35 * (1 - catchK) + give * .2, kneeL: give * .8 + wind * .3, kneeR: give * .8 + wind * .3, legs: -give * .35,
    face: t < tFall ? blinkF(t, 0, 'smile') : t < tSplit ? 'wow' : 'happy' });
  walkers.forEach((d, i) => show(d, { x: -26 + i * 9 + t * 1.3 * (i % 2 ? -1 : 1), z: 5.4, ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, walk: t * 7 + i, face: 'smile' }));
  if (tl < 1.0) { T.cars[0].position.x = -14 + t * 9; T.cars[1].position.x = 16 - t * 8; }
  chips(t, t > tSplit ? [{ t0: tSplit + .1, html: '50', cls: 'g' }, { t0: tSplit + .28, html: '/', cls: 'sl' }, { t0: tSplit + .28, html: '30', cls: 'y' }, { t0: tSplit + .46, html: '/', cls: 'sl' }, { t0: tSplit + .46, html: '20', cls: 'r' }] : []);
}
function shot2(t) { const L = 'r2', t0 = S[1], tl = t - t0, tRev = WS(L, 5), tGo = WS(L, 7);
  kcam(tl, [[0, V(4.0, 9.6, 8.4), V(0, 2.3, -1.8)], [S[2] - t0, V(-3.4, 9.8, 8.6), V(.2, 2.3, -1.8), 'lin']]);
  sunAt(0, -2, 1);
  pile.visible = true; pile.scale.setScalar(.85 + .22 * Math.sin(Math.PI * clamp((t - tRev) / .4)));
  const takers = [rent, goods, bills], grab = [tGo, tGo + .32, tGo + .64];
  let gone = 0; takers.forEach((d, i) => { const ta = grab[i], tb = ta + .3, sx = [8, -8, 8][i], gx = -1.4 + i * 1.4, inT = 1.0;
    const x = t < ta ? lerp(sx, gx, E.out((t - (ta - inT)) / inT)) : t < tb ? gx : lerp(gx, sx * 1.4, E.in((t - tb) / 1.3)); const back = t >= tb, at = t >= ta && t < tb;
    if (t > ta - inT) { const dir = back ? Math.sign(sx) : -Math.sign(sx); const yank = Math.sin(Math.PI * clamp((t - ta) / .3));
      show(d, { x, z: -2.25, ry: at ? Math.PI : dir * Math.PI / 2, walk: at ? undefined : t * 10 + i, amp: .8, armL: back ? 2.6 : at ? 1.2 + yank * .8 : undefined, armR: back ? 2.6 : at ? 1.2 + yank * .8 : undefined, elbowL: back ? .9 : undefined, elbowR: back ? .9 : undefined, sq: at ? yank * .12 : 0, face: 'sly' });
      if (back) { carried[i].visible = true; carried[i].position.set(x, 4.25, -2.25); carried[i].rotation.y = Math.PI / 2; gone++; } } });
  const left = gone >= 3 ? 1 : gone >= 2 ? 5 : gone >= 1 ? 11 : 18; bricks.forEach((b, i) => b.visible = i < left);
  const sad = gone >= 3, hop = t > tRev && !sad && t < tGo;
  show(owner, { x: 0, z: -3.3, ry: 0, armL: sad ? .05 : hop ? 2.6 + Math.sin(t * 13) * .25 : .3, armR: sad ? .05 : hop ? 2.6 + Math.sin(t * 13 + 1) * .25 : .3, jump: hop ? Math.abs(Math.sin((t - tRev) * 7)) * .5 : 0,
    face: sad ? 'sad' : t > tGo ? 'shock' : t > tRev ? 'happy' : 'smile', nod: sad ? .3 : 0, lean: sad ? .15 : 0, sq: sad ? .06 : 0 });
  T.spit.rotation.y = t * 2;
  const tProfit = grab[2] + .45;
  chips(t, t > tRev ? [t < tProfit ? { t0: tRev, html: '<span dir="rtl">الإيراد</span>', cls: 'g' } : { t0: tProfit, html: '<span dir="rtl">الربح</span>', cls: 'y' }] : []);
  chips(t, grab.flatMap((g, i) => t > g ? [{ t0: g, html: ['إيجار', 'بضاعة', 'فواتير'][i], cls: 'r rtl' }] : []), 'chips2');
}
function shot3(t) { const L = 'r3', t0 = S[2], tl = t - t0, tPush = WS(L, 3), tFlip = WS(L, 5), tCash = WS(L, 7);
  const B = V(-7.6, 1.5, -2.5); // board centre
  kcam(tl, [[0, V(-6.0, 9.4, 6.8), V(-7.9, 1.0, -2.7)], [tPush - t0, V(-6.6, 8.6, 6.0), V(-7.6, 1.15, -2.6)], [tPush - t0 + .5, V(-7.3, 6.6, 4.6), V(-7.6, 1.05, -2.6), 'out'],
    [tCash - t0 - .35, V(-7.2, 6.8, 5.0), V(-7.6, 1.0, -2.6)], [tCash - t0 + .3, V(-6.2, 10.4, 8.0), V(-6.4, .6, -2.6), 'out'], [S[3] - t0, V(-6.1, 10.6, 8.2), V(-6.4, .6, -2.6)]]);
  sunAt(-8, -3, 1);
  // the board flips on «المجموع»: anticipation (leans back), fast spin, spring settle
  const f = t < tFlip ? -.12 * seg(t, tFlip - .25, tFlip) : Math.PI * E.spring((t - tFlip) / .55) ; T.flip.rotation.y = f;
  T.calcScreen.visible = t > tFlip + .25; // the display lights up once it faces us
  // Lina walks up, points at the poster, jumps back at the total, then smug at the cash sign
  const wIn = clamp((t - t0) / 1.4), walking = wIn < 1, shock = t > tFlip + .15;
  show(lina, { x: lerp(-12.5, -9.6, E.out(wIn)), z: -2.2, ry: walking ? Math.PI / 2 : .45, walk: walking ? t * 9 : undefined, armL: t > tPush && !shock ? 1.5 : shock && t < tCash ? 2.4 : .25, elbowL: t > tPush && !shock ? .15 : .6, armR: shock && t < tCash ? 2.4 : .25,
    jump: shock && t < tFlip + .5 ? Math.sin(Math.PI * clamp((t - tFlip - .15) / .35)) * .6 : 0, face: t < tFlip ? blinkF(t, 1, 'smile') : t < tCash ? 'shock' : 'sly', lean: shock && t < tFlip + .5 ? -.2 : 0 });
  if (t > tCash + .2) { cashSign.visible = true; const k = E.spring((t - tCash - .2) / .5); cashSign.scale.set(Math.max(.01, k), Math.max(.01, k), 1); cashSign.position.set(-5.0, 1.75 + 1.2 * k - 1.2, -2.3); cashSign.rotation.set(0, -.15, Math.sin(t * 4) * .02); }
  chips(t, t > tFlip + .25 ? [t < tCash + .6 ? { t0: tFlip + .25, html: '95$ × 12 = <b>1,140$</b>', cls: 'r sm' } : { t0: tCash + .6, html: '<b>+140$</b>', cls: 'r' }] : []);
}
function shot4(t) { const L = 'r4', t0 = S[3], tl = t - t0, tGrow = WS(L, 3), tY = WS(L, 4);
  kcam(tl, [[0, V(12.8, 5.6, 7.6), V(9.9, 2.3, -2.6)], [tGrow - t0, V(12.6, 5.6, 7.0), V(9.9, 2.3, -2.5)], [tY + .3 - t0, V(14.5, 9.5, 14.5), V(9.8, 2.2, -1.4), 'out'], [S[4] - t0, V(14.8, 9.8, 15.1), V(9.8, 2.25, -1.4)]]);
  sunAt(9, -2, 1);
  show(barista, { x: 9, z: -5.3, ry: 0, armL: t < tGrow ? 1.3 : 2.6, elbowL: t < tGrow ? 1.2 : .3, armR: .3, face: t < tGrow ? 'smile' : 'shock', jump: t > tGrow && t < tGrow + .4 ? Math.sin(Math.PI * (t - tGrow) / .4) * .3 : 0 });
  const g = seg(t, tGrow, tY + .5, 'io'), s = 1 + 4.6 * g; cup.visible = true;
  const hand = V(9.6, 2.0, -2.5), ground = V(9.6, .25, -1.2); cup.position.copy(hand.clone().lerp(ground, clamp(g * 4))); const wob = Math.sin((t - tGrow) * 18) * .06 * (1 - g) * (t > tGrow ? 1 : 0); cup.scale.set(s * (1 + wob), s * (1 - wob), s * (1 + wob)); cup.rotation.y = lerp(.55, .3, g);
  tag4.visible = s < 2.7; tagY.visible = !tag4.visible;
  const kick = E.out(clamp((t - tGrow) / .6));
  show(sami, { x: 10.6 + 5.5 * kick, z: -2.4 + 3 * kick, ry: -.6, armL: t < tGrow ? 1.2 : 2.8, elbowL: t < tGrow ? 1.4 : .4, armR: t < tGrow ? .2 : 2.8, face: t < tGrow ? 'happy' : 'shock', jump: t > tGrow && t < tGrow + .6 ? Math.sin(Math.PI * (t - tGrow) / .6) * 1.2 : 0, lean: t > tGrow ? -.3 : 0, kneeL: t > tGrow ? .7 : undefined, kneeR: t > tGrow ? .3 : undefined });
  chips(t, t > tY ? [{ t0: tY, html: '4$ × 365 = <b>1,460$</b>', cls: 'y' }] : []);
}
function shot5(t) { const L = 'r5', t0 = S[4], tl = t - t0, tSay = WS(L, 3), tDrop = WS(L, 6) + .1, tLand = WE(L, 6) + .04;
  window.CUE_BILL = tLand;
  kcam(tl, [[0, V(-.5, 9.4, 10.6), V(-.3, 2.2, -1.8)], [S[5] - t0, V(.1, 9.4, 10.6), V(0, 2.2, -1.8), 'lin']]);
  sunAt(0, -2, .9);
  const cx = t < tSay ? -1.9 : lerp(-1.9, .7, clamp((t - tSay) / (tLand - tSay))); const walking = t > tSay && t < tLand; const hit = t > tLand;
  const imp = clamp((t - tLand) / .45), squash = Math.sin(Math.PI * imp) * (1 - imp * .5);
  show(cousin, { x: cx, z: -.8, ry: walking ? Math.PI / 2 - .4 : (t < tSay ? .25 : 0), walk: walking ? t * 9 : undefined, waveR: t < tSay ? t * 12 : undefined, armR: t < tSay ? 2.6 : walking ? undefined : 1.1, armRz: hit ? .55 : 0, elbowR: hit ? .5 : undefined, armL: hit ? 1.1 : undefined, armLz: hit ? .55 : 0, elbowL: hit ? .5 : undefined,
    face: hit ? 'shock' : 'sly', sq: hit ? .12 * squash : 0, kneeL: hit ? .5 * squash : undefined, kneeR: hit ? .5 * squash : undefined, legs: hit ? -.15 * squash : 0, lean: hit ? -.12 : 0 });
  sandwich.visible = !hit; sandwich.position.set(cx - (t < tSay ? .95 : -.5), t < tSay ? 3.7 + Math.sin(t * 12) * .15 : 2.0, -.5);
  show(owner, { x: -1.2, z: -3.3, ry: .4, armL: t > tSay ? 1.6 : .2, armLz: t > tSay ? .3 : 0, elbowL: t > tSay ? .3 : undefined, armR: .2, face: t > tLand ? 'sly' : t > tSay ? 'shock' : 'smile', jump: t > tLand && t < tLand + .5 ? Math.abs(Math.sin((t - tLand) * 12)) * .15 : 0 });
  bill.visible = t > tDrop; const f = E.bounce(clamp((t - tDrop) / (tLand - tDrop + .25))); bill.position.set(cx, lerp(4.6, 1.75, f), .5); bill.scale.setScalar(.6 * Math.max(.01, E.spring((t - tDrop) / .4))); bill.rotation.set(-.05, -.1, Math.sin(t * 2) * .03);
  T.spit.rotation.y = t * 2;
}
function shot6(t) { const L = 'r6', t0 = S[5], tl = t - t0, tWork = WS(L, 2);
  // seen from the street side (park + far houses behind: no signs), Sami's front faces the camera
  kcam(tl, [[0, V(2.4, 4.6, -1.0), V(3.4, 2.6, 12.5)], [S[6] - t0, V(4.0, 4.4, -.2), V(3.4, 2.6, 12.5), 'lin']]);
  sunAt(3, 10, .75); light(.75); fronds(t);
  T.hammock.visible = true; const sway = Math.sin(t * 1.6) * .3, P = T.hamSet(.55, sway), n = T.hamSegs.length;
  const c = P(n * .5);
  show(sami, { x: c.x + 1.75, y: 0, z: c.z - .1, noSS: 1, face: tl > .25 ? 'bliss' : 'sleep', s: .86 });
  sami.root.rotation.set(-.95 - sway * .15, Math.PI, -Math.PI / 2 + .08, 'YXZ'); sami.root.position.y = c.y + .25;
  sami.armL.rotation.set(-2.8, 0, .55, 'XZY'); sami.armR.rotation.set(-2.8, 0, -.55, 'XZY'); sami.armL.userData.el.rotation.set(-2.2, 0, 0); sami.armR.userData.el.rotation.set(-2.2, 0, 0);
  sami.legL.rotation.set(-.1, 0, 0); sami.legR.rotation.set(-.35, 0, .3); sami.legR.userData.kn.rotation.x = .5 + Math.sin(t * 3) * .08; sami.head.rotation.set(.35, 0, Math.sin(t * 1.6) * .05);
  // the money plant grows next to him and sprouts coins on «بتشتغل»
  plant.visible = true; plant.position.set(4.9, .2, 10.6); const g = seg(t, t0 + .1, tWork + .4, 'out'); stem.scale.y = .4 + 3.2 * g;
  branches.forEach((b, i) => { const a = .45 + .55 * (i + 1) / 7, k = clamp((g - a * .7) / .25); b.visible = k > 0; b.position.set(0, 1 + (.4 + 3.2 * g) * a, 0); b.rotation.set(0, Math.PI + (i % 2 ? .9 : -.9) + i * .15, .35 + Math.sin(t * 2 + i) * .05); b.scale.setScalar(E.back(k) * (1.1 - a * .3)); });
  pcoins.forEach((c, i) => { const k = clamp((t - tWork - .1 - i * .22) / .3); c.visible = k > 0; c.scale.setScalar(Math.max(.01, E.spring(k * 1.5))); c.rotation.z = Math.sin(t * 3 + i) * .4; });
  topCoin.visible = t > tWork + 1.4; topCoin.position.set(0, 1 + (.4 + 3.2 * g) + .45, 0); topCoin.scale.setScalar(Math.max(.01, E.spring((t - tWork - 1.4) / .5))); topCoin.rotation.set(Math.PI / 2, t * 2, 0);
  const head = V(c.x - 1.7, c.y + 1.1, c.z - .6);
  zz.forEach((z, i) => { z.visible = true; const u = ((t * .5 + i / 3) % 1); z.position.set(head.x - u * .8, head.y + .6 + u * 1.2, head.z - .4); z.scale.setScalar(.45 + u * .5); z.material.opacity = Math.sin(Math.PI * u); z.lookAt(cam.position); });
  if (!REC) { $('small').textContent = 'معلومة، مش نصيحة'; $('small').style.opacity = clamp((t - tWork) / .2); }
}
function shot7(t) { const t0 = S[6], tl = t - t0, tW = LN('r7').e + .25; // cast waves close, then cut to the wide crane that ends on frame 0
  if (t < tW) kcam(tl, [[0, V(.2, 3.9, 10.6), V(0, 2.5, -3.2)], [tW - t0, V(.5, 4.1, 11.6), V(0, 2.6, -3.2), 'lin']]);
  else camAt(WIDE[0].clone().add(V(0, -CRANE * (END - t), 0)), WIDE[1]);
  const day = lerp(.9, 0, seg(t, t0, t0 + 1.6)); light(day); sunAt(-4, -3, day);
  const line = [sami, owner, lina, cousin, rent, goods, bills, barista]; line.forEach((d, i) => show(d, { x: -6.3 + i * 1.8, z: -2.9 - (i % 2) * .5, ry: 0, armR: 2.6, waveR: t * 9 + i * .8, armL: .2, face: i % 3 ? 'happy' : 'smile', jump: Math.abs(Math.sin(t * 5 + i)) * .25 }));
  walkers.forEach((d, i) => show(d, { x: -24 + i * 12 + tl * 1.4 * (i % 2 ? -1 : 1), z: -5.0, ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, walk: t * 7 + i }));
  T.cars[2].position.x = -26 + tl * 7; T.spit.rotation.y = t * 2; T.board.visible = false; // shop closed at sunset
  if (!REC) $('follow').style.opacity = clamp((t - (LN('r7').e + .1)) / .25);
}
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7];
const shotOf = t => { let i = 0; while (i < 6 && t >= S[i + 1]) i++; return i; };
window.setT = t => { const i = shotOf(t);
  H1.clear(); H2.clear(); // pose history inside the same shot only (no drag across a cut)
  for (const [k, M] of [[2, H2], [1, H1]]) { const tk = t - k * DT; if (tk >= 0 && shotOf(tk) === i) { REC = M; SHOTS[i](tk); REC = null; } }
  hideAll(); T.cars.forEach(c => c.position.x = 200); light(1); $('small').style.opacity = 0; $('follow').style.opacity = 0; chips(t, []); chips(t, [], 'chips2'); T.flip.rotation.y = 0; T.calcScreen.visible = false; T.board.visible = true;
  SHOTS[i](t);
  T.clouds.forEach((c, k) => c.position.x = -60 + k * 17 + t * .8);
  cam.updateMatrixWorld(); captions(t); $('title').className = 'title' + (t < 1.2 ? ' big' : ''); $('title').style.opacity = (i === 0 && t < WE('r1', 0)) || (i === 6 && t >= LN('r7').e + .25) ? 1 : 0; // title only on the open + the loop shot
  POST.render(); };
window.__signBoxes = () => signBoxes(sc, cam, W, H);
window.setT(0); window.READY = true;
