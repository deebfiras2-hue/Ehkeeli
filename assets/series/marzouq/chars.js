/* قهوة مرزوق · character library. Flat 2D vector, brand palette. Works in Node and in the browser.
   Every character is a function (cfg) -> SVG markup, origin = bottom centre (feet), y up = negative.
   cfg: {eyes:'open|blink|wide|happy|dry', brows:'neutral|up|angry|sad|raise1', mouth:'closed|A|O|smile|big|shock|sad|flat|smirk',
         look:[x,y], armL:deg, armR:deg (0 = hanging, 90 = sideways, 180 = straight up), phase: seconds (steam sway)}   */
(function (root) {
  const C = { marker: '#FFD23F', ink: '#1B1A2E', paper: '#FAFAF7', rise: '#137A52', drop: '#D63A3F',
    markerDk: '#E8AE00', markerLt: '#FFE58A', gray: '#D9D8D0' };
  const SW = 7; // outline width

  /* ---------- face parts (shared). s = scale, cx/cy = anchor, gap = eye half distance ---------- */
  function eye(x, y, r, kind, look, lidFlat) {
    const lx = (look && look[0] || 0), ly = (look && look[1] || 0);
    if (kind === 'blink') return `<path d="M${x - r} ${y} Q${x} ${y + r * .55} ${x + r} ${y}" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
    if (kind === 'happy') return `<path d="M${x - r} ${y + r * .35} Q${x} ${y - r * .9} ${x + r} ${y + r * .35}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>`;
    const R = kind === 'wide' ? r * 1.22 : r, pr = kind === 'wide' ? r * .38 : r * .5;
    const px = x + lx * R * .35, py = y + ly * R * .35;
    let s = `<ellipse cx="${x}" cy="${y}" rx="${R}" ry="${R * 1.08}" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`;
    s += `<circle cx="${px}" cy="${py}" r="${pr}" fill="${C.ink}"/><circle cx="${px - pr * .35}" cy="${py - pr * .4}" r="${pr * .3}" fill="#fff"/>`;
    if (kind === 'dry') s += `<path d="M${x - R - 3} ${y - R * .05} H${x + R + 3} V${y - R * 1.3} H${x - R - 3}Z" fill="${lidFlat || C.ink}" clip-path="none" opacity="0"/>` +
      `<path d="M${x - R} ${y - R * .1} A${R} ${R * 1.08} 0 0 1 ${x + R} ${y - R * .1}Z" fill="${lidFlat || C.paper}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
    return s;
  }
  function brow(x, y, w, kind, side, col) {
    // side: -1 = left eye, +1 = right eye (mirrored slants). returns path
    const c = col || C.ink; let d;
    const sx = side; // inner end is toward 0
    const ox = x - sx * w / 2, ix = x + sx * w / 2; // outer end / inner end
    if (kind === 'up') d = `M${ox} ${y + 4} Q${x} ${y - 16} ${ix} ${y + 2}`;
    else if (kind === 'angry') d = `M${ox} ${y - 8} L${ix} ${y + 12}`;
    else if (kind === 'sad') d = `M${ox} ${y + 10} L${ix} ${y - 10}`;
    else if (kind === 'raise1') d = side > 0 ? `M${ox} ${y - 6} Q${x} ${y - 22} ${ix} ${y - 6}` : `M${ox} ${y + 4} L${ix} ${y + 4}`;
    else d = `M${ox} ${y + 2} Q${x} ${y - 8} ${ix} ${y + 2}`;
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
  }
  function mouth(x, y, w, kind) {
    const k = w / 56; // base width 56
    const T = (d) => `<path d="${d}" transform="translate(${x} ${y}) scale(${k})"`;
    const fillM = `fill="${C.ink}" stroke="${C.ink}" stroke-width="${5 / k}" stroke-linejoin="round"/>`;
    const tongue = (d) => T(d) + ` fill="${C.drop}"/>`;
    switch (kind) {
      case 'A': return T('M-24 -6 Q0 -10 24 -6 Q22 30 0 32 Q-22 30 -24 -6Z') + ` ${fillM}` + tongue('M-12 24 Q0 12 12 24 Q0 33 -12 24Z');
      case 'O': return T('M-13 -12 Q0 -17 13 -12 Q19 6 0 20 Q-19 6 -13 -12Z').replace('scale(', 'scale(') + ` ${fillM}`;
      case 'M': return T('M-19 -5 Q0 -10 19 -5 Q16 17 0 18 Q-16 17 -19 -5Z') + ` ${fillM}`;
      case 'big': return T('M-30 -10 Q0 -2 30 -10 Q26 34 0 36 Q-26 34 -30 -10Z') + ` ${fillM}` + tongue('M-14 28 Q0 12 14 28 Q0 38 -14 28Z') + `<path d="M-24 -9 Q0 -3 24 -9 L22 -1 Q0 5 -22 -1Z" transform="translate(${x} ${y}) scale(${k})" fill="#fff"/>`;
      case 'smile': return T('M-24 -4 Q0 22 24 -4') + ` fill="none" stroke="${C.ink}" stroke-width="${7 / k}" stroke-linecap="round"/>`;
      case 'shock': return T('M-16 -16 Q0 -22 16 -16 Q24 12 0 30 Q-24 12 -16 -16Z') + ` ${fillM}`;
      case 'sad': return T('M-20 12 Q0 -8 20 12') + ` fill="none" stroke="${C.ink}" stroke-width="${7 / k}" stroke-linecap="round"/>`;
      case 'flat': return T('M-17 4 H17') + ` fill="none" stroke="${C.ink}" stroke-width="${7 / k}" stroke-linecap="round"/>`;
      case 'smirk': return T('M-18 6 Q4 8 20 -8') + ` fill="none" stroke="${C.ink}" stroke-width="${7 / k}" stroke-linecap="round"/>`;
      default: return T('M-16 0 Q0 9 16 0') + ` fill="none" stroke="${C.ink}" stroke-width="${7 / k}" stroke-linecap="round"/>`; // closed
    }
  }
  function face(cfg, o) { // o: {cx, ey, by, my, gap, r, bw, mw, cheeks, browCol}
    const e = cfg.eyes || 'open', b = cfg.brows || 'neutral', m = cfg.mouth || 'closed';
    let s = '';
    if (o.cheeks) s += `<ellipse cx="${o.cx - o.cheeks}" cy="${o.my - 6}" rx="20" ry="12" fill="${C.drop}" opacity=".28"/><ellipse cx="${o.cx + o.cheeks}" cy="${o.my - 6}" rx="20" ry="12" fill="${C.drop}" opacity=".28"/>`;
    s += eye(o.cx - o.gap, o.ey, o.r, e, cfg.look, o.lid) + eye(o.cx + o.gap, o.ey, o.r, e, cfg.look, o.lid);
    if (!o.noBrows) s += brow(o.cx - o.gap, o.by, o.bw, b, -1, o.browCol) + brow(o.cx + o.gap, o.by, o.bw, b, 1, o.browCol);
    if (!o.noMouth) s += mouth(o.cx, o.my, o.mw, m);
    return s;
  }
  function arm(x, y, deg, side, len, col, glove) { // side +1 = right of the character (screen right), -1 = left
    const a = (deg || 0) * Math.PI / 180, L = len || 80;
    const ex = x + side * Math.sin(a) * L, ey = y + Math.cos(a) * L;
    const mx = x + side * (Math.sin(a) * L * .5 + 10), my = y + Math.cos(a) * L * .5;
    return `<path d="M${x} ${y} Q${mx} ${my} ${ex} ${ey}" fill="none" stroke="${C.ink}" stroke-width="${SW + 9}" stroke-linecap="round"/>` +
      `<path d="M${x} ${y} Q${mx} ${my} ${ex} ${ey}" fill="none" stroke="${col || C.ink}" stroke-width="${SW + 1}" stroke-linecap="round" opacity="${col ? 1 : 0}"/>` +
      `<circle cx="${ex}" cy="${ey}" r="17" fill="${glove || C.paper}" stroke="${C.ink}" stroke-width="6"/>`;
  }
  const shadow = (rx) => `<ellipse cx="0" cy="2" rx="${rx}" ry="14" fill="${C.ink}" opacity=".16"/>`;

  /* ---------------- MARZOUQ ---------------- */
  function marzouq(cfg) {
    cfg = cfg || {}; const ph = cfg.phase || 0;
    const sw = Math.sin(ph * 2.2) * 9, sw2 = Math.sin(ph * 2.2 + 1.6) * 9;
    const steam = `<g fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round" opacity=".28">` +
      `<path d="M-28 -352 C${-52 + sw} -388 ${-4 + sw2} -404 ${-26 + sw} -438"/><path d="M26 -356 C${6 + sw2} -386 ${50 + sw} -406 ${30 + sw2} -440"/></g>`;
    const handle = `<path d="M124 -262 C214 -272 214 -128 108 -120" fill="none" stroke="${C.ink}" stroke-width="40" stroke-linecap="round"/><path d="M124 -262 C214 -272 214 -128 108 -120" fill="none" stroke="${C.marker}" stroke-width="22" stroke-linecap="round"/>`;
    const body = `<path d="M-142 -322 H142 L114 -72 Q106 -22 62 -22 H-62 Q-106 -22 -114 -72Z" fill="${C.marker}" stroke="${C.ink}" stroke-width="${SW + 1}" stroke-linejoin="round"/>` +
      `<path d="M-118 -292 L-98 -86 Q-94 -50 -70 -44" fill="none" stroke="${C.markerLt}" stroke-width="14" stroke-linecap="round" opacity=".9"/>` +
      `<path d="M112 -250 L98 -80 Q92 -34 62 -30 L90 -30 Q110 -34 114 -72Z" fill="${C.markerDk}" opacity=".55"/>`;
    const top = `<ellipse cx="0" cy="-322" rx="142" ry="32" fill="${C.markerLt}" stroke="${C.ink}" stroke-width="${SW + 1}"/>` +
      `<ellipse cx="0" cy="-320" rx="116" ry="21" fill="${C.ink}"/><path d="M-60 -326 Q-20 -334 20 -327" fill="none" stroke="${C.paper}" stroke-width="5" stroke-linecap="round" opacity=".35"/>`;
    const saucer = `<ellipse cx="0" cy="-10" rx="168" ry="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="${SW}"/><ellipse cx="0" cy="-16" rx="100" ry="12" fill="${C.gray}"/>`;
    const f = face(cfg, { cx: 0, ey: -214, by: -268, my: -150, gap: 54, r: 28, bw: 58, mw: 56, cheeks: 94 });
    return `${shadow(185)}${steam}${handle}${saucer}${body}${top}${f}${arm(-126, -170, cfg.armL || 0, -1, 82)}${arm(126, -170, cfg.armR || 0, 1, 82)}`;
  }

  /* ---------------- LULU ---------------- */
  function lulu(cfg) {
    cfg = cfg || {};
    let btn = ''; const cols = [-66, -22, 22, 66];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const hot = c === 3, x = cols[c] - 17, y = -194 + r * 44;
      btn += `<rect x="${x}" y="${y}" width="36" height="30" rx="9" fill="${hot ? C.marker : C.paper}"/><rect x="${x}" y="${y + 22}" width="36" height="8" rx="4" fill="${C.ink}" opacity=".16"/>`;
    }
    const body = `<rect x="-112" y="-392" width="224" height="368" rx="40" fill="${C.ink}" stroke="#34335A" stroke-width="6"/>` +
      `<rect x="-96" y="-378" width="14" height="150" rx="7" fill="#fff" opacity=".12"/>`;
    const disp = `<rect x="-88" y="-358" width="176" height="152" rx="22" fill="#E9F1EA" stroke="${C.paper}" stroke-width="5"/><rect x="-78" y="-348" width="156" height="40" rx="12" fill="${C.rise}" opacity="0"/>` +
      `<text direction="ltr" x="76" y="-330" text-anchor="end" font-family="monospace" font-weight="700" font-size="19" fill="${C.rise}" opacity=".55">0.00</text>`;
    const f = face(cfg, { cx: 0, ey: -290, by: -331, my: -240, gap: 40, r: 19, bw: 40, mw: 40, cheeks: 0, lid: '#E9F1EA' });
    const feet = `<ellipse cx="-46" cy="-14" rx="38" ry="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/><ellipse cx="46" cy="-14" rx="38" ry="14" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>`;
    return `${shadow(150)}${feet}${body}${disp}${f}${btn}${arm(-112, -170, cfg.armL || 0, -1, 72)}${arm(112, -170, cfg.armR || 0, 1, 72)}`;
  }

  /* ---------------- ABU LIRA ---------------- */
  function abuLira(cfg) {
    cfg = cfg || {};
    let dots = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; dots += `<circle cx="${Math.cos(a) * 134}" cy="${-190 + Math.sin(a) * 134}" r="4.5" fill="${C.markerDk}"/>`; }
    const coin = `<circle cx="0" cy="-190" r="152" fill="${C.markerDk}" stroke="${C.ink}" stroke-width="${SW + 1}"/><circle cx="0" cy="-190" r="136" fill="${C.marker}" stroke="${C.markerDk}" stroke-width="5"/>${dots}` +
      `<path d="M-100 -250 A110 110 0 0 1 -30 -296" fill="none" stroke="${C.markerLt}" stroke-width="12" stroke-linecap="round"/>`;
    const my = -160;
    const f = face(Object.assign({}, cfg, { mouth: 'closed' }), { cx: 0, ey: -226, by: -262, my: my + 40, gap: 46, r: 17, bw: 70, mw: 30, noBrows: true, noMouth: true });
    const brows = `<path d="M-84 -250 Q-46 -296 -8 -258 Q-44 -246 -84 -250Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M84 -250 Q46 -296 8 -258 Q44 -246 84 -250Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
    const nose = `<ellipse cx="0" cy="-196" rx="15" ry="12" fill="${C.drop}" opacity=".55"/>`;
    const mo = `<path d="M0 -176 C-30 -190 -88 -186 -96 -154 C-86 -138 -52 -152 -30 -160 C-18 -160 -6 -164 0 -170 C6 -164 18 -160 30 -160 C52 -152 86 -138 96 -154 C88 -186 30 -190 0 -176Z" fill="${C.ink}"/>` +
      `<path d="M-90 -156 Q-98 -140 -82 -132" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><path d="M90 -156 Q98 -140 82 -132" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>`;
    const mouthBelow = mouth(0, -128, 34, cfg.mouth === 'A' || cfg.mouth === 'big' || cfg.mouth === 'shock' || cfg.mouth === 'O' ? cfg.mouth : (cfg.mouth === 'sad' ? 'sad' : 'smile'));
    const feet = `<ellipse cx="-50" cy="-18" rx="40" ry="14" fill="${C.ink}"/><ellipse cx="50" cy="-18" rx="40" ry="14" fill="${C.ink}"/>`;
    return `${shadow(160)}${feet}${coin}${mouthBelow}${f}${brows}${nose}${mo}${arm(-146, -150, cfg.armL || 0, -1, 70, null, C.paper)}${arm(146, -150, cfg.armR || 0, 1, 70, null, C.paper)}`;
  }

  /* ---------------- MEGA ---------------- */
  function mega(cfg) {
    cfg = cfg || {};
    const cup = `<path d="M-112 -450 H112 L84 -30 Q80 -18 66 -18 H-66 Q-80 -18 -84 -30Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="${SW + 1}" stroke-linejoin="round"/>` +
      `<path d="M-96 -430 L-72 -60" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".95"/><path d="M96 -430 L72 -60 L80 -30 Q82 -22 70 -20 L88 -24 Z" fill="${C.gray}" opacity=".7"/>`;
    const sleeve = `<path d="M-100 -300 H100 L88 -150 H-88Z" fill="${C.drop}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="-225" r="30" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/><text x="0" y="-214" text-anchor="middle" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="800" font-size="40" fill="${C.drop}">M</text>`;
    const lid = `<path d="M-124 -450 Q-124 -496 0 -500 Q124 -496 124 -450Z" fill="${C.ink}"/><rect x="-132" y="-466" width="264" height="26" rx="13" fill="${C.ink}" stroke="#34335A" stroke-width="4"/><path d="M-70 -480 Q-30 -492 -4 -490" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>`;
    const sg = `<path d="M-100 -392 H100 V-372 Q100 -334 62 -334 Q26 -334 20 -370 Q0 -380 -20 -370 Q-26 -334 -62 -334 Q-100 -334 -100 -372Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M-84 -386 L-62 -386 L-82 -350Z M20 -386 L42 -386 L22 -350Z" fill="#fff" opacity=".4"/>`;
    const mm = mouth(14, -318, 44, cfg.mouth || 'smirk');
    const brs = (cfg.brows === 'up') ? `<path d="M-84 -412 Q-60 -426 -34 -412 M34 -412 Q60 -426 84 -412" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>` : '';
    return `${shadow(120)}${cup}${sleeve}${lid}${sg}${brs}${mm}${arm(-100, -250, cfg.armL || 0, -1, 70)}${arm(100, -250, cfg.armR || 0, 1, 70)}`;
  }

  /* ---------------- THE BILL ---------------- */
  function bill(cfg) {
    cfg = cfg || {}; const L = cfg.len == null ? 360 : cfg.len; // visible paper length
    let lines = ''; for (let y = 150; y < L - 30; y += 46) lines += `<rect x="-70" y="${-L + y}" width="${90 + ((y * 7) % 50)}" height="9" rx="4" fill="${C.ink}" opacity=".35"/><rect x="42" y="${-L + y}" width="28" height="9" rx="4" fill="${C.drop}" opacity=".75"/>`;
    const paper = `<path d="M-100 ${-L} H100 V-14 H-100Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="${SW}" stroke-linejoin="round"/>` +
      `<path d="M-100 ${-L} l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14 l16 -14 l16 14 l8 -7" fill="${C.paper}" stroke="${C.ink}" stroke-width="${SW}" stroke-linejoin="round" opacity="0"/>` +
      `<ellipse cx="0" cy="-12" rx="100" ry="22" fill="${C.gray}" stroke="${C.ink}" stroke-width="${SW}"/><ellipse cx="0" cy="-12" rx="62" ry="12" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>`;
    const hdr = `<text x="0" y="${-L + 128}" text-anchor="middle" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="800" font-size="30" fill="${C.ink}">الفاتورة</text>`;
    const f = face(cfg, { cx: 0, ey: -L + 50, by: -L + 12, my: -L + 94, gap: 36, r: 17, bw: 38, mw: 34, cheeks: 0, browCol: C.ink });
    const stamp = `<g transform="translate(40 ${-30}) rotate(-12)" opacity=".85"><rect x="-62" y="-48" width="124" height="46" rx="8" fill="none" stroke="${C.drop}" stroke-width="6"/><text x="0" y="-14" text-anchor="middle" font-family="Baloo Bhaijaan 2, sans-serif" font-weight="800" font-size="30" fill="${C.drop}">المجموع</text></g>`;
    return `${shadow(110)}${paper}${hdr}${lines}${f}${L > 260 ? stamp : ''}`;
  }

  /* ---------------- small extras ---------------- */
  const logo = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><path fill="${C.ink}" d="M28 10H72A20 20 0 0 1 92 30V58A20 20 0 0 1 72 78H62L44 94V78H28A20 20 0 0 1 8 58V30A20 20 0 0 1 28 10Z"/><rect x="27" y="48" width="12" height="16" rx="3" fill="${C.marker}"/><rect x="44" y="37" width="12" height="27" rx="3" fill="${C.marker}"/><rect x="61" y="25" width="12" height="39" rx="3" fill="${C.marker}"/></svg>`;

  const CHARS = { marzouq, lulu, abuLira, mega, bill };
  const SIZE = { marzouq: [460, 520], lulu: [300, 440], abuLira: [340, 400], mega: [300, 560], bill: [260, 420] };
  const NAMES = { marzouq: ['مرزوق', 'MARZOUQ'], lulu: ['لولو', 'LULU'], abuLira: ['أبو ليرة', 'ABU LIRA'], mega: ['ميغا', 'MEGA'], bill: ['الفاتورة', 'THE BILL'] };
  function svgOf(name, cfg, pad) { // standalone <svg> with the character centred
    const [w, h] = SIZE[name]; pad = pad || 30;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w / 2 - pad} ${-h - pad} ${w + pad * 2} ${h + pad * 2 + 20}" width="${w + pad * 2}" height="${h + pad * 2 + 20}">${CHARS[name](cfg)}</svg>`;
  }
  const api = { C, CHARS, SIZE, NAMES, svgOf, face, mouth, eye, brow, arm, logo };
  if (typeof module !== 'undefined') module.exports = api; else root.CH = api;
})(typeof window !== 'undefined' ? window : globalThis);
