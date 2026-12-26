const L=require('./lines.json');const CH=require('../../../tools/characters');const MJ=require('./mouth.json');
const lines=L.map(([w,t])=>({who:w=='g'?'g2':'f',text:t.replace(/[\u064e\u0650]/g,'')}));
const segments=[L.map(x=>x[1].replace(/[\u064e\u0650]/g,'')).join(' ')];
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.25;font-size:${px}px;${extra}`;
const B=(px,w=700,extra='')=>`font:${w} ${px}px/1.3 'IBM Plex Sans Arabic';${extra}`;
const SH=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M10 38L16 14H84L90 38Z" fill="${c}"/><path d="M10 38Q20 50 30 38Q40 50 50 38Q60 50 70 38Q80 50 90 38V46H10Z" fill="${c}"/><rect x="16" y="52" width="68" height="36" rx="3" fill="none" stroke="${c}" stroke-width="7"/><rect x="42" y="62" width="16" height="26" fill="${c}"/></svg>`;
const LOCK=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="18" y="42" width="64" height="48" rx="10" fill="${c}"/><path d="M32 44V32A18 18 0 0 1 68 32V44" fill="none" stroke="${c}" stroke-width="9"/><circle cx="50" cy="66" r="7" fill="#1B1A2E"/></svg>`;
const CUP=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const PPL=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="30" r="16" fill="${c}"/><path d="M18 88Q18 52 50 52Q82 52 82 88Z" fill="${c}"/></svg>`;
const PLANE=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M92 50L62 40L40 10H32L44 40L20 42L12 30H6L12 50L6 70H12L20 58L44 60L32 90H40L62 60L92 50Z" fill="${c}"/></svg>`;
const BM=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
const TAXI=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M10 62L18 40Q22 32 32 32H68Q78 32 82 40L90 62V76H10Z" fill="${c}"/><rect x="38" y="20" width="24" height="12" rx="4" fill="${c}"/><circle cx="28" cy="78" r="10" fill="${c}" stroke="#1B1A2E" stroke-width="5"/><circle cx="72" cy="78" r="10" fill="${c}" stroke="#1B1A2E" stroke-width="5"/></svg>`;
const BLDG=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="22" y="12" width="56" height="78" rx="5" fill="${c}"/><g fill="#1B1A2E"><rect x="32" y="24" width="12" height="12"/><rect x="56" y="24" width="12" height="12"/><rect x="32" y="46" width="12" height="12"/><rect x="56" y="46" width="12" height="12"/></g><rect x="43" y="68" width="14" height="22" fill="#1B1A2E"/></svg>`;
const CHK=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><path d="M28 52L44 68L74 34" fill="none" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const HOME=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M8 48L50 12L92 48H80V88H20V48Z" fill="${c}"/><rect x="42" y="58" width="16" height="30" fill="#1B1A2E"/></svg>`;
const POP=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M22 36H78L70 90H30Z" fill="${c}"/><circle cx="34" cy="28" r="12" fill="${c}"/><circle cx="52" cy="22" r="13" fill="${c}"/><circle cx="68" cy="29" r="11" fill="${c}"/></svg>`;
const PIG=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><ellipse cx="46" cy="56" rx="34" ry="26" fill="${c}"/><circle cx="82" cy="52" r="10" fill="${c}"/><rect x="26" y="76" width="10" height="14" rx="3" fill="${c}"/><rect x="54" y="76" width="10" height="14" rx="3" fill="${c}"/><path d="M30 34L36 20L46 32" fill="${c}"/><rect x="38" y="30" width="22" height="6" rx="3" fill="#1B1A2E"/><circle cx="68" cy="48" r="3.5" fill="#1B1A2E"/></svg>`;
const BAGI=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="${c}"/><circle cx="36" cy="40" r="6" fill="#FFD23F"/><circle cx="64" cy="40" r="6" fill="#FFD23F"/><path d="M30 58Q50 80 70 58" fill="none" stroke="#FFD23F" stroke-width="7" stroke-linecap="round"/></svg>`;
const XX=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><path d="M32 32L68 68M68 32L32 68" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round"/></svg>`;
const UP=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 90V18M20 46L50 16L80 46" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const EQ=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 36H82M18 64H82" stroke="${c}" stroke-width="14" stroke-linecap="round"/></svg>`;
const BANK=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M8 38L50 12L92 38Z" fill="${c}"/><rect x="18" y="44" width="12" height="34" fill="${c}"/><rect x="44" y="44" width="12" height="34" fill="${c}"/><rect x="70" y="44" width="12" height="34" fill="${c}"/><rect x="10" y="82" width="80" height="10" rx="3" fill="${c}"/></svg>`;
module.exports={segments,lines,scene(k,c){const {at}=c;
const T=(sub,o=0,off=0)=>at(sub,o,off);
const fx=(t,kind,dur,extra='')=>`class="fx" data-k="${kind}" data-at="${t}" data-dur="${dur}" ${extra}`;
const tUS=T('أمريكا'),tFed=T('المركزي الأمريكي'),tQ=T('ربع نقطة',0),tUAE=T('الإمارات'),tJo=T('والأردن'),tEg=T('ومصر؟'),tEg2=T('المركزي المصري'),tLoan=T('وقرضي'),tEx=T('مثلاً'),t25=T('خمسة وعشرين'),tRule=T('اليوم:'),tSend=T('ابعتوها'),tNow=T('وشو دخلنا');
const abs=(css,inner,attrs)=>`<div ${attrs} style="position:absolute;${css}">${inner}</div>`;
const card=(css,inner,t,until,kind='pop')=>abs(`background:#2a2943;border:3px solid #3b3a5a;border-radius:36px;`+css,inner,fx(t,kind,.45,until!==undefined?`data-until="${until}"`:''));
const row=(ic,big,txt,bg,fg,t,top,until)=>abs(`left:0;right:0;top:${top}px;display:flex;align-items:center;gap:26px;background:${bg};color:${fg};border-radius:36px;padding:16px 36px 20px`,`${ic}<div style="${H(92,'direction:ltr;min-width:290px')}">${big}</div><div style="${B(46,700)}">${txt}</div>`,fx(t,'pop',.45,`data-until="${until}"`));
const html=`<style>#tag{display:none!important}.cap{top:1368px!important}</style><div style="position:absolute;left:60px;width:960px;top:300px;height:880px;transform:scale(.92);transform-origin:50% 0">
 ${abs('left:0;right:0;top:20px;text-align:center;'+H(190,'color:#FFD23F;line-height:1.15'),'الفايدة <span style="background:#FFD23F;color:#1B1A2E;border-radius:20px;padding:0 .2em">ارتفعت</span>',fx(0,'show',.1,`data-until="${tUS}"`))}
 ${abs('left:0;right:0;top:440px;display:flex;justify-content:center',UP('#D63A3F',250),fx(0,'show',.1,`data-until="${tUS}"`))}
 ${abs('left:0;right:0;top:710px;text-align:center;'+H(84),'شو يعني لقرضك؟',fx(T('يعني القروض'),'pop',.45,`data-until="${tUS}"`))}
 ${abs('left:0;right:0;top:10px;text-align:center;'+H(84),'9 ديسمبر 2026 · أمريكا',fx(tUS,'pop',.4,`data-until="${tNow}"`))}
 ${card('left:0;right:0;top:140px;text-align:center;padding:34px 40px',`${BANK('#FFD23F',120)}<div style="${H(84,'direction:ltr')}">Federal Reserve</div><div style="${H(165,'direction:ltr;color:#FFD23F;line-height:1.1')}">4.00–4.25%</div><div style="${B(60,700,'color:#D63A3F')}">+0.25 نقطة ↑</div>`,tFed,tNow)}
 ${abs('left:0;right:0;top:650px;text-align:center;'+B(38,600,'color:#c9c8d8;direction:ltr'),'Source: federalreserve.gov',fx(tFed,'fade',.4,`data-until="${tNow}"`))}
 ${abs('left:0;right:0;top:0;text-align:center;'+H(70),'عملات مربوطة بالدولار',fx(tNow+0.1,'pop',.4,`data-until="${tEg}"`))}
 ${row(UP('#1B1A2E',110),'+0.25','الإمارات · 4.15%','#FFD23F','#1B1A2E',tUAE,110,tEg)}
 ${row(UP('#1B1A2E',110),'+0.25','الأردن · 13 ديسمبر','#FAFAF7','#1B1A2E',tJo,320,tEg)}
 ${abs('left:0;right:0;top:590px;text-align:center;'+B(38,600,'color:#c9c8d8;direction:ltr'),'Sources: The National · Zawya',fx(tJo,'fade',.4,`data-until="${tEg}"`))}
 ${row(EQ('#FAFAF7',110),'20%','مصر · ثبات · 17 ديسمبر','#2a2943','#FAFAF7',tEg2,150,tLoan)}
 ${abs('left:0;right:0;top:430px;text-align:center;'+B(38,600,'color:#c9c8d8;direction:ltr'),'Source: Ahram Online · Zawya',fx(tEg2,'fade',.4,`data-until="${tLoan}"`))}
 ${abs('left:0;right:0;top:10px;text-align:center;'+H(80),'قرضك <span style="background:#FFD23F;color:#1B1A2E;border-radius:20px;padding:0 .25em">مثلاً</span>',fx(tLoan,'pop',.4,`data-until="${tRule}"`))}
 ${card('left:0;right:0;top:150px;text-align:center;padding:30px 40px',`<div style="${H(130,'direction:ltr;line-height:1.1')}">10,000$</div><div style="${B(46,700,'color:#c9c8d8')}">قرض · فايدة متغيّرة</div>`,tEx,tRule)}
 ${abs('left:0;right:0;top:520px;display:flex;justify-content:center;align-items:center;gap:30px',`<div style="${H(110,'direction:ltr;color:#D63A3F')}">+0.25%</div><div style="${H(80)}">=</div><div style="background:#FFD23F;color:#1B1A2E;border-radius:30px;padding:6px 36px 14px;${H(110,'direction:ltr')}">+25$</div>`,fx(T('كل ربع نقطة'),'pop',.45,`data-until="${tRule}"`))}
 ${abs('left:0;right:0;top:690px;text-align:center;'+B(54,700,'color:#c9c8d8'),'بالسنة',fx(t25,'pop',.4,`data-until="${tRule}"`))}
 ${abs('left:0;right:0;top:140px;border-radius:36px;background:#FFD23F;color:#1B1A2E;padding:24px 40px 30px;text-align:center',`<div style="${B(42,700)}">قاعدة الفايدة</div><div style="${H(84)}">الفايدة <span class="hl">ترتفع</span></div><div style="${H(84)}">الاقتراض بيغلى</div>`,fx(tRule,'pop',.45,`data-until="${tSend}"`))}
 ${abs('left:0;right:0;top:140px;display:flex;justify-content:center;gap:90px;align-items:center',`<div ${fx(tSend+.1,'pop',.4)} style="text-align:center">${BM('#FFD23F',190)}<div style="${H(60)}">احفظ</div></div><div ${fx(tSend+.4,'pop',.4)} style="text-align:center">${SEND('#FFD23F',190)}<div style="${H(60)}">ابعت</div></div>`,fx(0,'show',.1,'data-show="1"'))}
 ${abs('left:0;right:0;top:440px;text-align:center',`<span style="background:#FFD23F;color:#1B1A2E;border-radius:999px;padding:10px 50px 16px;${B(50,700,'direction:ltr;display:inline-block')}">@ehkeeli.business</span>`,fx(tSend+.7,'up',.4))}
</div>
<div style="position:absolute;left:14px;top:1000px;width:340px;height:360px">${CH.char('fadi')}</div><div style="position:absolute;right:14px;top:1000px;width:340px;height:360px">${CH.char('ghaida')}</div>
<div style="position:absolute;left:70px;top:1312px;background:#FAFAF7;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:0 26px 4px;font:700 38px 'IBM Plex Sans Arabic'">فادي</div><div style="position:absolute;right:70px;top:1312px;background:#FFD23F;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:0 26px 4px;font:700 38px 'IBM Plex Sans Arabic'">غيداء</div>
<script>${CH.characters_js(MJ)}</script>`;
return{ground:'ink',who:'g2',html};
}};
