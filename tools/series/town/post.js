// v2 look: own SSAO (half-res normal+depth prepass), soft bloom, ACES tone map, warm brand grade + vignette. Deterministic (no time noise).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
const FS = s => s; // tag for readability
export function makePost(R, sc, cam, W, H, o = {}) {
  const aw = W >> 1, ah = H >> 1;
  const depth = new THREE.DepthTexture(aw, ah); depth.type = THREE.UnsignedIntType;
  const rtN = new THREE.WebGLRenderTarget(aw, ah, { depthTexture: depth, type: THREE.HalfFloatType });
  const rtA = new THREE.WebGLRenderTarget(aw, ah, { type: THREE.HalfFloatType }), rtB = rtA.clone();
  const nmat = new THREE.MeshNormalMaterial();
  const quad = (frag, uni) => { const m = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthTest: false, depthWrite: false });
    const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { m, s }; };
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const K = []; for (let i = 0; i < 16; i++) { // fixed hemisphere kernel, denser near the centre
    const a = i * 2.39996, z = (i + .5) / 16, rr = Math.sqrt(1 - z * z), sc2 = .15 + .85 * ((i + 1) / 16) ** 2; K.push(new THREE.Vector3(Math.cos(a) * rr * sc2, Math.sin(a) * rr * sc2, z * sc2)); }
  const ao = quad(FS(`varying vec2 vUv; uniform sampler2D tN, tD; uniform mat4 P, Pi; uniform vec3 K[16]; uniform float rad, near, far;
    vec3 vpos(vec2 uv){ float d = texture2D(tD, uv).x; vec4 c = Pi * vec4(uv * 2. - 1., d * 2. - 1., 1.); return c.xyz / c.w; }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ float d = texture2D(tD, vUv).x; if (d >= 1.) { gl_FragColor = vec4(1.); return; }
      vec3 p = vpos(vUv), n = normalize(texture2D(tN, vUv).xyz * 2. - 1.);
      float a = h(gl_FragCoord.xy) * 6.2832; vec3 rv = vec3(cos(a), sin(a), 0.);
      vec3 t = normalize(rv - n * dot(rv, n)), b = cross(n, t); mat3 TBN = mat3(t, b, n);
      float occ = 0.;
      for (int i = 0; i < 16; i++) { vec3 s = p + TBN * K[i] * rad; vec4 q = P * vec4(s, 1.); q.xy = q.xy / q.w * .5 + .5;
        float sd = vpos(q.xy).z; float r = smoothstep(0., 1., rad / abs(p.z - sd)); occ += (sd >= s.z + .04 ? 1. : 0.) * r; }
      float k = 1. - occ / 16.; float fade = 1. - smoothstep(near, far, -p.z); gl_FragColor = vec4(vec3(mix(1., k, fade)), 1.); }`),
    { tN: { value: rtN.texture }, tD: { value: depth }, P: { value: new THREE.Matrix4() }, Pi: { value: new THREE.Matrix4() }, K: { value: K }, rad: { value: o.aoRadius ?? .7 }, near: { value: 12 }, far: { value: 70 } });
  const blur = quad(FS(`varying vec2 vUv; uniform sampler2D tA, tD; uniform vec2 dir; uniform mat4 Pi;
    float lz(vec2 uv){ float d = texture2D(tD, uv).x; vec4 c = Pi * vec4(uv * 2. - 1., d * 2. - 1., 1.); return c.z / c.w; }
    void main(){ float z0 = lz(vUv), s = 0., w = 0.; for (int i = -4; i <= 4; i++) { vec2 uv = vUv + dir * float(i);
      float wz = exp(-abs(lz(uv) - z0) * 2.) * (1. - abs(float(i)) / 5.); s += texture2D(tA, uv).r * wz; w += wz; } gl_FragColor = vec4(vec3(s / w), 1.); }`),
    { tA: { value: null }, tD: { value: depth }, dir: { value: new THREE.Vector2() }, Pi: { value: new THREE.Matrix4() } });
  const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
  comp.addPass(new RenderPass(sc, cam));
  const aoApply = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tAO: { value: null }, tN: { value: null }, dbg: { value: 0 }, str: { value: o.aoStrength ?? .85 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse, tAO, tN; uniform float str, dbg; void main(){ vec4 c = texture2D(tDiffuse, vUv); float a = texture2D(tAO, vUv).r; gl_FragColor = dbg > 1.5 ? vec4(texture2D(tN, vUv).rgb, 1.) : dbg > .5 ? vec4(vec3(a), 1.) : vec4(c.rgb * mix(1., a, str), c.a); }` });
  aoApply.uniforms.tAO.value = rtA.texture; aoApply.uniforms.tN.value = rtN.texture; comp.addPass(aoApply);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), o.bloom ?? .32, .55, o.bloomThreshold ?? .9); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, warm: { value: o.warm ?? 1 }, vig: { value: .28 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float warm, vig;
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, 1.08);                                   // a touch more saturation
        c += (c - c * c) * (c - .5) * .4;                             // gentle S-curve
        vec3 sh = vec3(.106, .102, .180), hi = vec3(1., .93, .80);    // shadows toward brand ink, highlights warm paper
        c = mix(c, c * hi, .22 * warm * smoothstep(.35, 1., l)); c = mix(c, mix(c, sh, .35), .30 * warm * (1. - smoothstep(0., .45, l)));
        vec2 q = vUv - .5; q.x *= .75; float v = smoothstep(.75, .25, length(q) * 1.1); c *= mix(1. - vig, 1., v);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` }); comp.addPass(grade);
  const passes = { aoApply }; return { comp, bloom, grade, passes, render() {
    R.shadowMap.autoUpdate = false; const bg = sc.background, fog = sc.fog; sc.background = null; sc.fog = null; sc.overrideMaterial = nmat; R.setRenderTarget(rtN); R.setClearColor(0x000000, 0); R.clear(); R.render(sc, cam); sc.overrideMaterial = null; sc.background = bg; sc.fog = fog;
    ao.m.uniforms.P.value.copy(cam.projectionMatrix); ao.m.uniforms.Pi.value.copy(cam.projectionMatrixInverse); blur.m.uniforms.Pi.value.copy(cam.projectionMatrixInverse);
    R.setRenderTarget(rtA); R.render(ao.s, oc);
    blur.m.uniforms.tA.value = rtA.texture; blur.m.uniforms.dir.value.set(1.5 / aw, 0); R.setRenderTarget(rtB); R.render(blur.s, oc);
    blur.m.uniforms.tA.value = rtB.texture; blur.m.uniforms.dir.value.set(0, 1.5 / ah); R.setRenderTarget(rtA); R.render(blur.s, oc);
    R.setRenderTarget(null); R.shadowMap.needsUpdate = true; comp.render(); } };
}
