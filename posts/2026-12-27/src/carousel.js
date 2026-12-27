const {icon}=require('../../../tools/slide_lib');
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.3;font-size:${px}px;${extra}`;
const BELL=(c='#1B1A2E',s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M50 10C32 10 24 24 24 40V58L14 72H86L76 58V40C76 24 68 10 50 10Z" fill="${c}"/><circle cx="50" cy="84" r="9" fill="${c}"/></svg>`;
const BM=(c,s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 8H76V92L50 70L24 92Z" fill="${c}"/></svg>`;
const SEND=(c,s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M6 46L94 8L70 92L48 62L30 78L32 56Z" fill="${c}"/></svg>`;
const ARW=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M24 76L70 30M36 28H72V64" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const QM=(c,s=200)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><text x="50" y="72" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="70" text-anchor="middle" fill="#1B1A2E">?</text></svg>`;
const CUP=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M18 30H72V62A22 22 0 0 1 50 84H40A22 22 0 0 1 18 62Z" fill="${c}"/><path d="M72 40H80A12 12 0 0 1 80 64H70" fill="none" stroke="${c}" stroke-width="8"/><rect x="30" y="14" width="8" height="10" rx="4" fill="${c}"/><rect x="48" y="10" width="8" height="14" rx="4" fill="${c}"/></svg>`;
const HOME=(c,s=120)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><path d="M8 48L50 12L92 48H80V88H20V48Z" fill="${c}"/><rect x="42" y="58" width="16" height="30" fill="#FFD23F"/></svg>`;
const COIN=(c,s=120,t='1¢')=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}"/><circle cx="50" cy="50" r="35" fill="none" stroke="#1B1A2E" stroke-width="4" opacity=".5"/><text x="50" y="64" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="38" text-anchor="middle" fill="#1B1A2E">${t}</text></svg>`;
const XC=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#D63A3F"/><path d="M32 32L68 68M68 32L32 68" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round"/></svg>`;
const OK=(s=90)=>`<svg width="${s}" height="${s}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#137A52"/><path d="M28 52L44 68L74 34" fill="none" stroke="#FAFAF7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const opt=(l,t,st='',ltr=false)=>`<div style="display:flex;align-items:center;gap:26px;background:#FAFAF7;color:#1B1A2E;border:4px solid #1B1A2E;border-radius:36px;padding:20px 36px 24px;margin-top:24px;${st}"><div style="${H(70,'background:#FFD23F;border-radius:22px;width:96px;text-align:center;flex:none')}">${l}</div><div style="${H(60,ltr?'direction:ltr':'')}">${t}</div></div>`;
const optD=(l,t,st='')=>`<div style="display:flex;align-items:center;gap:26px;background:#2a2943;color:#FAFAF7;border:3px solid #3b3a5a;border-radius:36px;padding:20px 36px 24px;margin-top:24px;${st}"><div style="${H(70,'background:#FFD23F;color:#1B1A2E;border-radius:22px;width:96px;text-align:center;flex:none')}">${l}</div><div style="${H(56)}">${t}</div></div>`;
const FOOT=(t)=>`<div class="tag" style="margin-top:30px;font-size:34px;color:#4a4963">${t}</div>`;
module.exports={series:'اختبر نفسك <bdi dir="ltr">#1</bdi>',slides:[
{ground:'ink',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div style="display:flex;align-items:center;gap:30px">${QM('#FFD23F',200)}<div style="${H(120,'line-height:1.1')}">3 أسئلة</div></div>
 <div class="h" style="font-size:112px;margin-top:40px;white-space:nowrap">كم بتجيب <span class="hl">من 3؟</span></div>
 <div class="body" style="font-size:50px;margin-top:30px;color:#c9c8d8">اختبار بزنس، وكل جواب بيعلّمك شي.</div>
 <div style="position:absolute;bottom:-30px;left:130px;font:700 40px 'IBM Plex Sans Arabic';color:#FFD23F">اسحب ←</div></div>`},
{ground:'paper',body:`<div class="main">
 <div style="display:flex;align-items:center;gap:20px"><span style="background:#FFD23F;border-radius:999px;padding:4px 30px 8px;font:700 40px 'IBM Plex Sans Arabic'">سؤال 1 · احسبها</span></div>
 <div style="display:flex;align-items:center;gap:24px;margin-top:20px"><div style="flex:none">${CUP('#1B1A2E',100)}</div><div class="h" style="font-size:58px">كافيه باع <bdi dir="ltr">100</bdi> كاسة بـ <bdi dir="ltr">3$</bdi>، وتكلفته الكاملة <bdi dir="ltr">220$</bdi>. كم الربح؟</div></div>
 ${opt('A','<bdi dir="ltr">300$</bdi>')}${opt('B','<bdi dir="ltr">80$</bdi>')}${opt('C','<bdi dir="ltr">220$</bdi>')}
 <div class="body" style="font-size:40px;margin-top:30px;font-weight:700">فكّر ثواني… بعدين اسحب للجواب</div></div>`},
{ground:'marker',body:`<div class="main">
 <div style="display:flex;align-items:center;gap:20px">${OK(90)}<div class="h" style="font-size:84px">الجواب: <bdi dir="ltr">B</bdi> · <bdi dir="ltr">80$</bdi></div></div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:30px;text-align:center"><div class="h" style="font-size:80px;direction:ltr;line-height:1.3">100 × 3$ = 300$</div><div class="body" style="font-size:40px;font-weight:700">الإيراد <span style="direction:ltr;display:inline-block">Revenue</span></div></div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:20px;text-align:center"><div class="h" style="font-size:80px;direction:ltr;line-height:1.3">300$ − 220$ = <span style="color:#137A52">80$</span></div><div class="body" style="font-size:40px;font-weight:700">الربح <span style="direction:ltr;display:inline-block">Profit</span></div></div>
 <div style="display:flex;align-items:center;gap:16px;margin-top:24px">${XC(70)}<div class="body" style="font-size:40px">الغلط الشائع: <bdi dir="ltr">A</bdi> هو الإيراد، مش الربح.</div></div></div>`},
{ground:'paper',body:`<div class="main">
 <span style="background:#FFD23F;border-radius:999px;padding:4px 30px 8px;font:700 40px 'IBM Plex Sans Arabic';align-self:flex-start">سؤال 2</span>
 <div style="display:flex;align-items:center;gap:24px;margin-top:20px"><div style="flex:none">${HOME('#1B1A2E',100)}</div><div class="h" style="font-size:66px">أي واحد منهم مصروف <span class="hl" style="white-space:nowrap">ثابت؟</span></div></div>
 ${opt('A','إيجار المحل')}${opt('B','حليب الكاسة')}${opt('C','كيس التغليف')}
 <div class="body" style="font-size:40px;margin-top:30px;font-weight:700">تلميح: شو بتدفعه حتى لو ما بعت ولا كاسة؟</div></div>`},
{ground:'marker',body:`<div class="main">
 <div style="display:flex;align-items:center;gap:20px">${OK(90)}<div class="h" style="font-size:84px">الجواب: <bdi dir="ltr">A</bdi> · الإيجار</div></div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:30px"><div class="h" style="font-size:60px">ثابت <span style="direction:ltr;display:inline-block">Fixed</span></div><div class="body" style="font-size:42px;font-weight:700">بتدفعه بعت أو ما بعت: الإيجار.</div></div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:20px"><div class="h" style="font-size:60px">متغيّر <span style="direction:ltr;display:inline-block">Variable</span></div><div class="body" style="font-size:42px;font-weight:700">بيزيد مع كل كاسة: الحليب والتغليف.</div></div>
 <div style="display:flex;align-items:center;gap:16px;margin-top:24px">${XC(70)}<div class="body" style="font-size:40px">الغلط الشائع: تحسب القهوة وتنسى الإيجار.</div></div></div>`},
{ground:'ink',body:`<div class="main">
 <span style="background:#FFD23F;color:#1B1A2E;border-radius:999px;padding:4px 30px 8px;font:700 40px 'IBM Plex Sans Arabic';align-self:flex-start">سؤال 3 · قصة حقيقية</span>
 <div style="display:flex;align-items:center;gap:24px;margin-top:20px"><div style="flex:none">${COIN('#FFD23F',110)}</div><div class="h" style="font-size:54px">البنس الأمريكي قيمته <bdi dir="ltr">1¢</bdi>، وتكلفة صنعه <bdi dir="ltr">3.69¢</bdi> (2024). ربح ولا خسارة؟</div></div>
 ${optD('A','ربح')}${optD('B','خسارة')}${optD('C','لا ربح ولا خسارة')}
 <div class="tag" style="margin-top:26px;font-size:30px;color:#c9c8d8">المصدر: <bdi dir="ltr">U.S. Mint 2024 Annual Report</bdi></div></div>`},
{ground:'marker',body:`<div class="main">
 <div style="display:flex;align-items:center;gap:20px">${OK(90)}<div class="h" style="font-size:84px">الجواب: <bdi dir="ltr">B</bdi> · خسارة</div></div>
 <div class="card" style="background:#FAFAF7;border:3px solid #1B1A2E;margin-top:30px;text-align:center"><div class="h" style="font-size:78px;direction:ltr;line-height:1.3">1¢ − 3.69¢ = <span style="color:#D63A3F">−2.69¢</span></div><div class="body" style="font-size:40px;font-weight:700">خسارة على كل بنس</div></div>
 <div class="card" style="background:#1B1A2E;color:#FAFAF7;margin-top:20px;text-align:center"><div class="h" style="font-size:96px;direction:ltr;color:#FFD23F;line-height:1.2">−85.3M$</div><div class="body" style="font-size:40px;font-weight:700">خسارة الدولة على البنس بسنة 2024</div></div>
 <div class="body" style="font-size:38px;margin-top:22px">وأوقفوا صنعه بتشرين تاني 2025.</div>
 <div class="tag" style="margin-top:10px;font-size:28px">المصادر: <bdi dir="ltr">U.S. Mint 2024 Annual Report</bdi> · <bdi dir="ltr">St. Louis Fed</bdi> (2026)</div></div>`},
{ground:'paper',body:`<div class="main" style="justify-content:space-between;top:170px;bottom:215px">
 <div><div class="h" style="font-size:92px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:18px;margin-top:20px">
  <div style="background:#fff;border:3px solid #e4e2d8;border-radius:36px;padding:16px 40px" class="body">الإيراد − <b>كل</b> التكلفة = الربح.</div>
  <div style="background:#fff;border:3px solid #e4e2d8;border-radius:36px;padding:16px 40px" class="body">الإيجار ثابت، والحليب متغيّر.</div>
</div>
  <div style="background:#FFD23F;border-radius:36px;padding:26px 40px;margin-top:20px"><div class="tag" style="font-size:36px">قاعدة الربح</div><div class="h" style="font-size:56px">الإيراد ناقص كل التكلفة، مش المكوّنات بس</div></div></div>
 <div class="card" style="text-align:center"><div class="h" style="font-size:50px">كم جبت من <bdi dir="ltr">3</bdi>؟ اكتب رقمك 👇</div><div class="body" style="font-size:32px;font-weight:700;margin-top:4px">وتحدّى صاحبك · معلومة، مش نصيحة مالية</div></div></div>`},
{ground:'marker',hideChrome:true,body:`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px">
 ${icon('ink',260)}
 <div class="h" style="font-size:150px;margin-top:20px">احكيلي بزنس</div>
 <div style="font:700 58px 'IBM Plex Sans Arabic';direction:ltr;margin-top:10px">@ehkeeli.business</div>
 <div class="body" style="font-size:54px;margin-top:40px;font-weight:700">كل يوم كلمة بزنس… ببساطة</div>
 <div style="margin-top:50px;display:flex;align-items:center;gap:20px;background:#1B1A2E;color:#FFD23F;border-radius:999px;padding:16px 60px 22px;font:800 66px 'Baloo Bhaijaan 2'">${BELL('#FFD23F',70)}تابعنا${ARW('#FFD23F',80)}</div>
 <div style="margin-top:50px;display:flex;gap:50px;align-items:center;font:700 44px 'IBM Plex Sans Arabic'"><span style="display:flex;align-items:center;gap:12px">${BM('#1B1A2E',70)}احفظ</span><span style="display:flex;align-items:center;gap:12px">${SEND('#1B1A2E',70)}ابعت لصاحبك</span></div></div>`},
]};
