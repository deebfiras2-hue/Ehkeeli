// «غرفة المستثمرين» #1 (Valuation): one continuous studio scene + narrator corner. Rendered by tools/reel_render.js.
const fs = require('fs'), path = require('path');
const IR = require('../../../tools/investor_room'); const CH = require('../../../tools/characters');
const { INK, PAPER, MARKER, RISE, DROP } = IR.C;
const strip = s => s.replace(/[\u064e\u0650]/g, '');
const L = require('./lines.json').map(([w, t]) => [w, strip(t)]);
const MJ = require('./mouth.json');
const AL = JSON.parse(fs.readFileSync(path.join(__dirname, 'align.json'), 'utf8')).alignment;
const chars = AL.characters.map(c => c.replace(/[\u064e\u0650]/g, '')), cs = AL.character_start_times_seconds, ce = AL.character_end_times_seconds;
const full = chars.join('');
const LI = []; { let p = 0; L.forEach(([, t]) => { const j = full.indexOf(t, p); if (j < 0) throw new Error('line ' + t); LI.push(j); p = j + t.length; }); }
const S = LI.map((j, i) => i == 0 ? 0 : cs[j]);            // line start times
const E = LI.map((j, i) => ce[j + L[i][1].length - 1]);     // line end times
const END = ce[ce.length - 1] + 0.5;
const T = (li, sub, occ = 0) => { let k = -1, f = 0; for (let n = 0; n <= occ; n++) { k = L[li][1].indexOf(sub, f); if (k < 0) throw new Error('cue ' + sub); f = k + 1; } return +cs[LI[li] + k].toFixed(3); };
const lines = L.map(([w, t]) => ({ who: w, text: t }));
const segments = [L.map(x => x[1]).join(' ')];

// ---- caption groups: 2-4 words, split at punctuation, balanced (first group the shorter) ----
const words = []; { let w = '', st = null, en = null; for (let i = 0; i < chars.length; i++) { const c = chars[i]; if (c === ' ') { if (w) { words.push({ w, s: st, e: en, i: i - w.length }); w = ''; } continue; } if (!w) st = cs[i]; w += c; en = ce[i]; } if (w) words.push({ w, s: st, e: en, i: chars.length - w.length }); }
const G = [];
L.forEach((_, li) => {
  const ws = words.filter(x => x.i >= LI[li] && x.i < LI[li] + L[li][1].length);
  let cl = [], cur = [];
  for (const x of ws) { cur.push(x); if (/[،.؟!…]$/.test(x.w)) { cl.push(cur); cur = []; } }
  if (cur.length) cl.push(cur);
  // merge 1-word clauses into the previous clause (except a dramatic "…" word)
  const m = []; for (const c of cl) { if (c.length == 1 && m.length && !/…$/.test(m[m.length - 1][m[m.length - 1].length - 1].w) && !/[.؟!]$/.test(m[m.length - 1][m[m.length - 1].length - 1].w)) m[m.length - 1] = m[m.length - 1].concat(c); else m.push(c); }
  for (const c of m) { const n = Math.ceil(c.length / 4); let k = 0; for (let g = 0; g < n; g++) { const size = Math.floor((c.length - k) / (n - g)); G.push(c.slice(k, k + size).map(({ w, s, e }) => ({ w, s, e }))); k += size; } }
});

module.exports = { segments, lines, scene() {
  const tF = E[2] + 0.06, tW1 = T(3, 'شو') - 0.32, tU = S[8] - 0.2; // freeze, whip to narrator, unfreeze
  // ---------- camera keys [t, fx, fy, z] (world point fx,fy shown at screen 540,900) ----------
  const CAM = [[0, 540, 900, 1], [S[1] - 0.05, 540, 925, 1.06], [S[2] - 0.12, 540, 940, 1.13],
    [S[2] + 0.2, 540, 600, 1.75], [tF, 540, 600, 2.12], [tW1, 540, 600, 2.22], [tW1 + 0.26, 1620, 900, 1.0], [S[6], 1620, 880, 1.05], [S[7], 1620, 860, 1.09], [tU - 0.02, 1620, 870, 1.04],
    [tU + 0.26, 200, 600, 1.9], [S[9] - 0.12, 200, 600, 2.05], [S[9] + 0.14, 880, 600, 1.9], [S[10] - 0.12, 880, 600, 2.02],
    [S[10] + 0.14, 540, 1101, 1.7], [S[11] - 0.05, 540, 1101, 1.86], [S[11] + 0.7, 540, 960, 1.2], [S[12] - 0.05, 540, 935, 1.1], [S[12] + 0.8, 540, 900, 1.0], [END + 1, 540, 900, 1.0]];
  const WHIPS = [[S[2] - 0.02, S[2] + 0.2], [tW1, tW1 + 0.26], [tU - 0.02, tU + 0.26], [S[9] - 0.12, S[9] + 0.14], [S[10] - 0.12, S[10] + 0.14]];
  // ---------- overlay text: one element at a time in the top zone (plus the caption) ----------
  const H = (px, c = PAPER, x = '') => `font:800 ${px}px/1.75 'Baloo Bhaijaan 2';color:${c};${x}`;
  const B = (px, c = PAPER, w = 700, x = '') => `font:${w} ${px}px/1.75 'IBM Plex Sans Arabic';color:${c};${x}`;
  const N = (s, px, c = MARKER) => `<bdi dir="ltr" style="${H(px, c)}">${s}</bdi>`;
  const card = inner => `<div style="white-space:nowrap;background:${INK};border:6px solid ${MARKER};border-radius:40px;padding:4px 40px 8px;box-shadow:0 18px 40px rgba(0,0,0,.35)">${inner}</div>`;
  const chip = (txt, bg = PAPER, fg = INK) => `<div style="background:${bg};color:${fg};border:5px solid ${INK};border-radius:999px;padding:4px 40px 12px;${B(54, fg, 700)}">${txt}</div>`;
  const row = inner => `<div style="display:flex;align-items:center;justify-content:center;gap:26px;direction:rtl">${inner}</div>`;
  const tagTxt = 'غرفة المستثمرين <span style="opacity:.6">·</span> <bdi dir="ltr">#1</bdi>';
  const O = []; // {a,b,top,html,k}
  const add = (a, b, top, html, k = 'pop') => O.push({ a: +a.toFixed(3), b: +b.toFixed(3), top, html, k });
  add(-1, S[1] - 0.06, 1384, chip(tagTxt, MARKER, INK));
  add(-1, S[1] - 0.06, 146, `<div style="text-align:center">${row(`<span style="${H(92)}">طلب</span>${N('50,000$', 96)}`)}<div><span style="${H(92, INK)};background:${MARKER};border-radius:24px;padding:0 30px 0">وضحكوا عليه</span></div></div>`);
  add(T(1, 'خمسين'), S[2] - 0.04, 150, card(row(`${N('50,000$', 112)}<span style="${B(62)}">مقابل</span>${N('10%', 112)}`)));
  add(S[2] + 0.04, T(2, 'نص') - 0.02, 160, chip('أبو فيصل'));
  add(T(2, 'نص'), tF + 0.02, 150, card(row(`<span style="${B(66)}">بتسوى</span><span>${N('500,000$', 118)}<span style="${H(110)}">؟</span></span>`)));
  add(tF + 0.1, S[4] - 0.04, 150, chip(`<svg width="40" height="40" viewBox="0 0 40 40" style="vertical-align:-4px;margin-left:16px"><rect x="6" y="4" width="10" height="32" rx="3" fill="${INK}"/><rect x="24" y="4" width="10" height="32" rx="3" fill="${INK}"/></svg>${tagTxt}`, MARKER, INK));
  add(T(5, 'قطعة'), S[6] - 0.04, 150, card(row(`<span style="${B(58)}">قطعة وحدة</span><span class="ir-step" data-at="${T(5, 'عشرة')}" style="${H(84)}">=</span><span class="ir-step" data-at="${T(5, 'عشرة')}">${N('10%', 92)}</span><span class="ir-step" data-at="${T(5, 'بخمسين')}" style="${H(84)}">=</span><span class="ir-step" data-at="${T(5, 'بخمسين')}">${N('50,000$', 92)}</span>`)));
  add(T(6, 'كلها'), T(6, 'هاي') - 0.03, 150, card(row(`<span style="${B(66)}">المعمولة كلها</span><span style="${H(96)}">=</span>${N('500,000$', 112)}`)));
  add(T(6, 'هاي'), S[7] - 0.04, 140, card(`<div style="text-align:center;${H(68)}">القيمة = السعر ÷ النسبة</div><div dir="ltr" style="text-align:center;${H(88)}">50,000 ÷ 10% = <span class="ir-hl" data-at="${T(6, 'قيمة')}" style="border-radius:18px;padding:0 14px">500,000</span></div>`));
  const bar = (lab, w, col, num, at) => `<div style="display:flex;align-items:center;gap:22px;direction:rtl;margin:0"><div style="width:250px;${B(46)}">${lab}</div><div style="width:330px;height:46px;border-radius:14px;background:rgba(250,250,247,.12);overflow:hidden"><div class="ir-bar" data-at="${at}" style="width:${w}%;height:100%;background:${col};border-radius:14px;margin-right:0"></div></div>${N(num, 80)}</div>`;
  add(S[7], tU - 0.04, 136, card(bar('القيمة', 100, MARKER, '500,000$', S[7] + 0.1) + bar('مبيعات السنة', 12, RISE, '60,000$', T(7, 'ستين')) + `<div class="ir-step" data-at="${T(7, 'عالمستقبل')}" style="text-align:center;${B(48, MARKER)}">الفرق؟ سعر المستقبل</div>`));
  add(S[8] + 0.02, S[9] - 0.14, 160, chip('الأستاذ حمدي'));
  add(S[9] + 0.16, T(9, 'خمسين') + 0.55, 160, chip('مدام نادين'));
  add(T(9, 'خمسين') + 0.6, S[11] - 0.04, 150, card(row(`${N('50,000$', 112)}<span style="${B(62)}">مقابل</span><span class="ir-step" data-at="${T(9, 'خمسة')}">${N('25%', 112, DROP)}</span>`)));
  add(S[11], S[12] - 0.06, 150, card(row(`<span style="${B(66)}">القيمة صارت</span>${N('200,000$', 118)}<svg width="70" height="90" viewBox="0 0 70 90"><path d="M35 6V70M10 48L35 76L60 48" fill="none" stroke="${DROP}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`)));
  add(S[12], END + 1, 140, card(`<div style="text-align:center;${H(80)}">لو إنت سامر، بتقبل؟</div><div style="display:flex;justify-content:center;align-items:center;gap:24px;margin-top:4px;direction:rtl"><span style="${B(54)}">اكتب</span><span class="ir-pulse" data-ph="0" style="background:${RISE};border-radius:24px;padding:0 38px 0;${H(80)}">آه</span><span style="${B(54)}">ولا</span><span class="ir-pulse" data-ph="1" style="background:${DROP};border-radius:24px;padding:0 38px 0;${H(80)}">لا</span><svg width="56" height="70" viewBox="0 0 56 70"><path d="M28 6V54M8 36L28 60L48 36" fill="none" stroke="${MARKER}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`));
  add(S[12] + 0.9, END + 1, 1384, chip(`تابعنا <bdi dir="ltr" style="font-weight:600">@ehkeeli.business</bdi>`, MARKER, INK), 'up');
  const capOff = [[-1, S[1] - 0.06], [S[12] - 0.06, END + 1]];
  // ---------- sound cues (read by mix.py) ----------
  const cues = { tF, tW1, tU, S, E, END, whips: WHIPS.map(w => w[0]), pops: O.filter(o => o.a > 0).map(o => o.a), cuts: [...Array(10)].map((_, i) => +(T(4, 'بعشر') + 0.05 + i * 0.075).toFixed(3)), gold: T(8, 'دهب'), heart: [[S[2] - 0.1, tF], [S[10] - 0.05, S[12] - 0.2]] };
  fs.writeFileSync(path.join(__dirname, 'cues.json'), JSON.stringify(cues, null, 1));
  // ---------- world ----------
  const at = (x, y, w, h, inner, id = '', z = 1, extra = '') => `<div ${id ? `id="${id}"` : ''} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z};${extra}">${inner}</div>`;
  const inv = (x, svg, id) => at(x - 140, 468, 280, 296, `<div style="transform:scale(.82);transform-origin:0 0;width:340px;height:360px">${svg}</div>`, id, 2);
  const stage = `<div id="stage" style="position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden">${IR.set()}
   ${inv(200, IR.cast('hamdi'), 'invH')}${inv(540, IR.cast('abu'), 'invA')}${inv(880, IR.cast('nadine'), 'invN')}${IR.desk()}
   ${at(540 - 204, 862, 408, 432, `<div style="transform:scale(1.2);transform-origin:0 0;width:340px;height:360px">${IR.founder()}</div>`, 'sam', 3)}
   <div id="legs" style="position:absolute;left:430px;top:1290px;width:220px;height:280px;z-index:2"><div style="position:absolute;left:18px;top:0;width:80px;height:250px;border-radius:20px;background:#2a2943;box-shadow:inset 0 0 0 5px rgba(255,210,63,.25)"></div><div style="position:absolute;right:18px;top:0;width:80px;height:250px;border-radius:20px;background:#2a2943;box-shadow:inset 0 0 0 5px rgba(255,210,63,.25)"></div><div style="position:absolute;left:0;top:236px;width:104px;height:40px;border-radius:20px;background:${PAPER}"></div><div style="position:absolute;right:0;top:236px;width:104px;height:40px;border-radius:20px;background:${PAPER}"></div></div>
   ${at(330, 1150, 420, 170, IR.tray(), 'tray', 4)}
  </div>`;
  const grid = `background-color:${PAPER};background-image:linear-gradient(rgba(27,26,46,.05) 3px,transparent 3px),linear-gradient(90deg,rgba(27,26,46,.05) 3px,transparent 3px);background-size:90px 90px`;
  const corner = `<div id="corner" style="position:absolute;left:1080px;top:0;width:1080px;height:1920px;overflow:hidden;${grid}">
   <div style="position:absolute;left:0;top:0;width:28px;height:1920px;background:${MARKER}"></div>
   <div id="pieW" style="position:absolute;left:200px;top:420px;width:540px;height:540px">${IR.pie('P_', 250, 10)}</div>
   <svg id="fut" style="position:absolute;left:0;top:0;overflow:visible" width="1080" height="1920"><path id="futp" d="M150 1080C350 1070 470 860 520 540" fill="none" stroke="${RISE}" stroke-width="20" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><path id="futh" d="M478 572L522 534L556 576" fill="none" stroke="${RISE}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    <g id="coins" opacity="0">${[0, 1, 2].map(i => `<ellipse cx="150" cy="${1106 - i * 22}" rx="56" ry="18" fill="${RISE}" stroke="${INK}" stroke-width="5"/>`).join('')}</g></svg>
   <div id="ghaida" style="position:absolute;left:560px;top:880px;width:442px;height:468px"><div style="transform:scale(1.3);transform-origin:0 0;width:340px;height:360px">${CH.char('ghaida')}</div></div>
  </div>`;
  const ov = O.map((o, i) => `<div class="ir-o" data-a="${o.a}" data-b="${o.b}" data-k="${o.k}" style="position:absolute;left:60px;right:60px;top:${o.top}px;display:flex;justify-content:center;opacity:0">${o.html}</div>`).join('');
  const html = `<style>#tag{display:none!important}.cap{top:1362px!important}.cap .g{font-size:70px!important;padding:12px 34px 20px!important;background:${PAPER}!important;color:${INK}!important;border:5px solid ${INK}}
 .cap .g.nar{background:${MARKER}!important;color:${INK}!important}.cap .w.on{background:${MARKER};color:${INK}}.cap .g.nar .w.on{background:${INK};color:${MARKER}}</style>
 <div id="world" style="position:absolute;left:0;top:0;width:2160px;height:1920px;transform-origin:0 0">${stage}${corner}</div>
 <div id="vign" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(214,58,63,0) 45%,rgba(214,58,63,.55) 100%);opacity:0"></div>
 <div id="frz" style="position:absolute;inset:26px;border:10px solid ${PAPER};border-radius:30px;opacity:0;pointer-events:none"></div>
 <div id="flash" style="position:absolute;inset:0;background:${PAPER};opacity:0;pointer-events:none"></div>
 <div id="ov" style="position:absolute;inset:0">${ov}</div>
 <script>${IR.runtime()}
 (function(){const CAM=${JSON.stringify(CAM)},WH=${JSON.stringify(WHIPS)},M=${JSON.stringify(MJ)},LS=${JSON.stringify(S)},CO=${JSON.stringify(capOff)},MYG=${JSON.stringify(G)};
 const tF=${tF},tU=${tU},tW1=${tW1},Tn=${JSON.stringify({ cut: T(4, 'بعشر'), pie: tW1 + 0.3, pulse: T(4, 'معمولة'), slice: T(5, 'قطعة'), whole: T(6, 'كلها'), fut: T(7, 'عالمستقبل'), gold: T(8, 'دهب'), laugh: E[8], lH: T(0, 'وضحكوا'), s7: S[7], s10: S[10], s11: S[11], s12: S[12], abuLean: T(2, 'شركتك'), g3: T(3, 'شو') })};
 const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-x,3),back=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},cl=x=>Math.max(0,Math.min(1,x));
 const g=i=>document.getElementById(i);const ovs=[...document.querySelectorAll('.ir-o')];
 function cam(t){let k=0;while(k<CAM.length-2&&t>=CAM[k+1][0])k++;const a=CAM[k],b=CAM[k+1];const p=io(cl((t-a[0])/(b[0]-a[0])));return [a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p,a[3]+(b[3]-a[3])*p]}
 function mo(w,t){const a=M[w];if(!a)return 0;const f=Math.min(a.length-1,Math.floor(t*30));return a[f]||0}
 window.onFrame=function(t,who){
  if(!window._g){G.splice(0,G.length,...MYG);window._g=1}
  const ts=t<tF?t:(t<tU?tF:t-(tU-tF));
  // camera (+ gentle hand-held drift) and whip blur
  let [fx,fy,z]=cam(t);fx+=Math.sin(t*0.7)*4;fy+=Math.cos(t*0.9)*3;const w=g('world');
  w.style.transform='translate('+(540-fx*z)+'px,'+(900-fy*z)+'px) scale('+z+')';
  let bl=0;for(const [a,b] of WH){if(t>a&&t<b){bl=Math.sin(Math.PI*(t-a)/(b-a))*10}}w.style.filter=bl>0.5?'blur('+bl.toFixed(1)+'px)':'none';
  // freeze: desaturate the stage, flash, frame border
  const fz=t>=tF&&t<tU;const st=g('stage');st.style.filter=fz?'grayscale('+cl((t-tF)/0.12)+') brightness('+(1-0.3*cl((t-tF)/0.12))+')':'none';
  g('flash').style.opacity=t>=tF&&t<tF+0.1?(0.7*(1-(t-tF)/0.1)).toFixed(2):(t>=tU-0.02&&t<tU+0.08?(0.35*(1-(t-tU+0.02)/0.1)).toFixed(2):0);
  g('frz').style.opacity=t>=tF&&t<tW1+0.05?Math.min(1,(t-tF)/0.08):0;
  // heartbeat vignette under the tense question and the sweat
  let hv=0;const hb=x=>{const ph=(x%0.86);return Math.exp(-ph*14)+0.7*Math.exp(-Math.max(0,ph-0.2)*14)*(ph>0.2?1:0)};
  if(t>LS[2]-0.1&&t<tF)hv=0.55*hb(t-LS[2]);if(t>Tn.s10&&t<Tn.s12)hv=0.45*hb(t-Tn.s10);g('vign').style.opacity=Math.min(.7,hv).toFixed(3);
  // cast
  const lt=Math.max(0,Math.min(1,(t-Tn.lH)/0.2))*(t<LS[1]?1:Math.max(0,1-(t-LS[1])/0.3));
  const laughH=(t>Tn.laugh-0.3&&t<Tn.laugh+1.2&&!fz)?1:0;
  const lean=t>Tn.abuLean-0.3&&t<tU?out(cl((ts-(Tn.abuLean-0.3))/0.4)):0;
  const look=k=>who=='sam'||t<LS[2]?0:0;
  const sweat=t>Tn.s10?cl((t-Tn.s10)/0.3):0;
  IR.anim('A_',t,ts,mo('abu',t),{ph:0.3,bp:0.4,lean:lean*0.9,brow:t>LS[1]+0.8&&t<LS[2]?0.6:(t>Tn.s11?0.3:0),grin:(lt*.4+(laughH*.6)),look:0});
  IR.anim('H_',t,ts,mo('ham',t),{ph:1.7,bp:1.5,shake:lt*2.2+laughH*3,squint:Math.max(lt,laughH),look:t>LS[2]&&t<tF?1:0,grin:lt+laughH});
  IR.anim('N_',t,ts,mo('nad',t),{ph:2.9,bp:2.6,browR:(t>LS[1]&&t<tF)||(t>LS[9]&&t<LS[11])?1:lt*.8,look:t>LS[2]&&t<tF?-1:0,grin:lt*.5});
  IR.anim('S_',t,ts,mo('sam',t),{ph:0.9,bp:2.1,sweat:sweat,brow:t>LS[2]&&t<tF?0.4:(sweat?0.8:0),lookY:sweat?-0.6:0,shake:sweat*1.2,tilt:0});
  const tr=g('tray');tr.style.transform='translate('+(Math.sin(ts*31)*(sweat*3+lt*1.5))+'px,'+(Math.sin(ts*2.2+0.9)*4)+'px) rotate('+(Math.sin(ts*1.7)*1.2+sweat*Math.sin(ts*27)*1.5)+'deg)';
  const gd=g('T_gold');const gp=t>Tn.gold-0.05&&t<Tn.gold+1.6&&!fz?cl((t-Tn.gold+0.05)/0.2)*(1-cl((t-Tn.gold-1.3)/0.3)):0;gd.style.opacity=gp;gd.style.transform='scale('+(0.7+0.3*Math.sin(t*14)**2)+')';gd.style.transformOrigin='0 -60px';
  // narrator corner: Ghaida turns to camera, pie, future arrow
  const gA=g('ghaida');const gt=cl((t-(tW1+0.12))/0.35);gA.style.transform='translateX('+((1-out(gt))*260)+'px) scaleX('+(0.25+0.75*out(gt))+')';gA.style.transformOrigin='70% 100%';
  IR.anim('G_',t,t,mo('nar',t)*(t>tW1&&t<tU?1:0),{ph:0.2,bp:1.1,brow:t>Tn.g3&&t<Tn.g3+0.8?0.7:0});
  const ga=g('G_arm');if(ga){const r=t>Tn.whole&&t<Tn.whole+1.6?Math.sin(Math.PI*cl((t-Tn.whole)/1.6)):0;ga.style.transform='translate('+(Math.sin(t*5)*5*r)+'px,'+(390-190*r)+'px)'}
  const pw=g('pieW');const pp=cl((t-(Tn.pie-0.1))/0.4);const pf=t>Tn.s7?out(cl((t-Tn.s7)/0.5)):0;
  const pulse=(t>Tn.whole&&t<Tn.whole+0.6?Math.sin(Math.PI*(t-Tn.whole)/0.6)*0.06:0)+(t>Tn.pulse&&t<Tn.pulse+0.5?Math.sin(Math.PI*(t-Tn.pulse)/0.5)*0.08:0);
  pw.style.opacity=pp>0?1:0;pw.style.transform='translate('+(-pf*190)+'px,'+(pf*70)+'px) scale('+((0.2+0.8*back(pp))*(1-0.42*pf)+pulse)+') rotate('+((t-Tn.pie)*6)+'deg)';
  document.querySelectorAll('#P_cut .cutl').forEach(c=>{const i=+c.dataset.i;c.style.strokeDashoffset=1-out(cl((t-(Tn.cut+0.05+i*0.075))/0.12))});
  const sl=g('P_w0');const sp=t>=Tn.slice&&t<Tn.whole?out(cl((t-Tn.slice)/0.35)):(t>=Tn.whole?1-out(cl((t-Tn.whole)/0.3)):0);const am=+sl.dataset.am;sl.style.transform='translate('+(Math.sin(am)*90*sp)+'px,'+(-Math.cos(am)*90*sp)+'px) scale('+(1+0.12*sp)+')';
  g('P_glow').style.opacity=t>Tn.whole?Math.min(1,(t-Tn.whole)/0.3)*(0.6+0.4*Math.sin(t*6)):0;
  const fp=cl((t-(Tn.fut-0.3))/0.9);g('futp').style.strokeDashoffset=1-out(fp);g('futp').style.opacity=fp>0?1:0;g('futh').style.opacity=fp>0.95?1:0;g('coins').style.opacity=t>Tn.s7+0.3?1:0;
  // overlay text elements (strictly one at a time, never cross-faded)
  for(const el of ovs){const a=+el.dataset.a,b=+el.dataset.b;if(t<a||t>=b){el.style.opacity=0;el.style.visibility='hidden';continue}
   el.style.visibility='visible';const p=cl((t-a)/0.32);if(el.dataset.k=='up'){el.style.opacity=Math.min(1,p*3);el.style.transform='translateY('+((1-out(p))*40)+'px)'}else{el.style.opacity=a<0?1:Math.min(1,0.4+p*3);el.style.transform='scale('+(a<0?1:0.7+0.3*back(p))+')'}
   el.querySelectorAll('.ir-step').forEach(s=>{const q=cl((t-+s.dataset.at)/0.25);s.style.opacity=q>0?1:0;s.style.visibility=q>0?'visible':'hidden';s.style.display='inline-block';s.style.transform='scale('+(0.6+0.4*back(q))+')'});
   el.querySelectorAll('.ir-bar').forEach(s=>{const q=out(cl((t-+s.dataset.at)/0.5));s.style.transform='scaleX('+q+')';s.style.transformOrigin='right'});
   el.querySelectorAll('.ir-hl').forEach(s=>{const q=cl((t-+s.dataset.at)/0.3);s.style.background=q>0?'${MARKER}':'transparent';s.style.color=q>0?'${INK}':'${MARKER}'});
   el.querySelectorAll('.ir-pulse').forEach(s=>{s.style.display='inline-block';s.style.transform='scale('+(1+0.08*Math.max(0,Math.sin(t*5+(+s.dataset.ph)*Math.PI)))+')'});}
  const cap=g('cap');let off=false;for(const [a,b] of CO)if(t>=a&&t<b)off=true;cap.style.visibility=off?'hidden':'visible';
 };})();
 </script>`;
  return { ground: 'ink', who: 'nar', html };
} };
