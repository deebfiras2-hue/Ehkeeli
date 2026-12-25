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
module.exports={series:'غلط شائع <bdi dir="ltr">#1</bdi>',slides:[
{ground:'ink',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;gap:36px;white-space:nowrap">${PH('#FFD23F',170)}<div style="${H(124,'direction:ltr;line-height:1;white-space:nowrap')}">500$ ← 600$</div></div>
 <div class="h" style="font-size:104px;margin-top:40px;line-height:1.3;white-space:nowrap">التقسيط <span class="hl">مش مجاني!</span></div>
 <div class="body" style="font-size:52px;margin-top:30px;color:#c9c8d8">حتى لو كتبوا «بدون فوائد».</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic';color:#FFD23F">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:96px">ليش موبايل سعره <span class="hl"><bdi dir="ltr">500$</bdi></span> كاش، بالتقسيط بيصير أغلى؟</div>
 <div style="display:flex;gap:30px;margin-top:60px;align-items:center;justify-content:center">
  <div class="card" style="text-align:center">${PH('#1B1A2E',150)}<div class="h" style="font-size:54px;direction:ltr">500$ كاش</div></div>
  <div class="h" style="font-size:90px">؟</div>
  <div class="card" style="text-align:center">${CAL('#1B1A2E',150)}<div class="h" style="font-size:54px">تقسيط</div></div></div>
 <div class="body" style="font-size:54px;margin-top:60px">خلينا نحسبها… تابع.</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:84px">مثال بسيط <span class="tag" style="font-size:44px;color:#4a4963">(مثلاً)</span></div>
 <div style="display:flex;gap:24px;margin-top:40px">
  <div class="card" style="flex:1;text-align:center">${PH('#137A52',110)}<div class="tag" style="font-size:40px">كاش</div><div class="h" style="font-size:100px;direction:ltr;color:#137A52">500$</div></div>
  <div class="card" style="flex:1;text-align:center">${CAL('#D63A3F',110)}<div class="tag" style="font-size:40px">12 شهر</div><div class="h" style="font-size:68px;white-space:nowrap;direction:ltr;color:#D63A3F">12 × 50$</div></div></div>
 <div class="card" style="margin-top:30px;text-align:center"><div class="body" style="font-weight:700;font-size:54px"><bdi dir="ltr">12 × 50 = 600$</bdi></div><div class="body" style="font-size:44px">يعني دفعت <b>100$</b> زيادة.</div></div></div>`},
{ground:'marker',body:`<div class="main">
 <div class="h" style="font-size:86px">المعادلة</div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:34px;text-align:center"><div class="h" style="font-size:66px;line-height:1.5">مجموع الأقساط</div><div class="h" style="font-size:80px">−</div><div class="h" style="font-size:66px">سعر الكاش</div><div class="h" style="font-size:80px">=</div><div class="h" style="font-size:76px;color:#D63A3F">تكلفة التقسيط</div><div class="sub" style="direction:ltr;font-size:38px">Cost of Credit</div></div>
 <div class="body" style="font-size:50px;margin-top:30px;font-weight:700"><bdi dir="ltr">600 − 500 = 100$</bdi> ← <bdi>20%</bdi> فوق السعر</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:88px">والمفاجأة؟ الفائدة الحقيقية <span class="hl">أكبر</span></div>
 <div style="display:flex;align-items:center;gap:30px;margin-top:40px"><div class="h" style="font-size:210px;direction:ltr;line-height:1">≈35%</div><div class="body" style="font-size:48px;font-weight:700">بالسنة<br><span style="font-size:38px;color:#c9c8d8">(نفس مثال الموبايل)</span></div></div>
 <div class="card" style="margin-top:34px"><div class="body" style="font-size:44px;font-weight:600">ليش؟ لأنك ما بتضل ماسك الـ <bdi>500$</bdi> سنة كاملة، بتسدّدها شهر ورا شهر.</div></div>
 <div class="tag" style="margin-top:14px;color:#c9c8d8">حساب تقريبي: 12 قسط شهري بقيمة 50$ مقابل 500$ كاش، معدل شهري ≈ 2.9%</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:84px">والتقسيط صار <span class="hl">بزنس ضخم</span></div>
 <div class="h" style="font-size:210px;direction:ltr;line-height:1.1;margin-top:20px">3.3B$</div>
 <div class="body" style="font-size:50px;font-weight:700">قيمة شركة <bdi dir="ltr">Tabby</bdi> السعودية للدفع بالتقسيط، بعد جولة تمويل بـ <bdi dir="ltr">160M$</bdi> (شباط 2025).</div>
 <div class="card" style="margin-top:26px"><div class="body" style="font-size:42px">يعني الناس كتير بتقسّط، والشركات اللي بتقدّم التقسيط بتربح منه (من رسوم أو فوائد).</div></div>
 <div class="tag" style="margin-top:10px;color:#4a4963">TechCrunch، 11 Feb 2025 · Arab News، Feb 2025</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:84px;margin-bottom:30px">الغلط الشائع</div>
 <div style="background:#D63A3F;border-radius:36px;padding:30px 44px"><div class="tag" style="font-size:40px">✕ غلط</div><div class="h" style="font-size:62px">«بدون فوائد» يعني بدون تكلفة</div></div>
 <div style="background:#137A52;border-radius:36px;padding:30px 44px;margin-top:26px"><div class="tag" style="font-size:40px">✓ صح</div><div class="h" style="font-size:56px">قارن سعر الكاش بمجموع الأقساط</div></div>
 <div style="display:flex;align-items:center;gap:20px;margin-top:26px">${CAL('#FFD23F',90)}<div class="body" style="font-size:42px">وانتبه للرسوم الإدارية إن وُجدت</div></div></div>`},
{ground:'marker',body:`<div class="main" style="justify-content:space-between;top:200px;bottom:175px">
 <div><div class="h" style="font-size:96px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:22px;margin-top:24px">
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">مجموع الأقساط غالباً أكبر من سعر الكاش.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">الفرق هو <b>تكلفة</b> التقسيط، حتى لو ما انكتب فوائد.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">قارن قبل ما توقّع.</div></div></div>
 <div style="background:#1B1A2E;color:#FAFAF7;border-radius:36px;padding:34px 44px"><div class="tag" style="color:#FFD23F;font-size:38px">قاعدة القسط</div><div class="h" style="font-size:60px">اجمع الأقساط، وقارنها بسعر الكاش</div></div></div>`},
{ground:'paper',body:`<div class="main" style="justify-content:flex-start;top:190px">
 <div class="h" style="font-size:80px">المصادر</div>
 <div class="body" style="font-size:36px;line-height:1.7;margin-top:20px">• موقع <bdi dir="ltr">TechCrunch</bdi> (<bdi dir="ltr">11 Feb 2025</bdi>) وصحيفة <bdi dir="ltr">Arab News</bdi> (شباط 2025): جولة <bdi dir="ltr">Series E</bdi> بقيمة <bdi dir="ltr">160M$</bdi> لشركة <bdi dir="ltr">Tabby</bdi> بتقييم <bdi dir="ltr">3.3B$</bdi>. تأكيد إضافي: <bdi dir="ltr">Bloomberg</bdi> (<bdi dir="ltr">12 Feb 2025</bdi>).<br>• مثال الموبايل مثال مبسّط بأرقام مقرّبة (مثلاً) وليس عرضاً حقيقياً من أي متجر. المعدل السنوي ≈ 35% حساب تقريبي بقسط ثابت شهري.<br><br>معلومة، مش نصيحة مالية.</div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
