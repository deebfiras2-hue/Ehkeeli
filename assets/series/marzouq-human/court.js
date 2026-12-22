// «محكمة أم مرزوق»: the courtroom set (reusable). Three static backgrounds + foreground pieces, all SVG strings in world coordinates.
// COURT.room()  judge's bench area, centre x=1000 (bench top y=1000, floor y=1640) ; COURT.wall() evidence board wall, board at the same place as WORLD.interior() (x 4064-4936, y 324-1006, floor 1700)
// COURT.kitchen() the punishment kitchen, centre x=1000 (counter top y=1085)
(function (root) {
  const ink = '#1B1A2E', mk = '#FFD23F', W = '#7A4A30', WD = '#5E3825', WL = '#96603F', gold = '#D9A82E';
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const panel = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${WL}" stroke="${WD}" stroke-width="6"/><rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" rx="5" fill="none" stroke="${WD}" stroke-width="4" opacity=".6"/>`;
  const column = (x, y0, y1) => `<rect x="${x - 44}" y="${y0}" width="88" height="${y1 - y0}" fill="#F0E2C6"/>${[-26, 0, 26].map(d => `<rect x="${x + d - 5}" y="${y0}" width="10" height="${y1 - y0}" fill="#D8C5A0"/>`).join('')}<rect x="${x - 62}" y="${y0 - 30}" width="124" height="38" rx="8" fill="#F7ECD6"/><rect x="${x - 62}" y="${y1 - 20}" width="124" height="40" rx="8" fill="#F7ECD6"/>`;
  const scales = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${gold}" stroke-width="9" fill="none" stroke-linecap="round"><path d="M0 -70 V60 M-36 62 H36 M-84 -44 Q0 -74 84 -44"/><path d="M-84 -44 L-112 12 M-84 -44 L-56 12 M84 -44 L56 12 M84 -44 L112 12" stroke-width="5"/><path d="M-118 12 H-50 Q-84 50 -118 12Z M50 12 H118 Q84 50 50 12Z" fill="${gold}"/></g>`;
  const floor = (x, y, w) => { let s = `<rect x="${x}" y="${y}" width="${w}" height="700" fill="#B98E62"/>`; for (let j = 0; j < 7; j++) s += `<rect x="${x}" y="${y + j * 62}" width="${w}" height="4" fill="#000" opacity=".12"/>`; for (let i = 0; i < 34; i++) s += `<rect x="${x + (i * 211) % w}" y="${y + (i % 7) * 62}" width="4" height="62" fill="#000" opacity=".12"/>`; return s; };
  function room() {
    let s = `<rect x="-200" y="-200" width="2400" height="2700" fill="#E3C79B"/>`;
    for (let i = 0; i < 27; i++) s += `<rect x="${-200 + i * 90}" y="-200" width="44" height="1300" fill="#fff" opacity=".08"/>`;
    s += `<rect x="-200" y="1080" width="2400" height="570" fill="${W}"/>`; for (let i = 0; i < 12; i++) s += panel(-190 + i * 200, 1110, 180, 500);
    s += column(500, 330, 1640) + column(1500, 330, 1640) + column(60, 330, 1640) + column(1940, 330, 1640) + `<rect x="-200" y="250" width="2400" height="56" fill="#F7ECD6"/><rect x="-200" y="300" width="2400" height="10" fill="#D8C5A0"/>`;
    s += `<rect x="690" y="360" width="620" height="800" rx="26" fill="${W}" stroke="${WD}" stroke-width="10"/>` + panel(720, 390, 270, 700) + panel(1010, 390, 270, 700) + `<circle cx="1000" cy="470" r="100" fill="${WD}"/><circle cx="1000" cy="470" r="100" fill="none" stroke="${gold}" stroke-width="7"/>` + scales(1000, 474, .62);
    // the judge's big chair
    s += `<path d="M850 1100 V700 Q850 590 1000 590 Q1150 590 1150 700 V1100Z" fill="#A32F35" stroke="${gold}" stroke-width="12"/>${[640, 720, 800, 880, 960].map(y => `<circle cx="868" cy="${y + 60}" r="7" fill="${gold}"/><circle cx="1132" cy="${y + 60}" r="7" fill="${gold}"/>`).join('')}`;
    return s + floor(-200, 1640, 2400);
  }
  // drawn IN FRONT of the judge
  function bench(plateOn = true) {
    return `<rect x="712" y="1010" width="576" height="640" fill="${W}" stroke="${WD}" stroke-width="8"/>${panel(736, 1130, 160, 490)}${panel(912, 1130, 176, 490)}${panel(1104, 1130, 160, 490)}<rect x="680" y="984" width="640" height="40" rx="12" fill="${WL}" stroke="${WD}" stroke-width="7"/>
      ${plateOn ? `<rect x="800" y="1034" width="400" height="76" rx="14" fill="${mk}" stroke="${ink}" stroke-width="6"/><text x="1000" y="1090" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="50" fill="${ink}" direction="rtl">القاضية أم مرزوق</text>` : ''}
      <ellipse cx="1190" cy="984" rx="62" ry="13" fill="${WD}"/><ellipse cx="1190" cy="977" rx="58" ry="11" fill="#B97A4F"/>`;
  }
  // the dock (accused / witness stand): centre x, top y, half width hw, bottom y
  const dock = (x, top, hw, bot) => { let s = `<rect x="${x - hw}" y="${top + 10}" width="${2 * hw}" height="${bot - top - 10}" fill="${W}" stroke="${WD}" stroke-width="7"/>`; const n = Math.max(2, Math.round(hw / 38)); for (let i = 0; i < n; i++) { const w = (2 * hw - 16) / n; s += `<rect x="${x - hw + 8 + i * w + 6}" y="${top + 40}" width="${w - 12}" height="${bot - top - 56}" rx="6" fill="${WL}" stroke="${WD}" stroke-width="4"/>`; } return s + `<rect x="${x - hw - 16}" y="${top}" width="${2 * hw + 32}" height="26" rx="10" fill="#B97A4F" stroke="${WD}" stroke-width="6"/>`; };
  // the cage that drops on the guilty: centre x, top y, half width, height
  const cage = (x, y, hw, h) => { let s = ''; for (let i = 0; i < 6; i++) { const bx = x - hw + i * 2 * hw / 5; s += `<rect x="${(bx - 7).toFixed(1)}" y="${y.toFixed(1)}" width="14" height="${h}" rx="6" fill="#7D8296" stroke="${ink}" stroke-width="4"/>`; } return s + `<rect x="${x - hw - 18}" y="${(y - 14).toFixed(1)}" width="${2 * hw + 36}" height="30" rx="8" fill="#5B5F73" stroke="${ink}" stroke-width="5"/><rect x="${x - hw - 18}" y="${(y + h - 14).toFixed(1)}" width="${2 * hw + 36}" height="26" rx="8" fill="#5B5F73" stroke="${ink}" stroke-width="5"/>`; };
  // gavel held at (x,y), rotation r (0 = handle straight up)
  const gavel = (x, y, r, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k})"><rect x="-8" y="-128" width="16" height="150" rx="7" fill="#B97A4F" stroke="${ink}" stroke-width="4"/><rect x="-62" y="-176" width="124" height="62" rx="12" fill="${WL}" stroke="${ink}" stroke-width="5"/><rect x="-44" y="-176" width="12" height="62" fill="${gold}"/><rect x="32" y="-176" width="12" height="62" fill="${gold}"/></g>`;
  // the public, seen from behind (foreground): hop(i) = jump in px
  function audience(y, hop) {
    const H = ['#2B211C', '#4A3A30', '#1B1A2E', '#6B5A50', '#2A1F26'], CL = ['#3E7CB1', '#D9794B', '#6C5B9E', '#2E8B6E', '#B23A48']; let s = '';
    for (let i = 0; i < 9; i++) { const x = 440 + i * 142, yy = y - hop(i) + (i % 2) * 26; s += `<path d="M${x - 88} ${yy + 330} Q${x - 88} ${yy + 100} ${x} ${yy + 92} Q${x + 88} ${yy + 100} ${x + 88} ${yy + 330}Z" fill="${CL[i % 5]}"/>` + (i === 6 ? `<circle cx="${x}" cy="${yy + 50}" r="54" fill="#D9A27B"/><path d="M${x - 54} ${yy + 30} L${x + 54} ${yy + 30} L${x + 50} ${yy - 46} Q${x + 28} ${yy - 72} ${x} ${yy - 54} Q${x - 28} ${yy - 72} ${x - 50} ${yy - 46}Z" fill="#FAFAF7" stroke="#E4E3E8" stroke-width="4"/>` : `<ellipse cx="${x}" cy="${yy + 42}" rx="58" ry="66" fill="${H[i % 5]}"/>${i % 3 === 1 ? `<path d="M${x - 58} ${yy + 40} Q${x - 70} ${yy + 150} ${x} ${yy + 150} Q${x + 70} ${yy + 150} ${x + 58} ${yy + 40}Z" fill="${H[i % 5]}"/>` : ''}`); }
    return s;
  }
  function wall() {
    let s = `<rect x="3700" y="-200" width="1700" height="2400" fill="#E3C79B"/>`;
    for (let i = 0; i < 20; i++) s += `<rect x="${3700 + i * 90}" y="-200" width="44" height="1300" fill="#fff" opacity=".08"/>`;
    s += `<rect x="3700" y="1090" width="1700" height="620" fill="${W}"/>`; for (let i = 0; i < 9; i++) s += panel(3712 + i * 190, 1118, 170, 560);
    s += `<rect x="3700" y="1078" width="1700" height="22" fill="${WD}"/><rect x="3700" y="130" width="1700" height="50" fill="#F7ECD6"/><rect x="3700" y="176" width="1700" height="9" fill="#D8C5A0"/>` + column(3900, 210, 1700) + column(5100, 210, 1700) + floor(3700, 1700, 1700);
    s += `<rect x="4040" y="300" width="920" height="730" rx="22" fill="${WL}" stroke="${WD}" stroke-width="8"/><rect x="4064" y="324" width="872" height="682" rx="10" fill="#22352D"/>`;
    for (let i = 0; i < 14; i++) s += `<path d="M${4090 + rnd(i) * 800} ${350 + rnd(i + 9) * 620} q${30 + rnd(i + 2) * 60} -10 ${80 + rnd(i + 4) * 80} 4" stroke="#fff" stroke-width="3" opacity=".05" fill="none"/>`;
    return s + `<rect x="4100" y="1006" width="800" height="22" rx="6" fill="${WD}"/><rect x="4160" y="996" width="50" height="14" rx="4" fill="#FAFAF7"/><rect x="4240" y="996" width="34" height="14" rx="4" fill="${mk}"/>`;
  }
  function kitchen() {
    let s = `<rect x="-200" y="-200" width="2400" height="2700" fill="#BFE0DC"/>`;
    for (let j = 0; j < 15; j++) for (let i = 0; i < 26; i++) s += `<rect x="${-200 + i * 92}" y="${-60 + j * 92}" width="86" height="86" rx="6" fill="${(i + j) % 5 ? '#D6EEEA' : '#A9D3CE'}"/>`;
    s += `<rect x="850" y="430" width="300" height="250" rx="12" fill="#FAFAF7"/><rect x="868" y="448" width="264" height="214" fill="#3B3F86"/><circle cx="1082" cy="496" r="24" fill="#FFF6C2"/><rect x="996" y="448" width="8" height="214" fill="#FAFAF7"/><rect x="868" y="550" width="264" height="8" fill="#FAFAF7"/>`;
    return s;
  }
  const kitchenFront = () => `<rect x="-200" y="1100" width="2400" height="700" fill="#E9C99A"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${-180 + i * 300}" y="1160" width="270" height="560" rx="12" fill="#D9A878" stroke="#B98552" stroke-width="7"/><circle cx="${60 + i * 300}" cy="1440" r="13" fill="#7A4A30"/>`).join('')}<rect x="-200" y="1700" width="2400" height="600" fill="#9C8468"/><rect x="-200" y="1072" width="2400" height="46" rx="8" fill="#FAFAF7" stroke="#C9CCD4" stroke-width="5"/>`;
  const plate = (x, y, r = 0, k = 1, dirty = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${k})"><ellipse rx="98" ry="19" fill="#FAFAF7" stroke="#B9BECB" stroke-width="5"/><ellipse cy="-3" rx="62" ry="9" fill="#E4E7EE"/>${dirty ? `<ellipse cx="-20" cy="-4" rx="20" ry="4" fill="#8A5A3B"/><ellipse cx="26" cy="-2" rx="11" ry="3" fill="#8A5A3B"/>` : ''}</g>`;
  const bubble = (x, y, r, a) => `<g opacity="${a.toFixed(2)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" fill-opacity=".55" stroke="#8FC8E8" stroke-width="3"/><circle cx="${(x - r * .35).toFixed(1)}" cy="${(y - r * .35).toFixed(1)}" r="${(r * .2).toFixed(1)}" fill="#fff"/></g>`;
  const api = { room, bench, dock, cage, gavel, audience, wall, kitchen, kitchenFront, plate, bubble };
  if (typeof module !== 'undefined') module.exports = api; else root.COURT = api;
})(typeof window !== 'undefined' ? window : globalThis);
