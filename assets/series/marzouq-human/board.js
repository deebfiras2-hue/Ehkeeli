// «قهوة مرزوق» lesson board: chalk content for the café chalkboard (world.js interior(), inner area x 4064-4936, y 324-1006).
// Reusable in every episode: BOARD.ledger({...}) = "what came in, what went out, what is left"; BOARD.rule({...}) = the named rule.
// Every text is its own element (class tx, zone "board") so the overlap check can compare each one with every other.
(function (root) {
  const ink = '#1B1A2E', mk = '#FFD23F', chalk = '#FAFAF7', red = '#FF7B7B', green = '#7BE0A6';
  const R = root.RIG || (typeof require !== 'undefined' ? require('./rig.js') : null), E = R.ease, clamp = R.clamp;
  const RIGHT = 4886, LEFT = 4112; let n = 0;
  const T = (id, x, y, s, size, fill, o = {}) => `<text class="tx" data-n="${id}" data-z="board" x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="${size}" fill="${fill}" direction="${o.dir || 'rtl'}">${s}</text>`;
  const wipeIn = (svg, x, y, w, h, u, rtl = true) => { if (u <= 0) return ''; if (u >= 1) return svg; const id = 'bw' + (n++ % 40); return `<clipPath id="${id}"><rect x="${rtl ? x + w * (1 - u) : x}" y="${y}" width="${w * u}" height="${h}"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
  const pop = (svg, x, y, t, t0, d = .28) => { const k = E.back((t - t0) / d); return t < t0 || k < .02 ? '' : `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})">${svg}</g>`; };
  // o: {t, title, en, amount, tTitle, tEn, tAmount, rows:[{name, amt, tName, tAmt}], total:{name, en, q, amt, tLine, tAmt, bad}}
  function ledger(o) {
    n = 0; const t = o.t; let s = ''; const hl = E.out((t - o.tTitle - .35) / .4);
    if (hl > 0) s += `<rect x="${4660 + 236 * (1 - hl)}" y="352" width="${236 * hl}" height="92" rx="14" fill="${mk}"/>`;
    s += wipeIn(T('b-title', 4778, 424, o.title, 78, hl > .5 ? ink : chalk), 4640, 330, 280, 130, clamp((t - o.tTitle) / .4));
    s += pop(T('b-en', 4525, 420, o.en, 58, mk, { dir: 'ltr' }), 4525, 400, t, o.tEn);
    s += pop(T('b-amount', LEFT, 426, o.amount, 92, green, { a: 'start', dir: 'ltr' }), LEFT + 100, 395, t, o.tAmount);
    o.rows.forEach((r, i) => {
      const y = 540 + i * 96, u = clamp((t - r.tName) / .3), v = E.out((t - r.tAmt) / .3);
      s += wipeIn(T('b-row' + i, RIGHT, y, r.name, 62, chalk, { a: 'start' }), 4430, y - 80, 480, 120, u);
      if (v > 0) s += `<path d="M${4330 + 150 * (1 - v)} ${y - 18} H${RIGHT - r.w - 26}" stroke="${chalk}" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round" opacity=".4"/>`;
      s += pop(T('b-amt' + i, LEFT, y, r.amt, 68, red, { a: 'start', dir: 'ltr' }), LEFT + 80, y - 22, t, r.tAmt);
    });
    const q = o.total, lu = E.out((t - q.tLine) / .35);
    if (lu > 0) s += `<path d="M4896 866 H${4896 - 792 * lu}" stroke="${chalk}" stroke-width="8" stroke-linecap="round"/>`;
    s += wipeIn(T('b-total', RIGHT, 956, q.name, 78, chalk, { a: 'start' }), 4660, 870, 240, 130, clamp((t - q.tLine - .15) / .3));
    s += pop(T('b-total-en', 4560, 952, q.en, 54, mk, { dir: 'ltr' }), 4560, 930, t, q.tLine + .35);
    if (t < q.tAmt) s += pop(T('b-total-q', LEFT + 60, 956, '؟', 88, mk), LEFT + 60, 925, t, q.tLine + .5);
    else {
      const k = 1 + 1.1 * (1 - E.out((t - q.tAmt) / .2)), c = E.out((t - q.tAmt - .22) / .4);
      s += `<g transform="translate(${LEFT + 84} 925) scale(${k.toFixed(3)}) translate(${-(LEFT + 84)} -925)">${T('b-total-amt', LEFT, 956, q.amt, 92, q.bad ? '#FF5A5A' : green, { a: 'start', dir: 'ltr' })}</g>`;
      if (c > 0) s += `<ellipse cx="${LEFT + 88}" cy="926" rx="128" ry="56" fill="none" stroke="#FF5A5A" stroke-width="7" stroke-dasharray="620" stroke-dashoffset="${(620 * (1 - c)).toFixed(0)}" transform="rotate(-3 ${LEFT + 88} 926)"/>`;
    }
    return s;
  }
  // o: {t, head, a, b, sub, tHead, tA, tB, tSub}: «a» highlighted, «b» in red and underlined, sub in green
  function rule(o) {
    n = 0; const t = o.t; let s = ''; const hl = E.out((t - o.tA) / .4), x = E.out((t - o.tB - .1) / .3);
    s += pop(`<rect x="4270" y="376" width="460" height="104" rx="52" fill="${mk}"/>` + T('r-head', 4500, 452, o.head, 70, ink), 4500, 430, t, o.tHead);
    if (hl > 0) s += `<rect x="${4518 + 370 * (1 - hl)}" y="548" width="${370 * hl}" height="148" rx="20" fill="${mk}"/>`;
    s += wipeIn(T('r-a', 4703, 662, o.a, 124, hl > .5 ? ink : chalk), 4500, 520, 420, 200, clamp((t - o.tA + .25) / .3));
    s += pop(T('r-b', 4298, 662, o.b, 116, red), 4298, 620, t, o.tB);
    if (x > 0) s += `<path d="M4486 716 H${4486 - 376 * x}" stroke="${red}" stroke-width="10" stroke-linecap="round"/>`;
    s += wipeIn(T('r-sub', 4500, 866, o.sub, 72, green), 4080, 780, 840, 140, clamp((t - o.tSub) / .9));
    return s;
  }
  const eraser = (x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-70" y="-44" width="140" height="66" rx="14" fill="#8A5A3B" stroke="${ink}" stroke-width="5"/><rect x="-70" y="16" width="140" height="28" rx="8" fill="#E8E3D6" stroke="${ink}" stroke-width="5"/></g>`;
  const api = { ledger, rule, eraser };
  if (typeof module !== 'undefined') module.exports = api; else root.BOARD = api;
})(typeof window !== 'undefined' ? window : globalThis);
