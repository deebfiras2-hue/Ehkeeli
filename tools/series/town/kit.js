// «بهالمدينة» town kit v2: original blocky low-poly town + cast, built from code (three.js, no model files). 1 unit ≈ 0.5 m.
// v2: every piece of painted text (signs, props, coins) is registered in SIGNS with its glyph box, so the overlap check can
// project it to the screen (signBoxes). Characters have elbows/knees, automatic squash & stretch and overlapping action.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const BRAND = { marker: '#FFD23F', ink: '#1B1A2E', paper: '#FAFAF7', rise: '#137A52', drop: '#D63A3F' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const E = { out: u => 1 - (1 - clamp(u)) ** 3, in: u => clamp(u) ** 3, io: u => { u = clamp(u); return u * u * (3 - 2 * u); }, back: u => { u = clamp(u); return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; }, lin: clamp,
  bounce: u => { u = clamp(u); const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; },
  // damped spring 0 -> 1 with overshoot (for pops and settles)
  spring: u => { u = Math.max(0, u); return u >= 3 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(11 * u); } };
export const seg = (t, a, b, e = 'io') => E[e]((t - a) / (b - a));
const mats = new Map();
export const mat = (c, r = .62, o = {}) => { const k = c + r + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: o.m || 0, emissive: o.em || '#000', emissiveIntensity: o.ei || 0 })); return mats.get(k); };
const geos = new Map();
export const rbox = (w, h, d, r = .08) => { const k = [w, h, d, r].join(); if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1))); return geos.get(k); };
export const mk = (g, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); if (parent) parent.add(o); return o; };
export const box = (p, w, h, d, c, x, y, z, r = .08) => mk(rbox(w, h, d, r), typeof c === 'string' ? mat(c) : c, x, y, z, p);

// ---------------- painted text, recorded for the QA ----------------
let REC = null; // glyph boxes of the canvas being painted (canvas px)
export function fillTextQA(g, txt, x, y) { g.fillText(txt, x, y); if (!REC) return; const m = g.measureText(txt);
  REC.push({ text: txt, x0: x - m.actualBoundingBoxLeft, x1: x + m.actualBoundingBoxRight, y0: y - m.actualBoundingBoxAscent, y1: y + m.actualBoundingBoxDescent }); }
export const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; REC = []; fn(c.getContext('2d'), w, h);
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.userData.lines = REC.map(r => ({ ...r, x0: r.x0 / w, x1: r.x1 / w, y0: r.y0 / h, y1: r.y1 / h })); REC = null; return x; };
// a flat painted sign (Arabic shaped by Chromium's canvas text, never PIL)
export function signTex(txt, { w = 1024, h = 256, bg = BRAND.marker, fg = BRAND.ink, size = .62, font = 'Baloo Bhaijaan 2', border, sub, subFirst } = {}) {
  return canvasTex(w, h, (g, a, b) => { if (bg !== 'none') { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, a, b, b * .12); g.fill(); } if (border) { g.strokeStyle = border; g.lineWidth = b * .07; g.beginPath(); g.roundRect(b * .05, b * .05, a - b * .1, b - b * .1, b * .1); g.stroke(); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `800 ${b * size}px '${font}'`;
    if (sub && subFirst) { g.font = `800 ${b * size * .5}px '${font}'`; fillTextQA(g, sub, a / 2, b * .25); g.font = `800 ${b * size}px '${font}'`; fillTextQA(g, txt, a / 2, b * .64); }
    else if (sub) { fillTextQA(g, txt, a / 2, b * .38); g.font = `800 ${b * size * .55}px '${font}'`; fillTextQA(g, sub, a / 2, b * .76); } else fillTextQA(g, txt, a / 2, b * .54); });
}
export const SIGNS = []; // {mesh, w, h, lines, key, deco}
export const plane = (p, tex, w, h, x, y, z, ry = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; p.add(m);
  if (tex.userData.lines && tex.userData.lines.length) SIGNS.push({ mesh: m, w, h, lines: tex.userData.lines, key: !!o.key, deco: !!o.deco }); return m; };
// screen boxes (px) of every painted text that is visible from cam: frustum + facing + occlusion (rays to a 5x3 grid on the glyph box)
const ray = new THREE.Raycaster(), v3 = new THREE.Vector3();
export function signBoxes(scene, cam, W, H) {
  scene.updateMatrixWorld(true); cam.updateMatrixWorld(); const meshes = []; scene.traverseVisible(o => { if (o.isMesh) meshes.push(o); });
  const live = new Set(meshes), out = [], toS = p => { v3.copy(p).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H, v3.z]; };
  SIGNS.forEach((S, si) => { const m = S.mesh; if (!live.has(m) || m.material.opacity < .15) return;
    const n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld), wp = new THREE.Vector3().setFromMatrixPosition(m.matrixWorld);
    if (n.dot(cam.position.clone().sub(wp)) <= 0) return; // back side
    for (const L of S.lines) { const loc = (u, v) => new THREE.Vector3((u - .5) * S.w, (.5 - v) * S.h, 0).applyMatrix4(m.matrixWorld);
      const cs = [[L.x0, L.y0], [L.x1, L.y0], [L.x0, L.y1], [L.x1, L.y1]].map(([u, v]) => toS(loc(u, v)));
      if (cs.some(c => c[2] > 1 || c[2] < -1)) continue; // behind the camera / clipped by near-far
      const b = { left: Math.min(...cs.map(c => c[0])), right: Math.max(...cs.map(c => c[0])), top: Math.min(...cs.map(c => c[1])), bottom: Math.max(...cs.map(c => c[1])) };
      if (b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue;
      let seen = 0, tried = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const p = loc(lerp(L.x0, L.x1, (i + .5) / 5), lerp(L.y0, L.y1, (j + .5) / 3)), s = toS(p); if (s[0] < 0 || s[0] > W || s[1] < 0 || s[1] > H) continue; tried++;
        const d = p.clone().sub(cam.position), dist = d.length(); ray.set(cam.position, d.normalize()); ray.far = dist + .05; const hit = ray.intersectObjects(meshes, false)[0];
        if (!hit || hit.object === m || hit.distance > dist - .03) seen++; }
      if (!seen) continue;
      out.push({ id: si, t: L.text, b: { ...b, width: b.right - b.left, height: b.bottom - b.top }, key: S.key || /\d/.test(L.text), deco: S.deco, vis: +(seen / Math.max(1, tried)).toFixed(2) }); } });
  return out;
}

// ---------------- faces ----------------
const faceCache = {};
export function faceTex(kind, skin) {
  const k = kind + skin; if (faceCache[k]) return faceCache[k];
  return faceCache[k] = canvasTex(256, 256, (g) => {
    g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.fillStyle = BRAND.ink; g.strokeStyle = BRAND.ink; g.lineCap = 'round';
    const eye = (x, closed, big) => { if (closed) { g.lineWidth = 9; g.beginPath(); g.arc(x, 112, 16, Math.PI * .15, Math.PI * .85); g.stroke(); return; } g.beginPath(); g.ellipse(x, 110, big ? 17 : 13, big ? 24 : 19, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 102, big ? 6 : 5, 0, 7); g.fill(); g.fillStyle = BRAND.ink; };
    const closed = kind === 'sleep' || kind === 'blink' || kind === 'bliss', big = kind === 'shock' || kind === 'wow';
    eye(90, closed, big); eye(166, closed, big);
    g.lineWidth = 8; // brows
    if (kind === 'sad') { g.beginPath(); g.moveTo(70, 74); g.lineTo(104, 84); g.moveTo(186, 74); g.lineTo(152, 84); g.stroke(); }
    else if (kind === 'sly') { g.beginPath(); g.moveTo(72, 82); g.lineTo(106, 76); g.moveTo(150, 72); g.lineTo(184, 84); g.stroke(); }
    else if (big) { g.beginPath(); g.moveTo(72, 66); g.lineTo(106, 62); g.moveTo(150, 62); g.lineTo(184, 66); g.stroke(); }
    g.lineWidth = 9;
    if (kind === 'smile' || kind === 'blink' || kind === 'bliss') { g.beginPath(); g.arc(128, 150, 34, Math.PI * .15, Math.PI * .85); g.stroke(); }
    else if (kind === 'happy' || kind === 'wow') { g.beginPath(); g.moveTo(88, 152); g.quadraticCurveTo(128, 214, 168, 152); g.closePath(); g.fill(); g.fillStyle = '#D9646A'; g.beginPath(); g.ellipse(128, 178, 18, 10, 0, 0, 7); g.fill(); }
    else if (kind === 'sad') { g.beginPath(); g.arc(128, 200, 30, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    else if (kind === 'shock') { g.beginPath(); g.ellipse(128, 176, 18, 24, 0, 0, 7); g.fill(); }
    else if (kind === 'sleep') { g.beginPath(); g.ellipse(128, 172, 10, 8, 0, 0, 7); g.fill(); }
    else if (kind === 'sly') { g.beginPath(); g.moveTo(96, 166); g.quadraticCurveTo(140, 180, 168, 150); g.stroke(); }
    g.fillStyle = kind === 'bliss' ? 'rgba(214,58,63,.4)' : 'rgba(214,58,63,.22)'; g.beginPath(); g.arc(62, 150, 16, 0, 7); g.arc(194, 150, 16, 0, 7); g.fill(); // cheeks
  });
}
// ---------------- blocky character (v2: elbows, knees, squash & stretch, overlapping action) ----------------
// o: {skin, shirt, pants, hair, hat:'chef'|'cap'|null, moustache, apron}
export class Dude {
  constructor(scene, o) {
    this.o = o; const R = this.root = new THREE.Group(); scene.add(R); this.skin = o.skin || '#E9B98C';
    this.body = new THREE.Group(); R.add(this.body); // squash/stretch pivot at the feet
    this.hipY = 1.15;
    const P = this.pelvis = new THREE.Group(); P.position.y = this.hipY; this.body.add(P);
    box(P, 1.22, .32, .62, o.pants || '#2E3A59', 0, 0, 0, .06);
    this.torso = new THREE.Group(); P.add(this.torso);
    this.chest = box(this.torso, 1.22, 1.18, .62, o.shirt, 0, .66, 0, .1);
    if (o.apron) box(this.torso, 1.0, 1.0, .05, '#FAFAF7', 0, .56, .33, .02);
    const H = this.head = new THREE.Group(); H.position.y = 1.3; this.torso.add(H);
    this.headMesh = box(H, .95, .95, .95, this.skin, 0, .5, 0, .12);
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(.86, .86), new THREE.MeshStandardMaterial({ map: faceTex('smile', this.skin), roughness: .6 })); this.face.position.set(0, .5, .477); H.add(this.face);
    this.hat = new THREE.Group(); H.add(this.hat); // hair/hat lag behind the head
    if (o.hair) box(this.hat, 1.0, .26, 1.0, o.hair, 0, 1.0, -.02, .08);
    if (o.hat === 'chef') { box(this.hat, .9, .5, .9, '#FFFFFF', 0, 1.28, 0, .2); box(this.hat, 1.02, .14, 1.02, '#FFFFFF', 0, 1.02, 0, .05); }
    if (o.hat === 'cap') { box(this.hat, 1.02, .3, 1.02, o.capc || BRAND.drop, 0, 1.08, 0, .1); box(this.hat, .9, .08, .5, o.capc || BRAND.drop, 0, .96, .62, .04); }
    if (o.moustache) box(H, .5, .1, .06, '#2A1A12', 0, .36, .49, .03);
    // arm = shoulder group -> upper arm, elbow group -> forearm + hand (wrist group)
    const arm = (x) => { const s = new THREE.Group(); s.position.set(x, 1.15, 0); box(s, .42, .52, .42, o.shirt, 0, -.22, 0, .08);
      const el = new THREE.Group(); el.position.y = -.47; s.add(el); box(el, .4, .46, .4, o.shirt, 0, -.2, 0, .08);
      const wr = new THREE.Group(); wr.position.y = -.42; el.add(wr); box(wr, .38, .26, .38, this.skin, 0, -.1, 0, .08); s.userData = { el, wr }; return s; };
    this.armL = arm(.84); this.armR = arm(-.84); this.torso.add(this.armL, this.armR);
    const leg = (x) => { const s = new THREE.Group(); s.position.set(x, -.12, 0); box(s, .52, .55, .52, o.pants || '#2E3A59', 0, -.25, 0, .08);
      const kn = new THREE.Group(); kn.position.y = -.5; s.add(kn); box(kn, .5, .5, .5, o.pants || '#2E3A59', 0, -.22, 0, .08); box(kn, .56, .2, .7, '#1B1A2E', 0, -.53, .08, .06); s.userData = { kn }; return s; };
    this.legL = leg(.32); this.legR = leg(-.32); P.add(this.legL, this.legR);
  }
  // p: {x,y,z,ry,walk (phase rad),amp,jump,armL,armR (rad, + = forward/up),armLz,armRz,elbowL,elbowR,waveL,waveR (phase),face,lean,look,nod,sq,s,
  //     rx,rz (whole body), legs (both thighs), kneeL/kneeR}
  // h1,h2: the same actor's pose params 1 and 2 steps (DT) earlier -> velocity/acceleration for automatic squash/stretch and drag.
  pose(p, h1, h2, DT = 1 / 30) {
    const r = this.root, w = p.walk || 0, amp = p.walk === undefined ? 0 : (p.amp ?? .7);
    const Y = q => q ? (q.y || 0) + (q.jump || 0) + (q.walk === undefined ? 0 : Math.abs(Math.sin(q.walk || 0)) * .12) : null;
    const y0 = Y(p), y1 = Y(h1) ?? y0, y2 = Y(h2) ?? y1, vel = (y0 - y1) / DT, acc = (y0 - 2 * y1 + y2) / (DT * DT);
    r.position.set(p.x || 0, y0, p.z || 0); r.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ');
    // squash & stretch: stretch along fast vertical motion, squash on the impact (high upward acceleration near the ground)
    const auto = p.noSS ? 0 : clamp(Math.abs(vel) * .028, 0, .16) - clamp((acc - 25) * .0022, 0, .24) * (y0 < .6 ? 1 : .4);
    const sy = 1 + auto - (p.sq || 0), sxz = 1 / Math.sqrt(Math.max(.4, sy));
    this.body.scale.set(sxz, sy, sxz); r.scale.setScalar(p.s || 1);
    // horizontal speed -> lean into the move (overlapping action on the torso), head and hat lag behind
    const hv = h1 ? Math.hypot((p.x || 0) - (h1.x || 0), (p.z || 0) - (h1.z || 0)) / DT : 0;
    const hvPrev = h1 && h2 ? Math.hypot((h1.x || 0) - (h2.x || 0), (h1.z || 0) - (h2.z || 0)) / DT : hv;
    const lean = (p.lean || 0) + clamp(hv * .035, 0, .22) + clamp((hv - hvPrev) * .02, -.12, .12);
    this.torso.rotation.set(lean, 0, Math.sin(w) * amp * .08);
    this.head.rotation.set((p.nod || 0) - lean * .55 - clamp(vel * .012, -.12, .12), (p.look || 0) - Math.sin(w) * amp * .06, 0);
    this.hat.rotation.x = clamp(vel * .02, -.12, .12) - clamp(hv * .015, 0, .1); this.hat.position.y = clamp(-vel * .006, -.05, .05);
    // legs with knees
    const leg = (L, side) => { const ph = w + (side ? 0 : Math.PI), th = Math.sin(ph) * amp + (p.legs || 0); L.rotation.x = th;
      L.userData.kn.rotation.x = (side ? p.kneeL : p.kneeR) ?? (amp ? Math.max(0, -Math.cos(ph)) * amp * 1.1 : 0) + clamp(-acc * .003, 0, .5) * (y0 < .6 ? 1 : 0); };
    leg(this.legL, 1); leg(this.legR, 0);
    // arms: shoulder from the pose, the elbow flexes with angular speed (drag) and the wrist trails the elbow (overlap)
    const arm = (A, k) => { const key = k ? 'armL' : 'armR', ang = q => q ? (q[key] ?? -Math.sin(q.walk || 0) * (q.walk === undefined ? 0 : (q.amp ?? .7)) * (k ? .8 : -.8)) : null;
      const a0 = ang(p), a1 = ang(h1) ?? a0, a2 = ang(h2) ?? a1, av = (a0 - a1) / DT, aa = (a0 - 2 * a1 + a2) / (DT * DT), wv = p[k ? 'waveL' : 'waveR'];
      A.rotation.set(-a0, 0, (k ? 1 : -1) * ((p[k ? 'armLz' : 'armRz'] || 0) + (wv !== undefined ? .35 : 0)), 'XZY');
      const base = p[k ? 'elbowL' : 'elbowR'] ?? (amp ? .35 + Math.max(0, Math.sin(w + (k ? 0 : Math.PI))) * .5 : .18);
      const el = A.userData.el, wr = A.userData.wr;
      if (wv !== undefined) { // wave: the forearm swings from the elbow, the hand follows a beat later
        el.rotation.set(-.35, 0, (k ? 1 : -1) * (Math.sin(wv) * .55)); wr.rotation.set(0, 0, (k ? 1 : -1) * Math.sin(wv - .9) * .45); return; }
      el.rotation.set(-clamp(base + Math.abs(av) * .05, 0, 2.1), 0, 0); wr.rotation.set(clamp(av * .03 + aa * .0006, -.6, .6), 0, 0); };
    arm(this.armL, 1); arm(this.armR, 0);
    this.face.material.map = faceTex(p.face || 'smile', this.skin);
  }
}
// ---------------- props ----------------
export function coin(p, r = 1, th = .25) { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(r, r, th, 40), mat('#F2B233', .3, { m: .6 }), 0, 0, 0, g); mk(new THREE.CylinderGeometry(r * .78, r * .78, th + .02, 40), mat('#FFD23F', .3, { m: .5 }), 0, 0, 0, g);
  const t = plane(g, canvasTex(256, 256, (c) => { c.fillStyle = '#B8801C'; c.font = "800 170px 'Baloo Bhaijaan 2'"; c.textAlign = 'center'; c.textBaseline = 'middle'; fillTextQA(c, '$', 128, 140); }), r * 1.2, r * 1.2, 0, th / 2 + .02, 0, 0, { deco: true }); t.rotation.x = -Math.PI / 2;
  p.add(g); return g; }
export function wedge(p, r, th, a0, a1, c) { const o = mk(new THREE.CylinderGeometry(r, r, th, 32, 1, false, a0, a1 - a0), mat(c, .4)); p.add(o); return o; }
export function cash(p) { const g = new THREE.Group(); box(g, 1.1, .3, .55, '#3FA066', 0, 0, 0, .04); box(g, .3, .32, .58, '#E7F2E9', 0, 0, 0, .03); p.add(g); return g; }
export function palm(p, x, z, h = 5, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  for (let i = 0; i < 6; i++) box(g, .5 - i * .03, h / 6 + .05, .5 - i * .03, i % 2 ? '#9A6A3E' : '#86592F', Math.sin(i * .5) * .12, h / 12 + i * h / 6, 0, .05);
  g.userData.fronds = []; for (let i = 0; i < 7; i++) { const f = new THREE.Group(); f.position.set(0, h, 0); f.rotation.y = i / 7 * Math.PI * 2; g.add(f); const l = box(f, .55, .12, 2.6, i % 2 ? '#2F9E55' : '#3DB565', 0, 0, 1.2, .05); l.rotation.x = .45; g.userData.fronds.push(f); }
  box(g, .7, .5, .7, '#7A4A28', 0, h - .1, 0, .2); return g; }
export function lamp(p, x, z) { box(p, .18, 3.4, .18, '#3A3A4A', x, 1.7, z, .05); box(p, .5, .4, .5, '#FFE9A8', x, 3.5, z, .08); }
export function car(p, x, z, c, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); box(g, 3.6, 1.0, 1.8, c, 0, .75, 0, .25); box(g, 2.0, .8, 1.6, c, -.2, 1.55, 0, .2); box(g, 1.85, .62, 1.64, '#BFE3F5', -.2, 1.55, 0, .12);
  for (const [a, b] of [[1.2, .85], [-1.2, .85], [1.2, -.85], [-1.2, -.85]]) { const w = mk(new THREE.CylinderGeometry(.42, .42, .3, 16), mat('#1B1A2E', .8), a, .42, b, g); w.rotation.x = Math.PI / 2; } return g; }
// awning stripes
export const stripes = (a, b, n = 8) => canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / n, 0, w / n + 1, h); } });
