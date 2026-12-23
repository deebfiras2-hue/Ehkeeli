const L=require('./lines.json');const CH=require('../../../tools/characters');const MJ=require('./mouth.json');
const lines=L.map(([w,t])=>({who:w=='g'?'g2':'f',text:t}));
const segments=[L.map(x=>x[1]).join(' ')];
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.25;font-size:${px}px;${extra}`;
const B=(px,w=700,extra='')=>`font:${w} ${px}px/1.3 'IBM Plex Sans Arabic';${extra}`;
const SH=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M10 38L16 14H84L90 38Z" fill="${c}"/><path d="M10 38Q20 50 30 38Q40 50 50 38Q60 50 70 38Q80 50 90 38V46H10Z" fill="${c}"/><rect x="16" y="52" width="68" height="36" rx="3" fill="none" stroke="${c}" stroke-width="7"/><rect x="42" y="62" width="16" height="26" fill="${c}"/></svg>`;
const LOCK=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="18" y="42" width="64" height="48" rx="10" fill="${c}"/><path d="M32 44V32A18 18 0 0 1 68 32V44" fill="none" stroke="${c}" stroke-width="9"/><circle cx="50" cy="66" r="7" fill="#1B1A2E"/></svg>`;
const CUP=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const PPL=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="30" r="16" fill="${c}"/><path d="M18 88Q18 52 50 52Q82 52 82 88Z" fill="${c}"/></svg>`;
const PLANE=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M92 50L62 40L40 10H32L44 40L20 42L12 30H6L12 50L6 70H12L20 58L44 60L32 90H40L62 60L92 50Z" fill="${c}"/></svg>`;
const BM=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
module.exports={segments,lines,scene(k,c){const {at,icon}=c;
const T=(sub,o=0,off=0)=>at(sub,o,off);
const fx=(t,kind,dur,extra='')=>`class="fx" data-k="${kind}" data-at="${t}" data-dur="${dur}" ${extra}`;
const tHook=T('المصاريف'),tRev=T('إيراد'),tW=T('استنّي'),tRent=T('إيجار'),tStaff=T('ورواتب'),tCof=T('القهوة'),tFix=T('ثابتة'),tVar=T('متغيرة'),tTot=T('المجموع'),tProf=T('الربح؟'),tPl=T('أكيد'),tY1=T('يعني',0),tY2=T('يعني',1),tQ=T('مثال'),tMis=T('الغلط'),tRule=T('قاعدة'),tSave=T('احفظها'),tSend=T('وابعتها');
const abs=(css,inner,attrs)=>`<div ${attrs} style="position:absolute;${css}">${inner}</div>`;
const A=(inner,css)=>`<div style="${css}">${inner}</div>`;
const dimA=`data-dimat="${tPl}" data-dimto=".3" data-undimat="${tMis}"`;
const piece=(right,w,col,t,extra='')=>abs(`right:${right}px;width:${w}px;top:0;bottom:0;background:${col};${extra}`,'',fx(t,'bar',.55));
const lab=(right,w,icon,name,amt,t)=>abs(`right:${right}px;width:${w}px;top:485px;display:flex;justify-content:center;align-items:center;gap:10px`,`${icon}<div style="${B(46,700)}">${name}</div>`,fx(t,'pop',.4,`data-until="${tPl}"`))+abs(`right:${right}px;width:${w}px;top:352px;text-align:center;${H(52,'direction:ltr;color:#1B1A2E')}`,amt,fx(t+.2,'pop',.4,`data-until="${tPl}"`));
const html=`<style>#tag{display:none!important}.cap{top:1368px!important}</style><div style="position:absolute;left:60px;width:960px;top:300px;height:880px;transform:scale(.78);transform-origin:50% 0">
 ${abs('right:0;top:0',SH('#FFD23F',170),fx(0,'show',.1,`${dimA}`))}
 ${abs('right:210px;top:0;'+B(50,600,'color:#c9c8d8'),'هالشهر باع بـ',fx(0,'show',.1,`data-until="${tRev}"`))}
 ${abs('right:210px;top:0;'+B(50,700,'color:#FFD23F'),'الإيراد <span style="direction:ltr;display:inline-block;font-weight:600;color:#c9c8d8"> Revenue</span>',fx(tRev,'up',.4,`data-until="${tRent}"`))}
 ${abs('right:210px;top:0;'+B(50,700,'color:#FFD23F'),'الباقي من الإيراد',fx(tRent,'fade',.4,`${dimA}`))}
 ${abs('right:210px;top:46px;direction:ltr;text-align:right;'+H(190,'color:#FAFAF7'),'10,000$',fx(0,'cd',.1,`data-steps='[[0,10000],[${tRent},7000],[${tStaff},3000],[${tCof},1000]]' ${dimA}`))}
 ${abs('left:0;right:0;top:318px;text-align:center','<span style="display:inline-block;border:8px solid #D63A3F;color:#D63A3F;border-radius:30px;padding:0 40px 6px;'+H(120)+'">ربح؟</span>',fx(tW,'pop',.35,`data-until="${tHook}"`))}
 ${abs('left:0;right:0;top:330px;text-align:center;'+H(124),'وصاحبه <span style="background:#FFD23F;color:#1B1A2E;border-radius:20px;padding:0 .25em">تعبان</span>؟',fx(0,'show',.1,`data-until="${tW}"`))}
 <div style="position:absolute;left:0;right:0;top:330px;height:140px;border-radius:30px;overflow:hidden;background:#2a2943" ${fx(tHook,'fade',.3,dimA)}>
  ${piece(0,960,'#137A52',tHook+.25)}
  ${piece(0,288,'#8a88a8',tRent)}
  ${piece(288,384,'#8a88a8',tStaff,'border-right:5px solid #1B1A2E')}
  ${piece(672,192,'#D63A3F',tCof,'border-right:5px solid #1B1A2E')}
  ${piece(864,96,'#FFD23F',tProf,'border-right:5px solid #1B1A2E')}
 </div>
 ${lab(672,288,LOCK('#8a88a8',50),'إيجار','3,000$',tRent)}
 ${lab(288,384,PPL('#8a88a8',50),'رواتب','4,000$',tStaff)}
 ${lab(96,192,CUP('#D63A3F',50),'القهوة','2,000$',tCof)}
 ${abs('right:0;width:672px;top:575px;height:8px;background:#8a88a8;border-radius:4px','',fx(tFix,'bar',.5,`data-until="${tPl}"`))}
 ${abs('right:0;width:672px;top:592px;text-align:center;'+B(46,700),'ثابتة <span style="direction:ltr;display:inline-block;color:#c9c8d8"> Fixed</span>',fx(tFix,'pop',.4,`data-until="${tPl}"`))}
 ${abs('right:0;width:672px;top:652px;text-align:center;'+B(42,600,'color:#FFD23F'),'يعني نفسها كل شهر',fx(tY1+.2,'fade',.4,`data-until="${tPl}"`))}
 ${abs('right:672px;width:192px;top:575px;height:8px;background:#D63A3F;border-radius:4px','',fx(tVar,'bar',.5,`data-until="${tPl}"`))}
 ${abs('right:640px;width:320px;top:592px;text-align:center;white-space:nowrap;'+B(46,700),'متغيرة <span style="direction:ltr;display:inline-block;color:#c9c8d8;font-size:34px"> Variable</span>',fx(tVar,'pop',.4,`data-until="${tPl}"`))}
 ${abs('right:640px;width:320px;top:652px;text-align:center;white-space:nowrap;'+B(42,600,'color:#FFD23F'),'بتزيد مع البيع',fx(tY2+.2,'fade',.4,`data-until="${tPl}"`))}
 ${abs('left:0;right:0;top:760px;display:flex;gap:24px;justify-content:center;align-items:center',`<div ${fx(tTot,'pop',.4)} style="background:#2a2943;border:3px solid #3b3a5a;border-radius:28px;padding:6px 34px 12px;${B(48,700)}">المصاريف <bdi style="${H(56)}" dir="ltr">9,000$</bdi></div><div ${fx(tProf,'pop',.45)} style="background:#FFD23F;color:#1B1A2E;border-radius:28px;padding:6px 34px 12px;${B(48,700)}">الربح <bdi style="${H(56)}" dir="ltr">1,000$</bdi></div>`,fx(0,'show',.1,`data-until="${tPl}"`))}
 ${abs('left:0;right:0;top:488px;background:#2a2943;border:3px solid #3b3a5a;border-radius:36px;padding:18px 40px;display:flex;align-items:center;gap:34px',`${PLANE('#FFD23F',170)}<div style="flex:1"><div style="${B(40,700,'color:#FFD23F')}">مثال حقيقي</div><div style="${B(46,700)}">صناعة الطيران: الوقود لحاله</div><div style="height:56px;border-radius:16px;background:#3b3a5a;margin:12px 0;overflow:hidden"><div class="fx" data-k="bar" data-at="${T('ربع')}" data-dur=".7" style="width:25%;height:100%;background:#FFD23F;margin-right:0;margin-left:auto"></div></div><div style="${H(76,'color:#FFD23F;direction:ltr;text-align:right')}">≈ 25%</div><div style="${B(34,600,'color:#c9c8d8;direction:ltr;text-align:right')}">Source: IATA, 2025</div></div>`,fx(tPl,'pop',.45,`data-until="${tMis}"`))}
 ${abs('left:0;right:0;top:500px;border-radius:30px;background:#D63A3F;color:#FAFAF7;padding:14px 40px 18px;'+H(64),'✕ الغلط: تنسى الثابتة',fx(tMis+.25,'pop',.4,`data-until="${tSave}"`))}
 ${abs('right:-10px;width:692px;top:316px;height:168px;border:7px solid #FFD23F;border-radius:38px','',fx(T('تنسى'),'pop',.4,`data-until="${tSave}"`))}
 ${abs('left:0;right:0;top:630px;border-radius:36px;background:#FFD23F;color:#1B1A2E;padding:20px 40px 26px',`<div style="${B(40,700)}">قاعدة اليوم</div><div style="${H(64)}">الثابتة ما بتسأل</div><div style="${H(64)}"><span class="hl">بعت ولا لا</span></div>`,fx(tRule,'pop',.45,`data-until="${tSave}"`))}
 ${abs('left:0;right:0;top:520px;display:flex;justify-content:center;gap:90px;align-items:center',`<div ${fx(tSave,'pop',.4)} style="text-align:center">${BM('#FFD23F',190)}<div style="${H(60)}">احفظ</div></div><div ${fx(tSend,'pop',.4)} style="text-align:center">${SEND('#FFD23F',190)}<div style="${H(60)}">ابعت</div></div>`,fx(0,'show',.1))}
 ${abs('left:0;right:0;top:790px;text-align:center',`<span style="background:#FFD23F;color:#1B1A2E;border-radius:999px;padding:10px 50px 16px;${B(50,700,'direction:ltr;display:inline-block')}">@ehkeeli.business</span>`,fx(tSave+.3,'up',.4))}
</div>
<div style="position:absolute;left:14px;top:1000px;width:340px;height:360px">${CH.char('fadi')}</div><div style="position:absolute;right:14px;top:1000px;width:340px;height:360px">${CH.char('ghaida')}</div>
<div style="position:absolute;left:70px;top:1312px;background:#FAFAF7;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:0 26px 4px;font:700 38px 'IBM Plex Sans Arabic'">فادي</div><div style="position:absolute;right:70px;top:1312px;background:#FFD23F;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:0 26px 4px;font:700 38px 'IBM Plex Sans Arabic'">غيداء</div>
<script>${CH.characters_js(MJ)}</script>`;
return{ground:'ink',who:'g2',html};
}};
