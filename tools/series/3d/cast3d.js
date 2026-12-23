// «قهوة مرزوق» in 3D (sample): clay-toy versions of the approved 2D cast, built from code (three.js, no model files). 1 unit = 1 head radius.
import * as THREE from 'three';
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u, smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const mat = (c, r = .55, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: o.cc || 0, clearcoatRoughness: .4, metalness: o.m || 0, ...(o.x || {}) });
export const mesh = (g, m, p, s) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.copy(p); if (s) o.scale.copy(s); return o; };
const A = .95, Bh = 1.12, Cz = .93; // head ellipsoid
const taper = y => 1 - .1 * smooth(0, -1, y);
const faceZ = (x, y) => { const k = taper(y / Bh); return Cz * Math.sqrt(Math.max(.02, 1 - (x / (A * k)) ** 2 - (y / Bh) ** 2)); };
// a head-shaped shell: radius r(dir) at every vertex. mask=1 -> stands out (hair/beard), 0 -> hidden inside the head. Gives soft rounded clay edges.
function shell(rad, material, w = 140, h = 100) {
  const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = rad(x, y, z), k = taper(y); p.setXYZ(i, x * A * k * r, y * Bh * r, z * Cz * r); } g.computeVertexNormals(); return mesh(g, material);
}
const tube = (pts, r, m, seg = 24, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 12, closed), m);
function capsuleAt(a, b, r, m) { const d = a.distanceTo(b), o = mesh(new THREE.CapsuleGeometry(r, d, 6, 14), m); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1), b.clone().sub(a).normalize()); return o; }
export const px = (bx, by, z = .75) => V((bx - 230) * .0098, -.15 + (395 - by) * .0098, z); // 2D rig box coords -> body space
const DARK = mat('#1B1A2E', .35), WHITE = mat('#FFFFFF', .25, { cc: .6 }), MOUTH = mat('#6B2226', .6), TEETH = mat('#FFFFFF', .35), TONGUE = mat('#D9646A', .5);
export class Human {
  // o: {skin, shirt, sleeve, brow, iris, eyeR, lips, build(h)}
  constructor(o) {
    this.o = o; this.g = new THREE.Group(); this.body = new THREE.Group(); this.head = new THREE.Group(); this.dyn = new THREE.Group(); this.hdyn = new THREE.Group(); this.g.add(this.body); this.body.add(this.head, this.dyn); this.head.position.y = 1.3; this.head.add(this.hdyn);
    this.skin = mat(o.skin, .5, { x: { sheen: .4, sheenColor: new THREE.Color('#FF9A70'), sheenRoughness: .5 } }); this.sleeve = mat(o.sleeve || o.shirt, .8); this.browM = mat(o.brow, .7); this.fine = [];
    // torso
    const prof = [[0, -3.3], [1.12, -3.3], [1.16, -3.1], [1.05, -2.2], [1.0, -1.3], [.98, -.6], [.84, -.18], [.5, .06], [.28, .14], [0, .16]].map(q => new THREE.Vector2(...q)), lg = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 64); lg.scale(1, 1, .68); this.body.add(mesh(lg, mat(o.shirt, .8)));
    this.body.add(mesh(new THREE.CylinderGeometry(.27, .3, .6, 24), this.skin, V(0, .25, .02)));
    this.head.add(shell(() => 1, this.skin));
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.21, 24, 18), this.skin, V(s * .96, -.12, 0), V(.55, 1.15, .8)); this.head.add(e); }
    this.head.add(mesh(new THREE.SphereGeometry(.15, 24, 18), this.skin, V(0, -.2, faceZ(0, -.2) + .05), V(.9, 1.05, 1)));
    // eyes: ball, iris, pupil, glint, lid
    this.eyes = [-1, 1].map(s => { const e = new THREE.Group(), R0 = o.eyeR || .235; e.position.set(s * .37, .12, faceZ(.37, .12) - .07); e.rotation.y = s * .2; e.add(mesh(new THREE.SphereGeometry(R0, 32, 24), WHITE)); const ir = new THREE.Group(); ir.add(mesh(new THREE.SphereGeometry(R0 * 1.02, 32, 20, 0, 7, 0, .52), mat(o.iris || '#5A3416', .2, { cc: 1 })), mesh(new THREE.SphereGeometry(R0 * 1.035, 32, 20, 0, 7, 0, .3), DARK)); ir.children.forEach(c => c.geometry.rotateX(Math.PI / 2)); const gl = mesh(new THREE.SphereGeometry(R0 * .13, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), V(-.06, .075, R0 * 1.0)); gl.castShadow = false;
      const lid = mesh(new THREE.SphereGeometry(R0 * 1.07, 32, 20, 0, 7, 0, Math.PI / 2), this.skin), low = mesh(new THREE.SphereGeometry(R0 * 1.06, 32, 20, 0, 7, Math.PI / 2, Math.PI / 2), this.skin); e.add(ir, gl, lid, low); e.scale.z = .75; this.head.add(e); return { e, ir, lid, low, s }; });
    o.build && o.build(this);
  }
  // p: {x,y,z,k,ry,lean,tilt,turn,nod,jump,sq, face:{by,bt,ang,eh,ew,lid,s,o,mw,pop,sk}, look, blink, talk, L:[x,y,z], R:[...], handL, handR}
  pose(p) {
    this.dyn.clear(); this.hdyn.clear(); const f = p.face, sq = p.sq || 0; this.g.position.set(p.x, p.y + (p.jump || 0), p.z); this.g.scale.set(p.k * (1 + sq * .5), p.k * (1 - sq), p.k * (1 + sq * .5)); this.g.rotation.set(p.pitch || 0, p.ry || 0, -(p.lean || 0) * Math.PI / 180);
    this.head.rotation.set(p.nod || 0, p.turn || 0, -(p.tilt || 0) * Math.PI / 180, 'YXZ');
    const bl = p.blink || 0, lk = p.look || [0, 0];
    for (const q of this.eyes) { const open = clamp(1 - bl) * (1 - (f.lid || 0) * .6), pop = 1 + (f.pop || 0) * .55 + (f.ew || 0) * .12; q.e.visible = (f.eh || 0) < .5; q.e.scale.set(pop, pop, .75 * pop); q.ir.rotation.set(-lk[1] * -.35, lk[0] * .42 - q.s * .2, 0); q.lid.rotation.x = lerp(1.35, -.62 - (f.ew || 0) * .3, open); q.low.rotation.x = lerp(-.1, .62, open); q.lid.rotation.z = -q.s * (f.ang || 0) * .28; }
    if ((f.eh || 0) >= .5) for (const s of [-1, 1]) this.hdyn.add(tube([-.2, -.1, 0, .1, .2].map(d => { const x = s * .37 + d, y = .06 + .16 * (1 - (d / .2) ** 2); return V(x, y, faceZ(x, y) + .02); }), .035, DARK));
    for (const s of [-1, 1]) { const pts = [0, .25, .5, .75, 1].map(u => { const x = s * lerp(.16, .6, u), inY = .47 - (f.by || 0) * .011 + (f.bt || 0) * .1 - (f.ang || 0) * .17, outY = .45 - (f.by || 0) * .011 - (f.bt || 0) * .06 + (f.ang || 0) * .1 + (s > 0 ? 1 : -1) * (f.sk || 0) * .05, y = lerp(inY, outY, u) + Math.sin(u * Math.PI) * .07; return V(x, y, faceZ(x, y) + .045); }); this.hdyn.add(tube(pts, this.o.browR || .055, this.browM)); }
    // mouth: a curved strip that follows the face
    const o = clamp((f.o || 0) + (p.talk || 0) * .6, 0, 1.4), s = f.s, hw = .4 * (f.mw || 1) * (1 - (p.talk || 0) * .12), y0 = this.o.mouthY || -.6, N = 28, up = [], lo = [];
    for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, q = 1 - u * u, x = u * hw + (f.sk || 0) * .06, cor = s * .1 * u * u, a = y0 + cor + (s < 0 ? -s * .16 * q : s * -.06 * q) + o * .05 * q + .012, b = y0 + cor - (s > 0 ? s * .1 * q : -s * -.12 * q * (1 - Math.min(1, o * 3))) - o * .4 * Math.pow(q, .7) - .012; up.push([x, Math.max(a, b + .02)]); lo.push([x, b]); }
    const strip = (top, bot, m, dz, rows = 6) => { const v = [], ix = []; for (let r = 0; r <= rows; r++) for (let i = 0; i <= N; i++) { const x = lerp(top[i][0], bot[i][0], r / rows), y = lerp(top[i][1], bot[i][1], r / rows); v.push(x, y, faceZ(x, y) + dz); } for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, b = a + N + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const e = mesh(g, m); e.castShadow = false; this.hdyn.add(e); };
    const dz = this.o.mouthZ || .012; strip(up, lo, MOUTH, dz);
    if (o > .12) { const th = Math.min(.1, o * .16); strip(up.map(([x, y], i) => [x * .9, y - .004]), up.map(([x, y], i) => [x * .9, Math.max(y - th, lo[i][1])]), TEETH, dz + .012, 3); }
    if (o > .3) { const c = lo[N / 2][1], w = hw * .55; const t = [], b = []; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, x = u * w, j = lo[Math.round((x / hw + 1) / 2 * N)][1] + .02; b.push([x, j]); t.push([x, Math.max(j, c + .02 + o * .13 * Math.sqrt(1 - u * u))]); } strip(t, b, TONGUE, dz + .008, 3); }
    this.hdyn.add(tube([...up.map(([x, y]) => V(x, y, faceZ(x, y) + dz)), ...lo.slice(1, -1).reverse().map(([x, y]) => V(x, y, faceZ(x, y) + dz))], this.o.lipR || .022, this.o.lips || this.skin, 80, true));
    // arms
    for (const sd of [-1, 1]) { const T = sd < 0 ? p.L : p.R, sh = V(sd * .84, -.32, 0), w = V(...T), d = w.clone().sub(sh), L = d.length(), l = Math.max(.86, L / 1.94), a = Math.sqrt(Math.max(0, l * l - L * L / 4)), bend = V(sd * 1, w.y > sh.y ? -.75 : -.5, w.y > sh.y ? .2 : -.35); bend.addScaledVector(d, -bend.dot(d) / d.lengthSq()).normalize(); const e = sh.clone().addScaledVector(d, .5).addScaledVector(bend, a), fd = w.clone().sub(e).normalize(), cu = w.clone().addScaledVector(fd, -.14);
      const c = new THREE.CatmullRomCurve3([sh.clone().add(V(-sd * .2, .04)), sh, sh.clone().lerp(e, .6), e, e.clone().lerp(cu, .5), cu], false, 'centripetal'); this.dyn.add(mesh(new THREE.TubeGeometry(c, 40, .235, 18), this.sleeve), mesh(new THREE.SphereGeometry(.235, 20, 14), this.sleeve, sh.clone().add(V(-sd * .2, .04))));
      const cuff = mesh(new THREE.TorusGeometry(.19, .07, 12, 28), this.sleeve, cu); cuff.quaternion.setFromUnitVectors(V(0, 0, 1), fd); this.dyn.add(cuff);
      const H = new THREE.Group(); H.position.copy(w).addScaledVector(fd, .1); H.quaternion.setFromUnitVectors(V(0, 1), fd); const fist = sd < 0 ? p.fistL : p.fistR; H.add(mesh(new THREE.SphereGeometry(.24, 24, 18), this.skin, V(0, .02), V(1, 1.05, .8)));
      const F = (x, y, r, len, z = 0, rz = 0) => { const q = mesh(new THREE.CapsuleGeometry(r, len, 6, 12), this.skin, V(x, y, z)); q.rotation.z = rz; H.add(q); };
      if (fist) for (let i = 0; i < 4; i++) F(-.15 + i * .1, .17, .07, .08, .12); else [-.17, -.06, .06, .17].forEach((x, i) => F(x, .3, .062, i === 1 || i === 2 ? .24 : .18, 0, -x * 1.1)); F(-sd * .22, .08, .065, .12, .05, sd * .8);
      this.dyn.add(H); const pr = sd < 0 ? p.handL : p.handR; if (pr) { const q = pr(); q.position.add(H.position); this.dyn.add(q); } }
  }
}
// ---------- the cast ----------
const bump = (x, y, z) => .025 * Math.sin(x * 9 + y * 4) * Math.sin(y * 8 - z * 5);
export const makeMarzouq = () => new Human({ skin: '#C98F63', shirt: '#F7F5F0', brow: '#2B211C', browR: .07, iris: '#4A2A14', mouthZ: .05, build(h) {
  const hair = mat('#2E221C', .75);
  h.head.add(shell((x, y, z) => { const line = z > 0 ? .5 + .1 * Math.cos(x * 5) - .55 * smooth(.62, .98, Math.abs(x)) : -.45 * smooth(0, .5, -z) + .05; const m = smooth(line - .05, line + .1, y); return .9 + m * (.22 + bump(x, y, z) + .1 * smooth(.2, .9, y) * smooth(-.6, .6, z)); }, hair));
  h.head.add(shell((x, y, z) => { const top = -.1 - .52 * smooth(.95, .45, Math.abs(x)) + .0 * z, mouth = Math.hypot(x / .5, (y + .52) / .17), m = smooth(top + .06, top - .08, y) * smooth(-.25, .1, z) * smooth(.85, 1.15, mouth); return .92 + m * .145; }, hair));
  h.head.add(tubeMust(hair));
  // apron
  const ap = mat('#FFCB2E', .75); const g = new THREE.CylinderGeometry(1.03, 1.14, 2.6, 60, 1, true, -.98, 1.96); g.scale(1, 1, .73); h.body.add(mesh(g, Object.assign(ap, { side: 2 }), V(0, -1.95, .015)));
  for (const s of [-1, 1]) h.body.add(tube([V(s * .55, -.7, .66), V(s * .5, -.3, .62), V(s * .36, .02, .3)], .055, ap)); h.body.add(tube([-.82, -.4, 0, .4, .82].map(x => V(x, -.66, .015 + .75 * Math.sqrt(1 - (x / 1.03) ** 2))), .05, ap));
  const lg = new THREE.Group(); lg.add(mesh(new THREE.SphereGeometry(.2, 24, 18), DARK, V(0, 0), V(1.1, 1, .25)), ...[[-.09, .1], [0, .16], [.09, .22]].map(([x, l]) => mesh(new THREE.BoxGeometry(.055, l, .04), ap, V(x, -.1 + l / 2, .05)))); lg.position.set(0, -1.15, .79); h.body.add(lg);
} });
const tubeMust = m => { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(tube([0, .12, .26, .4].map((x, i) => { const y = -.4 - i * i * .014; return V(s * x, y, faceZ(x, y) + .03); }), .06, m)); return g; };
export const makeHassouba = () => new Human({ skin: '#DDA67E', shirt: '#157F56', brow: '#2A1F26', iris: '#3B2414', lips: mat('#C4676A', .4), lipR: .03, build(h) {
  const hm = mat('#33252D', .5, { cc: .3 }), c = (x, y, z, r) => h.head.add(mesh(new THREE.SphereGeometry(r, 20, 16), hm, V(x, y, z)));
  h.head.add(shell((x, y, z) => .9 + .2 * smooth(z > 0 ? .5 : -.9, z > 0 ? .68 : -.6, y), hm)); let k = 0;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const a = Math.PI * (.03 + i / 8 * .94) + Math.PI, y = 1.0 - j * .36, r = 1.0 + .16 * Math.sin(j * .55), rr = .3 + .06 * Math.sin(k++ * 2.3); if (j < 6 || i % 2) c(Math.cos(a) * r * (j ? 1 : .6), y, Math.sin(a) * r * .8 * (j ? 1 : .6) - .05, rr); }
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) c(s * (1.03 + .1 * Math.sin(j * .7)), .62 - j * .36, .12 + .08 * Math.sin(j * 2), .29 - j * .012);
  for (let i = 0; i < 8; i++) { const u = i / 7 * 2 - 1; c(u * .82, .92 - .22 * u * u + .05 * Math.sin(i * 2.1), .62 - .4 * u * u, .24); }
  const gl = mat('#1B1A2E', .25, { cc: 1 }); for (const s of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(.34, .04, 14, 44), gl, V(s * .39, .1, .93)); t.rotation.y = s * .16; h.head.add(t, tube([V(s * .71, .14, .86), V(s * .95, .14, .3), V(s * .98, .1, 0)], .032, gl)); } h.head.add(tube([V(-.07, .14, .97), V(0, .18, 1.0), V(.07, .14, .97)], .036, gl));
  h.body.add(tube([V(-.36, .02, .3), V(-.2, -.2, .52), V(0, -.28, .6), V(.2, -.2, .52), V(.36, .02, .3)], .06, mat('#0E5C3D', .8)));
} });
export const makeJudge = () => new Human({ skin: '#C98F63', shirt: '#2C2A45', brow: '#5A3A2A', iris: '#4A2A14', lips: mat('#A8323C', .35), lipR: .035, build(h) {
  const wm = mat('#F6F2E8', .7), hm = mat('#3A2A24', .6), gold = mat('#FFC02E', .22, { m: .85 }), roll = (x, y, z, r, rot = 0) => { const q = new THREE.Group(); q.add(mesh(new THREE.SphereGeometry(r, 22, 16), wm, V(0, 0), V(1.12, .95, 1))); const sp = []; for (let i = 0; i < 22; i++) { const a = i * .5, rr = r * (.12 + i * .028); sp.push(V(Math.cos(a) * rr, Math.sin(a) * rr, Math.sqrt(Math.max(0, r * r - rr * rr)) + .012)); } q.add(tube(sp, .018, mat('#CFC7B4', .8), 60)); q.position.set(x, y, z); q.rotation.y = rot; h.head.add(q); };
  h.head.add(shell((x, y, z) => .9 + .2 * smooth(z > 0 ? .5 : -.7, z > 0 ? .7 : -.5, y), wm)); h.head.add(mesh(new THREE.SphereGeometry(.4, 28, 20), hm, V(0, 1.42, -.1)), mesh(new THREE.TorusGeometry(.3, .07, 12, 30), wm, V(0, 1.18, -.1)));
  h.head.children.at(-1).rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; roll(u * .84, .98 - .34 * u * u, .5 - .28 * u * u, .245, u * .7); } for (const s of [-1, 1]) for (let j = 0; j < 6; j++) roll(s * (1.05 + .05 * Math.sin(j)), .42 - j * .37, .16, .235, s * .35);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) roll(-.75 + i * .25, .9 - j * .42, -.75 - .1 * Math.sin(i), .28, Math.PI);
  for (const s of [-1, 1]) h.head.add(mesh(new THREE.SphereGeometry(.09, 18, 14), gold, V(s * .9, -.42, .42)));
  // jabot
  const w = mat('#FFFFFF', .8); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) h.body.add(capsuleAt(V((j - 2) * .1, -.05 - i * .3, .56 + i * .07), V((j - 2) * (.15 + i * .02), -.42 - i * .3, .7 + i * .05), .075, w)); h.body.add(mesh(new THREE.TorusGeometry(.34, .1, 12, 30), w, V(0, .1, .04))); h.body.children.at(-1).rotation.x = Math.PI / 2; h.gold = gold;
} });
