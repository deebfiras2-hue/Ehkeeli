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
module.exports={series:'قصة شركة <bdi dir="ltr">#1</bdi>',slides:[
{ground:'ink',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;gap:40px">${BAG('#FFD23F',220)}<div style="${H(230,'direction:ltr;line-height:1')}">2B$</div></div>
 <div class="h" style="font-size:108px;margin-top:40px;line-height:1.3">تطبيق توصيل جمع <span class="hl">2 مليار</span> دولار</div>
 <div class="body" style="font-size:52px;margin-top:36px;color:#c9c8d8">قصة طلبات، من الكويت للبورصة.</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic';color:#FFD23F">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:100px">كيف تطبيق وجبات صار بقيمة <span class="hl">10 مليار</span>؟</div>
 <div style="display:flex;gap:30px;margin-top:60px;align-items:center;justify-content:center">
  <div class="card" style="text-align:center">${BAG('#1B1A2E',150)}<div class="h" style="font-size:54px">تطبيق</div></div>
  <div class="h" style="font-size:90px">←</div>
  <div class="card" style="text-align:center">${BLD('#1B1A2E',150)}<div class="h" style="font-size:54px">بورصة دبي</div></div></div>
 <div class="body" style="font-size:54px;margin-top:60px">القصة بثلاث محطات… تابع.</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:92px">ثلاث محطات</div>
 <div style="display:flex;flex-direction:column;gap:26px;margin-top:40px">
  ${tl('2004','بدأت بالكويت كخدمة طلب أكل أونلاين','#137A52')}
  ${tl('2015','انضمت لشركة Delivery Hero الألمانية','#1B1A2E')}
  ${tl('2024','دخلت بورصة دبي (DFM) بـ اكتتاب عام','#D63A3F')}</div>
 <div class="tag" style="margin-top:24px;color:#4a4963">شركة <bdi dir="ltr">Delivery Hero</bdi> مدرجة ببورصة فرانكفورت</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:88px">اليوم شغالة بـ <span class="hl">8 دول</span></div>
 <div style="display:flex;gap:24px;margin-top:44px">${stat('6M+','زبون نشط')}${stat('65K+','مطعم ومتجر')}</div>
 <div style="display:flex;gap:24px;margin-top:24px">${stat('119K','سائق توصيل')}${stat('8','دول')}</div>
 <div class="body" style="font-size:40px;margin-top:30px;color:#c9c8d8">الإمارات، الكويت، قطر، البحرين، مصر، عُمان، الأردن، العراق.</div>
 <div class="tag" style="margin-top:10px;color:#c9c8d8">The National، 10 Dec 2024 (أرقام أيلول 2024)</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:90px">شو يعني <span class="hl">اكتتاب</span>؟</div>
 <div class="sub" style="margin-top:10px">Initial Public Offering (IPO)</div>
 <div class="card" style="display:flex;align-items:center;gap:30px;margin-top:34px">${PIE('#137A52',140)}<div class="body" style="font-weight:700">الشركة بتبيع جزء صغير منها للناس لأول مرة.</div></div>
 <div class="card" style="margin-top:26px"><div class="tag" style="font-size:38px;color:#4a4963">مثلاً</div><div class="body" style="font-weight:700">مطعم قيمته <bdi dir="ltr">100,000$</bdi> باع <bdi>20%</bdi> منه ← جمع <bdi dir="ltr">20,000$</bdi> للتوسع.</div></div></div>`},
{ground:'marker',body:`<div class="main">
 <div class="h" style="font-size:84px">وطلبات؟ نفس الفكرة</div>
 <div class="h" style="font-size:230px;direction:ltr;line-height:1.1;margin-top:10px">2B$</div>
 <div class="body" style="font-size:52px;font-weight:700">بيعت <bdi>20%</bdi> منها بسعر <bdi dir="ltr">1.60 AED</bdi> للسهم.</div>
 <div class="card" style="margin-top:30px;background:#FAFAF7;border:3px solid #1B1A2E"><div class="body" style="font-weight:700">أكبر اكتتاب تكنولوجيا بالعالم 2024، وأكبر اكتتاب بالخليج.</div></div>
 <div class="tag" style="margin-top:12px">The National، Gibson Dunn، Dec 2024</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:84px;margin-bottom:30px">الغلط الشائع</div>
 <div style="background:#D63A3F;border-radius:36px;padding:30px 44px"><div class="tag" style="font-size:40px">✕ غلط</div><div class="h" style="font-size:62px">اكتتاب ضخم = السهم أكيد بيطلع</div></div>
 <div style="background:#137A52;border-radius:36px;padding:30px 44px;margin-top:26px"><div class="tag" style="font-size:40px">✓ صح</div><div class="h" style="font-size:58px">طلبات سكّرت أول يوم أقل بـ <bdi>6.8%</bdi> من سعر الاكتتاب</div></div>
 <div style="display:flex;align-items:center;gap:20px;margin-top:26px">${DN('#D63A3F',90)}<div class="body" style="font-size:42px"><bdi dir="ltr">1.60 → 1.49 AED</bdi></div></div></div>`},
{ground:'marker',body:`<div class="main" style="justify-content:space-between;top:200px;bottom:175px">
 <div><div class="h" style="font-size:96px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:22px;margin-top:24px">
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">بدأت بالكويت <b>2004</b>، وصارت بـ <b>8</b> دول.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">الاكتتاب = بيع جزء صغير من الشركة للناس.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">السعر بيتحرك، حتى بعد اكتتاب ضخم.</div></div></div>
 <div style="background:#1B1A2E;color:#FAFAF7;border-radius:36px;padding:34px 44px"><div class="tag" style="color:#FFD23F;font-size:38px">قاعدة الاكتتاب</div><div class="h" style="font-size:60px">الشركة بتبيع جزء منها لتكبر، والسعر بيقرره السوق</div></div></div>`},
{ground:'paper',body:`<div class="main" style="justify-content:flex-start;top:190px">
 <div class="h" style="font-size:80px">المصادر</div>
 <div class="body" style="font-size:36px;line-height:1.7;margin-top:20px">• جريدة <bdi dir="ltr">The National</bdi>، <bdi dir="ltr">10 Dec 2024</bdi>: طلبات جمعت <bdi dir="ltr">Dh7.5bn</bdi> (<bdi dir="ltr">$2.04bn</bdi>)، سعر <bdi dir="ltr">Dh1.60</bdi>، أغلقت أول يوم <bdi>6.8%</bdi> تحت السعر عند <bdi dir="ltr">Dh1.49</bdi>، الأرقام التشغيلية (أيلول 2024).<br>• مكتب <bdi dir="ltr">Gibson Dunn</bdi> وموقع <bdi dir="ltr">Gulf Business</bdi> (ديسمبر 2024): أكبر اكتتاب تكنولوجيا بالعالم 2024 وأكبر اكتتاب بالخليج، بيع <bdi>20%</bdi> من الأسهم.<br>• مكتب <bdi dir="ltr">King &amp; Spalding</bdi>: بدأت بالكويت 2004، وانضمت لشركة <bdi dir="ltr">Delivery Hero</bdi> سنة 2015.<br><br>مثال المطعم مثال مبسّط بأرقام مقرّبة. معلومة، مش نصيحة مالية.</div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
