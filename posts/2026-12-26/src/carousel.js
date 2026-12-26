const {wordmark,icon}=require('../../../tools/slide_lib');
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.3;font-size:${px}px;${extra}`;
const CUP=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const PPL=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="30" r="16" fill="${c}"/><path d="M18 88Q18 52 50 52Q82 52 82 88Z" fill="${c}"/></svg>`;
const BLD=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="22" y="12" width="56" height="78" rx="5" fill="${c}"/><g fill="#FFD23F"><rect x="32" y="24" width="12" height="12"/><rect x="56" y="24" width="12" height="12"/><rect x="32" y="46" width="12" height="12"/><rect x="56" y="46" width="12" height="12"/></g><rect x="43" y="68" width="14" height="22" fill="#FFD23F"/></svg>`;
const TAX=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="18" y="10" width="64" height="80" rx="8" fill="${c}"/><text x="50" y="62" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="46" text-anchor="middle" fill="#FFD23F">%</text></svg>`;
const BELL=(c='#1B1A2E',s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 10C32 10 24 24 24 40V58L14 72H86L76 58V40C76 24 68 10 50 10Z" fill="${c}"/><circle cx="50" cy="84" r="9" fill="${c}"/></svg>`;
const BM=(c='#1B1A2E',s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c='#1B1A2E',s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
const ARW=(c='#1B1A2E',s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 76L70 30M36 28H72V64" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const parts=[['الموظفين',1.36,'#1B1A2E'],['قهوة وحليب وكاسة',0.87,'#137A52'],['ضرائب',0.58,'#D63A3F'],['إيجار وكهربا',0.42,'#8a88a8'],['مصاريف ثانية',0.47,'#c9c8d8']];
const BAG=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 34H76L82 90H18Z" fill="${c}"/><path d="M36 34V26A14 14 0 0 1 64 26V34" fill="none" stroke="${c}" stroke-width="8"/><circle cx="50" cy="62" r="12" fill="#FFD23F"/></svg>`;
const PIE=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="16" opacity=".25"/><path d="M50 10A40 40 0 0 1 90 50L50 50Z" fill="${c}"/></svg>`;
const GLOBE=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="8"/><ellipse cx="50" cy="50" rx="16" ry="38" fill="none" stroke="${c}" stroke-width="6"/><path d="M12 50H88" stroke="${c}" stroke-width="6"/></svg>`;
const DN=(c='#D63A3F',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M14 24L44 54L58 40L88 72" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 74H90V50" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const tl=(y,t,c)=>`<div class="card" style="display:flex;align-items:center;gap:30px;padding:22px 36px"><div class="h" style="font-size:78px;direction:ltr;color:${c}">${y}</div><div class="body" style="font-weight:700;font-size:46px">${t}</div></div>`;
const stat=(n,t)=>`<div class="card" style="flex:1;text-align:center;padding:26px 14px"><div class="h" style="font-size:84px;direction:ltr;line-height:1.1">${n}</div><div class="body" style="font-size:38px;font-weight:700">${t}</div></div>`;
const PH=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="28" y="8" width="44" height="84" rx="9" fill="${c}"/><rect x="35" y="18" width="30" height="56" rx="3" fill="#FFD23F"/><circle cx="50" cy="83" r="4" fill="#FFD23F"/></svg>`;
const XC=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#D63A3F"/><path d="M32 32L68 68M68 32L32 68" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round"/></svg>`;
const OK=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#137A52"/><path d="M28 52L44 68L74 34" fill="none" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CAL=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="14" y="20" width="72" height="68" rx="10" fill="${c}"/><rect x="28" y="8" width="8" height="20" rx="4" fill="${c}"/><rect x="64" y="8" width="8" height="20" rx="4" fill="${c}"/><rect x="24" y="40" width="52" height="40" fill="#FFD23F"/></svg>`;
const EGG=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 8C30 8 18 40 18 60A32 32 0 0 0 82 60C82 40 70 8 50 8Z" fill="${c}"/></svg>`;
const FUEL=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="18" y="12" width="44" height="78" rx="8" fill="${c}"/><rect x="26" y="22" width="28" height="20" rx="3" fill="#FFD23F"/><path d="M62 30H72Q82 30 82 42V70Q82 78 74 78" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/></svg>`;
const MEAT=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><ellipse cx="46" cy="52" rx="34" ry="26" fill="${c}"/><circle cx="72" cy="46" r="9" fill="#FFD23F"/><circle cx="72" cy="46" r="3.5" fill="${c}"/></svg>`;
const MILK=(c='#1B1A2E',s=150)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M34 8H66V26L78 40V92H22V40L34 26Z" fill="${c}"/><rect x="34" y="52" width="32" height="22" fill="#FFD23F"/></svg>`;
const BAR=(label,icon,pct,val,col,txtcol='#FAFAF7')=>`<div style="display:flex;align-items:center;gap:20px;margin-bottom:20px"><div style="width:96px;flex:none">${icon}</div><div style="flex:1;direction:ltr"><div style="width:${pct}%;min-width:150px;background:${col};border-radius:20px;padding:6px 22px 10px;display:flex;justify-content:space-between;align-items:center;color:${txtcol}"><span class="h" style="font-size:56px;line-height:1.2">${val}</span></div></div><div class="body" style="width:150px;font-size:36px;font-weight:700;flex:none">${label}</div></div>`;
const src16='Nov 2016';
const SRC=`<div class="tag" style="margin-top:18px;font-size:30px;color:#4a4963">متوسط أسعار أمريكا، <bdi dir="ltr">Nov 2016 vs Nov 2026</bdi> · <bdi dir="ltr">BLS</bdi></div>`;
const two=(i1,l1,a1,b1,p1,i2,l2,a2,b2,p2)=>`<div style="display:flex;gap:24px;margin-top:34px">
  <div class="card" style="flex:1;text-align:center">${i1}<div class="tag" style="font-size:36px">${l1}</div><div class="h" style="font-size:52px;direction:ltr;white-space:nowrap">${a1} ← ${b1}</div><div class="h" style="font-size:84px;direction:ltr;color:#D63A3F">${p1}</div></div>
  <div class="card" style="flex:1;text-align:center">${i2}<div class="tag" style="font-size:36px">${l2}</div><div class="h" style="font-size:52px;direction:ltr;white-space:nowrap">${a2} ← ${b2}</div><div class="h" style="font-size:84px;direction:ltr;color:#D63A3F">${p2}</div></div></div>`;
module.exports={series:'2016 ضد 2026 <bdi dir="ltr">#1</bdi>',slides:[
{ground:'ink',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;gap:30px;white-space:nowrap">${CUP('#FFD23F',170)}<div style="${H(112,'direction:ltr;line-height:1;white-space:nowrap')}">4.31$ ← 9.33$</div></div>
 <div class="h" style="font-size:112px;margin-top:40px;line-height:1.3;white-space:nowrap">سعر القهوة <span class="hl">تضاعف!</span></div>
 <div class="body" style="font-size:50px;margin-top:30px;color:#c9c8d8">من 2016 لـ 2026، بأرقام رسمية.</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic';color:#FFD23F">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:88px">الأسعار ارتفعت <span class="hl"><bdi dir="ltr">39%</bdi></span> بس خلال 10 سنين.</div>
 <div style="display:flex;gap:30px;margin-top:50px;align-items:center;justify-content:center">
  <div class="card" style="text-align:center"><div class="h" style="font-size:96px;direction:ltr">+39%</div><div class="body" style="font-size:40px">الأسعار عموماً</div></div>
  <div class="h" style="font-size:90px">؟</div>
  <div class="card" style="text-align:center">${CUP('#D63A3F',90)}<div class="h" style="font-size:96px;direction:ltr;color:#D63A3F">+117%</div><div class="body" style="font-size:40px">القهوة</div></div></div>
 <div class="h" style="font-size:70px;margin-top:50px">بس ليش القهوة أكتر بكتير؟</div></div>`},
{ground:'marker',body:`<div class="main">
 <div class="h" style="font-size:80px">أول شي: التضخم العام</div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:30px;text-align:center"><div class="body" style="font-size:40px;font-weight:700">اللي كان بـ</div><div class="h" style="font-size:140px;direction:ltr;line-height:1.1">100$</div><div class="body" style="font-size:40px;font-weight:700">بتشرين تاني 2016 صار بـ</div><div class="h" style="font-size:140px;direction:ltr;color:#D63A3F;line-height:1.1">139$</div><div class="sub" style="direction:ltr;font-size:36px">Inflation · CPI</div></div>
 <div class="tag" style="margin-top:14px;font-size:30px">مؤشر أسعار المستهلك الأمريكي <bdi dir="ltr">CPI-U</bdi>: 241.4 ← 336.0 · <bdi dir="ltr">BLS</bdi></div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:80px"><span class="hl">القهوة</span> واللحمة</div>
 ${two(CUP('#1B1A2E',110),'قهوة مطحونة، باوند','4.31$','9.33$','+117%',MEAT('#1B1A2E',110),'لحمة مفرومة، باوند','3.60$','6.76$','+88%')}
 <div class="card" style="margin-top:30px;text-align:center"><div class="body" style="font-size:46px;font-weight:700">القهوة اللي كانت <bdi dir="ltr">4.31$</bdi> صارت أكتر من الضعف.</div></div>
 ${SRC}</div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:80px">والبنزين <span class="hl">والبيض</span> كمان</div>
 ${two(FUEL('#1B1A2E',110),'بنزين عادي، غالون','2.19$','3.95$','+81%',EGG('#1B1A2E',110),'بيض، دزينة','1.32$','2.30$','+74%')}
 <div class="card" style="margin-top:30px;text-align:center"><div class="body" style="font-size:46px;font-weight:700">الاتنين فوق متوسط التضخم (<bdi dir="ltr">+39%</bdi>).</div></div><div class="card" style="margin-top:20px;text-align:center"><div class="body" style="font-size:40px">يعني بنود يومية زادت أسرع من المتوسط.</div></div>
 ${SRC}</div>`},
{ground:'ink',body:`<div class="main" style="justify-content:flex-start;top:190px">
 <div class="h" style="font-size:78px">مين طلع فوق <span class="hl">المتوسط</span>؟</div>
 <div style="margin-top:34px">
 ${BAR('قهوة',CUP('#FFD23F',80),100,'+117%','#D63A3F')}
 ${BAR('لحمة',MEAT('#FFD23F',80),75,'+88%','#D63A3F')}
 ${BAR('بنزين',FUEL('#FFD23F',80),69,'+81%','#D63A3F')}
 ${BAR('بيض',EGG('#FFD23F',80),63,'+74%','#D63A3F')}
 ${BAR('المتوسط',GLOBE('#FFD23F',80),33,'+39%','#FFD23F','#1B1A2E')}
 ${BAR('حليب',MILK('#FFD23F',80),24,'+28%','#137A52')}
 </div>
 <div class="body" style="font-size:40px;margin-top:6px">حتى الحليب ارتفع، بس أقل من المتوسط.</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:84px;margin-bottom:30px">الغلط الشائع</div>
 <div style="background:#D63A3F;border-radius:36px;padding:30px 44px"><div class="tag" style="font-size:40px">✕ غلط</div><div class="h" style="font-size:58px">«التضخم <bdi dir="ltr">39%</bdi>» يعني كل شي زاد <bdi dir="ltr">39%</bdi></div></div>
 <div style="background:#137A52;border-radius:36px;padding:30px 44px;margin-top:26px"><div class="tag" style="font-size:40px">✓ صح</div><div class="h" style="font-size:54px">المتوسط بيخبّي الفروقات، وكل سلعة إلها رقمها</div></div>
 <div style="display:flex;align-items:center;gap:20px;margin-top:26px">${PIE('#FFD23F',90)}<div class="body" style="font-size:42px">إنت بتحس بسلّتك إنت، مش بالمتوسط</div></div></div>`},
{ground:'marker',body:`<div class="main" style="justify-content:space-between;top:200px;bottom:175px">
 <div><div class="h" style="font-size:96px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:22px;margin-top:24px">
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">الأسعار ارتفعت حوالي <b><bdi dir="ltr">39%</bdi></b> بـ 10 سنين (أمريكا).</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">القهوة <b><bdi dir="ltr">+117%</bdi></b>، واللحمة <b><bdi dir="ltr">+88%</bdi></b>، والبنزين <b><bdi dir="ltr">+81%</bdi></b>.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">المتوسط بيخبّي الفروقات.</div></div></div>
 <div style="background:#1B1A2E;color:#FAFAF7;border-radius:36px;padding:34px 44px"><div class="tag" style="color:#FFD23F;font-size:38px">قاعدة السلّة</div><div class="h" style="font-size:60px">قارن سلّتك إنت، مش المتوسط</div></div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:88px">دورك: <span class="hl">إنت شو بتتذكّر؟</span></div>
 <div class="body" style="font-size:52px;margin-top:40px;font-weight:700">شو كان سعره بـ 2016 وبتتذكّره لهلأ؟</div>
 <div class="card" style="margin-top:36px;text-align:center"><div class="body" style="font-size:44px">اكتبلنا بالتعليقات 👇 وبنحسبلك الفرق بالأرقام.</div></div>
 <div class="tag" style="margin-top:40px;font-size:30px;color:#4a4963;line-height:1.7">المصادر: <bdi dir="ltr">BLS</bdi> (<bdi dir="ltr">CPI-U</bdi> وسلاسل الأسعار <bdi dir="ltr">APU</bdi>، تشرين تاني 2016 و2026)، وإعادة نشر <bdi dir="ltr">FRED</bdi> (<bdi dir="ltr">St. Louis Fed</bdi>). أسعار أمريكا لأنها الأوثق بالتوثيق، وأسعار بلدك غير. معلومة، مش نصيحة مالية.</div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
