const segments=require('./segments.json');
const F=(t,k,dur)=>`class="fx" data-k="${k}" data-at="${t}"${dur?` data-dur="${dur}"`:''}`;
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.3;font-size:${px}px;${extra}`;
const hl=(s,t)=>`<span class="hl fx" data-k="hl" data-at="${t}" data-dur=".5">${s}</span>`;
const hls=(s)=>`<span class="hl">${s}</span>`;
const inv=(s,t)=>`<span ${F(t,'pop',.35)} style="display:inline-block;background:#1B1A2E;color:#FFD23F;border-radius:22px;padding:0 .28em">${s}</span>`;
const tag=(who)=>who=='g2'?`<div style="position:absolute;top:-70px;right:40px;display:flex;align-items:center;gap:14px;background:#FFD23F;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:4px 30px 8px;font:700 44px 'IBM Plex Sans Arabic'">غيداء</div>`:`<div style="position:absolute;top:-70px;right:40px;background:#FAFAF7;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:999px;padding:4px 30px 8px;font:700 44px 'IBM Plex Sans Arabic'">فادي</div>`;
const SH=(c='#1B1A2E',s=300)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M10 38L16 14H84L90 38Z" fill="${c}"/><path d="M10 38Q20 50 30 38Q40 50 50 38Q60 50 70 38Q80 50 90 38V46H10Z" fill="${c}"/><rect x="16" y="52" width="68" height="36" rx="3" fill="none" stroke="${c}" stroke-width="7"/><rect x="42" y="62" width="16" height="26" fill="${c}"/></svg>`;
const LOCK=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="18" y="42" width="64" height="48" rx="10" fill="${c}"/><path d="M32 44V32A18 18 0 0 1 68 32V44" fill="none" stroke="${c}" stroke-width="9"/><circle cx="50" cy="66" r="7" fill="#FFD23F"/></svg>`;
const CUP=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const PLANE=(c='#FFD23F',s=300)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M92 50L62 40L40 10H32L44 40L20 42L12 30H6L12 50L6 70H12L20 58L44 60L32 90H40L62 60L92 50Z" fill="${c}"/></svg>`;
const BM=(c='#1B1A2E',s=110)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c='#1B1A2E',s=110)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
const row=(t,label,val,w,col)=>`<div ${F(t,'pop',.4)} style="display:flex;align-items:center;gap:24px;margin:16px 0;width:100%"><div style="width:230px;font:700 46px 'IBM Plex Sans Arabic'">${label}</div><div style="flex:1;height:64px;background:#e9e7dc;border-radius:16px;overflow:hidden"><div style="width:${w}%;height:100%;background:${col};border-radius:16px"></div></div><div style="width:190px;text-align:left;direction:ltr;${H(56)}">${val}</div></div>`;
module.exports={segments,scene(k,c){const {at,t0,icon}=c;switch(k){
case 0:return{ground:'marker',who:'g2',html:`<div class="center" style="position:absolute">${tag('g2')}
  <div style="margin-bottom:10px">${SH('#1B1A2E',330)}</div>
  <div style="${H(190,'direction:ltr;line-height:1.1')}">10,000$</div>
  <div style="${H(104,'margin-top:16px')}">وصاحبه ${hls('تعبان')}؟</div></div>`};
case 1:return{ground:'ink',who:'f',html:`<div class="center">${tag('f')}
  <div ${F(at('استنّي'),'pop',.4)} style="${H(190,'color:#FFD23F')}">ربح؟</div>
  <div ${F(at('هاد'),'up',.4)} style="${H(110,'margin-top:10px')}">10,000$ = ربح؟</div></div>`};
case 2:return{ground:'paper',who:'g2',html:`<div class="center">${tag('g2')}
  <div ${F(at('إيراد'),'pop',.4)} style="${H(96,'display:flex;gap:30px;align-items:center')}"><span>الإيراد</span><span style="direction:ltr;font-size:100px">10,000$</span></div>
  <div ${F(at('الربح'),'up',.4)} style="${H(80,'margin-top:34px;color:#4a4963')}">الربح = الإيراد −</div>
  <div ${F(at('المصاريف'),'pop',.4)} style="margin-top:14px;${H(130)}">${hls('المصاريف')}</div>
  <div ${F(at('Expenses'),'fade',.4)} style="font:600 60px 'IBM Plex Sans Arabic';direction:ltr;color:#4a4963;margin-top:8px">Expenses</div></div>`};
case 3:return{ground:'ink',who:'g2',html:`<div class="center" style="justify-content:center">${tag('g2')}
  <div ${F(at('ثابتة'),'pop',.4).replace('class="fx"','class="fx card"')} style="width:100%;display:flex;align-items:center;gap:30px;margin:14px 0;padding:30px 40px"><div>${LOCK('#FFD23F',170)}</div><div><div style="${H(104)}">ثابتة</div><div style="font:600 44px 'IBM Plex Sans Arabic';direction:ltr;color:#FFD23F">Fixed</div><div ${F(at('الإيجار'),'fade',.4)} style="font:700 54px 'IBM Plex Sans Arabic'">متل الإيجار</div></div></div>
  <div ${F(at('ومتغيرة'),'pop',.4).replace('class="fx"','class="fx card"')} style="width:100%;display:flex;align-items:center;gap:30px;margin:14px 0;padding:30px 40px"><div>${CUP('#FFD23F',170)}</div><div><div style="${H(104)}">متغيرة</div><div style="font:600 44px 'IBM Plex Sans Arabic';direction:ltr;color:#FFD23F">Variable</div><div ${F(at('القهوة'),'fade',.4)} style="font:700 54px 'IBM Plex Sans Arabic'">متل القهوة</div></div></div></div>`};
case 4:return{ground:'paper',who:'g2',html:`<div class="center" style="justify-content:center">${tag('g2')}
  <div ${F(at('إيجار'),'pop',.4)} style="width:100%;display:flex;align-items:center;gap:26px;margin:12px 0">${LOCK('#1B1A2E',110)}<div style="${H(70)}">إيجار</div><div style="${H(86,'margin-right:auto;direction:ltr')}">2,000$</div></div>
  <div ${F(at('كاسة'),'pop',.4)} style="width:100%;display:flex;align-items:center;gap:26px;margin:12px 0">${CUP('#1B1A2E',110)}<div style="${H(70)}">1,000 × 1$</div><div style="${H(86,'margin-right:auto;direction:ltr')}">1,000$</div></div>
  <div style="height:5px;width:100%;background:#1B1A2E;margin:22px 0"></div>
  <div ${F(at('تلاتة'),'pop',.45)} style="width:100%;display:flex;align-items:center;gap:20px"><div style="${H(76)}">المصاريف</div><div style="${H(130,'margin-right:auto;direction:ltr')}">${hls('3,000$')}</div></div>
  <div style="font:600 38px 'IBM Plex Sans Arabic';color:#4a4963;margin-top:16px">مثلاً</div></div>`};
case 5:return{ground:'marker',who:'f',html:`<div class="center">${tag('f')}
  <div ${F(at('وبالشركات'),'pop',.4)} style="${H(150,'line-height:1.25')}">والشركات<br>الكبيرة؟</div>
  <div ${F(at('الكبيرة'),'pop',.4)} style="margin-top:20px">${PLANE('#1B1A2E',260)}</div></div>`};
case 6:return{ground:'ink',who:'g2',html:`<div class="center">${tag('g2')}
  <div ${F(t0+.1,'pop',.4)}>${PLANE('#FFD23F',220)}</div>
  <div ${F(at('الطيران'),'pop',.4)} style="${H(96,'margin-top:10px')}">شركات الطيران</div>
  <div style="width:100%;margin-top:30px"><div style="height:90px;border-radius:22px;background:#3b3a5a;overflow:hidden;direction:rtl"><div class="fx" data-k="bar" data-at="${at('ربع')}" data-dur=".7" style="width:25%;height:100%;background:#FFD23F"></div></div>
  <div ${F(at('ربع'),'up',.4)} style="${H(150,'margin-top:20px;color:#FFD23F;direction:ltr')}">≈ 25%</div>
  <div style="${H(64)}">وقود</div></div>
  <div ${F(at('ربع'),'fade',.5)} style="font:600 38px 'IBM Plex Sans Arabic';color:#c9c8d8;margin-top:14px;direction:ltr">Source: IATA, 2025</div></div>`};
case 7:return{ground:'paper',who:'g2',html:`<div class="center" style="justify-content:center">${tag('g2')}
  <div ${F(at('الغلط'),'pop',.4)} style="width:100%;border-radius:36px;background:#D63A3F;color:#FAFAF7;padding:22px 40px;${H(70)}">✕ تنسى الإيجار</div>
  <div ${F(at('قاعدة'),'pop',.45)} style="width:100%;margin-top:32px;border-radius:36px;background:#FFD23F;padding:30px 40px"><div style="font:700 44px 'IBM Plex Sans Arabic'">قاعدة اليوم</div><div style="${H(92)}">الثابتة ما بتسأل</div><div ${F(at('بعت'),'up',.4)} style="${H(92)}">${hls('بعت ولا لا')}</div></div></div>`};
case 8:return{ground:'ink',who:'f',html:`<div class="center">${tag('f')}
  <div style="display:flex;gap:60px;align-items:center">
   <div ${F(at('احفظها'),'pop',.4)} style="text-align:center">${BM('#FFD23F',230)}<div style="${H(64)}">احفظ</div></div>
   <div ${F(at('وابعتها'),'pop',.4)} style="text-align:center">${SEND('#FFD23F',230)}<div style="${H(64)}">ابعت</div></div></div>
  <div ${F(t0+.2,'up',.4)} style="margin-top:50px;background:#FFD23F;color:#1B1A2E;border-radius:999px;padding:12px 50px 18px;font:700 52px 'IBM Plex Sans Arabic';direction:ltr">@ehkeeli.business</div>
  <div ${F(t0+.5,'fade',.4)} style="font:600 40px 'IBM Plex Sans Arabic';margin-top:24px;color:#c9c8d8">كلمة بزنس #2 · احكيلي بزنس</div></div>`};
}}};
