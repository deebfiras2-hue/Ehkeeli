// Real 3D stage (three.js): bars that grow, a pie that splits, coins and small props. y = 0 is the floor, x from -2.6 to 2.6, tallest bar 6.4.
import React, {useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export const COL = {yellow: '#FFD23F', brown: '#A4571F', green: '#1C9A66', red: '#D63A3F', white: '#FAFAF7', blue: '#4C63D9', ink: '#2B2A44', gold: '#FFC52E', grey: '#8D8BA6'};
const c3 = (c) => COL[c] || c;
const CAM = {pos: [1.2, 7.2, 34.5], look: [0, 4.7, 0], fov: 27, up: 130};  // up: pixels the picture is lifted so captions stay under the floor line
const pcam = new THREE.PerspectiveCamera(CAM.fov, 1080 / 1920, .1, 200);
// Moving camera: swings in fast at the start of a scene, then pushes in slowly. Labels use the same camera, so they stay on their objects.
export const setCam = (t, dur, k = 0) => { const side = k % 2 ? 1 : -1, e = 1 - Math.pow(1 - Math.min(1, Math.max(0, t / .75)), 4), u = Math.min(1, Math.max(0, t / Math.max(dur, 1))); const an = side * ((1 - e) * .5 + .055 - .1 * u), d = CAM.pos[2] * (1 + (1 - e) * .22 - .045 * u); const pos = [CAM.pos[0] + Math.sin(an) * d, CAM.pos[1] + (1 - e) * 3 - u * .5, Math.cos(an) * d]; pcam.position.set(...pos); pcam.lookAt(...CAM.look); pcam.updateMatrixWorld(); pcam.updateProjectionMatrix(); return pos; };
setCam(1e3, 1e9);
export const px = (x, y, z = 1) => { const v = new THREE.Vector3(x, y, z).project(pcam); return [(v.x + 1) * 540, (1 - v.y) * 960 - CAM.up]; };
const M = ({c = 'white', r = .42, m = 0}) => <meshPhysicalMaterial color={c3(c)} roughness={r} metalness={m} clearcoat={.35} clearcoatRoughness={.3} />;
const Box = ({s, p = [0, 0, 0], c, r = .1, rot, m, rough}) => { const g = useMemo(() => new RoundedBoxGeometry(s[0], s[1], s[2], 5, Math.min(r, ...s.map((q) => q / 2.05))), [s.join(), r]); return <mesh geometry={g} position={p} rotation={rot} castShadow receiveShadow><M c={c} m={m} r={rough} /></mesh>; };
const Cyl = ({r, r2, h, p = [0, 0, 0], c, rot, m, rough}) => <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, 48]} /><M c={c} m={m} r={rough} /></mesh>;
const Ball = ({r, p, c, s = [1, 1, 1], m}) => <mesh position={p} scale={s} castShadow><sphereGeometry args={[r, 40, 28]} /><M c={c} m={m} /></mesh>;
const Coin = ({p = [0, 0, 0], rot, r = .55}) => <group position={p} rotation={rot}><Cyl r={r} h={.2} c="gold" m={.15} rough={.35} /><Cyl r={r * .78} h={.225} c="yellow" m={.1} rough={.4} /></group>;
const Roof = ({w, h, d, y, c}) => { const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false}).translate(0, 0, -d / 2); }, []); return <mesh geometry={g} position={[0, y, 0]} castShadow><M c={c} /></mesh>; };
// every prop stands on y = 0 and is about 1.8 high
export const PROPS = {
  question: () => <Box s={[1.8, 1.8, 1.8]} p={[0, .9, 0]} c="white" r={.18} />,
  house: () => <><Box s={[2, .22, 1.9]} p={[0, .11, 0]} c="green" r={.06} /><Box s={[1.15, .85, 1]} p={[0, .64, 0]} c="white" r={.05} /><Roof w={1.55} h={.7} d={1.25} y={1.05} c="red" /><Box s={[.3, .5, .1]} p={[0, .47, .5]} c="ink" r={.03} /></>,
  shop: ({c = 'yellow'}) => <><Box s={[2, 1.35, 1.2]} p={[0, .68, 0]} c="white" r={.06} /><Box s={[2.1, .34, 1.3]} p={[0, 1.5, 0]} c="ink" r={.08} />{[-.8, -.4, 0, .4, .8].map((x, i) => <Box key={x} s={[.4, .1, .62]} p={[x, 1.2, .82]} rot={[.45, 0, 0]} c={i % 2 ? 'white' : c} r={.03} />)}<Box s={[.42, .8, .08]} p={[.55, .42, .6]} c="ink" r={.03} /><Box s={[.85, .55, .08]} p={[-.35, .6, .6]} c="blue" r={.03} rough={.15} /></>,
  person: ({c = 'blue'}) => <><Cyl r={.62} r2={.3} h={1.05} p={[0, .53, 0]} c={c} /><Ball r={.32} p={[0, 1.03, 0]} s={[1, .6, 1]} c={c} /><Ball r={.42} p={[0, 1.5, 0]} c="#E8B48A" /><Ball r={.46} p={[0, 1.66, -.1]} s={[1, .84, 1]} c="#2A1C18" /></>,
  coin: () => <Coin p={[0, .75, 0]} rot={[Math.PI / 2 - .15, 0, .3]} r={.75} />,
  coins: () => <>{[0, 1, 2, 3, 4].map((i) => <Coin key={i} p={[.04 * Math.sin(i * 2.4), .12 + i * .23, .04 * Math.cos(i * 3.1)]} r={.72} />)}</>,
  burger: () => <><Cyl r={.8} h={.3} p={[0, .18, 0]} c="#D98A3A" /><Cyl r={.9} h={.09} p={[0, .38, 0]} c="#5FA33A" /><Cyl r={.85} h={.24} p={[0, .54, 0]} c="#4A2413" rough={.8} /><Box s={[1.45, .06, 1.45]} p={[0, .69, 0]} rot={[0, .5, 0]} c="#FFB81F" r={.02} /><Ball r={.84} p={[0, .74, 0]} s={[1, .82, 1]} c="#D98A3A" /></>,
  box: () => <><Box s={[1.6, 1.25, 1.4]} p={[0, .63, 0]} c="#C08A52" r={.04} rough={.8} /><Box s={[.26, 1.27, 1.42]} p={[0, .63, 0]} c="#E9C88F" r={.02} /></>,
  phone: () => <group position={[0, .95, 0]} rotation={[-.12, 0, 0]}><Box s={[1.04, 1.9, .16]} c="white" r={.08} /><Box s={[.88, 1.62, .05]} p={[0, -.02, .07]} c="blue" r={.02} rough={.2} /><Box s={[.3, .06, .05]} p={[0, .87, .08]} c="ink" r={.02} />{[.45, .1, -.25].map((y) => <Box key={y} s={[.64, .24, .05]} p={[0, y, .09]} c="white" r={.02} />)}<Box s={[.64, .2, .05]} p={[0, -.62, .09]} c="yellow" r={.02} /></group>,
  cup: () => <><Cyl r={.45} r2={.62} h={1.2} p={[0, .6, 0]} c="white" /><Cyl r={.55} r2={.6} h={.42} p={[0, .66, 0]} c="brown" /><Cyl r={.68} h={.14} p={[0, 1.26, 0]} c="ink" /></>,
  truck: () => <><Box s={[1.45, .95, .95]} p={[-.3, .85, 0]} c="yellow" /><Box s={[.62, .7, .9]} p={[.78, .7, 0]} c="white" /><Box s={[.1, .32, .74]} p={[1.07, .82, 0]} c="blue" r={.03} />{[-.7, .1, .75].map((x) => <Cyl key={x} r={.24} h={1.02} p={[x, .26, 0]} rot={[Math.PI / 2, 0, 0]} c="ink" />)}</>,
  bag: ({c = 'yellow'}) => <><Box s={[1.25, 1.35, .7]} p={[0, .68, 0]} c={c} r={.05} /><mesh position={[0, 1.36, 0]} castShadow><torusGeometry args={[.3, .05, 12, 30, Math.PI]} /><M c="ink" /></mesh></>,
  paper: () => <><Box s={[1.3, 1.75, .08]} p={[0, .92, 0]} rot={[-.14, .12, 0]} c="white" r={.03} />{[0, 1, 2, 3].map((i) => <Box key={i} s={[i === 3 ? .5 : .9, .08, .05]} p={[i === 3 ? -.2 : 0, 1.42 - i * .3, .09 - .03 * (i - 1.2)]} rot={[-.14, .12, 0]} c={i === 0 ? 'yellow' : 'grey'} r={.02} />)}</>,
  milk: () => <><Cyl r={.5} h={1.05} p={[0, .53, 0]} c="white" /><Cyl r={.5} r2={.24} h={.35} p={[0, 1.22, 0]} c="white" /><Cyl r={.27} h={.2} p={[0, 1.48, 0]} c="blue" /><Cyl r={.51} h={.4} p={[0, .55, 0]} c="blue" /></>,
  shirt: ({c = 'red'}) => <><Box s={[.95, 1.3, .3]} p={[0, .75, 0]} c={c} /><Box s={[.62, .38, .28]} p={[-.62, 1.18, 0]} rot={[0, 0, .6]} c={c} /><Box s={[.62, .38, .28]} p={[.62, 1.18, 0]} rot={[0, 0, -.6]} c={c} /></>,
};
const Slice = ({a, b, r, h, c, off}) => { const g = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(r * Math.cos(a), r * Math.sin(a)); s.absarc(0, 0, r, a, b, false); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 60}); }, [a, b, r, h]); const m = (a + b) / 2; return <mesh geometry={g} position={[Math.cos(m) * off, Math.sin(m) * off, 0]} castShadow receiveShadow><M c={c} r={.35} /></mesh>; };
const Env = () => { const {gl, scene} = useThree(); useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .38; scene.background = new THREE.Color('#1B1A2E'); scene.fog = new THREE.Fog('#1B1A2E', 38, 62); }, []); return null; };
const Aim = ({pos}) => { const {camera} = useThree(); camera.position.set(...pos); camera.lookAt(...CAM.look); camera.setViewOffset(1080, 1920, 0, CAM.up, 1080, 1920); return null; };
export const Stage3D = ({items, pos = CAM.pos, glow = 1}) => <ThreeCanvas width={1080} height={1920} shadows camera={{fov: CAM.fov, position: CAM.pos, near: .1, far: 200}} gl={{antialias: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1}}>
  <Env /><Aim pos={pos} /><hemisphereLight args={['#C9CEF2', '#2B2A44', .42]} />
  <directionalLight position={[6, 15, 13]} intensity={2.1} color="#FFF0D8" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={7} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={12} shadow-camera-bottom={-6} shadow-bias={-.0004} />
  <directionalLight position={[-9, 7, -4]} intensity={1.5} color="#8C8AF0" />
  <pointLight position={[5.5, 3, -4]} intensity={130 * glow} color="#FFD23F" /><pointLight position={[-6, 6, -5]} intensity={95 * glow} color="#6F7BFF" />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[160, 160]} /><meshStandardMaterial color="#24233A" roughness={.8} /></mesh>
  {items.map((o, i) => o.kind === 'bar' ? (o.y > .02 && <group key={i} position={[o.x, 0, 0]}><Box s={[o.w || 2.5, o.y, 2]} p={[0, o.y / 2, 0]} c={o.color} r={.13} />{o.top && <group position={[0, o.y, 0]} scale={o.topScale || 1}>{React.createElement(PROPS[o.top], {c: o.topColor})}</group>}</group>)
    : o.kind === 'prop' ? (o.s > .01 && <group key={i} position={[o.x, o.y || 0, o.z || 0]} scale={o.s} rotation={[o.rx || 0, o.r || 0, 0]}>{React.createElement(PROPS[o.name], {c: o.color})}</group>)
    : o.kind === 'coins' ? <group key={i}>{o.ys.map((y, k) => y !== null && <Coin key={k} p={[o.x + .035 * Math.sin(k * 2.4), y, .035 * Math.cos(k * 3.1)]} r={o.r || .8} />)}</group>
    : o.kind === 'pie' ? (o.s > .01 && <group key={i} position={[o.x, o.y, 0]} scale={o.s} rotation={[-.72, 0, 0]}>{o.parts.map((p, k) => <Slice key={k} {...p} r={o.r} h={.8} />)}</group>) : null)}
</ThreeCanvas>;
// small transparent 3D picture for carousel slides
export const Prop3D = ({items, w = 900, h = 460, zoom = 1}) => <ThreeCanvas width={w} height={h} shadows camera={{fov: 24, position: [1.4, 3.1, 11.5], near: .1, far: 100}} gl={{antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.05}} style={{background: 'transparent'}}>
  <Env2 zoom={zoom} /><hemisphereLight args={['#ffffff', '#B9B4D8', .8]} />
  <directionalLight position={[4, 10, 8]} intensity={2.2} color="#FFF3E0" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={8} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-5} shadow-bias={-.0004} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><shadowMaterial opacity={.26} /></mesh>
  {items.map((o, i) => <group key={i} position={[o.x || 0, o.y || 0, o.z || 0]} scale={o.scale || 1.3} rotation={[0, o.turn === undefined ? -.3 : o.turn, 0]}>{React.createElement(PROPS[o.name], {c: o.color})}</group>)}
</ThreeCanvas>;
const Env2 = ({zoom}) => { const {gl, scene, camera} = useThree(); useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5; }, []); camera.zoom = zoom; camera.lookAt(0, 1.15, 0); camera.updateProjectionMatrix(); return null; };
