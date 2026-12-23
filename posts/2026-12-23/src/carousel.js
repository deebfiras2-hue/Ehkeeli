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
const bar=(h)=>`<div style="display:flex;flex-direction:row;height:${h}px;border-radius:26px;overflow:hidden;direction:rtl;border:3px solid #1B1A2E">${parts.map(p=>`<div style="width:${p[1]/4*100}%;background:${p[2]}"></div>`).join('')}<div style="width:7.5%;background:#FFD23F"></div></div>`;
const leg=(c,t,v)=>`<div style="display:flex;align-items:center;gap:22px;margin:11px 0"><div style="width:38px;height:38px;border-radius:10px;background:${c};border:3px solid #1B1A2E;flex:none"></div><div style="font:700 44px 'IBM Plex Sans Arabic'">${t}</div><div style="margin-right:auto;${H(52,'direction:ltr')}">${v}</div></div>`;
module.exports={series:'شو ورا السعر؟ #1',slides:[
{ground:'ink',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;gap:40px">${CUP('#FFD23F',220)}<div style="${H(230,'direction:ltr;line-height:1')}">4$</div></div>
 <div class="h" style="font-size:112px;margin-top:40px;line-height:1.3">وين راحت <span class="hl"><bdi dir="ltr">4$</bdi></span>؟</div>
 <div class="body" style="font-size:52px;margin-top:40px;color:#c9c8d8">كاسة قهوة وحدة. فككناها لك.</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic';color:#FFD23F">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:104px">شو فكرك أغلى شي بالكاسة؟</div>
 <div style="display:flex;gap:30px;margin-top:60px">
  <div class="card" style="flex:1;text-align:center">${CUP('#1B1A2E',150)}<div class="h" style="font-size:60px">البن</div></div>
  <div class="card" style="flex:1;text-align:center">${PPL('#1B1A2E',150)}<div class="h" style="font-size:60px">الموظفين</div></div>
  <div class="card" style="flex:1;text-align:center">${BLD('#1B1A2E',150)}<div class="h" style="font-size:60px">الإيجار</div></div></div>
 <div class="body" style="font-size:54px;margin-top:60px">الجواب <span class="hl">مفاجئ</span>… تابع.</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:96px">هيك بتتوزع <span class="hl"><bdi dir="ltr">4$</bdi></span></div>
 <div style="margin-top:40px">${bar(110)}</div>
 <div style="margin-top:36px">${leg('#1B1A2E','الموظفين','1.36$')}${leg('#137A52','قهوة وحليب وكاسة','0.87$')}${leg('#D63A3F','ضرائب','0.58$')}${leg('#8a88a8','إيجار وكهربا','0.42$')}${leg('#c9c8d8','مصاريف ثانية','0.47$')}${leg('#FFD23F','ربح صافي','0.30$')}</div>
 <div class="tag" style="margin-top:14px;color:#4a4963">تقديرات تقريبية، مبنية على كافيه بأوروبا 2024</div></div>`},
{ground:'ink',body:`<div class="main">
 <div style="display:flex;align-items:center;gap:36px">${PPL('#FFD23F',200)}<div><div class="h" style="font-size:96px">الموظفين</div><div class="sub">أكبر حصة بالكاسة</div></div></div>
 <div class="h" style="font-size:230px;direction:ltr;line-height:1.1;margin-top:30px;color:#FFD23F">1.36$</div>
 <div class="body" style="font-size:56px">أكتر من تلت السعر (حوالي <bdi>34%</bdi>) بتروح على اللي عم يحضّر لك قهوتك.</div></div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:96px">والقهوة نفسها؟ <span class="hl">أقل مما تتخيل</span></div>
 <div style="display:flex;flex-direction:column;gap:22px;margin-top:40px">
  <div class="card" style="display:flex;align-items:center;gap:30px">${CUP('#137A52',110)}<div class="body" style="font-weight:700">قهوة وحليب وكاسة</div><div class="h" style="margin-right:auto;font-size:70px;direction:ltr">0.87$</div></div>
  <div class="card" style="display:flex;align-items:center;gap:30px">${TAX('#D63A3F',110)}<div class="body" style="font-weight:700">ضرائب</div><div class="h" style="margin-right:auto;font-size:70px;direction:ltr">0.58$</div></div>
  <div class="card" style="display:flex;align-items:center;gap:30px">${BLD('#1B1A2E',110)}<div class="body" style="font-weight:700">إيجار وكهربا</div><div class="h" style="margin-right:auto;font-size:70px;direction:ltr">0.42$</div></div></div>
 <div class="sub" style="margin-top:34px">يعني البن والحليب والكاسة مع بعض: حوالي <bdi>22%</bdi> بس.</div></div>`},
{ground:'marker',body:`<div class="main">
 <div class="h" style="font-size:96px">وربح الكافيه؟</div>
 <div class="h" style="font-size:250px;direction:ltr;line-height:1.1;margin-top:20px">0.30$</div>
 <div class="body" style="font-size:56px;font-weight:700">30 سنت بس، حوالي <bdi>7.5%</bdi> من السعر.</div>
 <div style="margin-top:40px;background:#FAFAF7;border-radius:36px;padding:30px 44px;border:3px solid #1B1A2E" class="body">مثلاً: لو باع <bdi>100</bdi> كاسة باليوم، الربح <bdi dir="ltr">30$</bdi> بس.</div></div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:84px;margin-bottom:34px">الغلط الشائع</div>
 <div style="background:#D63A3F;border-radius:36px;padding:34px 44px"><div class="tag" style="font-size:40px">✕ غلط</div><div class="h" style="font-size:66px">القهوة غالية لأن البن غالي</div></div>
 <div style="background:#137A52;border-radius:36px;padding:34px 44px;margin-top:30px"><div class="tag" style="font-size:40px">✓ صح</div><div class="h" style="font-size:66px">بتدفع ثمن الناس والمكان قبل البن</div></div></div>`},
{ground:'marker',body:`<div class="main" style="justify-content:space-between;top:200px;bottom:175px">
 <div><div class="h" style="font-size:96px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:22px;margin-top:24px">
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body"><b>1.36$</b> موظفين، أكبر حصة.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">البن والحليب والكاسة: <b>22%</b> بس.</div>
  <div style="background:#FAFAF7;border-radius:36px;padding:22px 44px" class="body">الربح الصافي: <b>30</b> سنت.</div></div></div>
 <div style="background:#1B1A2E;color:#FAFAF7;border-radius:36px;padding:34px 44px"><div class="tag" style="color:#FFD23F;font-size:38px">قاعدة الكاسة</div><div class="h" style="font-size:64px">بتدفع ثمن المكان والناس، مش بس القهوة</div></div></div>`},
{ground:'paper',body:`<div class="main" style="justify-content:flex-start;top:190px">
 <div class="h" style="font-size:80px">المصادر</div>
 <div class="body" style="font-size:38px;line-height:1.7;margin-top:20px">• <bdi dir="ltr">The Irish Times</bdi>، <bdi dir="ltr">26 May 2024</bdi>: تفصيل كاسة قهوة بـ <bdi dir="ltr">€3.50</bdi> في كافيه بإيرلندا: موظفين <bdi dir="ltr">€1.19</bdi>، ضريبة <bdi dir="ltr">€0.47</bdi>، بن <bdi dir="ltr">€0.41</bdi>، حليب <bdi dir="ltr">€0.205</bdi>، كاسة <bdi dir="ltr">€0.15</bdi>، إيجار <bdi dir="ltr">€0.21</bdi>، ربح صافي <bdi dir="ltr">€0.30</bdi>.<br>• <bdi dir="ltr">Daily Mail</bdi>، <bdi dir="ltr">14 May 2024</bdi>: كاسة بـ <bdi dir="ltr">£5</bdi>، الموظفين حوالي <bdi dir="ltr">45%</bdi> من إيرادات الكافيه، والربح حوالي <bdi dir="ltr">50p</bdi>.<br><br>الأرقام بالدولار هنا تقدير تقريبي لكاسة بـ 4$ بنفس النِّسب، والأسعار تختلف من بلد لبلد. معلومة، مش نصيحة مالية.</div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
