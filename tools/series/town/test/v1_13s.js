// Fixture: the v1 «بهالمدينة» frame at ~13 s (CEO bug, 28 Dec): the chip «95$ × 12 = 1,140$» sat ON the «موبايلات» shop sign and the
// calculator «1,140$» was cut by the right frame edge. Geometry copied from the v1 code (commit a4f9bc0): phone shop sign at x -9,
// y 4.0, z -5.71 (4.6 x 1.1); calculator group at (-6.4, 4.0, -2.6), scale .75, rot.y -.18, screen plane 2.2 x .86 at (0, 1.1, .27).
// window.MODE = 'v1' (bug) or 'fixed' (calculator inside the frame, chip lower) -> used by tools/test_overlap_3d.js.
import * as THREE from 'three';
import { BRAND, box, plane, signTex, signBoxes } from '../kit.js';
const W = 1080, H = 1920, R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, canvas: document.getElementById('gl') }); R.setSize(W, H, false);
const sc = new THREE.Scene(); sc.background = new THREE.Color('#9BD3F5'); const cam = new THREE.PerspectiveCamera(40, W / H, .3, 400);
sc.add(new THREE.HemisphereLight('#ffffff', '#E8C890', 2.2));
const shop = new THREE.Group(); shop.position.set(-9, 0, -8.5); sc.add(shop); box(shop, 6.5, 7, 5, '#7FC8E8', 0, 3.5, 0, .12);
box(shop, 4.9, 1.4, .25, '#2B4C7E', 0, 4.0, 2.65, .08); plane(shop, signTex('موبايلات', { bg: BRAND.paper, fg: BRAND.ink }), 4.6, 1.1, 0, 4.0, 2.79);
const calc = new THREE.Group(); sc.add(calc); box(calc, 2.6, 3.6, .5, '#2B2B3D', 0, 0, 0, .2); plane(calc, signTex('1,140$', { w: 768, h: 300, bg: '#CDE8C8', fg: BRAND.drop, size: .62 }), 2.2, .86, 0, 1.1, .27);
const fixed = window.MODE === 'fixed';
// v1 camera at ~13 s (between the tPop key and the pull-back key of v1 shot3)
cam.position.set(-7.4, 2.5, 6.6); cam.lookAt(-8.1, 1.25, -4.6);
calc.position.set(fixed ? -7.9 : -6.6, fixed ? 1.2 : 3.25, -2.6); calc.scale.setScalar(.75); calc.rotation.set(0, -.18, 0);
document.getElementById('ov').innerHTML = `<div class="title">بهالمدينة…</div><div class="chips" style="top:${fixed ? 1450 : 340}px"><span class="chip r sm">95$ × 12 = <b>1,140$</b></span></div>`;
window.__signBoxes = () => signBoxes(sc, cam, W, H);
R.render(sc, cam); window.READY = true;
