// «قهوة مرزوق» world (v3): one continuous neighbourhood street + the café interior. Reusable for every episode.
// World coordinates (px): threshold/plinth top y=1340, sidewalk y=1520, road from y=1700.
//   x -600..380  mother's house (green door, plants)      x 430..1120 café shutter + counter      x 1140..1360 café door (bell)
//   x 1440..2100 falafel/shawarma shop    x 2120..2860 grocery    x 2860..3500 old building, lamp post, cat wall
//   x 3700..5300 café INTERIOR (back wall + chalkboard x 4060..4940, inner door x 5020..5240), floor y=1700
// W.static(opts) -> big SVG string (cache it); dynamic pieces are functions taking the current time/params.
(function (root) {
  const ink = '#1B1A2E', mk = '#FFD23F';
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const F = (s, w = 800) => `font-family="Baloo Bhaijaan 2" font-weight="${w}" font-size="${s}"`;
  function plant(x, y, k = 1, c = '#1E9A69') {
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0 L-32 -70 L32 -70 L40 0Z" fill="#C4673D"/><rect x="-38" y="-80" width="76" height="16" rx="7" fill="#D9794B"/>
     ${[-40, -15, 12, 38].map((d, i) => `<ellipse cx="${d * 1.2}" cy="${-140 - (i % 2) * 20}" rx="18" ry="${58 + (i % 2) * 12}" transform="rotate(${d} 0 -76)" fill="${i % 2 ? c : '#137A52'}"/>`).join('')}</g>`;
  }
  function chair(x, y, col = '#E8E3D6', k = 1) { // plastic chair
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-40 0 L-34 -80 M40 0 L34 -80 M-34 0 L-28 -60 M34 0 L28 -60" stroke="${col}" stroke-width="9" stroke-linecap="round"/>
     <path d="M-44 -84 L44 -84 L40 -70 L-40 -70Z" fill="${col}"/><path d="M-40 -84 L-46 -170 Q0 -184 46 -170 L40 -84" fill="${col}" stroke="#00000010" stroke-width="2"/>
     <path d="M-28 -150 L28 -150 M-30 -128 L30 -128 M-32 -106 L32 -106" stroke="#0000001a" stroke-width="6"/></g>`;
  }
  function windowBox(x, y, w, h, lit) {
    return `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="8" fill="#B79A72"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${lit ? '#FFE7A3' : '#5D6B85'}"/>
     <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#B79A72" stroke-width="8"/>
     <rect x="${x - 16}" y="${y + h + 6}" width="${w + 32}" height="14" rx="5" fill="#A88B63"/>`;
  }
  function laundry(x0, x1, y) {
    let s = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + 40} ${x1} ${y}" stroke="#555" stroke-width="3" fill="none"/>`;
    const cols = ['#D63A3F', '#3E7CB1', '#FAFAF7', mk, '#2E8B6E', '#FAFAF7'];
    for (let i = 0; i < 6; i++) {
      const u = (i + .5) / 6, x = x0 + (x1 - x0) * u, yy = y + 4 * 40 * u * (1 - u) * .9; const c = cols[i];
      s += i % 2 ? `<path d="M${x - 26} ${yy} L${x + 26} ${yy} L${x + 32} ${yy + 22} L${x + 20} ${yy + 26} L${x + 20} ${yy + 74} L${x - 20} ${yy + 74} L${x - 20} ${yy + 26} L${x - 32} ${yy + 22}Z" fill="${c}"/>`
        : `<rect x="${x - 22}" y="${yy}" width="44" height="64" rx="4" fill="${c}"/><rect x="${x - 22}" y="${yy}" width="44" height="10" fill="#0000001a"/>`;
      s += `<rect x="${x - 3}" y="${yy - 6}" width="6" height="12" fill="#8B6B4A"/>`;
    }
    return s;
  }
  function stoneWall(x0, y0, x1, y1, col, seed) {
    let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${col}"/>`;
    for (let r = 0; r < (y1 - y0) / 60; r++) for (let c = 0; c < (x1 - x0) / 140 + 1; c++) {
      const i = seed + r * 37 + c; if (rnd(i) > .55) continue;
      s += `<rect x="${x0 + c * 140 + (r % 2) * 70 + 6}" y="${y0 + r * 60 + 6}" width="${120 + rnd(i + 3) * 14}" height="48" rx="6" fill="#000" opacity="${(.025 + rnd(i + 7) * .03).toFixed(3)}"/>`;
    }
    return s;
  }
  // ---------- EXTERIOR static ----------
  function exterior() {
    let s = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7A35C"/><stop offset=".6" stop-color="#FBC98A"/><stop offset="1" stop-color="#FFE3B0"/></linearGradient>
      <linearGradient id="interior" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A3027"/><stop offset="1" stop-color="#6B4433"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".9"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient></defs>`;
    s += `<rect x="-900" y="-800" width="4600" height="1000" fill="url(#sky)"/>`;
    // distant skyline + sun
    s += `<circle cx="2300" cy="40" r="120" fill="#FFF1C9" opacity=".8"/>`;
    for (let i = 0; i < 26; i++) { const x = -900 + i * 180, h = 120 + rnd(i) * 160; s += `<rect x="${x}" y="${200 - h}" width="170" height="${h + 20}" fill="#E8A877" opacity=".7"/>`; if (i % 5 === 2) s += `<rect x="${x + 70}" y="${200 - h - 60}" width="30" height="60" fill="#E8A877" opacity=".7"/>`; }
    // buildings
    s += stoneWall(-900, 60, 400, 1340, '#E3C79A', 1);       // mother's house
    s += stoneWall(400, 120, 1420, 1340, '#EED8AE', 50);      // café building
    s += stoneWall(1420, 40, 2110, 1520, '#E6CFA0', 90);      // falafel
    s += stoneWall(2110, 160, 2870, 1520, '#EFD9B4', 130);    // grocery
    s += stoneWall(2870, 0, 3700, 1520, '#E0C291', 170);      // old building
    // roof edges
    [[-900, 60, 1300], [400, 120, 1020], [1420, 40, 690], [2110, 160, 760], [2870, 0, 830]].forEach(([x, y, w]) => s += `<rect x="${x - 10}" y="${y - 24}" width="${w + 20}" height="30" rx="6" fill="#C9AE84"/>`);
    // water tanks / dish on roofs (familiar skyline)
    s += `<rect x="560" y="40" width="90" height="70" rx="12" fill="#3E7CB1"/><rect x="700" y="56" width="70" height="54" rx="10" fill="#E8E3D6"/><path d="M1650 -40 a50 30 0 0 1 100 0" fill="#ddd"/><rect x="1697" y="-40" width="6" height="40" fill="#999"/>`;
    // mother's house windows + door
    s += windowBox(-200, 300, 220, 220, 0) + windowBox(120, 300, 200, 220, 0);
    s += `<path d="M76 1340 V980 Q76 866 230 866 Q384 866 384 980 V1340Z" fill="#B79A72"/><path d="M96 1340 V984 Q96 886 230 886 Q364 886 364 984 V1340Z" fill="#3B2A22"/>
      <path d="M96 1340 V984 Q96 900 150 892 L150 1340Z" fill="#2E6B57"/><path d="M106 1000 h34 M106 1120 h34 M106 1240 h34" stroke="#1F4D3A" stroke-width="6"/><circle cx="140" cy="1140" r="7" fill="#C9A35B"/>
      <rect x="196" y="830" width="68" height="26" rx="8" fill="#FAFAF7"/><text x="230" y="851" text-anchor="middle" ${F(20)} fill="${ink}">12</text>`;
    s += plant(60, 1340, .9) + plant(410, 1340, .8, '#2E8B6E');
    // café balcony (2nd floor) with laundry + plants + AC
    s += windowBox(560, 250, 200, 230, 0) + windowBox(860, 250, 200, 230, 0);
    s += `<rect x="520" y="470" width="580" height="22" rx="6" fill="#A88B63"/>`;
    for (let i = 0; i < 15; i++) s += `<rect x="${532 + i * 38}" y="${392}" width="8" height="80" fill="#5A4A3A"/>`;
    s += `<rect x="520" y="384" width="580" height="12" rx="5" fill="#5A4A3A"/>` + plant(560, 384, .55) + plant(1060, 384, .55, '#2E8B6E');
    s += laundry(600, 1020, 240);
    s += `<rect x="1170" y="300" width="150" height="100" rx="10" fill="#E8E3D6"/><circle cx="1220" cy="350" r="34" fill="#CFC9BA"/><rect x="1262" y="320" width="44" height="10" rx="4" fill="#CFC9BA"/><rect x="1262" y="345" width="44" height="10" rx="4" fill="#CFC9BA"/>`;
    // café sign (hand-painted)
    s += `<rect x="450" y="540" width="660" height="140" rx="20" fill="#1F4D3A" stroke="#C9A35B" stroke-width="10"/>
      <text x="780" y="640" text-anchor="middle" ${F(92)} fill="${mk}" direction="rtl" id="sign">قهوة مرزوق</text>
      <g transform="translate(1040 610) scale(.9)"><path d="M-26 22 L-30 -16 Q0 -30 30 -16 L26 22Z" fill="${mk}"/><path d="M30 -6 Q52 -2 46 18" stroke="${mk}" stroke-width="6" fill="none"/><path d="M-30 -16 Q-46 -36 -40 -50" stroke="${mk}" stroke-width="6" fill="none"/></g>
      <g transform="translate(520 610) scale(.9)"><path d="M-22 -20 L22 -20 Q22 18 0 22 Q-22 18 -22 -20Z" fill="${mk}"/><path d="M-8 -30 q-6 -10 0 -20 M8 -30 q-6 -10 0 -20" stroke="${mk}" stroke-width="5" fill="none"/></g>`;
    // awning
    for (let i = 0; i < 12; i++) { const x = 430 + i * 57.5, c = i % 2 ? '#FAFAF7' : mk; s += `<path d="M${x} 690 L${x + 57.5} 690 L${x + 57.5} 750 Q${x + 28.75} 785 ${x} 750Z" fill="${c}"/>`; }
    s += `<rect x="424" y="682" width="702" height="14" rx="6" fill="#D9A82E"/>`;
    // interior (seen through the shutter opening)
    s += `<rect x="430" y="770" width="700" height="570" fill="#7A4A38"/><rect x="450" y="784" width="660" height="556" fill="url(#interior)"/>`;
    s += `<rect x="480" y="880" width="260" height="12" rx="4" fill="#B97A4B"/><rect x="480" y="980" width="260" height="12" rx="4" fill="#B97A4B"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${494 + i * 34} 880 l4 -34 l18 0 l4 34Z" fill="#F7E7C8" opacity=".9"/><rect x="${497 + i * 34}" y="866" width="20" height="10" fill="#B5462E" opacity=".8"/>`; // istikan tea glasses
    // dallah + rakweh pots on the lower shelf
    s += `<g transform="translate(540 980)"><path d="M-24 0 L-30 -40 Q0 -70 30 -40 L24 0Z" fill="#D9A82E"/><path d="M-30 -40 Q-56 -56 -54 -76" stroke="#D9A82E" stroke-width="7" fill="none"/><path d="M0 -62 L0 -80" stroke="#D9A82E" stroke-width="8"/><circle cx="0" cy="-84" r="7" fill="#D9A82E"/></g>`;
    s += `<g transform="translate(620 980)"><path d="M-18 0 L-14 -36 L14 -36 L18 0Z" fill="#C0C0C8"/><path d="M14 -30 L52 -40" stroke="#5A3A2A" stroke-width="7" stroke-linecap="round"/></g><g transform="translate(690 980)"><path d="M-14 0 L-11 -28 L11 -28 L14 0Z" fill="#C49A3A"/><path d="M11 -24 L40 -32" stroke="#5A3A2A" stroke-width="6" stroke-linecap="round"/></g>`;
    // menu board
    s += `<rect x="790" y="830" width="280" height="200" rx="10" fill="#22302A" stroke="#B97A4B" stroke-width="10"/>
      <text x="1050" y="890" text-anchor="start" ${F(38)} fill="${mk}" direction="rtl">قهوة</text><text x="820" y="890" direction="ltr" ${F(38)} fill="#FAFAF7">3$</text>
      <text x="1050" y="945" text-anchor="start" ${F(38)} fill="#FAFAF7" direction="rtl">شاي</text><text x="820" y="945" direction="ltr" ${F(38)} fill="#FAFAF7">1$</text>
      <text x="1050" y="1000" text-anchor="start" ${F(38)} fill="#FAFAF7" direction="rtl">كعك</text><text x="820" y="1000" direction="ltr" ${F(38)} fill="#FAFAF7">2$</text>`;
    // café door (glass) + bell bracket + تفضّل
    s += `<rect x="1140" y="840" width="230" height="500" rx="10" fill="#7A4A38"/><rect x="1160" y="860" width="190" height="480" fill="#8FB3C9" opacity=".75"/><path d="M1180 900 L1240 860 M1180 960 L1290 860" stroke="#fff" stroke-width="10" opacity=".35"/>
      <rect x="1310" y="1080" width="14" height="60" rx="6" fill="#C9A35B"/>
      <path d="M1210 960 L1255 930 L1300 960" stroke="#555" stroke-width="3" fill="none"/><rect x="1190" y="960" width="130" height="62" rx="10" fill="${mk}" stroke="${ink}" stroke-width="5"/><text x="1255" y="1006" text-anchor="middle" ${F(40)} fill="${ink}" direction="rtl">تفضّل</text>`;
    // plinth + steps
    s += `<rect x="-900" y="1340" width="2320" height="22" fill="#B59D78"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${-900}" y="${1362 + i * 53}" width="${2320 + i * 24}" height="53" fill="${['#CDB58E', '#C4AB83', '#BBA179'][i]}"/><rect x="-900" y="${1362 + i * 53}" width="${2320 + i * 24}" height="8" fill="#fff" opacity=".18"/>`;
    // sidewalk + road
    s += `<rect x="-900" y="1520" width="4600" height="180" fill="#D9C7A6"/>`;
    for (let i = 0; i < 46; i++) s += `<path d="M${-900 + i * 100} 1520 L${-930 + i * 100} 1700" stroke="#C7B188" stroke-width="4"/>`;
    s += `<rect x="-900" y="1700" width="4600" height="26" fill="#9C9384"/><rect x="-900" y="1726" width="4600" height="600" fill="#5B5A66"/>`;
    for (let i = 0; i < 24; i++) s += `<rect x="${-860 + i * 200}" y="1880" width="110" height="14" rx="6" fill="#E8E3D6" opacity=".8"/>`;
    // chairs outside the café + small table with tea
    s += chair(1450, 1640, '#E8E3D6', .9) + chair(1590, 1640, '#3E7CB1', .9);
    s += `<g transform="translate(1520 1650)"><rect x="-6" y="-80" width="12" height="80" fill="#888"/><ellipse cx="0" cy="-84" rx="64" ry="14" fill="#E8E3D6"/><path d="M-8 -86 l2 -18 l12 0 l2 18Z" fill="#F7E7C8"/></g>`;
    // falafel shop
    s += `<rect x="1460" y="560" width="620" height="130" rx="14" fill="#B5462E" stroke="#7A2E1E" stroke-width="8"/><text x="1770" y="650" text-anchor="middle" ${F(80)} fill="#FAFAF7" direction="rtl">فلافل وشاورما</text>`;
    s += `<rect x="1480" y="720" width="580" height="800" fill="#7A4A38"/><rect x="1500" y="740" width="540" height="560" fill="#3B241D"/>`;
    s += `<g transform="translate(1640 1000)"><rect x="-4" y="-200" width="8" height="300" fill="#999"/><path d="M-50 -170 Q-64 -60 -40 60 L40 60 Q64 -60 50 -170Z" fill="#B5652E"/><path d="M-50 -130 H50 M-56 -80 H56 M-58 -30 H58 M-54 20 H54" stroke="#8A4520" stroke-width="6"/></g>`;
    s += `<rect x="1480" y="1180" width="580" height="340" fill="#D9D3C7"/><rect x="1480" y="1180" width="580" height="24" fill="#B8B1A2"/>`;
    for (let i = 0; i < 5; i++) s += `<circle cx="${1820 + (i % 3) * 50}" cy="${1150 - Math.floor(i / 3) * 34}" r="20" fill="#8A5A2B"/>`;
    s += `<rect x="1880" y="760" width="140" height="110" rx="8" fill="${mk}"/><text x="1950" y="830" text-anchor="middle" ${F(40)} fill="${ink}">1$</text>`;
    // grocery
    s += `<rect x="2150" y="560" width="690" height="120" rx="14" fill="#2E8B6E"/><text x="2495" y="648" text-anchor="middle" ${F(84)} fill="#FAFAF7" direction="rtl">بقالة الحارة</text>`;
    s += `<rect x="2170" y="700" width="650" height="820" fill="#6B5A50"/><rect x="2190" y="720" width="610" height="600" fill="#2F2A3A"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) s += `<rect x="${2210 + c * 64}" y="${780 + r * 150}" width="48" height="${70 - (c % 3) * 10}" rx="6" fill="${['#D63A3F', mk, '#3E7CB1', '#FAFAF7', '#2E8B6E'][(r * 9 + c) % 5]}" opacity=".9"/>`;
    for (let c = 0; c < 4; c++) s += `<g transform="translate(${2240 + c * 150} 1450)"><path d="M-60 70 L-50 0 L50 0 L60 70Z" fill="#B97A4B"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${-36 + k * 18}" cy="${-8 - (k % 2) * 10}" r="16" fill="${['#E2552B', '#F2B33D', '#5BAA3A', '#D63A3F'][c]}"/>`).join('')}</g>`;
    // old building: windows w/ balcony laundry + lamp post + low wall with cat spot
    s += windowBox(2960, 220, 180, 220, 1) + windowBox(3260, 220, 180, 220, 0) + windowBox(2960, 640, 180, 220, 0) + windowBox(3260, 640, 180, 220, 1);
    s += laundry(2940, 3480, 520) + `<rect x="2920" y="1040" width="580" height="480" fill="#D2B482"/><path d="M3080 1520 V1180 Q3080 1110 3150 1110 Q3220 1110 3220 1180 V1520Z" fill="#5A7B5E"/>` + plant(3320, 1520, 1) + plant(3440, 1520, .8, '#2E8B6E');
    s += `<rect x="3560" y="700" width="16" height="1000" fill="#3A3858"/><path d="M3568 720 Q3568 660 3640 660" stroke="#3A3858" stroke-width="14" fill="none"/><path d="M3610 660 L3670 660 L3655 690 L3625 690Z" fill="#3A3858"/>`;
    // shadow under steps edge
    s += `<rect x="-900" y="1518" width="4600" height="8" fill="#000" opacity=".1"/>`;
    return s;
  }
  // string lights across the café front: glow 0..1
  function lights(glow, t) {
    let s = `<path d="M420 700 Q600 760 780 700 Q960 760 1140 700 Q1260 750 1380 720" stroke="#333" stroke-width="3" fill="none"/>`;
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; let x, y; if (u < .5) { const v = u * 2; x = 420 + 360 * v * 2 * (v < .5 ? 1 : 1); } pts.push(u); }
    for (let i = 0; i < 24; i++) {
      const seg = Math.floor(i / 8), v = (i % 8 + .5) / 8, x0 = [420, 780, 1140][seg], x1 = [780, 1140, 1380][seg], x = x0 + (x1 - x0) * v, y = 700 + (seg === 2 ? 20 * v : 0) + 4 * (seg === 2 ? 40 : 60) * v * (1 - v) * .5;
      const c = ['#FFD23F', '#FF8A5B', '#7FC8F8', '#FAFAF7'][i % 4], on = glow * (.75 + .25 * Math.sin(t * 6 + i));
      s += `<circle cx="${x.toFixed(1)}" cy="${(y + 10).toFixed(1)}" r="${(26 * on).toFixed(1)}" fill="${c}" opacity="${(on * .35).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${(y + 10).toFixed(1)}" r="8" fill="${c}" opacity="${(.45 + .55 * on).toFixed(2)}"/>`;
    }
    return s;
  }
  // shutter over the opening x 450..1110, y 784..1340 ; up 0 closed .. 1 open ; blur 0..1 (motion blur ghosts)
  function shutter(up, blur = 0) {
    const h = Math.max(0, 556 * (1 - up)); if (h < 2) return `<rect x="440" y="770" width="680" height="24" rx="6" fill="#6D6A84"/>`;
    const one = (dy, a) => { let s = `<g opacity="${a}"><rect x="450" y="784" width="660" height="${h}" fill="#A4A1B8" transform="translate(0 ${dy})"/>`; for (let y = 784; y < 784 + h - 10; y += 30) s += `<rect x="450" y="${y + 26 + dy}" width="660" height="4" fill="#7E7B94"/>`; return s + `<rect x="450" y="${784 + h - 14 + dy}" width="660" height="22" rx="6" fill="#6D6A84"/><rect x="760" y="${784 + h - 8 + dy}" width="40" height="10" rx="4" fill="#3A3858"/></g>`; };
    let s = `<clipPath id="shc"><rect x="450" y="784" width="660" height="556"/></clipPath><g clip-path="url(#shc)">`;
    if (blur > 0) for (let i = 3; i >= 1; i--) s += one(i * 24 * blur, (.18).toFixed(2));
    return s + one(0, 1) + `</g><rect x="440" y="770" width="680" height="24" rx="6" fill="#6D6A84"/>`;
  }
  // counter in front of the opening (drawn over Marzouq when he is behind it); drawer 0..1 open
  function counter(drawer = 0) {
    let s = `<rect x="450" y="1150" width="660" height="190" fill="#B97A4B"/><rect x="440" y="1140" width="680" height="30" rx="6" fill="#E0A06A"/>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${470 + i * 108}" y="1190" width="92" height="130" rx="8" fill="${i % 2 ? '#2E6F8E' : '#FAFAF7'}" opacity=".9"/><path d="M${516 + i * 108} 1200 l30 55 l-30 55 l-30 -55Z" fill="${i % 2 ? '#FAFAF7' : '#2E6F8E'}" opacity=".85"/>`;
    // cash register (with drawer)
    const dx = 18 * drawer;
    s += `<g transform="translate(990 1140)"><rect x="-80" y="-40" width="160" height="40" rx="8" fill="#1F1D33" transform="translate(${-dx * 0} ${dx * .7})"/>
      <rect x="-70" y="-112" width="140" height="76" rx="10" fill="#2E2C47"/><rect x="-56" y="-104" width="112" height="34" rx="6" fill="#BFE8CF"/>${[0, 1, 2, 3].map(i => `<rect x="${-56 + i * 30}" y="-60" width="22" height="14" rx="4" fill="${i === 3 ? mk : '#FAFAF7'}"/>`).join('')}</g>`;
    return s;
  }
  // ---------- INTERIOR static (back wall with chalkboard, inner door with bell) ----------
  function interior() {
    let s = `<rect x="3700" y="-200" width="1700" height="2400" fill="#E9C99A"/>`;
    for (let i = 0; i < 20; i++) s += `<rect x="${3700 + i * 90}" y="-200" width="44" height="1300" fill="#fff" opacity=".07"/>`;
    s += `<rect x="3700" y="1100" width="1700" height="600" fill="#8A5A3B"/><rect x="3700" y="1100" width="1700" height="22" fill="#6B4433"/>`;
    for (let i = 0; i < 19; i++) s += `<rect x="${3700 + i * 90}" y="1130" width="6" height="570" fill="#000" opacity=".1"/>`;
    s += `<rect x="3700" y="1700" width="1700" height="600" fill="#C9B79A"/>`;
    for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) s += `<rect x="${3700 + i * 90 + (j % 2) * 45}" y="${1700 + j * 60}" width="86" height="56" fill="${(i + j) % 2 ? '#BCA98A' : '#D3C2A6'}"/>`;
    // pendant lamps
    [3880, 4500, 5120].forEach(x => s += `<rect x="${x - 2}" y="-200" width="4" height="330" fill="${ink}"/><path d="M${x - 46} 180 Q${x - 40} 126 ${x} 126 Q${x + 40} 126 ${x + 46} 180Z" fill="${mk}"/><circle cx="${x}" cy="190" r="110" fill="url(#glow)" opacity=".5"/>`);
    // shelves left & right
    s += `<rect x="3740" y="520" width="260" height="12" rx="4" fill="#8A5A3B"/><rect x="3740" y="760" width="260" height="12" rx="4" fill="#8A5A3B"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${3760 + i * 40} 520 l4 -34 l18 0 l4 34Z" fill="#F7E7C8"/><rect x="${3763 + i * 40}" y="506" width="20" height="10" fill="#B5462E"/>`;
    s += `<g transform="translate(3830 760)"><path d="M-28 0 L-34 -46 Q0 -80 34 -46 L28 0Z" fill="#D9A82E"/><path d="M-34 -46 Q-62 -64 -60 -86" stroke="#D9A82E" stroke-width="8" fill="none"/><circle cx="0" cy="-86" r="8" fill="#D9A82E"/></g>` + plant(3940, 760, .55);
    // chalkboard
    s += `<rect x="4040" y="300" width="920" height="730" rx="22" fill="#8A5A3B"/><rect x="4064" y="324" width="872" height="682" rx="10" fill="#22352D"/>`;
    for (let i = 0; i < 14; i++) s += `<path d="M${4090 + rnd(i) * 800} ${350 + rnd(i + 9) * 620} q${30 + rnd(i + 2) * 60} -10 ${80 + rnd(i + 4) * 80} 4" stroke="#fff" stroke-width="3" opacity=".05" fill="none"/>`;
    s += `<rect x="4100" y="1006" width="800" height="22" rx="6" fill="#6B4433"/><rect x="4160" y="996" width="50" height="14" rx="4" fill="#FAFAF7"/><rect x="4240" y="996" width="34" height="14" rx="4" fill="${mk}"/>`;
    // inner door with bell
    s += `<rect x="5010" y="560" width="250" height="1140" rx="8" fill="#6B4433"/><rect x="5030" y="580" width="210" height="1120" fill="#8A5A3B"/><rect x="5052" y="610" width="166" height="400" rx="8" fill="#8FB3C9" opacity=".8"/>
      <rect x="5052" y="1060" width="166" height="560" rx="8" fill="#7A4A30"/><circle cx="5060" cy="1180" r="14" fill="#C9A35B"/><rect x="5005" y="1690" width="260" height="10" fill="#3B241D"/>
      <rect x="5134" y="500" width="6" height="40" fill="#555"/>`;
    return s;
  }
  // the shop bell (x,y top hinge) shaking by ang degrees
  const bell = (x, y, ang) => `<g transform="translate(${x} ${y}) rotate(${ang.toFixed(1)})"><rect x="-3" y="0" width="6" height="24" fill="#555"/><path d="M-30 70 Q-30 20 0 20 Q30 20 30 70 L36 78 L-36 78Z" fill="#E8B04B" stroke="#9A6B1E" stroke-width="4"/><circle cx="0" cy="84" r="9" fill="#9A6B1E"/></g>`;
  function cat(x, y, k, ph, up = 0) {
    const tail = Math.sin(ph) * 18;
    return `<g transform="translate(${x} ${y - up}) scale(${k})"><path d="M40 -20 Q80 ${-60 + tail} 70 ${-90 + tail}" stroke="#E2883E" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="-30" rx="58" ry="34" fill="#E2883E"/><circle cx="-50" cy="-70" r="32" fill="#E2883E"/><path d="M-76 -88 L-70 -118 L-54 -96Z M-44 -96 L-30 -118 L-26 -88Z" fill="#E2883E"/>
      <path d="M-20 -50 L-10 -20 M10 -50 L18 -20" stroke="#C46A28" stroke-width="7"/><circle cx="-60" cy="-72" r="5" fill="${ink}"/><circle cx="-40" cy="-72" r="5" fill="${ink}"/><path d="M-54 -58 l4 4 l4 -4" stroke="${ink}" stroke-width="3" fill="none"/></g>`;
  }
  function motorbike(x, y, k = 1, t = 0) {
    const w = (cx) => `<g transform="translate(${cx} 0) rotate(${(t * 900) % 360})"><circle r="46" fill="${ink}"/><circle r="22" fill="#9C9384"/><path d="M-22 0 H22 M0 -22 V22" stroke="${ink}" stroke-width="5"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${k})">${w(-110)}${w(110)}<path d="M-120 -40 Q-40 -70 40 -50 L120 -40 L90 -90 L20 -90 Q-60 -110 -120 -40Z" fill="#D63A3F"/>
     <rect x="70" y="-150" width="10" height="70" fill="#555"/><path d="M60 -150 h50" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
     <path d="M-40 -100 L-10 -220 L40 -220 L30 -100Z" fill="#3E7CB1"/><circle cx="18" cy="-262" r="40" fill="#F2F2F2"/><rect x="0" y="-268" width="50" height="22" rx="8" fill="#1B1A2E" opacity=".7"/>
     <path d="M30 -200 L90 -150" stroke="#3E7CB1" stroke-width="22" stroke-linecap="round"/><path d="M-30 -110 L-60 -30" stroke="#2E2C47" stroke-width="26" stroke-linecap="round"/></g>`;
  }
  const api = { exterior, interior, lights, shutter, counter, bell, cat, motorbike, chair, plant, F };
  if (typeof module !== 'undefined') module.exports = api; else root.WORLD = api;
})(typeof window !== 'undefined' ? window : globalThis);
