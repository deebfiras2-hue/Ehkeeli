// Reusable flat-style characters for «قهوة مرزوق» (human version).
// Marzouq is extracted 1:1 from marzouq-sheet.html (same paths, colours, proportions).
// All functions return SVG markup in a 460x760 box (feet at y~730); place with <g transform="translate(x y) scale(s)">.
// Works in the browser (window.CH) and in node (module.exports).
(function (root) {
  const C = { marker: '#FFD23F', ink: '#1B1A2E', paper: '#FAFAF7', rise: '#137A52', drop: '#D63A3F',
    skin: '#C68E63', skinD: '#B9825A', hair: '#2B211C', hairL: '#3D302A', mouth: '#7A2E2E', pants: '#2E2C47', shoe: '#1B1A2E' };
  const stroke = (d, w, c, extra = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" ${extra}/>`;
  const sleeve = (d, col = '#FFFFFF') => `<path d="${d}" stroke="${col}" stroke-width="44" fill="none" stroke-linecap="round"/>`;
  const hand = (x, y, col = C.skin) => `<circle cx="${x}" cy="${y}" r="24" fill="${col}"/>`;

  // ---------- MARZOUQ ----------
  const M_BODY = `
   <rect x="168" y="560" width="52" height="150" rx="20" fill="#2E2C47"/>
   <rect x="240" y="560" width="52" height="150" rx="20" fill="#2E2C47"/>
   <ellipse cx="190" cy="712" rx="44" ry="18" fill="#1B1A2E"/>
   <ellipse cx="270" cy="712" rx="44" ry="18" fill="#1B1A2E"/>
   <path d="M130 380 Q230 340 330 380 L350 590 Q230 615 110 590 Z" fill="#FFFFFF" stroke="#E4E3E8" stroke-width="3"/>
   <path d="M160 420 Q230 405 300 420 L318 600 Q230 622 142 600 Z" fill="#FFD23F"/>
   <path d="M170 420 L186 372 M290 420 L274 372" stroke="#E0B52A" stroke-width="10" stroke-linecap="round"/>
   <g transform="translate(205 470) scale(.5)"><path fill="#1B1A2E" d="M28 10H72A20 20 0 0 1 92 30V58A20 20 0 0 1 72 78H62L44 94V78H28A20 20 0 0 1 8 58V30A20 20 0 0 1 28 10Z"/><rect fill="#FFD23F" x="27" y="48" width="12" height="16" rx="3"/><rect fill="#FFD23F" x="44" y="37" width="12" height="27" rx="3"/><rect fill="#FFD23F" x="61" y="25" width="12" height="39" rx="3"/></g>
   <rect x="205" y="330" width="50" height="50" rx="16" fill="#B9825A"/>`;
  const M_HEAD = `
   <ellipse cx="128" cy="225" rx="22" ry="30" fill="#B9825A"/><ellipse cx="332" cy="225" rx="22" ry="30" fill="#B9825A"/>
   <path d="M130 170 Q130 70 230 70 Q330 70 330 170 L330 240 Q330 345 230 345 Q130 345 130 240 Z" fill="#C68E63"/>
   <path d="M132 230 Q140 345 230 350 Q320 345 328 230 Q318 300 270 310 Q230 300 190 310 Q142 300 132 230 Z" fill="#2B211C"/>
   <path d="M118 175 Q110 60 230 48 Q352 52 344 178 Q330 120 300 112 Q290 88 250 98 Q222 80 190 98 Q150 96 140 130 Q124 140 118 175 Z" fill="#2B211C"/>
   <path d="M190 98 Q205 70 238 76" stroke="#3D302A" stroke-width="8" fill="none" stroke-linecap="round"/>
   <path d="M230 205 Q218 245 226 258 Q236 262 244 255" stroke="#9E6B45" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  // arm presets: {s: sleeve svg, h: hand svg}
  const ARMS = {
    downL: { s: sleeve('M138 395 Q92 470 118 545'), h: hand(118, 552) },
    downR: { s: sleeve('M322 395 Q368 470 342 545'), h: hand(342, 552) },
    waveL: { s: sleeve('M138 395 Q80 330 70 250'), h: hand(68, 240) },
    shockL: { s: sleeve('M138 395 Q100 320 150 245'), h: hand(158, 238) },
    shockR: { s: sleeve('M322 395 Q360 320 310 245'), h: hand(302, 238) },
    thinkR: { s: sleeve('M322 395 Q370 360 300 300'), h: hand(292, 294) },
    // thumbs up (mirror of the happy wave, fist + thumb)
    thumbR: { s: sleeve('M322 395 Q380 330 392 250'), h: hand(392, 240) + `<rect x="383" y="196" width="18" height="40" rx="9" fill="${C.skin}"/>` },
    thumbL: { s: sleeve('M138 395 Q80 330 68 250'), h: hand(68, 240) + `<rect x="59" y="196" width="18" height="40" rx="9" fill="${C.skin}"/>` },
    // holding something in front of the chest
    holdL: { s: sleeve('M138 395 Q104 482 190 528'), h: hand(190, 530) },
    holdR: { s: sleeve('M322 395 Q356 482 270 528'), h: hand(270, 530) },
    // arms thrown up (cheer / jump)
    cheerL: { s: sleeve('M138 395 Q70 330 86 232'), h: hand(86, 222) },
    cheerR: { s: sleeve('M322 395 Q390 330 374 232'), h: hand(374, 222) },
    // arm reaching out to the side (for handing / pointing)
    reachR: { s: sleeve('M322 395 Q400 440 420 500'), h: hand(424, 508) },
    reachL: { s: sleeve('M138 395 Q60 440 40 500'), h: hand(36, 508) },
  };
  const BR = (d) => stroke(d, 11, '#2B211C');
  function marzouqFace(expr, open, blink) {
    const wideEyes = (r = 22) => blink ? stroke('M168 184 Q190 192 212 184', 9, C.ink) + stroke('M248 184 Q270 192 292 184', 9, C.ink)
      : `<circle cx="190" cy="182" r="${r}" fill="#fff"/><circle cx="190" cy="184" r="10" fill="#1B1A2E"/><circle cx="270" cy="182" r="${r}" fill="#fff"/><circle cx="270" cy="184" r="10" fill="#1B1A2E"/>`;
    const smileOpen = `<path d="M182 268 Q230 322 278 268 Z" fill="#7A2E2E"/><path d="M192 270 Q230 285 268 270" fill="#fff"/>`;
    const smileClosed = stroke('M186 272 Q230 306 274 272', 9, C.mouth);
    if (expr === 'happy') return BR('M168 150 Q190 132 212 146') + BR('M248 146 Q270 132 292 150')
      + stroke('M172 188 Q190 170 208 188', 9, C.ink) + stroke('M252 188 Q270 170 288 188', 9, C.ink) + (open ? smileOpen : smileClosed);
    if (expr === 'excited') // wide eyes of «shocked» + big smile of «happy»
      return BR('M166 132 Q190 112 214 128') + BR('M246 128 Q270 112 294 132') + wideEyes() + (open ? smileOpen : `<path d="M186 270 Q230 312 274 270 Z" fill="#7A2E2E"/><path d="M196 272 Q230 286 264 272" fill="#fff"/>`);
    if (expr === 'shocked') return BR('M166 132 Q190 112 214 128') + BR('M246 128 Q270 112 294 132') + wideEyes()
      + (open ? '<ellipse cx="230" cy="282" rx="22" ry="28" fill="#7A2E2E"/>' : '<ellipse cx="230" cy="280" rx="13" ry="12" fill="#7A2E2E"/>')
      + '<path d="M325 120 Q338 145 325 155 Q312 145 325 120 Z" fill="#7FC8F8"/>';
    // worried
    return BR('M168 140 Q190 150 212 136') + BR('M248 136 Q270 150 292 140')
      + (blink ? stroke('M178 190 Q190 196 202 190', 9, C.ink) + stroke('M258 190 Q270 196 282 190', 9, C.ink)
        : '<ellipse cx="190" cy="186" rx="12" ry="15" fill="#1B1A2E"/><ellipse cx="270" cy="186" rx="12" ry="15" fill="#1B1A2E"/>')
      + (open ? '<ellipse cx="230" cy="286" rx="17" ry="13" fill="#7A2E2E"/>' : stroke('M196 290 Q230 270 264 290', 9, C.mouth));
  }
  // o: {expr:'happy|excited|shocked|worried', open:bool, blink:bool, l:'downL'.., r:'downR'.., prop:svg (between sleeves and hands)}
  function marzouq(o = {}) {
    const l = ARMS[o.l || 'downL'], r = ARMS[o.r || 'downR'];
    return `<g class="marzouq">${M_BODY}${l.s}${r.s}${o.prop || ''}${l.h}${r.h}${o.propTop || ''}${M_HEAD}${marzouqFace(o.expr || 'happy', o.open, o.blink)}</g>`;
  }

  // ---------- LULU (same flat style) ----------
  const L_SKIN = '#D9A27B', L_SKIND = '#C48B64', L_HAIR = '#2A1F26', L_GREEN = C.rise;
  function curls(pts, r) { return pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2] || r}" fill="${L_HAIR}"/>`).join(''); }
  const L_HAIR_BACK = curls([[120, 150], [112, 200], [108, 255], [112, 310], [120, 365], [150, 405], [190, 420], [270, 420], [310, 405], [340, 365], [348, 310], [352, 255], [348, 200], [340, 150], [150, 100], [200, 76], [260, 76], [310, 100]], 34)
    + `<path d="M120 150 Q230 20 340 150 L350 330 L110 330 Z" fill="${L_HAIR}"/>`;
  const L_FRINGE = curls([[150, 112], [186, 98], [226, 94], [266, 96], [304, 108], [330, 134], [128, 148]], 30)
    + `<path d="M140 130 Q230 90 322 130 Q290 150 260 134 Q226 168 196 134 Q164 160 140 130 Z" fill="${L_HAIR}"/>`;
  const L_BODY = `
   <rect x="172" y="560" width="48" height="150" rx="20" fill="#2E2C47"/><rect x="240" y="560" width="48" height="150" rx="20" fill="#2E2C47"/>
   <ellipse cx="192" cy="712" rx="42" ry="17" fill="#FAFAF7"/><ellipse cx="268" cy="712" rx="42" ry="17" fill="#FAFAF7"/>
   <path d="M170 700 Q192 692 214 700 M246 700 Q268 692 290 700" stroke="#D63A3F" stroke-width="5" fill="none" stroke-linecap="round"/>
   <rect x="207" y="330" width="46" height="55" rx="16" fill="${L_SKIND}"/>
   <path d="M148 384 Q230 350 312 384 L326 530 Q230 552 134 530 Z" fill="${L_GREEN}"/>
   <path d="M196 372 Q230 408 264 372" fill="${L_SKIND}"/>
   <path d="M134 530 Q230 552 326 530" stroke="#0E5C3D" stroke-width="6" fill="none"/>`;
  const L_HEAD = `<path d="M138 170 Q138 74 230 74 Q322 74 322 170 L322 235 Q322 336 230 338 Q138 336 138 235 Z" fill="${L_SKIN}"/>
   <path d="M230 210 Q220 240 227 252 Q235 256 242 250" stroke="#B07850" stroke-width="6" fill="none" stroke-linecap="round"/>
   <ellipse cx="190" cy="248" rx="20" ry="11" fill="#E58F7B" opacity=".35"/><ellipse cx="270" cy="248" rx="20" ry="11" fill="#E58F7B" opacity=".35"/>`;
  const L_GLASS = `<circle cx="190" cy="190" r="36" fill="#fff" fill-opacity=".28" stroke="${C.ink}" stroke-width="8"/><circle cx="270" cy="190" r="36" fill="#fff" fill-opacity=".28" stroke="${C.ink}" stroke-width="8"/>
   <path d="M226 188 Q230 182 234 188" stroke="${C.ink}" stroke-width="8" fill="none"/><path d="M154 186 L136 178 M306 186 L324 178" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
   <path d="M170 170 L182 160" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/><path d="M250 170 L262 160" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
  const LB = (d) => stroke(d, 10, L_HAIR);
  const CALC = `<g><rect x="-34" y="-52" width="68" height="100" rx="12" fill="${C.ink}"/><rect x="-25" y="-43" width="50" height="22" rx="5" fill="#BFE8CF"/>
   ${[0, 1, 2].map(i => [0, 1, 2].map(j => `<circle cx="${-18 + j * 18}" cy="${-6 + i * 17}" r="5.5" fill="${(i === 2 && j === 2) ? C.marker : '#FAFAF7'}"/>`).join('')).join('')}</g>`;
  const LARMS = {
    hipL: { s: sleeve('M150 398 Q100 456 150 514', L_GREEN), h: hand(146, 526, L_SKIN) },
    pointL: { s: sleeve('M142 398 Q66 380 70 296', L_GREEN), h: hand(70, 284, L_SKIN) + `<rect x="61" y="230" width="18" height="54" rx="9" fill="${L_SKIN}"/>` },
    openL: { s: sleeve('M142 398 Q70 400 72 322', L_GREEN), h: hand(72, 312, L_SKIN) },
    calcR: { s: sleeve('M310 398 Q356 450 312 514', L_GREEN), h: `<g transform="translate(318 470) rotate(-8)">${CALC}</g>` + hand(316, 520, L_SKIN) },
  };
  function luluFace(expr, open, blink) {
    const eyes = blink ? stroke('M174 194 Q190 200 206 194', 8, C.ink) + stroke('M254 194 Q270 200 286 194', 8, C.ink)
      : `<circle cx="192" cy="192" r="10" fill="${C.ink}"/><circle cx="272" cy="192" r="10" fill="${C.ink}"/><circle cx="196" cy="188" r="3.4" fill="#fff"/><circle cx="276" cy="188" r="3.4" fill="#fff"/>`;
    if (expr === 'smirk') return LB('M158 138 Q190 116 220 134') + LB('M246 150 Q272 142 296 152') + eyes
      + (open ? `<path d="M196 278 Q232 316 270 268 Q234 288 196 278 Z" fill="#7A2E2E"/>` : stroke('M194 282 Q236 298 270 268', 9, C.mouth) + stroke('M270 268 L276 262', 8, C.mouth));
    // explaining: brows up, friendly open mouth
    return LB('M160 140 Q190 120 220 138') + LB('M246 138 Q274 120 302 140') + eyes
      + (open ? `<path d="M192 272 Q232 326 272 272 Z" fill="#7A2E2E"/><path d="M202 274 Q232 290 262 274" fill="#fff"/>` : stroke('M196 280 Q232 302 268 280', 9, C.mouth));
  }
  // o: {expr:'smirk|explain', open, blink, l:'hipL|pointL|openL', r:'calcR'}
  function lulu(o = {}) {
    const l = LARMS[o.l || 'hipL'], r = LARMS[o.r || 'calcR'];
    return `<g class="lulu">${L_HAIR_BACK}${L_BODY}${l.s}${r.s}${l.h}${L_HEAD}${L_FRINGE}${L_GLASS}${luluFace(o.expr || 'smirk', o.open, o.blink)}${r.h}</g>`;
  }

  // ---------- MOTHER: warm silhouette + her hand (no face) ----------
  // faces LEFT (towards Marzouq). o: {hx,hy: hand position in 460x760 box}, prop drawn at the hand by the scene
  function mother(o = {}) {
    const hx = o.hx == null ? 90 : o.hx, hy = o.hy == null ? 470 : o.hy, B = '#7A4A38', D = '#5E3727', S = '#C68E63';
    return `<g class="mother">
     <path d="M150 400 Q130 560 110 735 L360 735 Q350 560 330 400 Q240 360 150 400 Z" fill="${B}"/>
     <path d="M200 380 L190 735 M290 380 L300 735" stroke="${D}" stroke-width="6" opacity=".5"/>
     <path d="M246 150 Q180 110 160 190 Q150 215 138 224 Q150 236 160 238 Q158 256 170 268 Q200 268 210 262 Q230 330 240 400 Q330 380 372 440 Q380 300 340 220 Q330 130 246 150 Z" fill="${B}"/>
     <path d="M240 170 Q190 150 172 200 Q168 224 160 238 Q168 258 182 262 Q210 258 226 240 Q252 210 240 170 Z" fill="${D}" opacity=".35"/>
     <path d="M300 396 Q ${(300 + hx) / 2} ${hy - 30} ${hx + 20} ${hy}" stroke="${B}" stroke-width="46" fill="none" stroke-linecap="round"/>
     <circle cx="${hx}" cy="${hy}" r="25" fill="${S}"/></g>`;
  }
  // gold bundle: cream cloth + 3 gold bangles (shiny), origin = centre of the cloth
  function gold(o = {}) {
    const k = o.k == null ? 1 : o.k;
    return `<g transform="scale(${k})"><path d="M-62 30 Q-70 -20 -30 -34 L30 -34 Q70 -20 62 30 Q40 52 0 52 Q-40 52 -62 30 Z" fill="#F3E3C3"/>
     <path d="M-62 30 Q-40 52 0 52 Q40 52 62 30" stroke="#D8C089" stroke-width="5" fill="none"/>
     <path d="M-20 -34 Q0 -58 20 -34 Q0 -42 -20 -34 Z" fill="#E7D2A4"/>
     <ellipse cx="-34" cy="-34" rx="36" ry="17" fill="none" stroke="#F5B400" stroke-width="12"/><ellipse cx="-34" cy="-34" rx="36" ry="17" fill="none" stroke="#FFE27A" stroke-width="3" stroke-dasharray="30 120" transform="rotate(-8 -34 -34)"/>
     <ellipse cx="30" cy="-40" rx="38" ry="18" fill="none" stroke="#FFC72C" stroke-width="12"/><ellipse cx="30" cy="-40" rx="38" ry="18" fill="none" stroke="#FFF1A8" stroke-width="3" stroke-dasharray="34 120"/>
     <ellipse cx="0" cy="-26" rx="32" ry="15" fill="none" stroke="#E8A500" stroke-width="11"/></g>`;
  }
  function sparkle(x, y, s, a = 1) { return `<path transform="translate(${x} ${y}) scale(${s})" opacity="${a}" d="M0 -20 Q2 -2 20 0 Q2 2 0 20 Q-2 2 -20 0 Q-2 -2 0 -20Z" fill="#FFF6C2"/>`; }

  const api = { C, marzouq, lulu, mother, gold, sparkle, ARMS, LARMS };
  if (typeof module !== 'undefined') module.exports = api; else root.CH = api;
})(typeof window !== 'undefined' ? window : globalThis);
