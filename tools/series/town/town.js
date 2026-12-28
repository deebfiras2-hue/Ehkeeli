// The town set: one street of shops (bank, phone shop, shawarma, coffee kiosk, souq), back rows of Levantine flat-roof houses
// with water tanks, a park with a bench and palms, clouds, a sky that goes day -> sunset. buildTown(scene) returns handles.
import * as THREE from 'three';
import { BRAND, box, mk, mat, plane, signTex, stripes, palm, lamp, car, canvasTex, coin } from './kit.js';
export const FRONT = -6; // shop fronts (z); actors stand at z≈-3.5, road z -2..4, park z 7..14
export function buildTown(sc) {
  const T = { win: [] };
  // ground
  const g = mk(new THREE.PlaneGeometry(400, 400), mat('#E9D7B0', .95), 0, 0, 0, sc); g.rotation.x = -Math.PI / 2; g.castShadow = false;
  box(sc, 120, .14, 6, '#3E3F52', 0, .02, 1, .02); // road
  for (let x = -58; x < 60; x += 4) box(sc, 2, .16, .22, BRAND.marker, x, .03, 1, .02);
  box(sc, 120, .3, 4.2, '#D8D2C4', 0, .1, -4.1, .05); box(sc, 120, .3, 3, '#D8D2C4', 0, .1, 5.5, .05);
  for (let x = -59; x < 60; x += 2) { box(sc, .06, .32, 4.1, '#C7BFAE', x, .1, -4.1, .01); }
  const park = box(sc, 22, .26, 8, '#7CCB6A', 2, .09, 11, .1);
  // building helper: front face at z = FRONT
  const bld = (x, w, h, d, wall, o = {}) => { const G = new THREE.Group(); G.position.set(x, 0, FRONT - d / 2); sc.add(G);
    box(G, w, h, d, wall, 0, h / 2, 0, .12); box(G, w + .3, .35, d + .3, o.trim || '#F4EBDD', 0, h + .1, 0, .08);
    if (o.tank) { box(G, 1.2, 1, 1.2, '#E8E8EE', w / 2 - 1.2, h + .8, -.5, .4); box(G, 1.3, 1, 1.3, '#2F6FB5', -w / 2 + 1.4, h + .8, 0, .5); }
    if (o.wins !== false) for (let r = 0; r < Math.floor((h - (o.ground ?? 3.6)) / 2.2); r++) for (let c = 0; c < Math.max(1, Math.floor(w / 2.4)); c++) {
      const n = Math.max(1, Math.floor(w / 2.4)), wx = -w / 2 + (c + .5) * w / n, wy = (o.ground ?? 3.6) + 1.1 + r * 2.2;
      box(G, 1.25, 1.35, .14, '#F4EBDD', wx, wy, d / 2 + .02, .05); const wm = new THREE.MeshStandardMaterial({ color: '#7FB6D9', roughness: .25, emissive: '#FFB54D', emissiveIntensity: 0 }); T.win.push(mk(new THREE.BoxGeometry(1.0, 1.1, .1), wm, wx, wy, d / 2 + .06, G));
      if ((r + c + Math.round(x)) % 3 === 0) box(G, 1.5, .1, .5, '#F4EBDD', wx, wy - .75, d / 2 + .3, .03); }
    return G; };
  const signOn = (G, d, tex, w, h, y, bgc = BRAND.ink) => { box(G, w + .3, h + .3, .25, bgc, 0, y, d / 2 + .15, .08); plane(G, tex, w, h, 0, y, d / 2 + .29); };
  // --- bank
  { const d = 6, G = bld(-18, 9, 9, d, '#EDE6D8', { ground: 5, trim: '#CFC4AE' }); for (const cx of [-3, -1, 1, 3]) box(G, .7, 4.2, .7, '#FFFFFF', cx, 2.2, d / 2 + .6, .1);
    box(G, 9.4, .6, 2, '#E2D7C2', 0, 4.6, d / 2 + .6, .1); box(G, 9.4, .3, 2.4, '#D9CDB6', 0, .15, d / 2 + .8, .05); box(G, 2.2, 3.2, .2, '#5B4636', 0, 1.7, d / 2 + .02, .05);
    signOn(G, d + 2, signTex('البنك', { bg: BRAND.ink, fg: BRAND.marker }), 4, 1, 5.6); const c = coin(G, .9, .3); c.rotation.x = Math.PI / 2; c.position.set(0, 7.4, d / 2 + .2); }
  // --- phone shop
  { const d = 5, G = bld(-9, 6.5, 7, d, '#7FC8E8', { tank: 1 }); box(G, 5.6, 3, .16, '#BFE6F7', .6, 1.8, d / 2 + .02, .05); box(G, 1.4, 3, .2, '#2B4C7E', -2.4, 1.6, d / 2 + .03, .05);
    signOn(G, d, signTex('موبايلات', { bg: BRAND.paper, fg: BRAND.ink }), 4.6, 1.1, 4.0, '#2B4C7E');
    T.poster = plane(G, signTex('95$', { w: 768, h: 640, bg: BRAND.marker, size: .44, sub: 'بالشهر', border: BRAND.drop }), 2.6, 2.17, .9, 1.85, d / 2 + .12);
    for (let i = 0; i < 4; i++) box(G, .4, .7, .08, '#1B1A2E', -.9 + i * .55 + (i > 1 ? 2.1 : 0), .9, d / 2 + .14, .06); }
  // --- shawarma
  { const d = 5, G = bld(0, 7, 6.6, d, '#F3A65A', { tank: 1, trim: '#FBE3C4' }); box(G, 5.8, 2.6, .16, '#3A2A22', 0, 1.9, d / 2 + .02, .05);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(7.2, .2, 2.2), [mat('#C33'), mat('#C33'), new THREE.MeshStandardMaterial({ map: stripes('#D63A3F', '#FAFAF7') }), mat('#C33'), mat('#C33'), mat('#C33')]); aw.position.set(0, 3.6, d / 2 + 1); aw.rotation.x = .25; aw.castShadow = true; G.add(aw);
    signOn(G, d, signTex('شاورما', { bg: BRAND.marker, fg: BRAND.drop }), 4.2, 1.15, 4.75, BRAND.drop);
    T.spit = new THREE.Group(); T.spit.position.set(-1.8, 1.2, d / 2 + .5); G.add(T.spit); mk(new THREE.CylinderGeometry(.55, .3, 1.6, 10), mat('#B5652E', .7), 0, .8, 0, T.spit); box(T.spit, .1, 2, .1, '#999', 0, .9, 0, .02);
    T.counter = box(G, 6.6, 1.25, 1.1, '#FAFAF7', 0, .62, d / 2 + 1.0, .1); box(G, 6.8, .14, 1.3, BRAND.rise, 0, 1.3, d / 2 + 1.0, .04); }
  // --- coffee kiosk (small, in front of a house)
  { bld(9.5, 7, 8, 5, '#E7D3B3', { tank: 1, ground: 5 }); const G = new THREE.Group(); G.position.set(9, 0, FRONT + .6); sc.add(G);
    box(G, 4.4, 2.6, 2.4, '#2F8F6A', 0, 1.3, 0, .15); box(G, 4.6, .25, 2.9, '#F4EBDD', 0, 1.35, .35, .05); box(G, 4.6, .2, 2.6, BRAND.paper, 0, 2.7, .2, .05);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(4.8, .16, 1.6), [mat('#137A52'), mat('#137A52'), new THREE.MeshStandardMaterial({ map: stripes('#137A52', '#FAFAF7', 6) }), mat('#137A52'), mat('#137A52'), mat('#137A52')]); aw.position.set(0, 3.3, 1.5); aw.rotation.x = .3; aw.castShadow = true; G.add(aw);
    box(G, 4, 1.25, .3, '#5B3A22', 0, 4.25, .9, .08); plane(G, signTex('قهوة', { bg: '#5B3A22', fg: BRAND.marker }), 3.6, .95, 0, 4.25, 1.06);
    for (let i = 0; i < 3; i++) { mk(new THREE.CylinderGeometry(.18, .14, .4, 12), mat('#FAFAF7', .4), -1.2 + i * .5, 1.68, .9, G); } }
  // --- souq: stalls with striped awnings and crates
  { bld(19, 9, 6, 5, '#D9C29A', { tank: 1, ground: 3 }); const cols = [['#D63A3F', '#FFD23F'], ['#2F7DD1', '#FAFAF7'], ['#137A52', '#FFD23F']]; const fruit = ['#F28C28', '#D63A3F', '#9BCB3C', '#FFD23F', '#7A3FA0'];
    cols.forEach(([a, b], i) => { const G = new THREE.Group(); G.position.set(15.2 + i * 3.2, 0, FRONT + 1.4); sc.add(G); for (const sx of [-1.3, 1.3]) for (const sz of [-1, 1]) box(G, .14, 2.8, .14, '#7A4A28', sx, 1.4, sz, .03);
      const aw = new THREE.Mesh(new THREE.BoxGeometry(3, .12, 2.4), new THREE.MeshStandardMaterial({ map: stripes(a, b, 6) })); aw.position.set(0, 2.85, 0); aw.rotation.x = .12; aw.castShadow = true; G.add(aw);
      box(G, 2.6, .8, 1.6, '#A8683F', 0, .45, .1, .05); for (let k = 0; k < 10; k++) { const f = mk(new THREE.SphereGeometry(.2, 8, 6), mat(fruit[(i * 3 + k) % 5], .5), -1 + (k % 5) * .5, 1.0, -.25 + Math.floor(k / 5) * .55, G); } });
    const s = new THREE.Group(); s.position.set(18.4, 4.3, FRONT + .05); sc.add(s); box(s, 3.8, 1.1, .2, '#7A3FA0', 0, 0, 0, .08); plane(s, signTex('السوق', { bg: '#7A3FA0', fg: BRAND.paper }), 3.4, .9, 0, 0, .12); }
  // fill + back rows
  bld(-27, 8, 6, 6, '#F2C98A', { tank: 1 }); bld(-4.6, 2.2, 5, 4, '#E9B9A0'); bld(4.4, 2.0, 5.5, 4, '#C9E2B8');
  const pal = ['#F4D9A8', '#E9B9A0', '#D9C29A', '#F2C98A', '#CFE0E8', '#EEDFCB', '#E7A97A', '#C9E2B8'];
  for (let i = 0; i < 14; i++) { const x = -40 + i * 6.3, h = 7 + (i * 37 % 9), G = bld(x, 5.6, h, 5, pal[i % 8], { tank: 1, ground: 1.5 }); G.position.z = -16 - (i % 3) * 1.5; }
  for (let i = 0; i < 12; i++) { const x = -36 + i * 6.8, h = 6 + (i * 53 % 7), G = bld(x, 5.8, h, 5, pal[(i + 3) % 8], { tank: 1, ground: 1.5 }); G.position.z = 46 + (i % 2) * 1.5; G.rotation.y = Math.PI; } // south row kept far so wide shots are free
  // far hills
  for (let i = 0; i < 9; i++) { const o = mk(new THREE.ConeGeometry(14 + i % 3 * 5, 9 + i % 4 * 3, 6), mat(i % 2 ? '#C9B27E' : '#B9A06A', 1), -70 + i * 18, 4, -60 - (i % 3) * 8, sc); o.castShadow = false; }
  // street dressing
  for (const x of [-23, -13.4, -4.6, 4.6, 13.2, 24]) palm(sc, x, -2.6, 5.2, .85 + (Math.abs(x) % 3) * .05);
  for (const x of [-20, 6, 20]) lamp(sc, x, 4.4);
  palm(sc, -10, 12, 5.5); palm(sc, 10, 12.5, 6); palm(sc, -3, 13.5, 4.6);
  // park bench + flower beds
  T.bench = new THREE.Group(); T.bench.position.set(2.5, .2, 10); sc.add(T.bench); box(T.bench, 4, .22, 1.2, '#A8683F', 0, 1.0, 0, .05); box(T.bench, 4, 1, .18, '#A8683F', 0, 1.7, -.55, .05); for (const sx of [-1.7, 1.7]) box(T.bench, .2, 1, 1.1, '#3A3A4A', sx, .5, 0, .03);
  for (let i = 0; i < 18; i++) mk(new THREE.SphereGeometry(.26, 8, 6), mat(['#D63A3F', '#FFD23F', '#FAFAF7', '#E85D9A'][i % 4], .6), -7 + i * .9, .45, 14.3, sc);
  // cars (moved by the episode)
  T.cars = [car(sc, 0, -.3, '#D63A3F'), car(sc, 0, 2.4, '#2F7DD1', Math.PI), car(sc, 0, -.3, '#FFD23F')];
  // clouds
  T.clouds = []; for (let i = 0; i < 8; i++) { const c = new THREE.Group(); c.position.set(-60 + i * 17, 26 + (i % 3) * 3, -40 + (i % 2) * 20); sc.add(c); for (let k = 0; k < 4; k++) { const b = box(c, 3 + k % 2 * 2, 2 + k % 2, 3, '#FFFFFF', k * 2.2 - 3, (k % 2) * .8, 0, .6); b.castShadow = false; b.material = mat('#FFFFFF', 1, { em: '#FFFFFF', ei: .35 }); } T.clouds.push(c); }
  // sky (screen-space gradient, recoloured per frame)
  const sk = document.createElement('canvas'); sk.width = 4; sk.height = 256; T.skyTex = new THREE.CanvasTexture(sk); T.skyTex.colorSpace = THREE.SRGBColorSpace; sc.background = T.skyTex;
  T.sky = (top, mid, bot) => { const c = sk.getContext('2d'), gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(.6, mid); gr.addColorStop(1, bot); c.fillStyle = gr; c.fillRect(0, 0, 4, 256); T.skyTex.needsUpdate = true; };
  return T;
}
