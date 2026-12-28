// «غرفة المستثمرين» (The Investor Room): the series' own set and recurring cast, reused by every episode.
// Original characters only (no real investor, no TV show). Identity: data/series-identity.md.
// cast(name) -> inline SVG bust (viewBox 340x360) with ids <P>body/<P>eyes/<P>pupils/<P>brows/<P>mouth/<P>smile.
// set() -> studio set HTML (world coords 1080x1920). runtime() -> JS source with IR.anim(prefix,t,ts,open,o).
const INK = '#1B1A2E', PAPER = '#FAFAF7', MARKER = '#FFD23F', RISE = '#137A52', DROP = '#D63A3F';
const EYES = (p, ey = 152) => `<g id="${p}eyes"><ellipse cx="128" cy="${ey}" rx="16" ry="18" fill="#fff"/><ellipse cx="212" cy="${ey}" rx="16" ry="18" fill="#fff"/><g id="${p}pupils"><circle cx="128" cy="${ey + 2}" r="8.5" fill="${INK}"/><circle cx="212" cy="${ey + 2}" r="8.5" fill="${INK}"/><circle cx="125" cy="${ey - 2}" r="3" fill="#fff"/><circle cx="209" cy="${ey - 2}" r="3" fill="#fff"/></g></g>`;
const MOUTH = (p, smile, my = 216) => `<path id="${p}smile" d="M148 ${my - 2}Q170 ${my + 14} 192 ${my - 2}" fill="none" stroke="${smile}" stroke-width="6" stroke-linecap="round"/><g id="${p}mouth" style="transform-box:fill-box;transform-origin:center 20%;opacity:0"><ellipse cx="170" cy="${my}" rx="21" ry="15" fill="#7b1f2d"/><ellipse cx="170" cy="${my + 8}" rx="11" ry="6" fill="#d9626f"/><path d="M151 ${my - 6}Q170 ${my - 13} 189 ${my - 6}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/></g>`;
const RIM = `stroke="${MARKER}" stroke-opacity=".55" stroke-width="5"`; // warm spotlight rim on dark shapes

function cast(name) {
  if (name === 'abu') { // أبو فيصل: tough Gulf investor, ghutra + agal, white thobe, beard
    const p = 'A_', sk = '#C48A62';
    return `<svg id="${p}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:visible"><g id="${p}body">
 <path d="M56 156Q44 30 170 24Q296 30 284 156L310 336Q170 356 30 336Z" fill="${PAPER}"/>
 <path d="M18 360L32 300Q60 262 124 252L216 252Q280 262 308 300L322 360Z" fill="${PAPER}"/>
 <path d="M60 160L38 334Q92 344 122 300L104 176Z" fill="${PAPER}" stroke="${INK}" stroke-opacity=".14" stroke-width="5"/>
 <path d="M280 160L302 334Q248 344 218 300L236 176Z" fill="${PAPER}" stroke="${INK}" stroke-opacity=".14" stroke-width="5"/>
 <rect x="142" y="200" width="56" height="64" rx="20" fill="#AE7853"/>
 <path d="M152 264L170 304L188 264" fill="none" stroke="${INK}" stroke-opacity=".22" stroke-width="5"/>
 <ellipse cx="170" cy="154" rx="80" ry="90" fill="${sk}"/>
 <path d="M90 170Q90 262 170 266Q250 262 250 170Q242 222 208 228Q170 242 132 228Q98 222 90 170Z" fill="#2b2422"/>
 <path d="M80 146Q82 56 170 52Q258 56 260 146Q240 96 170 94Q100 96 80 146Z" fill="${PAPER}" stroke="${INK}" stroke-opacity=".12" stroke-width="4"/>
 <ellipse cx="170" cy="64" rx="94" ry="19" fill="none" stroke="${INK}" stroke-width="11"/>
 <ellipse cx="170" cy="46" rx="84" ry="15" fill="none" stroke="${INK}" stroke-width="9"/>
 ${EYES(p, 156)}
 <g id="${p}brows" fill="none" stroke="#2b2422" stroke-width="12" stroke-linecap="round"><path d="M102 122L152 132"/><path d="M188 132L238 122"/></g>
 <path d="M170 166Q160 192 176 196" fill="none" stroke="#97633f" stroke-width="5" stroke-linecap="round"/>
 ${MOUTH(p, '#f1d3c0', 220)}
 <path d="M130 204Q170 190 210 204Q198 214 170 209Q142 214 130 204Z" fill="#2b2422"/>
</g></svg>`;
  }
  if (name === 'nadine') { // مدام نادين: sharp brand expert, bob hair, red blazer, glasses
    const p = 'N_', sk = '#E9B48F', hair = '#3a2216';
    return `<svg id="${p}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:visible"><g id="${p}body">
 <path d="M62 236Q40 44 170 34Q300 44 278 236Q252 254 236 226L104 226Q88 254 62 236Z" fill="${hair}" ${RIM}/>
 <path d="M22 360L36 304Q60 262 124 252L216 252Q280 262 304 304L318 360Z" fill="${DROP}"/>
 <path d="M128 252L170 330L212 252Z" fill="${PAPER}"/><path d="M124 252L160 330L120 360Z" fill="#b52f34"/><path d="M216 252L180 330L220 360Z" fill="#b52f34"/>
 <rect x="142" y="200" width="56" height="64" rx="22" fill="${sk}"/>
 <ellipse cx="170" cy="152" rx="82" ry="92" fill="${sk}"/>
 <path d="M84 150Q90 52 176 50Q256 56 262 140Q226 92 150 98Q108 110 84 150Z" fill="${hair}"/>
 <circle cx="88" cy="196" r="8" fill="${MARKER}"/><circle cx="252" cy="196" r="8" fill="${MARKER}"/>
 <circle cx="112" cy="190" r="14" fill="#f08a7b" opacity=".3"/><circle cx="228" cy="190" r="14" fill="#f08a7b" opacity=".3"/>
 ${EYES(p)}
 <g fill="none" stroke="${INK}" stroke-width="5"><rect x="98" y="130" width="60" height="44" rx="12"/><rect x="182" y="130" width="60" height="44" rx="12"/><path d="M158 148Q170 142 182 148"/></g>
 <g id="${p}brows" fill="none" stroke="${hair}" stroke-width="8" stroke-linecap="round"><path d="M102 116Q128 106 154 114"/><path id="${p}browR" d="M186 114Q212 102 238 112"/></g>
 <path d="M170 166Q162 188 174 192" fill="none" stroke="#c9906c" stroke-width="5" stroke-linecap="round"/>
 ${MOUTH(p, DROP)}
</g></svg>`;
  }
  if (name === 'hamdi') { // الأستاذ حمدي: Egyptian, round face, moustache, green suit, best one-liners
    const p = 'H_', sk = '#D9A27C', hair = '#2a201b';
    return `<svg id="${p}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:visible"><g id="${p}body">
 <path d="M16 360L30 302Q58 260 124 250L216 250Q282 260 310 302L324 360Z" fill="${RISE}"/>
 <path d="M130 250L170 318L210 250Z" fill="${PAPER}"/><path d="M160 262L180 262L188 340L170 356L152 340Z" fill="${MARKER}"/>
 <path d="M124 250L156 300L136 360L112 360Z" fill="#0e5c3d"/><path d="M216 250L184 300L204 360L228 360Z" fill="#0e5c3d"/>
 <rect x="140" y="198" width="60" height="66" rx="24" fill="${sk}"/>
 <circle cx="80" cy="166" r="18" fill="${sk}"/><circle cx="260" cy="166" r="18" fill="${sk}"/>
 <ellipse cx="170" cy="156" rx="90" ry="92" fill="${sk}"/>
 <ellipse cx="140" cy="88" rx="34" ry="14" fill="${PAPER}" opacity=".28"/>
 <path d="M80 150Q78 104 98 94Q96 126 104 150Z" fill="${hair}" ${RIM}/><path d="M260 150Q262 104 242 94Q244 126 236 150Z" fill="${hair}" ${RIM}/>
 ${EYES(p, 154)}
 <g fill="none" stroke="${PAPER}" stroke-width="5"><circle cx="128" cy="154" r="28"/><circle cx="212" cy="154" r="28"/><path d="M156 152Q170 144 184 152"/></g>
 <g id="${p}brows" fill="none" stroke="${hair}" stroke-width="11" stroke-linecap="round"><path d="M100 114Q128 100 154 112"/><path d="M186 112Q212 100 240 114"/></g>
 <path d="M170 168Q160 192 176 196" fill="none" stroke="#b27c58" stroke-width="5" stroke-linecap="round"/>
 ${MOUTH(p, '#7b1f2d', 222)}
 <path d="M122 206Q146 190 170 202Q194 190 218 206Q206 220 188 212Q170 220 152 212Q134 220 122 206Z" fill="${hair}"/>
</g></svg>`;
  }
  // founder (new each episode): opts {shirt, apron, hair, skin}
  return founder();
}

function founder(o = {}) { // سامر-style nervous founder bust + sweat drops
  const p = 'S_', sk = o.skin || '#E2A983', hair = o.hair || '#1c1410', apron = o.apron || MARKER;
  const curls = [[96, 92], [122, 66], [152, 54], [184, 52], [214, 62], [240, 86], [256, 118], [84, 122]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="${hair}"/>`).join('');
  return `<svg id="${p}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:visible"><g id="${p}body">
 <path d="M20 360L34 302Q60 262 124 252L216 252Q280 262 306 302L320 360Z" fill="${PAPER}"/>
 <path d="M104 268L236 268L246 360L94 360Z" fill="${apron}"/><path d="M120 268L132 252M220 268L208 252" stroke="${INK}" stroke-width="8"/>
 <rect x="142" y="198" width="56" height="66" rx="22" fill="${sk}"/>
 <circle cx="86" cy="164" r="16" fill="${sk}"/><circle cx="254" cy="164" r="16" fill="${sk}"/>
 <ellipse cx="170" cy="154" rx="84" ry="92" fill="${sk}"/>
 <path d="M96 196Q104 246 170 252Q236 246 244 196Q230 232 170 236Q110 232 96 196Z" fill="#3b2a22" opacity=".35"/>
 <g ${RIM.replace('5"', '4"')}>${curls}</g>${curls}
 ${EYES(p, 154)}
 <g id="${p}brows" fill="none" stroke="${hair}" stroke-width="9" stroke-linecap="round"><path d="M104 120Q128 116 152 106"/><path d="M188 106Q212 116 236 120"/></g>
 <path d="M170 168Q162 190 174 194" fill="none" stroke="#c08a64" stroke-width="5" stroke-linecap="round"/>
 ${MOUTH(p, '#8c2f39', 220)}
 <g id="${p}sweat" opacity="0"><path d="M262 98Q274 120 268 130Q258 138 252 128Q250 118 262 98Z" fill="${PAPER}" stroke="${INK}" stroke-width="4"/><path d="M86 84Q96 102 92 110Q84 116 79 108Q78 100 86 84Z" fill="${PAPER}" stroke="${INK}" stroke-width="4"/><path d="M236 58Q246 76 242 84Q234 90 229 82Q228 74 236 58Z" fill="${PAPER}" stroke="${INK}" stroke-width="4"/></g>
</g></svg>`;
}

// the maamoul (or any round product) cut in N slices: ids <id>whole, <id>w0..w(N-1), <id>cut
function pie(id, r = 250, n = 10, fill = MARKER) {
  const P = (a, rr) => [(Math.sin(a) * rr).toFixed(1), (-Math.cos(a) * rr).toFixed(1)];
  let w = '';
  for (let i = 0; i < n; i++) {
    const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, [x0, y0] = P(a0, r), [x1, y1] = P(a1, r), am = (a0 + a1) / 2;
    const dots = [0.25, 0.5, 0.75].map(k => { const [x, y] = P(a0 + (a1 - a0) * k, r * 0.78); return `<circle cx="${x}" cy="${y}" r="${r * 0.035}" fill="${INK}" opacity=".45"/>`; }).join('');
    const [ax, ay] = P(a0 + 0.08, r * 0.48), [bx, by] = P(a1 - 0.08, r * 0.48);
    w += `<g id="${id}w${i}" data-am="${am.toFixed(4)}"><path d="M0 0L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z" fill="${fill}" stroke="${fill}" stroke-width="1.5"/>${dots}<path d="M${ax} ${ay}A${r * 0.48} ${r * 0.48} 0 0 1 ${bx} ${by}" fill="none" stroke="${INK}" stroke-width="${r * 0.025}" opacity=".45" stroke-linecap="round"/></g>`;
  }
  let cut = '';
  for (let i = 0; i < n; i++) { const [x, y] = P(i * 2 * Math.PI / n, r + 2); cut += `<path class="cutl" data-i="${i}" d="M0 0L${x} ${y}" stroke="${INK}" stroke-width="${r * 0.03}" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }
  return `<svg width="${2 * r + 40}" height="${2 * r + 40}" viewBox="${-r - 20} ${-r - 20} ${2 * r + 40} ${2 * r + 40}" style="overflow:visible"><g id="${id}glow" opacity="0"><circle r="${r + 14}" fill="none" stroke="${MARKER}" stroke-width="18" opacity=".55"/></g><g id="${id}slices">${w}</g><circle r="${r}" fill="none" stroke="${INK}" stroke-width="${r * 0.035}" id="${id}rim"/><g id="${id}cut">${cut}</g><circle r="${r * 0.12}" fill="none" stroke="${INK}" stroke-width="${r * 0.025}" opacity=".5"/></svg>`;
}

// a tray of small maamoul held by the founder (ids T_ and T_gold sparkle)
function tray() {
  const m = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="6" rx="34" ry="12" fill="${INK}" opacity=".25"/><path d="M-32 4Q-32 -30 0 -32Q32 -30 32 4Q0 14 -32 4Z" fill="${MARKER}" stroke="${INK}" stroke-width="4"/><path d="M-18 -8L-12 -20M0 -6V-24M18 -8L12 -20" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></g>`;
  const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20L5 -5L20 0L5 5L0 20L-5 5L-20 0L-5 -5Z" fill="${PAPER}"/>`;
  return `<svg width="420" height="170" viewBox="-210 -110 420 170" style="overflow:visible"><ellipse cx="0" cy="22" rx="196" ry="44" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><ellipse cx="0" cy="16" rx="166" ry="30" fill="none" stroke="${INK}" stroke-opacity=".2" stroke-width="4"/>
 ${m(-104, 10)}${m(-36, 18)}${m(36, 18)}${m(104, 10)}${m(-70, -16, .95)}${m(0, -12, .95)}${m(70, -16, .95)}
 <g id="T_gold" opacity="0">${star(-130, -60, 1.3)}${star(20, -86, 1)}${star(140, -50, 1.5)}${star(-40, -44, .8)}</g>
 <circle cx="-196" cy="22" r="26" fill="#E2A983"/><circle cx="196" cy="22" r="26" fill="#E2A983"/></svg>`;
}

// studio set (stage world 1080x1920): back wall, three warm spotlights on the chairs, the founder's lit mark
function set() {
  const chair = x => `<div style="position:absolute;left:${x - 140}px;top:430px;width:280px;height:360px;border-radius:70px 70px 24px 24px;background:#2a2943;box-shadow:inset 0 0 0 6px rgba(255,210,63,.22)"></div>`;
  const cone = (x, w, top, h, a) => `<div style="position:absolute;left:${x - w / 2}px;top:${top}px;width:${w}px;height:${h}px;background:radial-gradient(ellipse at 50% 0%,rgba(255,210,63,${a}) 0%,rgba(255,210,63,0) 70%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%)"></div>`;
  const slats = [...Array(12)].map((_, i) => `<div style="position:absolute;left:${i * 90 + 20}px;top:0;width:50px;height:850px;background:rgba(250,250,247,.035)"></div>`).join('');
  return `<div style="position:absolute;inset:0;background:${INK}"></div>${slats}
 <div style="position:absolute;left:0;right:0;top:820px;height:1100px;background:linear-gradient(#232238,#15142a)"></div>
 <div style="position:absolute;left:-40px;width:1160px;top:820px;height:8px;background:rgba(255,210,63,.35)"></div>
 ${cone(200, 420, 0, 800, .30)}${cone(540, 440, 0, 800, .34)}${cone(880, 420, 0, 800, .30)}${cone(540, 760, 0, 1700, .16)}
 <div style="position:absolute;left:290px;top:1500px;width:500px;height:120px;border-radius:50%;background:radial-gradient(rgba(255,210,63,.55),rgba(255,210,63,0) 70%)"></div>
 <div style="position:absolute;left:380px;top:1540px;width:320px;height:52px;border-radius:50%;border:6px solid rgba(255,210,63,.8)"></div>
 ${chair(200)}${chair(540)}${chair(880)}`;
}
function desk() {
  return `<div style="position:absolute;left:30px;top:742px;width:1020px;height:110px;border-radius:22px;background:#2a2943;border-top:8px solid ${MARKER};box-shadow:0 20px 40px rgba(0,0,0,.35)"></div>
 <div style="position:absolute;left:120px;top:712px;width:44px;height:40px;border-radius:0 0 12px 12px;background:${PAPER}"></div><div style="position:absolute;left:900px;top:712px;width:44px;height:40px;border-radius:0 0 12px 12px;background:${PAPER}"></div>`;
}

// runtime: IR.anim(prefix, t, ts, open, o) for any cast SVG (and Ghaida's G_ from tools/characters.js)
function runtime() {
  return `window.IR=(function(){const S={};const g=i=>document.getElementById(i);
function anim(p,t,ts,open,o){o=o||{};const st=S[p]||(S[p]={v:0,r:0});st.v+=(open-st.v)*.55;st.r+=((open>0.05||o.lean?1:0)-st.r)*.15;
 const ph=o.ph||0;const lean=o.lean||0;const bob=Math.sin(ts*2.2+ph)*4+Math.sin(ts*10)*3*st.v+(o.shake?Math.sin(ts*38)*o.shake:0);
 const rot=Math.sin(ts*5+ph)*2*st.r*(open>0.05?1:0)+Math.sin(ts*1.3+ph)*0.8+(o.tilt||0);
 const b=g(p+'body');if(!b)return;b.style.transformOrigin='170px 360px';b.style.transform='translateY('+(bob+lean*10)+'px) rotate('+rot+'deg) scale('+(1+lean*.08)+')';
 const m=g(p+'mouth'),sm=g(p+'smile');const op=Math.min(1,st.v*1.3);m.style.transform='scaleY('+(0.08+0.92*op)+') scaleX('+(0.8+0.3*op)+')';m.style.opacity=op>0.1?1:0;sm.style.opacity=op>0.1?0:1;
 if(o.grin!==undefined){sm.style.transformBox='fill-box';sm.style.transformOrigin='center';sm.style.transform='scale('+(1+o.grin*.5)+','+(1+o.grin*1.2)+')'}
 const bl=((ts+(o.bp||0))%3.4)<0.11?0.1:(o.squint?1-o.squint*.75:1);const ey=g(p+'eyes');ey.style.transformBox='fill-box';ey.style.transformOrigin='center';ey.style.transform='scaleY('+bl+')';
 const pu=g(p+'pupils');pu.style.transform='translate('+(o.look||0)*6+'px,'+(o.lookY||0)*4+'px)';
 g(p+'brows').style.transform='translateY('+(-8*st.v-(o.brow||0)*10)+'px)';
 const br=g(p+'browR');if(br)br.style.transform='translateY('+(-(o.browR||0)*12)+'px)';
 const sw=g(p+'sweat');if(sw)sw.style.opacity=o.sweat||0,sw.style.transform='translateY('+((ts*40)%18)*(o.sweat?1:0)+'px)';
}
return{anim}})();`;
}
module.exports = { cast, founder, pie, tray, set, desk, runtime, C: { INK, PAPER, MARKER, RISE, DROP } };
