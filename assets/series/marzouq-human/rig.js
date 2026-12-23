// «قهوة مرزوق» animation rig (v4: IK arms with cartoon stretch, eye pops, 3/4 body turn, Hassouba, natural mother, Abu Shukri). Parametric, tweenable versions of the approved characters (characters.js / marzouq-sheet).
// Every pose is a set of NUMBERS (arm angles, brow height, mouth open/smile, eye wideness, blink, look direction...),
// so any two poses can be interpolated frame by frame: no pose pops.
// Works in the browser (window.RIG) and in node. All characters live in a 460x760 box, feet at y=730.
(function (root) {
  const C = { marker: '#FFD23F', ink: '#1B1A2E', paper: '#FAFAF7', rise: '#137A52', drop: '#D63A3F', skin: '#C68E63', skinD: '#B9825A',
    hair: '#2B211C', mouth: '#7A2E2E' };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
  const ease = {
    lin: u => clamp(u), out: u => 1 - Math.pow(1 - clamp(u), 3), in: u => Math.pow(clamp(u), 3),
    io: u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 },
    back: u => { u = clamp(u); const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2) },
    elastic: u => { u = clamp(u); return u === 0 || u === 1 ? u : Math.pow(2, -10 * u) * Math.sin((u * 10 - .75) * (2 * Math.PI) / 3) + 1 }
  };
  // ---- keyframe tracks: kf(t, [[t0, value, easeName?], [t1, value], ...]) ; value: number | array | object of numbers ----
  function mix(a, b, u) {
    if (typeof a === 'number') return lerp(a, b, u);
    if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], u));
    const o = {}; for (const k in a) o[k] = (k in b) ? mix(a[k], b[k], u) : a[k]; for (const k in b) if (!(k in a)) o[k] = b[k]; return o;
  }
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i]; return mix(v0, v1, (ease[e || 'io'])((t - t0) / (t1 - t0)));
    }
    return keys[keys.length - 1][1];
  }
  const rad = d => d * Math.PI / 180;
  // arm: shoulder (sx,sy), side -1 = screen-left arm, +1 = screen-right arm; a1 = upper-arm angle from straight down (outward +), a2 = forearm angle (absolute, same convention)
  function armPts(sx, sy, side, a1, a2, L1 = 86, L2 = 84) {
    const ex = sx + side * Math.sin(rad(a1)) * L1, ey = sy + Math.cos(rad(a1)) * L1;
    const wx = ex + side * Math.sin(rad(a2)) * L2, wy = ey + Math.cos(rad(a2)) * L2;
    return { ex, ey, wx, wy };
  }
  function sleevePath(sx, sy, p) { const cx = 2 * p.ex - (sx + p.wx) / 2, cy = 2 * p.ey - (sy + p.wy) / 2; return `M${sx} ${sy} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p.wx.toFixed(1)} ${p.wy.toFixed(1)}`; }
  // IK: angles that put the wrist on (tx,ty) in box coords; stretches the arm (cartoon) when the target is out of reach. bend +1/-1 picks the elbow side.
  function ik(sx, sy, side, tx, ty, bend = 1, L1 = 86, L2 = 84) {
    const lx = (tx - sx) * side, ly = ty - sy, d = Math.max(1, Math.hypot(lx, ly)); let r = 1; if (d > (L1 + L2) * .97) r = d / ((L1 + L2) * .97);
    const l1 = L1 * r, l2 = L2 * r, th = Math.atan2(lx, ly), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a1 = th + bend * al;
    const ex = Math.sin(a1) * l1, ey = Math.cos(a1) * l1; return [a1 * 180 / Math.PI, Math.atan2(lx - ex, ly - ey) * 180 / Math.PI, 0, r];
  }
  function arm(sx, sy, side, a, col, edge, skin, extra) {
    const p = armPts(sx, sy, side, a[0], a[1], 86 * (a[3] || 1), 84 * (a[3] || 1)); const d = sleevePath(sx, sy, p);
    let h = `<path d="${d}" stroke="${edge}" stroke-width="50" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="44" fill="none" stroke-linecap="round"/>`;
    const hand = `<circle cx="${p.wx.toFixed(1)}" cy="${p.wy.toFixed(1)}" r="24" fill="${skin}"/>`;
    // thumb (a[2] = thumb up amount 0..1)
    const th = a[2] || 0; const thumb = th > .02 ? `<rect x="${(p.wx - 9).toFixed(1)}" y="${(p.wy - 18 - 34 * th).toFixed(1)}" width="18" height="${(40 * th).toFixed(1)}" rx="9" fill="${skin}"/>` : '';
    return { sleeve: h, hand: hand + thumb + (extra ? extra(p) : ''), p };
  }
  // generic mouth: centre (cx,cy), width w, smile s (-1..1), open o (0..1)
  function mouth(cx, cy, w, s, o, col = C.mouth) {
    const hw = w / 2, cyC = cy - s * 10, up = cy + (s < 0 ? s * 28 : s * 2) - o * 6, lo = cy + (s < 0 ? s * 28 * (1 - Math.min(1, o * 3)) : s * 30) + o * 52; // open frown: corners down, upper lip arched
    if (o < .06) return `<path d="M${cx - hw} ${cyC} Q${cx} ${cy + s * 30} ${cx + hw} ${cyC}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    const teeth = s > .3 ? `<path d="M${cx - hw * .82} ${cyC + 2} Q${cx} ${up + 12 * s + 4} ${cx + hw * .82} ${cyC + 2} Q${cx} ${up + 4} ${cx - hw * .82} ${cyC + 2}Z" fill="#fff"/>` : '';
    const tongue = o > .35 && lo - cyC > 16 ? `<ellipse cx="${cx}" cy="${(lo + cyC) / 2 + (lo - cyC) * .22}" rx="${hw * .45}" ry="${(lo - cyC) * .16}" fill="#C9575A"/>` : '';
    return `<path d="M${cx - hw} ${cyC} Q${cx} ${up} ${cx + hw} ${cyC} Q${cx} ${lo} ${cx - hw} ${cyC}Z" fill="${col}"/>${teeth}${tongue}`;
  }
  // ---------- expressions (face param sets) ----------
  const EX = {
    neutral: { by: 0, bt: 0, ew: 0, eh: 0, s: .35, o: 0, mw: .9, sw: 0 },
    happy: { by: -4, bt: 0, ew: 0, eh: 1, s: 1, o: .15, mw: 1, sw: 0 },
    excited: { by: -14, bt: 0, ew: 1, eh: 0, s: 1, o: .45, mw: 1, sw: 0 },
    proud: { by: -6, bt: 0, ew: 0, eh: .85, s: .9, o: 0, mw: 1, sw: 0 },
    shocked: { by: -18, bt: 0, ew: 1, eh: 0, s: -.1, o: .75, mw: .42, sw: 0 },
    jaw: { by: -20, bt: 0, ew: 1.15, eh: 0, s: -.2, o: 1.25, mw: .5, sw: 1 },
    worried: { by: 2, bt: 1, ew: 0, eh: 0, s: -.65, o: 0, mw: .78, sw: 0 },
    confused: { by: -6, bt: .6, ew: .4, eh: 0, s: -.2, o: .1, mw: .7, sw: 0 },
    think: { by: -2, bt: .35, ew: 0, eh: 0, s: .1, o: 0, mw: .7, sw: 0 },
    smirk: { by: -4, bt: 0, ew: 0, eh: 0, s: .7, o: 0, mw: .9, sw: 0, sk: 1 },
    explain: { by: -10, bt: 0, ew: 0, eh: 0, s: .8, o: .2, mw: 1, sw: 0, sk: 0 },
    deadpan: { by: 4, bt: 0, ew: 0, eh: 0, s: 0, o: 0, mw: .6, sw: 0, sk: .4, lid: .55 },
    hopeful: { by: -16, bt: .5, ew: 1.1, eh: 0, s: .5, o: 0, mw: .5, sw: 0 },
    love: { by: -8, bt: 0, ew: 0, eh: 1, s: 1, o: .05, mw: .8, sw: 0 },
    pop: { by: -24, bt: 0, ew: 1.3, eh: 0, s: -.3, o: 1.5, mw: .85, sw: 1, pop: 1 },
  };
  const ex = (name, over) => Object.assign({ sk: 0 }, EX[name], over || {});

  // ---------- MARZOUQ (approved sheet) ----------
  const BODY_LEGS = (lg) => {
    const l = lg || 0;
    return `<g transform="rotate(${(l * 14).toFixed(1)} 194 565)"><rect x="168" y="560" width="52" height="150" rx="20" fill="#2E2C47"/><ellipse cx="190" cy="712" rx="44" ry="18" fill="#1B1A2E"/></g>
    <g transform="rotate(${(-l * 14).toFixed(1)} 266 565)"><rect x="240" y="560" width="52" height="150" rx="20" fill="#2E2C47"/><ellipse cx="270" cy="712" rx="44" ry="18" fill="#1B1A2E"/></g>`;
  };
  const M_TORSO = (droop) => `
   <path d="M130 380 Q230 340 330 380 L350 590 Q230 615 110 590 Z" fill="#FFFFFF" stroke="#E4E3E8" stroke-width="3"/>
   <g transform="translate(0 ${(droop * 14).toFixed(1)})"><path d="M160 420 Q230 405 300 420 L318 600 Q230 622 142 600 Z" fill="#FFD23F"/>
   <g transform="translate(205 470) scale(.5)"><path fill="#1B1A2E" d="M28 10H72A20 20 0 0 1 92 30V58A20 20 0 0 1 72 78H62L44 94V78H28A20 20 0 0 1 8 58V30A20 20 0 0 1 28 10Z"/><rect fill="#FFD23F" x="27" y="48" width="12" height="16" rx="3"/><rect fill="#FFD23F" x="44" y="37" width="12" height="27" rx="3"/><rect fill="#FFD23F" x="61" y="25" width="12" height="39" rx="3"/></g></g>
   <path d="M170 ${420 + droop * 14} L186 372 M290 ${420 + droop * 14} L274 372" stroke="#E0B52A" stroke-width="10" stroke-linecap="round"/>
   <rect x="205" y="330" width="50" height="50" rx="16" fill="#B9825A"/>`;
  function mzFace(f, look, blink, turn, talk) {
    const tx = turn * 14; const lx = look[0] * 7, ly = look[1] * 6; let s = '';
    // brows
    const bw = (x0, x1, flip) => {
      const yIn = 146 + f.by - f.bt * 10, yOut = 146 + f.by + f.bt * 6, yc = 130 + f.by + f.bt * 12;
      return flip ? `M${x0} ${yIn} Q${(x0 + x1) / 2} ${yc} ${x1} ${yOut}` : `M${x0} ${yOut} Q${(x0 + x1) / 2} ${yc} ${x1} ${yIn}`;
    };
    s += `<path d="${bw(168 + tx, 212 + tx, false)}" stroke="#2B211C" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${bw(248 + tx, 292 + tx, true)}" stroke="#2B211C" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    // eyes: dot/wide group (fades out as happy-arc fades in)
    const b = clamp(blink), sy = 1 - b * .92;
    const pop = f.pop || 0;
    const eyeG = (cx) => {
      const wr = 22 * clamp(f.ew, 0, 1.3), pr = lerp(12, 10, clamp(f.ew)) * (1 - pop * .25);
      return `<g transform="translate(${cx} 184) scale(${(1 + pop * .75).toFixed(3)} ${(sy * (1 + pop * .9)).toFixed(3)}) translate(${-cx} -184)">${wr > 1 ? `<circle cx="${cx}" cy="182" r="${wr.toFixed(1)}" fill="#fff"/>` : ''}<ellipse cx="${(cx + lx * (.4 + f.ew * .6)).toFixed(1)}" cy="${(185 + ly).toFixed(1)}" rx="${pr}" ry="${(pr * lerp(1.25, 1, clamp(f.ew))).toFixed(1)}" fill="#1B1A2E"/><circle cx="${(cx + lx * .6 + 3).toFixed(1)}" cy="${(180 + ly).toFixed(1)}" r="3" fill="#fff" opacity=".8"/></g>`;
    };
    if (f.eh < .98) s += `<g opacity="${(1 - f.eh).toFixed(2)}">${eyeG(190 + tx)}${eyeG(270 + tx)}</g>`;
    if (f.eh > .02) s += `<g opacity="${f.eh.toFixed(2)}"><path d="M${172 + tx} 188 Q${190 + tx} 170 ${208 + tx} 188" stroke="#1B1A2E" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${252 + tx} 188 Q${270 + tx} 170 ${288 + tx} 188" stroke="#1B1A2E" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
    // nose
    s += `<path d="M${230 + tx * 1.3} 205 Q${218 + tx * 1.3} 245 ${226 + tx * 1.3} 258 Q${236 + tx * 1.3} 262 ${244 + tx * 1.3} 255" stroke="#9E6B45" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    // mouth (talk adds opening)
    const o = clamp(f.o + talk * .62, 0, 1.4), w = 88 * f.mw * (1 - talk * .12);
    s += mouth(230 + tx, 276, w, f.s * (1 - talk * .25), o);
    if (f.sw > .02) s += `<g opacity="${clamp(f.sw).toFixed(2)}"><path d="M330 ${118 + f.sw * 16} q13 25 0 35 q-13 -10 0 -35Z" fill="#7FC8F8"/><path d="M118 ${140 + f.sw * 22} q10 19 0 27 q-10 -8 0 -27Z" fill="#7FC8F8"/></g>`;
    return s;
  }
  // head: ears, face skin, beard, hair; turn shifts features (fake 3/4)
  function mzHead(turn) {
    const tx = turn * 10;
    return `<ellipse cx="${128 + Math.max(0, turn) * 8}" cy="225" rx="${22 - Math.max(0, turn) * 8}" ry="30" fill="#B9825A"/><ellipse cx="${332 + Math.min(0, turn) * 8}" cy="225" rx="${22 + Math.min(0, turn) * 8}" ry="30" fill="#B9825A"/>
   <path d="M130 170 Q130 70 230 70 Q330 70 330 170 L330 240 Q330 345 230 345 Q130 345 130 240 Z" fill="#C68E63"/>
   <path d="M132 230 Q140 345 ${230 + tx} 350 Q320 345 328 230 Q318 300 ${270 + tx} 310 Q${230 + tx} 300 ${190 + tx} 310 Q142 300 132 230 Z" fill="#2B211C"/>
   <path d="M118 175 Q110 60 230 48 Q352 52 344 178 Q330 120 300 112 Q290 88 250 98 Q222 80 190 98 Q150 96 140 130 Q124 140 118 175 Z" fill="#2B211C"/>
   <path d="M190 98 Q205 70 238 76" stroke="#3D302A" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  }
  // handTop: 'L'|'R' draws that hand over the head (forehead slap, whisper). bturn: 3/4 body turn. pose p: {x, y(feet), k(scale), flip, lean(deg), sq(squash: + = flatter), jump(px), breath(phase), la:[a1,a2,thumb], ra:[...], face:{...}, look:[x,y], blink, turn(-1..1), tilt(deg), talk(0..1), walk(phase or null), droop, prop(svg in box coords, drawn over sleeves), propL/propR: fn(p) drawn at hand}
  function marzouq(p) {
    // bturn (-1..1): 3/4 body turn: torso narrows and shifts, shoulders follow, head shifts a little further
    const bt = p.bturn || 0, sc = 1 - .17 * Math.abs(bt), bx = bt * 16, shx = (x) => 230 + (x - 230) * sc + bx;
    const la = arm(shx(138), 395, -1, p.la || [12, 4], '#FFFFFF', '#E4E3E8', C.skin, p.propL), ra = arm(shx(322), 395, 1, p.ra || [12, 4], '#FFFFFF', '#E4E3E8', C.skin, p.propR);
    const lg = p.walk == null ? 0 : Math.sin(p.walk);
    const head = `<g transform="translate(${(bt * 22).toFixed(1)} 0) rotate(${(p.tilt || 0).toFixed(2)} 230 345)">${mzHead(p.turn || 0)}${mzFace(p.face || EX.happy, p.look || [0, 0], p.blink || 0, p.turn || 0, p.talk || 0)}${p.headTop || ''}</g>`;
    const body = `<g transform="translate(${(230 + bx).toFixed(1)} 0) scale(${sc.toFixed(3)} 1) translate(-230 0)">${BODY_LEGS(lg)}${M_TORSO(p.droop || 0)}</g>`;
    const far = bt > .3 ? 'L' : bt < -.3 ? 'R' : '';
    const inner = `${far === 'L' ? la.sleeve + la.hand : ''}${far === 'R' ? ra.sleeve + ra.hand : ''}${body}${far !== 'L' ? la.sleeve : ''}${far !== 'R' ? ra.sleeve : ''}${p.prop || ''}${far !== 'L' && p.handTop !== 'L' ? la.hand : ''}${far !== 'R' && p.handTop !== 'R' ? ra.hand : ''}${p.propTop || ''}${head}${p.handTop === 'L' ? la.hand : p.handTop === 'R' ? ra.hand : ''}${p.over || ''}`;
    return place(inner, p);
  }
  function place(inner, p) {
    const br = 1 + Math.sin(p.breath || 0) * .012, sq = p.sq || 0, k = p.k || 1;
    const sx = k * (1 + sq * .5) * (p.flip ? -1 : 1), sy = k * (1 - sq) * br;
    return `<g transform="translate(${p.x.toFixed(1)} ${(p.y - (p.jump || 0)).toFixed(1)}) rotate(${(p.lean || 0).toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(-230 -730)">${inner}</g>`;
  }

  // ---------- HASSOUBA «حسّوبة» (Marzouq's smart best friend; v2 design, rigged; same flat style) ----------
  const L_SKIN = '#D9A27B', L_SKIND = '#C48B64', L_HAIR = '#2A1F26', L_GREEN = '#137A52';
  const curls = (pts, r) => pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2] || r}" fill="${L_HAIR}"/>`).join('');
  const L_HAIR_BACK = curls([[120, 150], [112, 200], [108, 255], [112, 310], [120, 365], [150, 405], [190, 420], [270, 420], [310, 405], [340, 365], [348, 310], [352, 255], [348, 200], [340, 150], [150, 100], [200, 76], [260, 76], [310, 100]], 34)
    + `<path d="M120 150 Q230 20 340 150 L350 330 L110 330 Z" fill="${L_HAIR}"/>`;
  const L_FRINGE = curls([[150, 112], [186, 98], [226, 94], [266, 96], [304, 108], [330, 134], [128, 148]], 30)
    + `<path d="M140 130 Q230 90 322 130 Q290 150 260 134 Q226 168 196 134 Q164 160 140 130 Z" fill="${L_HAIR}"/>`;
  const L_LEGS = (lg) => `<g transform="rotate(${(lg * 14).toFixed(1)} 196 565)"><rect x="172" y="540" width="48" height="170" rx="20" fill="#2E2C47"/><ellipse cx="192" cy="712" rx="42" ry="17" fill="#FAFAF7"/><path d="M170 700 Q192 692 214 700" stroke="#D63A3F" stroke-width="5" fill="none" stroke-linecap="round"/></g>
   <g transform="rotate(${(-lg * 14).toFixed(1)} 264 565)"><rect x="240" y="540" width="48" height="170" rx="20" fill="#2E2C47"/><ellipse cx="268" cy="712" rx="42" ry="17" fill="#FAFAF7"/><path d="M246 700 Q268 692 290 700" stroke="#D63A3F" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  const L_TORSO = `<rect x="207" y="330" width="46" height="55" rx="16" fill="${L_SKIND}"/>
   <path d="M148 384 Q230 350 312 384 L330 560 Q230 584 130 560 Z" fill="${L_GREEN}"/>
   <path d="M196 372 Q230 408 264 372" fill="${L_SKIND}"/><path d="M130 560 Q230 584 330 560" stroke="#0E5C3D" stroke-width="6" fill="none"/>
   <rect x="250" y="420" width="44" height="54" rx="6" fill="#0E5C3D"/><rect x="262" y="410" width="6" height="26" rx="3" fill="${C.marker}"/>`;
  const L_HEAD = `<path d="M138 170 Q138 74 230 74 Q322 74 322 170 L322 235 Q322 336 230 338 Q138 336 138 235 Z" fill="${L_SKIN}"/>
   <ellipse cx="190" cy="250" rx="20" ry="11" fill="#E58F7B" opacity=".35"/><ellipse cx="270" cy="250" rx="20" ry="11" fill="#E58F7B" opacity=".35"/>`;
  const CALC = `<g><rect x="-34" y="-52" width="68" height="100" rx="12" fill="${C.ink}"/><rect x="-25" y="-43" width="50" height="22" rx="5" fill="#BFE8CF"/>
   ${[0, 1, 2].map(i => [0, 1, 2].map(j => `<circle cx="${-18 + j * 18}" cy="${-6 + i * 17}" r="5.5" fill="${(i === 2 && j === 2) ? C.marker : '#FAFAF7'}"/>`).join('')).join('')}</g>`;
  const CHALK = (p) => `<rect x="${(p.wx - 5).toFixed(1)}" y="${(p.wy - 46).toFixed(1)}" width="11" height="34" rx="4" fill="#FAFAF7" transform="rotate(20 ${p.wx.toFixed(1)} ${p.wy.toFixed(1)})"/>`;
  function hassoubaFace(f, look, blink, turn, talk) {
    const tx = turn * 14, lx = look[0] * 7, ly = look[1] * 6, b = clamp(blink); let s = '';
    const yIn = 140 + f.by - f.bt * 10, yOut = 142 + f.by + f.bt * 6, yc = 122 + f.by + f.bt * 12, sk = f.sk || 0;
    s += `<path d="M${158 + tx} ${yOut - sk * 6} Q${189 + tx} ${yc - sk * 10} ${220 + tx} ${yIn - sk * 6}" stroke="${L_HAIR}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${244 + tx} ${yIn + sk * 10} Q${273 + tx} ${yc + sk * 14} ${302 + tx} ${yOut + sk * 6}" stroke="${L_HAIR}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    const eye = (cx) => b > .7 ? `<path d="M${cx - 16} 194 Q${cx} 200 ${cx + 16} 194" stroke="${C.ink}" stroke-width="8" fill="none" stroke-linecap="round"/>`
      : `<g transform="translate(${cx} 192) scale(1 ${(1 - b).toFixed(2)}) translate(${-cx} -192)"><ellipse cx="${(cx + lx).toFixed(1)}" cy="${(192 + ly).toFixed(1)}" rx="10" ry="${10 + clamp(f.ew) * 3}" fill="${C.ink}"/><circle cx="${(cx + lx + 4).toFixed(1)}" cy="${(188 + ly).toFixed(1)}" r="3.4" fill="#fff"/></g>`;
    s += eye(190 + tx) + eye(270 + tx);
    const lid = clamp(f.lid || 0); if (lid > .02) for (const cx of [190 + tx, 270 + tx]) s += `<path d="M${cx - 20} ${178} H${cx + 20} V${(178 + 26 * lid).toFixed(1)} Q${cx} ${(184 + 26 * lid).toFixed(1)} ${cx - 20} ${(178 + 26 * lid).toFixed(1)}Z" fill="${L_SKIN}"/><path d="M${cx - 18} ${(178 + 26 * lid).toFixed(1)} Q${cx} ${(184 + 26 * lid).toFixed(1)} ${cx + 18} ${(178 + 26 * lid).toFixed(1)}" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${230 + tx * 1.3} 210 Q${220 + tx * 1.3} 240 ${227 + tx * 1.3} 252 Q${235 + tx * 1.3} 256 ${242 + tx * 1.3} 250" stroke="#B07850" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const o = clamp(f.o + talk * .55, 0, 1.2);
    // smirk = mouth shifted to one side and rotated
    s += `<g transform="rotate(${(-sk * 9).toFixed(1)} ${232 + tx} 280) translate(${(sk * 8 + tx).toFixed(1)} 0)">${mouth(232, 280, 74 * f.mw, f.s, o)}</g>`;
    // glasses on top
    s += `<g transform="translate(${tx * .9} 0)"><circle cx="190" cy="190" r="36" fill="#fff" fill-opacity=".22" stroke="${C.ink}" stroke-width="8"/><circle cx="270" cy="190" r="36" fill="#fff" fill-opacity=".22" stroke="${C.ink}" stroke-width="8"/>
     <path d="M226 188 Q230 182 234 188" stroke="${C.ink}" stroke-width="8" fill="none"/><path d="M154 186 L136 178 M306 186 L324 178" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
     <path d="M170 170 L182 160 M250 170 L262 160" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>`;
    return s;
  }
  // pose like marzouq; plus calc: 'L'|'R'|null (calculator in that hand), chalk: 'L'|'R'|null
  function hassouba(p) {
    const pr = (side) => p.calc === side ? (q) => `<g transform="translate(${q.wx.toFixed(1)} ${(q.wy - 40).toFixed(1)}) rotate(${side === 'L' ? 8 : -8})">${CALC}</g><circle cx="${q.wx.toFixed(1)}" cy="${q.wy.toFixed(1)}" r="24" fill="${L_SKIN}"/>` : p.chalk === side ? CHALK : null;
    const la = arm(150, 398, -1, p.la || [10, 4], L_GREEN, '#0E5C3D', L_SKIN, pr('L')), ra = arm(310, 398, 1, p.ra || [10, 4], L_GREEN, '#0E5C3D', L_SKIN, pr('R'));
    const lg = p.walk == null ? 0 : Math.sin(p.walk);
    const head = `<g transform="rotate(${(p.tilt || 0).toFixed(2)} 230 340)">${L_HEAD}${L_FRINGE}${hassoubaFace(p.face || EX.smirk, p.look || [0, 0], p.blink || 0, p.turn || 0, p.talk || 0)}</g>`;
    // hair back must be behind the body: draw a copy of the back hair first
    const inner = `<g transform="rotate(${(p.tilt || 0).toFixed(2)} 230 340)">${L_HAIR_BACK}</g>${L_LEGS(lg)}${L_TORSO}${la.sleeve}${ra.sleeve}${la.hand}${ra.hand}${head}`;
    return place(inner, p);
  }

  // ---------- UMM MARZOUQ «أم مرزوق»: natural proportions (head like Hassouba's), warm smile, bun with a grey streak, cardigan, gold bangles ----------
  // p: pose like marzouq (x,y,k,la,ra,face,blink,talk,look,tilt,lean,breath,walk) + prop/propTop (svg in box coords) + bag (handbag on the screen-left arm)
  function mother(p) {
    const rb = p.robe, ag = p.angry || 0, DR = rb ? '#F4F1E8' : '#B4505E', DRD = '#8C3B47', CG = rb ? '#33314D' : '#EAD7B5', CGD = rb ? '#1F1D33' : '#D2BC95', S = '#C68E63', H = '#3A2A24', f = p.face || EX.happy, b = clamp(p.blink || 0), lk = p.look || [0, 0];
    const la = arm(162, 408, -1, p.la || [14, 6], CG, CGD, S), ra = arm(298, 408, 1, p.ra || [14, 6], CG, CGD, S);
    const bang = (q) => `<ellipse cx="${q.wx.toFixed(1)}" cy="${(q.wy - 16).toFixed(1)}" rx="20" ry="7" fill="none" stroke="#F5B400" stroke-width="5"/><ellipse cx="${q.wx.toFixed(1)}" cy="${(q.wy - 24).toFixed(1)}" rx="19" ry="6" fill="none" stroke="#FFC72C" stroke-width="4"/>`;
    const lg = p.walk == null ? 0 : Math.sin(p.walk);
    const legs = `<g transform="rotate(${(lg * 10).toFixed(1)} 200 600)"><rect x="182" y="600" width="38" height="110" rx="16" fill="${S}"/><ellipse cx="196" cy="714" rx="34" ry="14" fill="#5A2A30"/></g><g transform="rotate(${(-lg * 10).toFixed(1)} 260 600)"><rect x="240" y="600" width="38" height="110" rx="16" fill="${S}"/><ellipse cx="264" cy="714" rx="34" ry="14" fill="#5A2A30"/></g>`;
    const dress = `<path d="M160 392 Q230 362 300 392 L338 662 Q230 690 122 662 Z" fill="${DR}"/>${[[180, 470], [250, 455], [205, 560], [280, 545], [165, 625], [235, 640], [300, 615]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="9" fill="#F3C1B8"/><circle r="4" fill="#E8B04B"/></g>`).join('')}
      <path d="M160 392 Q186 380 206 384 L196 664 Q150 664 122 656 Z" fill="${CG}"/><path d="M300 392 Q274 380 254 384 L264 664 Q310 664 338 656 Z" fill="${CG}"/><path d="M206 384 L196 664 M254 384 L264 664" stroke="${CGD}" stroke-width="5"/>
      ${[440, 500, 560].map(y => `<circle cx="${(200 - (y - 400) * .014).toFixed(1)}" cy="${y}" r="5" fill="${CGD}"/>`).join('')}`;
    const neck = `<rect x="208" y="318" width="44" height="66" rx="16" fill="#B9825A"/>`;
    const hairBack = `<circle cx="230" cy="92" r="40" fill="${H}"/><path d="M214 66 Q232 58 246 70" stroke="#B9AFA8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M146 226 Q136 110 230 104 Q324 110 314 226 L318 290 Q300 236 300 200 L160 200 Q160 236 142 290Z" fill="${H}"/>`;
    const headSk = `<path d="M150 196 Q150 112 230 112 Q310 112 310 196 L310 244 Q310 330 230 334 Q150 330 150 244 Z" fill="${S}"/>`;
    const fringe = `<path d="M148 214 Q140 118 230 112 Q320 118 312 214 Q300 160 268 148 Q236 168 204 146 Q166 158 148 214Z" fill="${H}"/><path d="M190 140 Q212 126 240 132" stroke="#B9AFA8" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const tx = (p.turn || 0) * 12, lx = lk[0] * 6, ly = lk[1] * 5;
    const eye = (cx) => f.eh > .5 || b > .7 ? `<path d="M${cx - 15} 214 Q${cx} 200 ${cx + 15} 214" stroke="${C.ink}" stroke-width="7" fill="none" stroke-linecap="round"/>` : `<g transform="translate(${cx} 210) scale(1 ${(1 - b).toFixed(2)}) translate(${-cx} -210)"><ellipse cx="${(cx + lx).toFixed(1)}" cy="${(210 + ly).toFixed(1)}" rx="10" ry="12" fill="${C.ink}"/><circle cx="${(cx + lx + 4).toFixed(1)}" cy="${(206 + ly).toFixed(1)}" r="3.4" fill="#fff"/></g>`;
    const face = `<path d="M${172 + tx} ${184 + f.by - ag * 10} Q${192 + tx} ${174 + f.by + ag * 4} ${212 + tx} ${182 + f.by + ag * 12} M${248 + tx} ${182 + f.by + ag * 12} Q${268 + tx} ${174 + f.by + ag * 4} ${288 + tx} ${184 + f.by - ag * 10}" stroke="#5A3A2A" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${eye(192 + tx)}${eye(268 + tx)}<path d="M${175 + tx} 222 q-6 6 -4 12 M${285 + tx} 222 q6 6 4 12" stroke="#A8724C" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="${186 + tx}" cy="250" rx="18" ry="10" fill="#E58F7B" opacity=".45"/><ellipse cx="${274 + tx}" cy="250" rx="18" ry="10" fill="#E58F7B" opacity=".45"/>
      <path d="M${230 + tx * 1.3} 222 Q${222 + tx * 1.3} 246 ${228 + tx * 1.3} 256 Q${236 + tx * 1.3} 259 ${242 + tx * 1.3} 253" stroke="#9E6B45" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${mouth(230 + tx, 282, 62 * (f.mw || 1), f.s, clamp(f.o + (p.talk || 0) * .5, 0, 1))}
      <circle cx="150" cy="252" r="7" fill="#F5B400"/><circle cx="310" cy="252" r="7" fill="#F5B400"/>`;
    // the judge's white curly wig (her bun still sticks out on top) and lace collar
    const wc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#F4F1E8" stroke="#D3CDBD" stroke-width="4"/><path d="M${x - r * .4} ${y} q${r * .4} ${-r * .5} ${r * .8} 0" stroke="#D3CDBD" stroke-width="4" fill="none"/>`;
    const wig = [[144, 330, 21], [316, 330, 21], [140, 292, 23], [320, 292, 23], [140, 250, 23], [320, 250, 23], [146, 206, 24], [314, 206, 24], [158, 164, 25], [302, 164, 25], [184, 134, 25], [276, 134, 25], [230, 122, 28]].map(q => wc(...q)).join('');
    const jabot = `<path d="M206 372 L254 372 L272 474 L250 462 L230 484 L210 462 L188 474Z" fill="#FFFFFF" stroke="#D3CDBD" stroke-width="4"/><path d="M230 384 V470 M214 384 L204 456 M246 384 L256 456" stroke="#D3CDBD" stroke-width="3"/>`;
    const bag = p.bag ? (q) => `<path d="M${(q.wx - 26).toFixed(1)} ${(q.wy + 6).toFixed(1)} Q${q.wx.toFixed(1)} ${(q.wy - 30).toFixed(1)} ${(q.wx + 26).toFixed(1)} ${(q.wy + 6).toFixed(1)}" stroke="#5A2A30" stroke-width="7" fill="none"/><rect x="${(q.wx - 46).toFixed(1)}" y="${(q.wy + 4).toFixed(1)}" width="92" height="74" rx="14" fill="#7A3A2A"/><rect x="${(q.wx - 10).toFixed(1)}" y="${(q.wy + 20).toFixed(1)}" width="20" height="12" rx="3" fill="#E8B04B"/>` : '';
    const head = `<g transform="rotate(${(p.tilt || 0).toFixed(2)} 230 330)">${hairBack}${headSk}${fringe}${p.wig ? wig : ''}${face}</g>`;
    const inner = `${legs}${dress}${neck}${rb ? jabot : ''}${la.sleeve}${ra.sleeve}${p.prop || ''}${la.hand}${bang(la.p)}${bag ? bag(la.p) : ''}${p.propR ? p.propR(ra.p) : ''}${ra.hand}${bang(ra.p)}${p.propTop || ''}${head}`;
    return { svg: place(inner, p), la: la.p, ra: ra.p };
  }
  // ---------- ABU SHUKRI «أبو شكري»: the shawarma neighbour (silent sight gag for now): paper cook hat, big moustache, belly ----------
  // p: pose (x,y,k,laugh 0..1, shake, ra/la, shawarma: bool)
  function abuShukri(p) {
    const S = '#D9A27B', W = '#FAFAF7', lgh = clamp(p.laugh || 0), h = p.shake || 0;
    const la = arm(132, 420, -1, p.la || [14, 6], W, '#E4E3E8', S), ra = arm(328, 420, 1, p.ra || [14, 6], W, '#E4E3E8', S, p.shawarma ? (q) => `<g transform="translate(${q.wx.toFixed(1)} ${(q.wy - 40).toFixed(1)}) rotate(-20)"><path d="M-22 -60 L22 -60 L18 40 L-18 40Z" fill="#E8C27A"/><path d="M-22 -60 Q0 -80 22 -60" fill="#8A4520"/><path d="M-18 0 L18 0 L18 40 L-18 40Z" fill="#FAFAF7"/><circle cy="18" r="22" fill="${S}"/></g>` : null);
    const inner = `<path d="M110 420 Q230 360 350 420 L372 640 Q230 690 88 640 Z" fill="${W}"/><path d="M120 560 Q230 600 340 560 L352 650 Q230 690 108 650Z" fill="#F0E6D6"/><rect x="200" y="330" width="60" height="70" rx="18" fill="#C48B64"/>
      <rect x="172" y="640" width="48" height="74" rx="14" fill="#1F1D33"/><rect x="240" y="640" width="48" height="74" rx="14" fill="#1F1D33"/><ellipse cx="190" cy="717" rx="42" ry="15" fill="${C.ink}"/><ellipse cx="270" cy="717" rx="42" ry="15" fill="${C.ink}"/><path d="M150 600 L310 600 L316 682 L144 682Z" fill="#2E2C47"/>
      ${la.sleeve}${ra.sleeve}${la.hand}${ra.hand}
      <g transform="translate(${(Math.sin(h * 40) * 4).toFixed(1)} ${(Math.abs(Math.sin(h * 40)) * -6).toFixed(1)}) rotate(${(lgh * -6).toFixed(1)} 230 330)">
      <path d="M128 200 Q128 96 230 96 Q332 96 332 200 L332 240 Q332 352 230 352 Q128 352 128 240 Z" fill="${S}"/><ellipse cx="128" cy="226" rx="20" ry="28" fill="#C48B64"/><ellipse cx="332" cy="226" rx="20" ry="28" fill="#C48B64"/>
      <path d="M132 200 Q132 140 150 128 L150 196Z M328 200 Q328 140 310 128 L310 196Z" fill="#2B211C"/>
      <path d="M140 120 L320 120 L310 40 Q290 10 260 30 Q230 0 200 30 Q170 10 150 40Z" fill="${W}" stroke="#E4E3E8" stroke-width="4"/><rect x="136" y="106" width="188" height="26" rx="8" fill="${W}" stroke="#E4E3E8" stroke-width="4"/>
      <path d="M166 170 Q190 158 212 168 M248 168 Q270 158 294 170" stroke="#2B211C" stroke-width="11" fill="none" stroke-linecap="round"/>
      ${lgh > .4 ? `<path d="M170 200 Q190 186 210 200 M250 200 Q270 186 290 200" stroke="${C.ink}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M160 214 q-8 10 -2 18 M300 214 q8 10 2 18" stroke="#7FC8F8" stroke-width="6" fill="none" stroke-linecap="round"/>` : `<circle cx="190" cy="200" r="10" fill="${C.ink}"/><circle cx="270" cy="200" r="10" fill="${C.ink}"/>`}
      <ellipse cx="230" cy="236" rx="22" ry="18" fill="#C48B64"/>
      ${mouth(230, 286, 90, 1, .3 + lgh * 1.0)}
      <path d="M160 262 Q196 236 230 254 Q264 236 300 262 Q296 280 268 272 Q246 264 230 270 Q214 264 192 272 Q164 280 160 262Z" fill="#2B211C"/></g>`;
    return place(inner, p);
  }

  // ---------- ABU EL-IJAR «أبو الإيجار»: the landlord (recurring): grey suit, tie, thin moustache, slick hair, big key ring ----------
  // p: pose like the others (x,y,k,la,ra,walk,breath,tilt,jump) + grin 0..1, keys: 'L'|'R'|null, propR (svg fn at the hand)
  function landlord(p) {
    const S = '#E0AC80', SD = '#C48B64', G = '#5B5F73', GD = '#474A5C', lg = p.walk == null ? 0 : Math.sin(p.walk), b = clamp(p.blink || 0), lx = (p.look || [0, 0])[0] * 6, ly = (p.look || [0, 0])[1] * 5;
    const keys = (q) => `<g transform="translate(${q.wx.toFixed(1)} ${(q.wy + 8).toFixed(1)}) rotate(${(Math.sin((p.breath || 0) * 4) * 14).toFixed(1)})"><circle cy="26" r="22" fill="none" stroke="#C9A35B" stroke-width="7"/>${[-32, 0, 32].map(a => `<g transform="translate(0 44) rotate(${a})"><rect x="-5" width="10" height="48" rx="4" fill="#C9A35B"/><rect x="-5" y="32" width="19" height="9" fill="#C9A35B"/><circle r="11" fill="#C9A35B"/></g>`).join('')}</g>`;
    const la = arm(140, 402, -1, p.la || [12, 4], G, GD, S, p.keys === 'L' ? keys : null), ra = arm(320, 402, 1, p.ra || [12, 4], G, GD, S, p.keys === 'R' ? keys : p.propR);
    const leg = (x, r) => `<g transform="rotate(${(r * 12).toFixed(1)} ${x} 580)"><rect x="${x - 24}" y="570" width="48" height="144" rx="16" fill="${GD}"/><ellipse cx="${x}" cy="716" rx="42" ry="15" fill="${C.ink}"/></g>`;
    const eye = (cx) => b > .7 ? `<path d="M${cx - 15} 204 H${cx + 15}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>` : `<circle cx="${cx + lx}" cy="${204 + ly}" r="10" fill="${C.ink}"/><path d="M${cx - 20} 190 H${cx + 20}" stroke="${SD}" stroke-width="8" stroke-linecap="round"/>`;
    const inner = `${leg(196, lg)}${leg(264, -lg)}<path d="M134 398 Q230 362 326 398 L338 612 Q230 636 122 612Z" fill="${G}"/><path d="M196 384 L230 500 L264 384Z" fill="#FAFAF7"/><path d="M220 396 H240 L248 470 L230 494 L212 470Z" fill="${C.drop}"/><path d="M196 382 L230 504 L176 440Z M264 382 L230 504 L284 440Z" fill="${GD}"/><circle cx="230" cy="540" r="7" fill="${C.ink}"/><circle cx="230" cy="576" r="7" fill="${C.ink}"/><rect x="206" y="322" width="48" height="64" rx="16" fill="${SD}"/>
      ${la.sleeve}${ra.sleeve}${la.hand}${ra.hand}<g transform="rotate(${(p.tilt || 0).toFixed(2)} 230 340)"><ellipse cx="142" cy="216" rx="17" ry="25" fill="${SD}"/><ellipse cx="318" cy="216" rx="17" ry="25" fill="${SD}"/><path d="M146 190 Q146 96 230 96 Q314 96 314 190 L314 246 Q308 338 230 342 Q152 338 146 246Z" fill="${S}"/>
      <path d="M142 196 Q134 84 236 80 Q332 84 318 196 Q308 142 262 134 Q196 128 160 150 Q148 168 142 196Z" fill="#4A4A55"/><path d="M176 112 Q230 92 286 116" stroke="#7A7A88" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${eye(194)}${eye(266)}<path d="M168 168 L212 178 M292 168 L248 178" stroke="#33333D" stroke-width="10" stroke-linecap="round"/><path d="M230 206 Q250 240 226 244" stroke="${SD}" stroke-width="7" fill="none" stroke-linecap="round"/>${mouth(230, 284, 70, .9, .1 + .4 * clamp(p.grin == null ? .5 : p.grin))}<path d="M184 268 Q206 252 230 262 Q254 252 276 268" stroke="#33333D" stroke-width="9" fill="none" stroke-linecap="round"/></g>`;
    return place(inner, p);
  }

  // ---------- extras: customers, gold bundle, sparkles, cups ----------
  const SK = ['#8D5A3B', '#C68E63', '#E0AC80', '#A86F4C'], CL = ['#3E7CB1', '#D9794B', '#6C5B9E', '#2E8B6E', '#B23A48'], HR = ['#2B211C', '#4A3A30', '#1B1A2E', '#6B5A50'];
  function person(i, p) {
    const sk = SK[i % 4], cl = CL[i % 5], hr = HR[(i + 1) % 4], lg = p.walk == null ? 0 : Math.sin(p.walk);
    const la = arm(160, 400, -1, p.la || [8, 4], cl, cl, sk), ra = arm(300, 400, 1, p.ra || [8, 4], cl, cl, sk);
    const hair = i % 3 === 0 ? `<path d="M150 170 Q150 80 230 80 Q310 80 310 170 Q290 120 230 120 Q170 120 150 170Z" fill="${hr}"/>`
      : i % 3 === 1 ? `<path d="M140 220 Q130 70 230 70 Q330 70 320 220 L320 330 Q300 260 300 170 Q230 140 160 170 Q160 260 140 330Z" fill="${hr}"/>`
        : `<path d="M150 150 Q160 70 230 70 Q300 70 310 150 L150 150Z" fill="${CL[(i + 2) % 5]}"/><rect x="140" y="140" width="180" height="16" rx="8" fill="${CL[(i + 2) % 5]}"/>`;
    const face = `<circle cx="200" cy="200" r="8" fill="#1B1A2E"/><circle cx="260" cy="200" r="8" fill="#1B1A2E"/>${mouth(230, 262, 50, p.smile == null ? .8 : p.smile, p.talk || 0)}`;
    const inner = `<g transform="rotate(${(lg * 14).toFixed(1)} 196 560)"><rect x="174" y="540" width="46" height="170" rx="20" fill="#34324F"/><ellipse cx="192" cy="712" rx="40" ry="16" fill="#1B1A2E"/></g><g transform="rotate(${(-lg * 14).toFixed(1)} 264 560)"><rect x="240" y="540" width="46" height="170" rx="20" fill="#34324F"/><ellipse cx="268" cy="712" rx="40" ry="16" fill="#1B1A2E"/></g>
     <path d="M150 390 Q230 360 310 390 L320 570 Q230 590 140 570Z" fill="${cl}"/><rect x="208" y="320" width="44" height="60" rx="16" fill="${sk}"/>
     ${la.sleeve}${ra.sleeve}${la.hand}${ra.hand}<path d="M150 180 Q150 90 230 90 Q310 90 310 180 L310 230 Q310 330 230 330 Q150 330 150 230Z" fill="${sk}"/>${hair}${face}${p.propTop || ''}`;
    return place(inner, p);
  }
  function gold(k = 1, shine = 0) {
    const g = (cx, cy, rx, ry, c, hi, w) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="${w}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${hi}" stroke-width="3" stroke-dasharray="26 140" stroke-dashoffset="${(-shine * 160).toFixed(1)}"/>`;
    return `<g transform="scale(${k})"><path d="M-70 26 Q-78 -24 -34 -38 L34 -38 Q78 -24 70 26 Q44 54 0 54 Q-44 54 -70 26 Z" fill="#F3E3C3"/>
     <path d="M-70 26 Q-44 54 0 54 Q44 54 70 26" stroke="#D8C089" stroke-width="5" fill="none"/>
     <path d="M-40 -30 Q-58 -70 -74 -58 Q-66 -40 -40 -30Z M40 -30 Q58 -72 76 -60 Q66 -40 40 -30Z" fill="#E7D2A4"/>
     <path d="M-50 -6 Q0 14 50 -6" stroke="#E2C98F" stroke-width="3" fill="none" stroke-dasharray="6 8"/>
     ${g(-30, -36, 36, 16, '#F5B400', '#FFF1A8', 12)}${g(30, -42, 38, 17, '#FFC72C', '#FFF6C2', 12)}${g(0, -28, 32, 14, '#E8A500', '#FFE27A', 11)}
     <circle cx="-2" cy="-48" r="9" fill="#FFC72C" stroke="#E8A500" stroke-width="3"/></g>`;
  }
  const sparkle = (x, y, s, a = 1, col = '#FFF6C2') => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})" opacity="${a.toFixed(2)}" d="M0 -20 Q2 -2 20 0 Q2 2 0 20 Q-2 2 -20 0 Q-2 -2 0 -20Z" fill="${col}"/>`;
  // Turkish-coffee cup (fenjan) on saucer + optional steam (t for animation)
  function fenjan(x, y, k = 1, steam = 0, t = 0) {
    let s = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><ellipse cx="0" cy="4" rx="40" ry="10" fill="#E9E6DD"/><ellipse cx="0" cy="1" rx="30" ry="6" fill="#D6D2C6"/>
      <path d="M-22 -36 L22 -36 Q22 -2 0 0 Q-22 -2 -22 -36Z" fill="#FAFAF7"/><path d="M-22 -24 L22 -24" stroke="#137A52" stroke-width="5"/><ellipse cx="0" cy="-36" rx="22" ry="6" fill="#4A2A1A"/>`;
    if (steam > .02) for (let i = 0; i < 3; i++) { const ph = (t * .9 + i / 3) % 1; s += `<path d="M${-10 + i * 10} ${-44 - ph * 60} q-8 -12 0 -24 q8 -12 0 -24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(steam * Math.sin(ph * Math.PI) * .8).toFixed(2)}"/>`; }
    return s + `</g>`;
  }
  const api = { C, EX, ex, kf, mix, ease, clamp, lerp, marzouq, hassouba, mother, abuShukri, landlord, ik, person, gold, sparkle, fenjan, mouth, place, armPts };
  if (typeof module !== 'undefined') module.exports = api; else root.RIG = api;
})(typeof window !== 'undefined' ? window : globalThis);
