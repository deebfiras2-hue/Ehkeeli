// Episode 1 «بهالمدينة… الفلوس» : 7 rules, one shot each. window.setT(t) renders time t (3D + DOM text layer). Times come from timeline.json.
import * as THREE from 'three';
import { BRAND, Dude, E, seg, clamp, lerp, box, mk, mat, plane, signTex, coin, wedge, cash, canvasTex } from './kit.js';
import { buildTown } from './town.js';
const TL = window.TL, LN = id => TL.lines.find(l => l.id === id), WS = (id, k) => LN(id).words[Math.min(k, LN(id).words.length - 1)].s;
const END = window.END = TL.END;
// ---------- renderer / light ----------
const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, canvas: document.getElementById('gl') }); R.setSize(W, H, false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .3, 400);
const sun = new THREE.DirectionalLight('#FFF4E0', 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
const hemi = new THREE.HemisphereLight('#CFE8FF', '#E8C890', 1.25), fill = new THREE.DirectionalLight('#BFD8FF', .55); fill.position.set(20, 10, 30);
sc.add(sun, sun.target, hemi, fill); sc.fog = new THREE.Fog('#CDEBFA', 60, 180);
const T = buildTown(sc);
// ---------- cast ----------
const sami = new Dude(sc, { shirt: '#2F7DD1', hair: '#2A1A12', pants: '#2E3A59' });
const owner = new Dude(sc, { shirt: BRAND.rise, apron: 1, hat: 'chef', moustache: 1, skin: '#D9A273', pants: '#3A2A22' });
const rent = new Dude(sc, { shirt: '#5A5F73', tag: 'إيجار', hair: '#555', skin: '#E2B48A' });
const goods = new Dude(sc, { shirt: '#E07A2E', tag: 'بضاعة', hat: 'cap', capc: '#2F7DD1', skin: '#C98E62' });
const bills = new Dude(sc, { shirt: '#8E5BD6', tag: 'فواتير', hair: '#1B1A2E', skin: '#F0C49E' });
const lina = new Dude(sc, { shirt: '#E85D9A', hair: '#3B2416', skin: '#EFC39B', pants: '#1B1A2E' });
box(lina.head, 1.04, 1.1, .3, '#3B2416', 0, .42, -.4, .1);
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
const calc = G(); box(calc, 2.6, 3.6, .5, '#2B2B3D', 0, 0, 0, .2); const calcScreen = plane(calc, signTex('1,140$', { w: 768, h: 300, bg: '#CDE8C8', fg: BRAND.drop, size: .62 }), 2.2, .86, 0, 1.1, .27);
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) box(calc, .55, .45, .2, c === 2 && r === 2 ? BRAND.marker : '#FAFAF7', -.7 + c * .7, .15 - r * .62, .25, .08);
const cashSign = G(); plane(cashSign, signTex('كاش', { w: 640, h: 420, bg: BRAND.rise, fg: BRAND.paper, size: .4, sub: '1,000$' }), 1.9, 1.25, 0, 0, 0);
const cup = G(); mk(new THREE.CylinderGeometry(.42, .32, 1.05, 24), mat('#FAFAF7', .4), 0, .52, 0, cup); mk(new THREE.CylinderGeometry(.46, .46, .14, 24), mat('#5B3A22', .5), 0, 1.1, 0, cup); mk(new THREE.CylinderGeometry(.43, .38, .42, 24, 1, true), mat(BRAND.marker, .5), 0, .55, 0, cup);
const tag4 = plane(cup, signTex('4$', { w: 256, h: 160, bg: BRAND.marker, size: .7 }), .5, .31, 0, .56, .44);
const tagY = plane(cup, signTex('1,460$', { w: 512, h: 220, bg: BRAND.ink, fg: BRAND.marker, size: .62, sub: 'بالسنة' }), .72, .31, 0, .56, .44); tagY.visible = false;
const sandwich = G(); box(sandwich, .3, .3, .9, '#F4E2B8', 0, 0, 0, .12);
const bill = G(); { const tx = canvasTex(600, 820, (g, w, h) => { g.fillStyle = BRAND.paper; g.fillRect(0, 0, w, h); g.fillStyle = BRAND.drop; g.fillRect(0, 0, w, 150); g.fillStyle = BRAND.paper; g.font = "800 96px 'Baloo Bhaijaan 2'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText('الفاتورة', w / 2, 82); g.fillStyle = '#C9C4B8'; for (let i = 0; i < 7; i++) { g.fillRect(70, 210 + i * 70, 300 - (i * 37 % 120), 24); g.fillRect(430, 210 + i * 70, 100, 24); } g.fillStyle = BRAND.ink; g.fillRect(60, 720, 480, 10); for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(k * 50, h); g.lineTo(k * 50 + 25, h - 26); g.lineTo(k * 50 + 50, h); g.fill(); } }); plane(bill, tx, 3.0, 4.1, 0, 0, .03); box(bill, 3.0, 4.1, .04, BRAND.paper, 0, 0, 0, .01); }
const plant = G(); { mk(new THREE.CylinderGeometry(.55, .42, .8, 16), mat('#C4683A', .7), 0, .4, 0, plant); mk(new THREE.CylinderGeometry(.5, .5, .06, 16), mat('#5B3A22', .9), 0, .79, 0, plant); }
const stem = mk(new THREE.CylinderGeometry(.07, .1, 1, 8), mat('#2F7A3A', .6), 0, .8, 0, plant); stem.geometry.translate(0, .5, 0); stem.position.y = .8;
const leaves = []; for (let i = 0; i < 8; i++) { const l = new THREE.Group(); plant.add(l); box(l, .9, .08, .45, i % 2 ? '#3FA066' : '#2F9E55', .45, 0, 0, .04); leaves.push(l); }
const pcoins = []; for (let i = 0; i < 5; i++) { const c = new THREE.Group(); plant.add(c); coin(c, .2, .07); c.rotation.x = Math.PI / 2; pcoins.push(c); }
plant.position.set(5.4, .2, 10.2);
const zz = [0, 1, 2].map(i => { const o = plane(sc, signTex('Z', { w: 128, h: 128, bg: 'rgba(0,0,0,0)', fg: BRAND.paper, size: .9 }), .6, .6, 0, 0, 0); o.material.depthWrite = false; return o; });
// ---------- helpers ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const camAt = (p, q) => { cam.position.copy(p); cam.lookAt(q); };
const kcam = (u, K) => { let i = 1; while (i < K.length - 1 && u > K[i][0]) i++; const [a, pa, qa] = K[i - 1], [b, pb, qb, e] = K[i], k = E[e || 'io']((u - a) / (b - a)); camAt(pa.clone().lerp(pb, k), qa.clone().lerp(qb, k)); };
const hideAll = () => { for (const d of ALL) d.root.visible = false; for (const o of [bigCoin, slicer, wedges, pile, ...carried, calc, cashSign, cup, sandwich, bill, plant, ...zz]) o.visible = false; };
const show = (d, p) => { d.root.visible = true; d.pose(p); };
const blinkF = (t, ph, f) => ((t + ph) % 3.1) < .12 ? 'blink' : f;
const walkX = (t, x0, x1, t0, t1) => lerp(x0, x1, clamp((t - t0) / (t1 - t0)));
function light(day) { // day 1 = noon, 0 = sunset
  const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), 1 - day);
  T.sky('#' + c('#4FA9EC', '#2D2F78').getHexString(), '#' + c('#9BD3F5', '#F08A5D').getHexString(), '#' + c('#DDF1FB', '#FFD08A').getHexString());
  sun.color = c('#FFF4E0', '#FF9A5A'); sun.intensity = lerp(1.9, 2.6, day); hemi.color = c('#CFE8FF', '#8C7FC8'); hemi.intensity = lerp(.8, 1.25, day); sc.fog.color = c('#DDF1FB', '#F6B888');
  for (const w of T.win) w.material.emissiveIntensity = (1 - day) * 1.3; R.toneMappingExposure = lerp(1.0, 1.05, day);
}
const sunAt = (fx, fz, day) => { sun.target.position.set(fx, 0, fz); sun.position.set(fx - 14 + (1 - day) * -16, lerp(9, 30, day), fz + 20); };
// ---------- DOM text layer ----------
const ov = document.getElementById('ov');
ov.innerHTML = `<div id="title" class="title">بهالمدينة…</div><div id="chips" class="chips"></div><div id="cap" class="cap"><div class="g"></div></div><div id="small" class="small"></div><div id="follow" class="follow">تابعنا <b dir="ltr">@ehkeeli.business</b></div>`;
const $ = id => document.getElementById(id);
const phrases = []; for (const L of TL.lines) { const ws = L.words.map(w => ({ ...w, w: w.w.replace(/[.،]+$/, '') })), out = []; let cur = [];
  for (let i = 0; i < ws.length; i++) { cur.push(ws[i]); const brk = /[،.؟…]$/.test(L.words[i].w) && !/^بهالمدينة/.test(ws[i].w) && cur.length >= 2; if (cur.length === 3 || brk) { out.push(cur); cur = []; } }
  if (cur.length) { if (cur.length === 1 && out.length && out.at(-1).length < 4) out.at(-1).push(cur[0]); else out.push(cur); }
  out.forEach((p, i) => phrases.push({ ws: p, s: Math.max(L.scene_s, p[0].s - .05), e: i < out.length - 1 ? out[i + 1][0].s - .05 : L.e + .35 })); }
let lastP = null;
function captions(t) { const p = phrases.find(p => t >= p.s && t < p.e), c = $('cap'); c.style.opacity = p ? 1 : 0; if (!p) return; if (p !== lastP) { c.firstChild.innerHTML = p.ws.map(w => `<span class="w">${w.w}</span>`).join(''); lastP = p; }
  const k = p.ws.findLastIndex(w => t >= w.s - .03); [...c.firstChild.children].forEach((el, i) => el.classList.toggle('on', i === k)); const u = clamp((t - p.s) / .12); c.style.transform = `scale(${.9 + .1 * E.back(u)})`; }
function chips(t, list) { // list: [{t0, html, cls}]
  const box = $('chips'), html = list.map(c => `<span class="chip ${c.cls || ''}" style="opacity:${clamp((t - c.t0) / .12)};transform:scale(${.6 + .4 * E.back((t - c.t0) / .25)})">${c.html}</span>`).join(''); if (box.innerHTML !== html) box.innerHTML = html; box.style.display = list.length ? 'flex' : 'none'; }
// ---------- shots ----------
const S = TL.lines.map(l => l.scene_s); S.push(END);
const WIDE = [V(27, 10.5, 13), V(-4, 2.6, -5.5)], WIDE2 = [V(22, 9.5, 12.5), V(-8, 2.6, -5.5)];
function shot1(t) { const L = 'r1', tl = t - S[0], tPay = WS(L, 3), tSplit = WS(L, 5), tLand = tPay + .55;
  kcam(tl, [[0, ...WIDE], [.75, ...WIDE2, 'lin'], [1.9, V(-15.2, 4.6, 9.5), V(-16.5, 2.4, -3.5), 'out'], [tSplit - S[0], V(-13.2, 5.2, 8.6), V(-15.4, 2.2, -3.4)], [S[1] - S[0], V(-12.2, 5.8, 7.6), V(-15, 2.2, -3.4)]]);
  sunAt(-14, -3, 1);
  const held = t >= tLand && t < tSplit - .55, jump = held ? 0 : 0; slicer.visible = true; const chop = seg(t, tSplit - .15, tSplit, 'in') - seg(t, tSplit + .1, tSplit + .5);
  blade.position.y = -1.4 * chop;
  // coin: falls -> caught -> tossed onto the slicer -> split
  if (t < tSplit) { bigCoin.visible = true; const fall = seg(t, tPay - .2, tLand, 'in'), toss = seg(t, tSplit - .55, tSplit - .1, 'io');
    const hp = V(-17.8, 3.4, -2.1), sp = V(-14.8, 2.15, -3.3); const p = hp.clone(); p.y = lerp(16, hp.y, fall); if (toss > 0) { p.lerp(sp, toss); p.y += Math.sin(Math.PI * toss) * 2.2; }
    bigCoin.position.copy(p); bigCoin.rotation.set(lerp(Math.PI / 2, 0, toss), 0, t < tLand ? t * 9 : (toss ? toss * Math.PI * 2 : Math.sin(t * 3) * .08)); bigCoin.scale.setScalar(1 + .15 * Math.sin(Math.PI * clamp((t - tLand) / .25))); }
  else { wedges.visible = true; wedges.position.set(-14.8, 2.15, -3.3); wedges.children.forEach((w, i) => { const k = E.back((t - tSplit - i * .18) / .35); w.position.set(Math.sin(w.userData.mid) * k * .9, k * (.3 + i * .15) + Math.sin(Math.PI * clamp((t - tSplit - i * .18) / .35)) * .8, Math.cos(w.userData.mid) * k * .9); }); }
  const catchK = clamp((t - tPay) / .3);
  show(sami, { x: -17.8, z: -3.4, ry: t > tSplit - .6 ? .55 : .15, armL: lerp(.2, 1.9, catchK) * (t < tSplit - .5 ? 1 : 0) + (t > tSplit + .2 ? 2.6 + Math.sin(t * 14) * .3 : 0), armR: lerp(.2, 1.9, catchK) * (t < tSplit - .5 ? 1 : 0) + (t > tSplit + .2 ? 2.6 + Math.sin(t * 14 + 1) * .3 : 0), jump: (t > tSplit + .2 ? Math.abs(Math.sin((t - tSplit) * 7)) * .5 : 0) + (t > tLand && t < tLand + .3 ? -.15 * Math.sin(Math.PI * (t - tLand) / .3) : 0), face: t < tPay ? blinkF(t, 0, 'smile') : t < tSplit ? 'wow' : 'happy' });
  // town life in the wide
  walkers.forEach((d, i) => show(d, { x: -26 + i * 9 + t * 1.3 * (i % 2 ? -1 : 1), z: 5.4, ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, walk: t * 7 + i, face: 'smile' }));
  if (tl < 1.0) { T.cars[0].position.x = -14 + t * 9; T.cars[1].position.x = 16 - t * 8; }
  chips(t, t > tSplit ? [{ t0: tSplit + .1, html: '50', cls: 'g' }, { t0: tSplit + .28, html: '/', cls: 'sl' }, { t0: tSplit + .28, html: '30', cls: 'y' }, { t0: tSplit + .46, html: '/', cls: 'sl' }, { t0: tSplit + .46, html: '20', cls: 'r' }] : []);
}
function shot2(t) { const L = 'r2', t0 = S[1], tl = t - t0, tRev = WS(L, 5), tGo = WS(L, 6) + .1;
  kcam(tl, [[0, V(7, 4.2, 8.5), V(0, 2.4, -2.6)], [S[2] - t0, V(-5.5, 4.6, 8.8), V(.3, 2.2, -2.6), 'lin']]);
  sunAt(0, -2, 1);
  pile.visible = true; const pop = E.back((t - tRev) / .3); pile.scale.setScalar(t < tRev ? .85 : .85 + .2 * pop);
  const takers = [rent, goods, bills], arrive = [tGo, tGo + .35, tGo + .7];
  let gone = 0; takers.forEach((d, i) => { const ta = arrive[i], tb = ta + .55, sx = [8, -8, 8][i], gx = [-1.6 + i * 1.6][0];
    const x = t < ta ? lerp(sx, gx, clamp((t - (ta - 1.0)) / 1.0)) : t < tb ? gx : lerp(gx, sx * 1.4, clamp((t - tb) / 1.1)); const back = t >= tb;
    if (t > ta - 1.0) { show(d, { x, z: -.9, ry: (back ? (sx > 0 ? Math.PI / 2 : -Math.PI / 2) : (sx > 0 ? -Math.PI / 2 : Math.PI / 2)) + (t >= ta && t < tb ? (Math.PI - (sx > 0 ? -Math.PI / 2 : Math.PI / 2)) * 0 : 0), walk: (t >= ta && t < tb) ? undefined : t * 9 + i, armL: back ? 1.5 : undefined, armR: back ? 1.5 : undefined, face: 'sly' });
      if (back) { carried[i].visible = true; carried[i].position.set(x, 2.35, -.9 + (sx > 0 ? 0 : 0)); carried[i].rotation.y = Math.PI / 2; gone++; } } });
  const left = gone >= 3 ? 1 : gone >= 2 ? 4 : gone >= 1 ? 9 : 18; bricks.forEach((b, i) => b.visible = i < left);
  const sad = gone >= 3;
  show(owner, { x: 0, z: -3.3, ry: 0, armL: sad ? .1 : 2.7 + Math.sin(t * 13) * .3, armR: sad ? .1 : 2.7 + Math.sin(t * 13 + 1) * .3, jump: sad ? 0 : Math.abs(Math.sin(t * 6.5)) * .45, face: sad ? 'sad' : t > tGo ? 'shock' : 'happy', nod: sad ? .25 : 0 });
  T.spit.rotation.y = t * 2;
}
function shot3(t) { const L = 'r3', t0 = S[2], tl = t - t0, tPush = WS(L, 3), tPop = WS(L, 5) - .1, tCash = WS(L, 6) + .05;
  kcam(tl, [[0, V(-2.5, 3.8, 11), V(-8.2, 2.2, -5)], [tPush - t0, V(-4.2, 3.2, 8), V(-8.2, 1.8, -5)], [tPush - t0 + .45, V(-7.6, 2.2, 2.0), V(-8.1, 1.0, -5.8), 'out'], [tPop - t0, V(-7.5, 2.3, 2.4), V(-8.1, 1.0, -5.8)], [tPop - t0 + .4, V(-6.4, 3.8, 9.5), V(-7.8, 2.6, -3), 'out'], [S[3] - t0, V(-5.6, 3.9, 10.2), V(-7.8, 2.6, -3)]]);
  sunAt(-8, -3, 1);
  show(lina, { x: -9.8, z: -3.7, ry: Math.PI * .9 + (t > tPop ? Math.PI * .9 : 0) * clamp((t - tPop) / .25), armR: t > tPop ? 1.4 : .3, armL: .2, face: t < tPop ? blinkF(t, 1, 'smile') : 'shock', jump: t > tPop && t < tPop + .3 ? Math.sin(Math.PI * (t - tPop) / .3) * .5 : 0 });
  if (t > tPop) { calc.visible = true; const k = E.back((t - tPop) / .35); calc.scale.setScalar(Math.max(.001, k * .75)); calc.position.set(-6.4, 4.0 + Math.sin(t * 3) * .06, -2.6); calc.rotation.set(0, -.18, Math.sin(t * 4) * .04); }
  if (t > tCash) { cashSign.visible = true; const k = E.back((t - tCash) / .35); cashSign.scale.setScalar(Math.max(.001, k)); cashSign.position.set(-9.8, 3.9, -2.6); cashSign.rotation.y = .15; }
  chips(t, t > tPop ? [{ t0: tPop, html: '95$ × 12 = <b>1,140$</b>', cls: 'r sm' }, ...(t > tCash ? [{ t0: tCash, html: '<span dir="rtl">كاش</span> <b>1,000$</b>', cls: 'g sm' }] : [])] : []);
}
function shot4(t) { const L = 'r4', t0 = S[3], tl = t - t0, tGrow = WS(L, 3), tY = WS(L, 4);
  kcam(tl, [[0, V(12.4, 3.4, 5.5), V(9.2, 2.4, -3)], [tGrow - t0, V(11.6, 3.3, 4.2), V(9.2, 2.4, -2.6)], [S[4] - t0 - .3, V(22, 9, 24), V(10, 4.6, -2), 'io'], [S[4] - t0, V(22.5, 9.3, 25), V(10, 4.8, -2)]]);
  sunAt(9, -2, 1);
  show(barista, { x: 9, z: -5.3, ry: 0, armL: t < tGrow ? 1.3 : 2.6, armR: .3, face: t < tGrow ? 'smile' : 'shock' });
  const g = seg(t, tGrow, tY + .5, 'io'), s = 1 + 8.5 * g; cup.visible = true;
  const hand = V(9.6, 2.0, -2.5), ground = V(9.6, .25, -1.2); cup.position.copy(hand.clone().lerp(ground, clamp(g * 4))); cup.scale.setScalar(s); cup.rotation.y = -.35 + g * .2;
  tag4.visible = s < 2.5; tagY.visible = !tag4.visible;
  show(sami, { x: 10.6 + 5.5 * E.out(clamp((t - tGrow) / .6)), z: -2.4 + 3 * E.out(clamp((t - tGrow) / .6)), ry: -.6, armL: t < tGrow ? 1.2 : 2.8, armR: t < tGrow ? .2 : 2.8, face: t < tGrow ? 'happy' : 'shock', jump: t > tGrow && t < tGrow + .6 ? Math.sin(Math.PI * (t - tGrow) / .6) * 1.2 : 0, lean: t > tGrow ? -.25 : 0 });
  chips(t, t > tY ? [{ t0: tY, html: '4$ × 365 = <b>1,460$</b>', cls: 'y' }] : []);
}
function shot5(t) { const L = 'r5', t0 = S[4], tl = t - t0, tSay = WS(L, 3), tDrop = WS(L, 5) - .25, tLand = tDrop + .45;
  kcam(tl, [[0, V(-5, 3.2, 10), V(-.5, 2.2, -2.5)], [tDrop - t0, V(-1.5, 3.0, 10.5), V(2.2, 2.4, -1.0), 'lin'], [tLand - t0 + .1, V(2.4, 3.6, 9.6), V(3.6, 2.2, -.6), 'out'], [S[5] - t0, V(2.9, 3.6, 9.0), V(3.6, 2.2, -.6)]]);
  sunAt(0, -2, .9);
  const cx = t < tSay ? -1 : lerp(-1, 3.6, clamp((t - tSay) / (tLand - tSay))); const walking = t > tSay && t < tLand; const hit = t > tLand;
  show(cousin, { x: cx, z: -.8, ry: walking ? Math.PI / 2 - .4 : (t < tSay ? Math.PI : .2), walk: walking ? t * 9 : undefined, armR: t < tSay ? 2.6 + Math.sin(t * 12) * .25 : walking ? undefined : 1.6, armL: hit ? 1.6 : undefined, face: hit ? 'shock' : 'sly', sq: hit ? .25 * Math.max(0, Math.sin(Math.PI * clamp((t - tLand) / .35))) : 0 });
  sandwich.visible = !hit; sandwich.position.set(cx - .8, 2.0, -.4);
  show(owner, { x: -.3, z: -3.3, ry: .4, armL: t > tSay ? 1.6 : .2, armLz: t > tSay ? .3 : 0, armR: .2, face: t > tLand ? 'sly' : t > tSay ? 'shock' : 'smile' });
  bill.visible = t > tDrop; const f = E.bounce(clamp((t - tDrop) / .6)); bill.position.set(3.6, lerp(16, 1.75, f), .25); bill.scale.setScalar(.62); bill.rotation.set(-.05, -.1, Math.sin(t * 2) * .03);
  T.spit.rotation.y = t * 2;
}
function shot6(t) { const L = 'r6', t0 = S[5], tl = t - t0, tWork = WS(L, 2);
  kcam(tl, [[0, V(-1.5, 4.6, 21.5), V(3.4, 2.2, 10)], [S[6] - t0, V(8.5, 4.4, 20.5), V(3.6, 2.2, 10), 'lin']]);
  sunAt(3, 10, .7); light(.7);
  show(sami, { x: 4.3, z: 10.0, y: 1.95, ry: 0, lie: 1, face: 'sleep', armL: .2, armR: .2, nod: Math.sin(t * 2) * .03 });
  plant.visible = true; const g = seg(t, t0 + .2, S[6] - .2, 'lin'); stem.scale.y = .3 + 2.3 * g;
  leaves.forEach((l, i) => { const a = (i + 1) / 9, k = clamp((g - a * .8) / .15); l.visible = k > 0; l.position.set(0, .8 + (.3 + 2.3 * g) * a, 0); l.rotation.set(0, i * 2.3, .25 + Math.sin(t * 2 + i) * .05); l.scale.setScalar(E.back(k)); });
  pcoins.forEach((c, i) => { const k = clamp((t - tWork - .2 - i * .32) / .25); c.visible = k > 0; c.position.set(Math.sin(i * 2.5) * .6, 1.4 + i * .42, Math.cos(i * 2.5) * .6); c.scale.setScalar(E.back(k)); c.rotation.z = t * 2 + i; });
  zz.forEach((z, i) => { z.visible = true; const u = ((t * .6 + i / 3) % 1); z.position.set(1.2 + u * 1.0, 2.9 + u * 2.2, 10.3); z.scale.setScalar(.5 + u); z.material.opacity = Math.sin(Math.PI * u); z.lookAt(cam.position); });
  $('small').textContent = 'معلومة، مش نصيحة'; $('small').style.opacity = clamp((t - tWork) / .2);
}
function shot7(t) { const t0 = S[6], tl = t - t0;
  kcam(tl, [[0, V(1, 3.2, 11), V(0, 2.4, -3.4)], [.8, V(1, 3.6, 13), V(0, 2.6, -3.4)], [END - t0 - .15, WIDE[0], WIDE[1], 'io'], [END - t0, WIDE[0], WIDE[1]]]);
  const day = lerp(.9, 0, seg(t, t0, t0 + 1.6)); light(day); sunAt(-4, -3, day);
  const line = [sami, owner, lina, cousin, rent, goods, bills, barista]; line.forEach((d, i) => show(d, { x: -8.4 + i * 2.4, z: -2.9, ry: 0, armR: 2.7 + Math.sin(t * 9 + i) * .35, armL: .2, face: i % 3 ? 'happy' : 'smile', jump: Math.abs(Math.sin(t * 5 + i)) * .2 }));
  walkers.forEach((d, i) => show(d, { x: -24 + i * 12 + tl * 1.4 * (i % 2 ? -1 : 1), z: -5.0, ry: i % 2 ? -Math.PI / 2 : Math.PI / 2, walk: t * 7 + i }));
  T.cars[2].position.x = -26 + tl * 7; T.spit.rotation.y = t * 2;
  $('follow').style.opacity = clamp((t - (LN('r7').e + .1)) / .25);
}
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7];
window.setT = t => { hideAll(); T.cars.forEach(c => c.position.x = 200); light(1); $('small').style.opacity = 0; $('follow').style.opacity = 0; chips(t, []);
  let i = 0; while (i < 6 && t >= S[i + 1]) i++; SHOTS[i](t);
  T.clouds.forEach((c, k) => c.position.x = -60 + k * 17 + t * .8);
  cam.updateMatrixWorld(); captions(t); $('title').className = 'title' + (t < 1.2 ? ' big' : '');
  R.render(sc, cam); };
window.setT(0); window.READY = true;
