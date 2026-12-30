// Motion layer (owner's editing rules, 30 Dec 2026): air, grain, shake, flash, whip moves with motion blur, kashida.
import React from 'react';
import {AbsoluteFill} from 'remotion';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const eo4 = (p) => 1 - Math.pow(1 - cl(p), 4);
const ei4 = (p) => Math.pow(cl(p), 4);
let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
const PTS = Array.from({length: 46}, () => [R() * 1080, R() * 1920, R(), R() * 6]);
// drifting dust, a faint moving grid and a soft glow
export const Air = ({t, light, glow}) => { const go = (t * 26) % 120, c = light ? '27,26,46' : '250,250,247'; return <AbsoluteFill style={{pointerEvents: 'none'}}>
  <AbsoluteFill style={{top: -120, height: 2160, transform: `translateY(${go}px)`, backgroundImage: `linear-gradient(rgba(${c},${light ? .07 : .05}) 2px,transparent 2px),linear-gradient(90deg,rgba(${c},${light ? .07 : .05}) 2px,transparent 2px)`, backgroundSize: '120px 120px'}} />
  {glow && !light && <AbsoluteFill style={{background: `radial-gradient(circle 760px at ${glow[0]}px ${glow[1]}px,rgba(255,200,60,${.15 + .03 * Math.sin(t * 2)}),rgba(255,200,60,0))`, mixBlendMode: 'screen'}} />}
  <svg width="1080" height="1920" style={{position: 'absolute'}}>{PTS.map(([x, y, z, f], i) => <circle key={i} cx={x + Math.sin(t + f) * 12} cy={(((y - t * (20 + z * 70)) % 1920) + 1920) % 1920} r={1.2 + z * 3.4} fill={light ? '#1B1A2E' : z > .6 ? '#FFD23F' : '#FAFAF7'} opacity={(light ? .25 : .55) * z * (.5 + .5 * Math.sin(t * 2 + f))} />)}</svg></AbsoluteFill>; };
// one small noise tile, moved every frame
const TILE = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c.toDataURL(); })();
export const Vignette = ({t, light}) => { const f = Math.round(t * 30); return <AbsoluteFill style={{pointerEvents: 'none'}}><AbsoluteFill style={{background: `radial-gradient(ellipse 900px 1250px at 50% 48%,rgba(8,7,18,0) 55%,rgba(8,7,18,${light ? .16 : .5}))`}} /><AbsoluteFill style={{backgroundImage: `url(${TILE})`, backgroundPosition: `${(f * 97) % 256}px ${(f * 61) % 256}px`, opacity: .045, mixBlendMode: 'overlay'}} /></AbsoluteFill>; };
export const shakeAt = (t, h) => { const a = h.reduce((v, [at, k]) => v + (t >= at && t < at + .8 ? Math.exp(-(t - at) * 9) * k : 0), 0); return [Math.sin(t * 90) * a, Math.cos(t * 77) * a]; };
export const flashAt = (t, h) => h.reduce((v, [at, , f]) => Math.max(v, f && t >= at && t < at + .5 ? Math.exp(-(t - at) * 14) * f : 0), 0);
// Transitions rotate: marker wipe, whip up, whip sideways. A scene can name its own with "trans". build.py uses the same rule for sound.
export const transOf = (s, k) => s.trans || (['reveal', 'logo'].includes(s.type) ? (s.type === 'logo' ? 'wipe' : 'none') : ['wipe', 'up', 'side'][k % 3]);
const DIR = {up: [0, -1], side: [1, 0]};
// Both scenes move together, like one camera whipping from one to the other: f goes 0 -> 1 from 0.2 s before the cut to 0.2 s after it.
const WH = .2;
const whip = (t, s) => { const d = s && s.k && !s.cut && DIR[transOf(s, s.k)]; if (!d || t <= s.a - WH || t >= s.a + WH) return null; const p = (t - s.a + WH) / (2 * WH); const f = p < .5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2, v = p < .5 ? 32 * p ** 3 : 4 * Math.pow(-2 * p + 2, 3); return {d, f, v: Math.min(1, v / 4)}; };
export const travel = (t, cur, next) => { const o = whip(t, next), w = o || whip(t, cur); const z = cur.cut && t < cur.a + .4 ? .1 * (1 - eo4((t - cur.a) / .4)) : 0; if (!w) return {x: 0, y: 0, z, bx: 0, by: 0};
  const at = (f) => [w.d[0] * 1080 * f, w.d[1] * 1920 * f], [x, y] = at(o ? w.f : w.f - 1), [X, Y] = at(o ? w.f - 1 : w.f), b = w.v * 80;
  return {x, y, z, bx: Math.abs(w.d[0]) * b > 1.5 ? b : 0, by: Math.abs(w.d[1]) * b > 1.5 ? b : 0, other: o ? 1 : -1, X, Y}; };
export const DirBlur = ({x, y}) => <svg width="0" height="0" style={{position: 'absolute'}}><filter id="mb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${x} ${y}`} /></filter><filter id="mbx" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation="34 0" /></filter></svg>;
// where a kashida may go: after a letter that joins forward, never inside لا, best before a tall or final letter
const DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئ', MARK = /[\u064B-\u0652\u0670]/, AR = /[\u0621-\u064A]/;
export const stretch = (text, size, max, ruler) => { const none = {a: text, z: '', n: 0}; if (/[\d$%A-Za-z]/.test(text) && !/[\u0621-\u064A]{4}/.test(text) || text.trim().split(/\s+/).length > 3) return none;
  const words = [...text.matchAll(/[\u0621-\u0652\u0670]+/g)].sort((a, b) => b[0].length - a[0].length); const w = words[0]; if (!w || w[0].replace(/[\u064B-\u0652]/g, '').length < 4) return none;
  const c = []; for (let i = 0; i < w[0].length - 1; i++) { if (!DUAL.includes(w[0][i])) continue; let j = i + 1; while (j < w[0].length && MARK.test(w[0][j])) j++; const nx = w[0][j]; if (!nx || !AR.test(nx) || (w[0][i] === 'ل' && 'اأإآ'.includes(nx)) || (w[0][i] === 'ل' && i === 1 && w[0][0] === 'ا')) continue; c.push([j, 'اأدذرزوةهن'.includes(nx) ? 1 : 0]); }
  if (!c.length) return none; const best = c.filter((v) => v[1]).pop() || c[c.length - 1]; const at = w.index + best[0], a = text.slice(0, at), z = text.slice(at); ruler.font = '800 100px B'; let n = 3; while (n && ruler.measureText(a + 'ـ'.repeat(n) + z).width * size / 100 > max) n--; return {a, z, n}; };
