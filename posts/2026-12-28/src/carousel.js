const {icon}=require('../../../tools/slide_lib');
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.3;font-size:${px}px;${extra}`;
const BELL=(c='#1B1A2E',s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 10C32 10 24 24 24 40V58L14 72H86L76 58V40C76 24 68 10 50 10Z" fill="${c}"/><circle cx="50" cy="84" r="9" fill="${c}"/></svg>`;
const BM=(c,s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c,s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
const ARW=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 76L70 30M36 28H72V64" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const QM=(c,s=200)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><text x="50" y="72" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="70" text-anchor="middle" fill="#1B1A2E">?</text></svg>`;
const CUP=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const HOME=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M8 48L50 12L92 48H80V88H20V48Z" fill="${c}"/><rect x="42" y="58" width="16" height="30" fill="#FFD23F"/></svg>`;
const PIG=(c,s=100)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><ellipse cx="46" cy="56" rx="34" ry="26" fill="${c}"/><circle cx="82" cy="52" r="10" fill="${c}"/><rect x="26" y="76" width="10" height="14" rx="3" fill="${c}"/><rect x="54" y="76" width="10" height="14" rx="3" fill="${c}"/><path d="M30 34L36 20L46 32" fill="${c}"/><rect x="38" y="30" width="22" height="6" rx="3" fill="#FFD23F"/></svg>`;
const COIN=(c,s=120,t='1¢')=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><circle cx="50" cy="50" r="35" fill="none" stroke="#1B1A2E" stroke-width="4" opacity=".5"/><text x="50" y="64" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="38" text-anchor="middle" fill="#1B1A2E">${t}</text></svg>`;
const XC=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#D63A3F"/><path d="M32 32L68 68M68 32L32 68" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round"/></svg>`;
const OK=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#137A52"/><path d="M28 52L44 68L74 34" fill="none" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const DOC=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M22 8H62L80 26V92H22Z" fill="${c}"/><path d="M62 8V26H80" fill="#FFD23F"/><path d="M34 44H68M34 58H68M34 72H54" stroke="#1B1A2E" stroke-width="6" stroke-linecap="round"/></svg>`;
const WAL=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="10" y="24" width="80" height="58" rx="12" fill="${c}"/><rect x="58" y="44" width="32" height="20" rx="8" fill="#FFD23F"/><circle cx="72" cy="54" r="5" fill="#1B1A2E"/></svg>`;
const SHLD=(c,s=100)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 8L84 22V50Q84 76 50 92Q16 76 16 50V22Z" fill="${c}"/><path d="M34 50L46 62L68 38" fill="none" stroke="#FFD23F" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CARD=(c,s=100)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="56" rx="10" fill="${c}"/><rect x="8" y="36" width="84" height="12" fill="#FFD23F"/></svg>`;
const CAL=(c,s=100)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect x="12" y="20" width="76" height="68" rx="10" fill="${c}"/><rect x="12" y="20" width="76" height="20" rx="10" fill="#FFD23F"/><path d="M34 56L66 82M66 56L34 82" stroke="#FAFAF7" stroke-width="8" stroke-linecap="round"/></svg>`;
const BAGS=(c,s=100)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 40H82L88 90H12Z" fill="${c}"/><path d="M34 40V30A16 16 0 0 1 66 30V40" fill="none" stroke="${c}" stroke-width="8"/></svg>`;
const row=(ic,t,sub)=>`<div style="display:flex;align-items:center;gap:26px;background:#fff;border:3px solid #e4e2d8;border-radius:36px;padding:18px 36px;margin-top:20px"><div style="flex:none">${ic}</div><div><div class="h" style="font-size:54px;line-height:1.2">${t}</div><div class="body" style="font-size:36px;font-weight:600;color:#4a4963">${sub}</div></div></div>`;
const LTR=(t)=>`<bdi dir="ltr">${t}</bdi>`;
const E=(a)=>a;
module.exports={series:'فلوسك <bdi dir="ltr">#2</bdi>',slides:[
{ground:'marker',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;justify-content:center;gap:34px">${DOC('#1B1A2E',210)}<div class="h" style="font-size:150px;direction:ltr;line-height:1.1">1,000$</div></div>
 <div class="h" style="font-size:106px;margin-top:40px;white-space:nowrap;text-align:center;color:#1B1A2E">ليش بيوصلك <span style="background:#1B1A2E;color:#FFD23F;border-radius:22px;padding:0 .2em">أقل</span>؟</div>
 <div class="body" style="font-size:48px;margin-top:26px;font-weight:700;text-align:center">الراتب الإجمالي مش الصافي</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic'">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:70px">على قسيمة راتبك <span class="hl">رقمين</span> مختلفين.</div>
 <div style="display:flex;gap:24px;margin-top:40px">
  <div class="card" style="flex:1;text-align:center">${DOC('#1B1A2E',110)}<div class="h" style="font-size:90px;direction:ltr;line-height:1.2">1,000$</div><div class="body" style="font-size:40px;font-weight:700">إجمالي</div><div class="tag" style="direction:ltr;color:#4a4963">Gross</div></div>
  <div class="card" style="flex:1;text-align:center;background:#FFD23F;border-color:#1B1A2E">${WAL('#1B1A2E',110)}<div class="h" style="font-size:90px;direction:ltr;line-height:1.2">900$</div><div class="body" style="font-size:40px;font-weight:700">صافي</div><div class="tag" style="direction:ltr">Net</div></div></div>
 <div class="body" style="font-size:46px;margin-top:36px;font-weight:700">أيّهم اللي بيوصل <span class="hl">جيبتك</span>؟ والأرقام مثلاً.</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:72px">المعادلة <span class="hl">بسيطة</span></div>
 <div class="card" style="margin-top:34px;text-align:center"><div class="h" style="font-size:78px;direction:ltr;line-height:1.35">1,000$ − 100$ = <span style="color:#FFD23F">900$</span></div>
  <div style="display:flex;justify-content:space-between;direction:ltr;margin-top:10px" class="body"><span style="font-size:36px">Gross</span><span style="font-size:36px">Deductions</span><span style="font-size:36px;color:#FFD23F">Net</span></div></div>
 <div class="card" style="margin-top:24px"><div class="body" style="font-size:44px">الراتب الإجمالي <b>−</b> الخصومات <b>=</b> الراتب الصافي</div><div class="sub" style="font-size:36px">الخصومات: كل شي بينشال قبل ما توصلك الفلوس.</div></div></div>`},
{ground:'paper',body:`<div class="main" style="top:150px">
 <div class="h" style="font-size:66px">شو ممكن <span class="hl">ينخصم</span>؟</div>
 ${row(SHLD('#1B1A2E',90),'تأمين وضمان اجتماعي','حسب بلدك وشركتك')}
 ${row(CARD('#1B1A2E',90),'قسط قرض أو سلفة','اللي أخدته من الشركة')}
 ${row(CAL('#1B1A2E',90),'أيام غياب بدون راتب','حسب عقدك')}
 ${row(DOC('#1B1A2E',90),'ضريبة دخل','في بلدان، وفي بلدان لأ')}
 <div class="tag" style="margin-top:22px;font-size:32px;color:#4a4963">مثلاً عامّة. قسيمتك هي المرجع.</div></div>`},
{ground:'marker',body:`<div class="main">
 <span style="background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:4px 30px 8px;font:700 40px 'IBM Plex Sans Arabic';align-self:flex-start">مثال حقيقي</span>
 <div class="h" style="font-size:78px;margin-top:20px;line-height:1.3">في الإمارات ما في <span style="background:#1B1A2E;color:#FFD23F;border-radius:20px;padding:0 .2em">ضريبة دخل</span> على الراتب</div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:30px"><div class="body" style="font-size:42px;font-weight:700">ومع هيك، الصافي ممكن يكون أقل من الإجمالي: قرض، سلفة، غياب.</div></div>
 <div class="tag" style="margin-top:22px;font-size:28px;color:#3a3820">المصادر: <bdi dir="ltr">PwC Worldwide Tax Summaries (UAE)</bdi> · <bdi dir="ltr">The National</bdi> (2022)</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:70px">أكبر <span class="hl">غلطة</span> بالراتب</div>
 <div style="display:flex;align-items:center;gap:26px;background:#2a2943;border:3px solid #D63A3F;border-radius:36px;padding:26px 36px;margin-top:34px">${XC(90)}<div><div class="h" style="font-size:56px">تخطّط مصاريفك على الإجمالي</div><div class="body" style="font-size:38px;color:#c9c8d8">1,000$ وإنت فعلياً معك 900$.</div></div></div>
 <div style="display:flex;align-items:center;gap:26px;background:#2a2943;border:3px solid #137A52;border-radius:36px;padding:26px 36px;margin-top:24px">${OK(90)}<div><div class="h" style="font-size:56px">خطّط على الصافي</div><div class="body" style="font-size:38px;color:#c9c8d8">الرقم اللي بيوصل جيبتك فعلاً.</div></div></div>
 <div class="body" style="font-size:40px;margin-top:30px;color:#FFD23F;font-weight:700">هيك ما بتخلص فلوسك قبل آخر الشهر.</div></div>`},
{ground:'paper',body:`<div class="main" style="top:150px">
 <div class="h" style="font-size:66px">مثلاً على صافي <span class="hl" style="direction:ltr;display:inline-block">900$</span></div>
 <div class="body" style="font-size:38px;font-weight:600;color:#4a4963">بقاعدة <bdi dir="ltr">50/30/20</bdi> من <span>فلوسك <bdi dir="ltr">#1</bdi></span></div>
 ${row(HOME('#1B1A2E',90),'<bdi dir="ltr">450$</bdi> · أساسيات','إيجار، أكل، مواصلات')}
 ${row(BAGS('#1B1A2E',90),'<bdi dir="ltr">270$</bdi> · رغبات','طلعات، تسوّق')}
 ${row(PIG('#1B1A2E',90),'<bdi dir="ltr">180$</bdi> · ادخار','أول ما ينزل الراتب')}
 <div class="tag" style="margin-top:22px;font-size:30px;color:#4a4963">أرقام تعليمية، مش نصيحة مالية.</div></div>`},
{ground:'paper',body:`<div class="main" style="justify-content:space-between;top:170px;bottom:215px">
 <div><div class="h" style="font-size:92px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:18px;margin-top:20px">
  <div style="background:#fff;border:3px solid #e4e2d8;border-radius:36px;padding:16px 40px" class="body">الإجمالي − الخصومات = الصافي.</div>
  <div style="background:#fff;border:3px solid #e4e2d8;border-radius:36px;padding:16px 40px" class="body">اللي بيوصلك هو الصافي.</div></div>
  <div style="background:#FFD23F;border-radius:36px;padding:26px 40px;margin-top:20px"><div class="tag" style="font-size:36px">قاعدة الصافي</div><div class="h" style="font-size:56px">خطّط بالرقم اللي بيوصل جيبتك</div></div></div>
 <div class="card" style="text-align:center"><div class="h" style="font-size:48px">إنت بتخطّط بالإجمالي ولا بالصافي؟ 👇</div><div class="body" style="font-size:32px;font-weight:700;margin-top:4px">شوف ريل اليوم: السعر · معلومة، مش نصيحة مالية</div></div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
