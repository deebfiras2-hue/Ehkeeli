// «قهوة مرزوق» props (v4): the money jar «الصندوق», dollar bills, coins, and the cost "grabbers" (landlord hand, coffee-bean sack,
// lightning hand, the broken tea glass that glues itself back together), the fly, hearts. All return SVG strings in WORLD coordinates.
// Text is never drawn here: labels/amounts are separate text elements in the episode script (so the overlap check can see them).
(function (root) {
  const ink = '#1B1A2E', mk = '#FFD23F', red = '#D63A3F';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  // one dollar bill centred on (x,y), rotation r (deg), scale k
  const bill = (x, y, r = 0, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k.toFixed(3)})"><rect x="-46" y="-22" width="92" height="44" rx="6" fill="#7BC47F" stroke="#3E8E4A" stroke-width="4"/><rect x="-36" y="-13" width="72" height="26" rx="4" fill="none" stroke="#3E8E4A" stroke-width="2.5"/><circle r="10" fill="#3E8E4A"/><path d="M-3 -6 h6 M-3 6 h6 M0 -8 v16" stroke="#7BC47F" stroke-width="3"/></g>`;
  const coin = (x, y, k = 1, spin = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * Math.max(.15, Math.abs(spin))).toFixed(3)} ${k.toFixed(3)})"><circle r="17" fill="#F5B400" stroke="#C98A00" stroke-width="4"/><circle r="9" fill="none" stroke="#C98A00" stroke-width="2.5"/></g>`;
  // fan of bills held at the hand (x,y)
  const billFan = (x, y, k = 1, open = 1) => { let s = ''; for (let i = 0; i < 5; i++) s += bill(x + (i - 2) * 6 * k, y - 30 * k, (i - 2) * 16 * open - 10, k); return s; };
  // banded bundle of dollars centred on (0,0) (Marzouq hugs it / rocks it like a baby)
  const bundle = (x, y, r = 0, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k.toFixed(3)})">${[3, 2, 1, 0].map(i => `<rect x="${-78 + i * 3}" y="${-34 + i * 9}" width="156" height="68" rx="9" fill="${i % 2 ? '#6BB571' : '#7BC47F'}" stroke="#3E8E4A" stroke-width="4"/>`).join('')}<rect x="-64" y="-23" width="128" height="46" rx="6" fill="none" stroke="#3E8E4A" stroke-width="3"/><circle r="17" fill="#3E8E4A"/><path d="M-5 -9 h10 M-5 9 h10 M0 -13 v26" stroke="#7BC47F" stroke-width="4"/><rect x="-46" y="-36" width="22" height="98" rx="3" fill="#FAFAF7" stroke="#C9A35B" stroke-width="3"/></g>`;
  // stool with a pile of money on it; (x,y) = floor point, level 0..1
  function stool(x, y, level, h = 190) {
    const top = y - h; let s = `<ellipse cx="${x}" cy="${y + 4}" rx="74" ry="12" fill="#000" opacity=".16"/><path d="M${x - 40} ${top + 16} L${x - 54} ${y} M${x + 40} ${top + 16} L${x + 54} ${y} M${x - 48} ${y - 60} H${x + 48}" stroke="#6B4433" stroke-width="14" stroke-linecap="round"/><rect x="${x - 72}" y="${top}" width="144" height="24" rx="12" fill="#D9A82E" stroke="${ink}" stroke-width="5"/>`;
    const n = Math.round(level * 12); for (let i = 0; i < n; i++) s += bill(x + (rnd(i) - .5) * 34, top - 12 - i * 13, (rnd(i + 5) - .5) * 16, 1.15);
    return s;
  }
  // THE JAR. c = centre x, b = bottom y (sits on the counter), w,h size; fill 0..1 (money level); crack 0..1; web 0..1; hole 0..1; flash 0..1
  function jar(o) {
    const { c, b, w = 340, h = 360, fill = 0, crack = 0, web = 0, flash = 0, rot = 0, t = 0 } = o, x0 = c - w / 2, top = b - h, nw = w * .72;
    const body = `M${x0 + 26} ${top + 52} Q${x0} ${top + 70} ${x0} ${top + 120} L${x0} ${b - 40} Q${x0} ${b} ${x0 + 40} ${b} L${x0 + w - 40} ${b} Q${x0 + w} ${b} ${x0 + w} ${b - 40} L${x0 + w} ${top + 120} Q${x0 + w} ${top + 70} ${x0 + w - 26} ${top + 52} Z`;
    let s = `<g transform="rotate(${rot.toFixed(2)} ${c} ${b - h / 2})"><ellipse cx="${c}" cy="${b + 4}" rx="${w * .52}" ry="14" fill="#000" opacity=".16"/>`;
    s += `<path d="${body}" fill="#DFF3F7" fill-opacity=".38" stroke="#8FB9C4" stroke-width="7"/>`;
    // money inside (clipped to the body): bills + coins up to the level
    if (fill > .005) {
      const lvl = b - 14 - fill * (h - 70); let m = `<clipPath id="jarc"><path d="${body}"/></clipPath><g clip-path="url(#jarc)"><rect x="${x0}" y="${lvl}" width="${w}" height="${b - lvl}" fill="#5FAE6A"/>`;
      for (let i = 0; i < 40; i++) { const yy = lvl + 8 + rnd(i) * (b - lvl - 10), xx = x0 + 20 + rnd(i + 9) * (w - 40); if (yy < b - 4) m += i % 3 ? bill(xx, yy, rnd(i + 3) * 80 - 40, .8) : coin(xx, yy, .9); }
      for (let i = 0; i < 9; i++) m += i % 2 ? bill(x0 + 30 + i * (w - 60) / 8, lvl + 6 + Math.sin(i * 2.1) * 6, (i * 37) % 60 - 30, .85) : coin(x0 + 30 + i * (w - 60) / 8, lvl + 2, 1);
      s += m + `</g>`;
    }
    // cobweb in the top-left corner (empty jar gag)
    if (web > .02) s += `<g opacity="${clamp(web).toFixed(2)}" stroke="#8C8A9C" stroke-width="2.5" fill="none"><path d="M${x0 + 8} ${top + 120} L${x0 + 90} ${top + 210} M${x0 + 8} ${top + 160} L${x0 + 90} ${top + 210} M${x0 + 40} ${top + 104} L${x0 + 90} ${top + 210}"/><path d="M${x0 + 30} ${top + 140} Q${x0 + 44} ${top + 150} ${x0 + 50} ${top + 130} M${x0 + 22} ${top + 170} Q${x0 + 50} ${top + 178} ${x0 + 66} ${top + 150} M${x0 + 34} ${top + 196} Q${x0 + 66} ${top + 196} ${x0 + 80} ${top + 176}"/></g>`;
    // glass highlights
    s += `<path d="M${x0 + 30} ${top + 130} L${x0 + 30} ${b - 60}" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity=".55"/><path d="M${x0 + 56} ${top + 150} L${x0 + 56} ${top + 220}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>`;
    // neck + rim (open top so hands can reach in)
    s += `<rect x="${c - nw / 2}" y="${top + 14}" width="${nw}" height="44" rx="12" fill="#DFF3F7" fill-opacity=".5" stroke="#8FB9C4" stroke-width="7"/><rect x="${c - nw / 2 - 10}" y="${top}" width="${nw + 20}" height="24" rx="12" fill="#B8D8E0" stroke="#8FB9C4" stroke-width="6"/>`;
    // crack
    if (crack > .02) { const L = clamp(crack); s += `<path d="M${x0 + w - 50} ${top + 140} l-30 40 l22 18 l-40 52 l20 14 l-26 40" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="400" stroke-dashoffset="${(400 * (1 - L)).toFixed(0)}"/>`; }
    if (flash > .02) s += `<path d="${body}" fill="#FFF6C2" opacity="${(flash * .6).toFixed(2)}"/>`;
    return s + `</g>`;
  }
  // a cartoon hand at (x,y) facing angle a (deg, 0 = fingers pointing down), open 0..1 (1 open, 0 fist), colour
  function hand(x, y, a, open, col, edge) {
    let f = ''; for (let i = 0; i < 4; i++) { const ang = (-30 + i * 20) * (.4 + .6 * open), L = 16 + 18 * open; f += `<g transform="rotate(${ang.toFixed(1)})"><rect x="-7" y="10" width="14" height="${(L + 12).toFixed(1)}" rx="7" fill="${col}" stroke="${edge}" stroke-width="3"/></g>`; }
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})">${f}<rect x="-24" y="-20" width="48" height="40" rx="18" fill="${col}" stroke="${edge}" stroke-width="3"/><rect x="${(-34).toFixed(1)}" y="${(-14 + 10 * (1 - open)).toFixed(1)}" width="14" height="26" rx="7" fill="${col}" stroke="${edge}" stroke-width="3" transform="rotate(${(30 * open).toFixed(1)} -24 0)"/></g>`;
  }
  // an arm from base (bx,by) to the hand (hx,hy) with a gentle curve; sleeve colours
  function reach(bx, by, hx, hy, sleeve, cuff, bend = 60) {
    const mx = (bx + hx) / 2, my = (by + hy) / 2, dx = hy - by, dy = -(hx - bx), d = Math.hypot(dx, dy) || 1, cx = mx + dx / d * bend, cy = my + dy / d * bend;
    const ang = Math.atan2(hx - cx, hy - cy) * -180 / Math.PI;
    return { svg: `<path d="M${bx} ${by} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${ink}" stroke-width="58" fill="none" stroke-linecap="round" opacity=".18"/><path d="M${bx} ${by} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${sleeve}" stroke-width="50" fill="none" stroke-linecap="round"/>`, ang, cuff: cuff ? `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="27" fill="${cuff}"/>` : '' };
  }
  // 1. LANDLORD: grey suit sleeve, white cuff, gold ring, a big ring of keys dangling from the wrist
  function landlord(bx, by, hx, hy, open, money, t) {
    const r = reach(bx, by, hx, hy, '#5B5F73', '#FAFAF7', 70); let s = r.svg + r.cuff + hand(hx, hy, r.ang, open, '#E0AC80', '#B9825A');
    const sw = Math.sin(t * 9) * 14; s += `<g transform="translate(${(hx - 40).toFixed(1)} ${(hy - 20).toFixed(1)}) rotate(${sw.toFixed(1)})"><circle cy="34" r="20" fill="none" stroke="#C9A35B" stroke-width="6"/>${[-30, 0, 30].map(a => `<g transform="translate(0 50) rotate(${a})"><rect x="-5" y="0" width="10" height="44" rx="4" fill="#C9A35B"/><rect x="-5" y="30" width="18" height="8" fill="#C9A35B"/><circle cy="0" r="10" fill="#C9A35B"/></g>`).join('')}</g>`;
    if (money) s += billFan(hx, hy + 30, 1.1, 1);
    return s;
  }
  // 2. COFFEE-BEAN SACK with stick arms, little legs, greedy eyes; sits with its bottom at (x,y)
  function sack(x, y, hx, hy, open, money, t, hop = 0, talk = 0) {
    let s = `<g transform="translate(${x.toFixed(1)} ${(y - hop).toFixed(1)})"><ellipse cx="0" cy="4" rx="80" ry="12" fill="#000" opacity=".15"/>
      <path d="M-34 0 L-40 26 M34 0 L40 26" stroke="#5A3A2A" stroke-width="10" stroke-linecap="round"/>
      <path d="M-78 -6 Q-90 -110 -54 -170 L54 -170 Q90 -110 78 -6 Q0 12 -78 -6Z" fill="#C9A26B" stroke="#8A6A3E" stroke-width="6"/>
      <path d="M-54 -170 Q-30 -196 0 -180 Q30 -196 54 -170" fill="#B88F58" stroke="#8A6A3E" stroke-width="6"/><path d="M-58 -160 Q0 -146 58 -160" stroke="#6B4A2A" stroke-width="8" fill="none"/>
      ${[[-30, -60], [8, -40], [36, -78], [-6, -96]].map(([a, b2], i) => `<ellipse cx="${a}" cy="${b2}" rx="13" ry="17" fill="#6B4433" transform="rotate(${30 + i * 25} ${a} ${b2})"/><path d="M${a - 3} ${b2 - 12} Q${a + 6} ${b2} ${a} ${b2 + 12}" stroke="#3B241D" stroke-width="3" fill="none"/>`).join('')}
      <circle cx="-22" cy="-124" r="13" fill="#fff"/><circle cx="22" cy="-124" r="13" fill="#fff"/><circle cx="-18" cy="-122" r="6" fill="${ink}"/><circle cx="26" cy="-122" r="6" fill="${ink}"/>
      <path d="M-38 -146 L-8 -136 M38 -146 L8 -136" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>${talk > .08 ? `<ellipse cx="0" cy="-98" rx="19" ry="${(4 + 13 * clamp(talk)).toFixed(1)}" fill="#7A2E2E" stroke="${ink}" stroke-width="4"/>` : `<path d="M-16 -104 Q0 -94 16 -104" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`}</g>`;
    const ax = x + 50, ay = y - hop - 110; s += `<path d="M${ax} ${ay} Q${(ax + hx) / 2 + 30} ${Math.min(ay, hy) - 40} ${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="#8A6A3E" stroke-width="12" fill="none" stroke-linecap="round"/>` + hand(hx, hy, 160, open, '#C9A26B', '#8A6A3E');
    if (money) s += billFan(hx, hy - 20, 1, 1);
    return s;
  }
  // 3. LIGHTNING: a small grumpy storm cloud at (cx,cy) with a zig-zag bolt arm to the hand
  function bolt(cx, cy, hx, hy, open, money, t, a = 1, talk = 0) {
    const n = 6; let pts = `M${cx} ${cy + 30}`; for (let i = 1; i < n; i++) { const u = i / n; pts += ` L${(lerp(cx, hx, u) + (i % 2 ? 34 : -34)).toFixed(1)} ${lerp(cy + 30, hy, u).toFixed(1)}`; } pts += ` L${hx.toFixed(1)} ${hy.toFixed(1)}`;
    let s = `<g opacity="${a.toFixed(2)}"><path d="${pts}" stroke="#F2A900" stroke-width="30" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${pts}" stroke="${mk}" stroke-width="18" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${pts}" stroke="#FFF6C2" stroke-width="6" fill="none" stroke-linejoin="round" opacity="${(.5 + .5 * Math.sin(t * 40)).toFixed(2)}"/>`;
    s += `<g transform="translate(${cx} ${cy})"><circle cx="-60" cy="0" r="46" fill="#6D6A84"/><circle cx="0" cy="-26" r="60" fill="#7E7B94"/><circle cx="62" cy="0" r="44" fill="#6D6A84"/><rect x="-100" y="0" width="200" height="40" rx="20" fill="#6D6A84"/>
      <path d="M-34 -20 L-10 -10 M34 -20 L10 -10" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><circle cx="-20" cy="2" r="7" fill="${ink}"/><circle cx="20" cy="2" r="7" fill="${ink}"/>${talk > .08 ? `<ellipse cx="0" cy="24" rx="18" ry="${(3 + 11 * clamp(talk)).toFixed(1)}" fill="#7A2E2E" stroke="${ink}" stroke-width="4"/>` : `<path d="M-14 24 Q0 16 14 24" stroke="${ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`}</g>`;
    s += hand(hx, hy, 0, open, mk, '#F2A900');
    if (money) s += billFan(hx, hy + 30, 1, 1);
    return s + `</g>`;
  }
  // 4. THE BROKEN TEA GLASS (istikan): shards fly together (asm 0..1) into a glass with a plaster, tiny arms and legs; bottom at (x,y)
  function teaGlass(x, y, asm, hx, hy, open, money, t, hop = 0, k = 1.5) {
    const u = clamp(asm), sh = (i, dx, dy, r) => `translate(${((1 - u) * dx * .45).toFixed(1)} ${((1 - u) * Math.abs(dy) * .5).toFixed(1)}) rotate(${((1 - u) * r).toFixed(1)})`;
    const shards = [['M-26 -90 L0 -90 L-6 -50 L-30 -56Z', -90, 40, -80], ['M0 -90 L26 -90 L30 -56 L-6 -50Z', 80, 50, 70], ['M-30 -56 L-6 -50 L-10 -10 L-22 -4Z', -110, 90, 120], ['M-6 -50 L30 -56 L22 -4 L-10 -10Z', 100, 80, -110], ['M-22 -4 L22 -4 L18 0 L-18 0Z', 10, 60, 40]];
    let g = shards.map((d, i) => `<path d="${d[0]}" transform="${sh(i, d[1], d[2], d[3])}" fill="#EAF6F8" fill-opacity=".95" stroke="#1B1A2E" stroke-width="4"/>`).join('');
    g += `<g opacity="${clamp((u - .6) / .4).toFixed(2)}"><path d="M-24 -46 L24 -46 L20 -6 L-20 -6Z" fill="#B5462E" opacity=".75"/><rect x="-16" y="-70" width="32" height="12" rx="4" fill="#F2D9B8" transform="rotate(-20)"/><path d="M-12 -70 l0 12 M-4 -70 l0 12 M4 -70 l0 12" stroke="#C9A35B" stroke-width="2" transform="rotate(-20)"/>
      <circle cx="-10" cy="-30" r="5" fill="${ink}"/><circle cx="10" cy="-30" r="5" fill="${ink}"/><path d="M-8 -18 Q0 -12 8 -18" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M-10 0 L-14 18 M10 0 L14 18" stroke="${ink}" stroke-width="5" stroke-linecap="round"/></g>`;
    let s = `<g transform="translate(${x.toFixed(1)} ${(y - hop).toFixed(1)}) scale(${k})">${g}</g>`;
    if (u > .8) { const ax = x + 26 * k, ay = y - hop - 40 * k; s += `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} Q${((ax + hx) / 2).toFixed(1)} ${(Math.min(ay, hy) - 30).toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${ink}" stroke-width="6" fill="none" stroke-linecap="round"/>` + `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) scale(.55) translate(${-hx.toFixed(1)} ${-hy.toFixed(1)})">${hand(hx, hy, 170, open, '#F7E7C8', '#C9A35B')}</g>`; }
    if (money) s += bill(hx, hy - 16, -20, .9);
    return s;
  }
  // a buzzing fly at (x,y), wing phase t
  const fly = (x, y, t, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><ellipse cx="-6" cy="-10" rx="10" ry="${(5 + 4 * Math.abs(Math.sin(t * 60))).toFixed(1)}" fill="#fff" opacity=".8" stroke="#9AA" stroke-width="1.5"/><ellipse cx="6" cy="-10" rx="10" ry="${(5 + 4 * Math.abs(Math.cos(t * 60))).toFixed(1)}" fill="#fff" opacity=".8" stroke="#9AA" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="9" ry="7" fill="${ink}"/><circle cx="8" cy="-2" r="4" fill="${red}"/></g>`;
  const heart = (x, y, k = 1, a = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" opacity="${clamp(a).toFixed(2)}" d="M0 14 C-30 -8 -18 -30 0 -16 C18 -30 30 -8 0 14Z" fill="#FF5C7A" stroke="#C93A55" stroke-width="3"/>`;
  const drop = (x, y, k = 1, a = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})" opacity="${clamp(a).toFixed(2)}" d="M0 -18 Q14 2 0 12 Q-14 2 0 -18Z" fill="#7FC8F8" stroke="#3E9BD6" stroke-width="2"/>`;
  const api = { bill, coin, billFan, bundle, stool, jar, hand, reach, landlord, sack, bolt, teaGlass, fly, heart, drop };
  if (typeof module !== 'undefined') module.exports = api; else root.PROPS = api;
})(typeof window !== 'undefined' ? window : globalThis);
