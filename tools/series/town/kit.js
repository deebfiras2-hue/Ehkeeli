// «بهالمدينة» town kit: original blocky low-poly town + cast, built from code (three.js, no model files). 1 unit ≈ 0.5 m.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const BRAND = { marker: '#FFD23F', ink: '#1B1A2E', paper: '#FAFAF7', rise: '#137A52', drop: '#D63A3F' };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
export const E = { out: u => 1 - (1 - clamp(u)) ** 3, in: u => clamp(u) ** 3, io: u => { u = clamp(u); return u * u * (3 - 2 * u); }, back: u => { u = clamp(u); return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; }, lin: clamp,
  bounce: u => { u = clamp(u); const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; } };
export const seg = (t, a, b, e = 'io') => E[e]((t - a) / (b - a));
const mats = new Map();
export const mat = (c, r = .62, o = {}) => { const k = c + r + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: o.m || 0, emissive: o.em || '#000', emissiveIntensity: o.ei || 0 })); return mats.get(k); };
const geos = new Map();
export const rbox = (w, h, d, r = .08) => { const k = [w, h, d, r].join(); if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1))); return geos.get(k); };
export const mk = (g, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); if (parent) parent.add(o); return o; };
export const box = (p, w, h, d, c, x, y, z, r = .08) => mk(rbox(w, h, d, r), typeof c === 'string' ? mat(c) : c, x, y, z, p);
export const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
// a flat painted sign (Arabic shaped by Chromium's canvas text, never PIL)
export function signTex(txt, { w = 1024, h = 256, bg = BRAND.marker, fg = BRAND.ink, size = .62, font = 'Baloo Bhaijaan 2', border, sub } = {}) {
  return canvasTex(w, h, (g, a, b) => { g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, a, b, b * .12); g.fill(); if (border) { g.strokeStyle = border; g.lineWidth = b * .07; g.beginPath(); g.roundRect(b * .05, b * .05, a - b * .1, b - b * .1, b * .1); g.stroke(); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.font = `800 ${b * size}px '${font}'`;
    if (sub) { g.fillText(txt, a / 2, b * .38); g.font = `800 ${b * size * .55}px '${font}'`; g.fillText(sub, a / 2, b * .76); } else g.fillText(txt, a / 2, b * .54); });
}
export const plane = (p, tex, w, h, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, transparent: true })); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; p.add(o); return o; };

// ---------------- faces ----------------
const faceCache = {};
export function faceTex(kind, skin) {
  const k = kind + skin; if (faceCache[k]) return faceCache[k];
  return faceCache[k] = canvasTex(256, 256, (g) => {
    g.fillStyle = skin; g.fillRect(0, 0, 256, 256); g.fillStyle = BRAND.ink; g.strokeStyle = BRAND.ink; g.lineCap = 'round';
    const eye = (x, closed, big) => { if (closed) { g.lineWidth = 9; g.beginPath(); g.arc(x, 112, 16, Math.PI * .15, Math.PI * .85); g.stroke(); return; } g.beginPath(); g.ellipse(x, 110, big ? 17 : 13, big ? 24 : 19, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 4, 102, big ? 6 : 5, 0, 7); g.fill(); g.fillStyle = BRAND.ink; };
    const closed = kind === 'sleep' || kind === 'blink', big = kind === 'shock' || kind === 'wow';
    eye(90, closed, big); eye(166, closed, big);
    g.lineWidth = 8; // brows
    if (kind === 'sad') { g.beginPath(); g.moveTo(70, 74); g.lineTo(104, 84); g.moveTo(186, 74); g.lineTo(152, 84); g.stroke(); }
    else if (kind === 'sly') { g.beginPath(); g.moveTo(72, 82); g.lineTo(106, 76); g.moveTo(150, 72); g.lineTo(184, 84); g.stroke(); }
    else if (big) { g.beginPath(); g.moveTo(72, 66); g.lineTo(106, 62); g.moveTo(150, 62); g.lineTo(184, 66); g.stroke(); }
    g.lineWidth = 9;
    if (kind === 'smile' || kind === 'blink') { g.beginPath(); g.arc(128, 150, 34, Math.PI * .15, Math.PI * .85); g.stroke(); }
    else if (kind === 'happy' || kind === 'wow') { g.beginPath(); g.moveTo(88, 152); g.quadraticCurveTo(128, 214, 168, 152); g.closePath(); g.fill(); g.fillStyle = '#D9646A'; g.beginPath(); g.ellipse(128, 178, 18, 10, 0, 0, 7); g.fill(); }
    else if (kind === 'sad') { g.beginPath(); g.arc(128, 200, 30, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
    else if (kind === 'shock') { g.beginPath(); g.ellipse(128, 176, 18, 24, 0, 0, 7); g.fill(); }
    else if (kind === 'sleep') { g.beginPath(); g.ellipse(128, 172, 10, 8, 0, 0, 7); g.fill(); }
    else if (kind === 'sly') { g.beginPath(); g.moveTo(96, 166); g.quadraticCurveTo(140, 180, 168, 150); g.stroke(); }
    g.fillStyle = 'rgba(214,58,63,.22)'; g.beginPath(); g.arc(62, 150, 16, 0, 7); g.arc(194, 150, 16, 0, 7); g.fill(); // cheeks
  });
}
// ---------------- blocky character ----------------
// o: {skin, shirt, pants, hair, hat:'chef'|'cap'|null, tag:'text', moustache}
export class Dude {
  constructor(scene, o) {
    this.o = o; const R = this.root = new THREE.Group(); scene.add(R); this.skin = o.skin || '#E9B98C';
    this.hipY = 1.15;
    const P = this.pelvis = new THREE.Group(); P.position.y = this.hipY; R.add(P);
    box(P, 1.22, .32, .62, o.pants || '#2E3A59', 0, 0, 0, .06);
    this.torso = new THREE.Group(); P.add(this.torso);
    box(this.torso, 1.22, 1.18, .62, o.shirt, 0, .66, 0, .1);
    if (o.apron) box(this.torso, 1.0, 1.0, .05, '#FAFAF7', 0, .56, .33, .02);
    if (o.tag) plane(this.torso, signTex(o.tag, { w: 512, h: 220, bg: BRAND.paper, size: .58 }), 1.0, .43, 0, .78, .335);
    const H = this.head = new THREE.Group(); H.position.y = 1.3; this.torso.add(H);
    this.headMesh = box(H, .95, .95, .95, this.skin, 0, .5, 0, .12);
    this.face = new THREE.Mesh(new THREE.PlaneGeometry(.86, .86), new THREE.MeshStandardMaterial({ map: faceTex('smile', this.skin), roughness: .6 })); this.face.position.set(0, .5, .477); H.add(this.face);
    if (o.hair) box(H, 1.0, .26, 1.0, o.hair, 0, 1.0, -.02, .08);
    if (o.hat === 'chef') { box(H, .9, .5, .9, '#FFFFFF', 0, 1.28, 0, .2); box(H, 1.02, .14, 1.02, '#FFFFFF', 0, 1.02, 0, .05); }
    if (o.hat === 'cap') { box(H, 1.02, .3, 1.02, o.capc || BRAND.drop, 0, 1.08, 0, .1); box(H, .9, .08, .5, o.capc || BRAND.drop, 0, .96, .62, .04); }
    if (o.moustache) box(H, .5, .1, .06, '#2A1A12', 0, .36, .49, .03);
    const limb = (x, y, w, h, c, hand) => { const g = new THREE.Group(); g.position.set(x, y, 0); box(g, w, h, w, c, 0, -h / 2 + .05, 0, .08); if (hand) box(g, w * .9, .26, w * .9, this.skin, 0, -h + .05, 0, .08); return g; };
    this.armL = limb(.84, 1.15, .42, .95, o.shirt, 1); this.armR = limb(-.84, 1.15, .42, .95, o.shirt, 1); this.torso.add(this.armL, this.armR);
    this.legL = limb(.32, -.12, .52, 1.05, o.pants || '#2E3A59'); this.legR = limb(-.32, -.12, .52, 1.05, o.pants || '#2E3A59'); P.add(this.legL, this.legR);
    box(this.legL, .56, .2, .7, '#1B1A2E', 0, -1.05, .08, .06); box(this.legR, .56, .2, .7, '#1B1A2E', 0, -1.05, .08, .06);
  }
  // p: {x,z,ry,walk (phase, rad),jump,armL,armR (rad, + = forward/up), armLz, armRz, face, lean, look, sx (squash), lie}
  pose(p) {
    const r = this.root, w = p.walk || 0, amp = p.walk === undefined ? 0 : (p.amp ?? .7);
    r.position.set(p.x || 0, (p.y || 0) + (p.jump || 0) + (amp ? Math.abs(Math.sin(w)) * .12 : 0), p.z || 0); r.rotation.set(0, p.ry || 0, p.lie ? Math.PI / 2 : 0);
    const sq = p.sq || 0; r.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); const s = p.s || 1; r.scale.multiplyScalar(s);
    this.legL.rotation.x = Math.sin(w) * amp + (p.legs || 0); this.legR.rotation.x = -Math.sin(w) * amp + (p.legs || 0);
    this.armL.rotation.x = -(p.armL ?? -Math.sin(w) * amp * .8); this.armR.rotation.x = -(p.armR ?? Math.sin(w) * amp * .8);
    this.armL.rotation.z = p.armLz || 0; this.armR.rotation.z = -(p.armRz || 0);
    this.torso.rotation.x = p.lean || 0; this.head.rotation.y = p.look || 0; this.head.rotation.x = p.nod || 0;
    this.face.material.map = faceTex(p.face || 'smile', this.skin);
  }
}
// ---------------- props ----------------
export function coin(p, r = 1, th = .25) { const g = new THREE.Group(); mk(new THREE.CylinderGeometry(r, r, th, 40), mat('#F2B233', .3, { m: .6 }), 0, 0, 0, g); mk(new THREE.CylinderGeometry(r * .78, r * .78, th + .02, 40), mat('#FFD23F', .3, { m: .5 }), 0, 0, 0, g);
  const t = plane(g, canvasTex(256, 256, (c) => { c.fillStyle = '#B8801C'; c.font = "800 170px 'Baloo Bhaijaan 2'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 128, 140); }), r * 1.2, r * 1.2, 0, th / 2 + .02, 0); t.rotation.x = -Math.PI / 2;
  p.add(g); return g; }
export function wedge(p, r, th, a0, a1, c) { const o = mk(new THREE.CylinderGeometry(r, r, th, 32, 1, false, a0, a1 - a0), mat(c, .4)); p.add(o); return o; }
export function cash(p) { const g = new THREE.Group(); box(g, 1.1, .3, .55, '#3FA066', 0, 0, 0, .04); box(g, .3, .32, .58, '#E7F2E9', 0, 0, 0, .03); p.add(g); return g; }
export function palm(p, x, z, h = 5, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); p.add(g);
  for (let i = 0; i < 6; i++) box(g, .5 - i * .03, h / 6 + .05, .5 - i * .03, i % 2 ? '#9A6A3E' : '#86592F', Math.sin(i * .5) * .12, h / 12 + i * h / 6, 0, .05);
  for (let i = 0; i < 7; i++) { const f = new THREE.Group(); f.position.set(0, h, 0); f.rotation.y = i / 7 * Math.PI * 2; g.add(f); const l = box(f, .55, .12, 2.6, i % 2 ? '#2F9E55' : '#3DB565', 0, 0, 1.2, .05); l.rotation.x = .45; }
  box(g, .7, .5, .7, '#7A4A28', 0, h - .1, 0, .2); return g; }
export function lamp(p, x, z) { box(p, .18, 3.4, .18, '#3A3A4A', x, 1.7, z, .05); box(p, .5, .4, .5, '#FFE9A8', x, 3.5, z, .08); }
export function car(p, x, z, c, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); box(g, 3.6, 1.0, 1.8, c, 0, .75, 0, .25); box(g, 2.0, .8, 1.6, c, -.2, 1.55, 0, .2); box(g, 1.85, .62, 1.64, '#BFE3F5', -.2, 1.55, 0, .12);
  for (const [a, b] of [[1.2, .85], [-1.2, .85], [1.2, -.85], [-1.2, -.85]]) { const w = mk(new THREE.CylinderGeometry(.42, .42, .3, 16), mat('#1B1A2E', .8), a, .42, b, g); w.rotation.x = Math.PI / 2; } return g; }
// awning stripes
export const stripes = (a, b, n = 8) => canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / n, 0, w / n + 1, h); } });
