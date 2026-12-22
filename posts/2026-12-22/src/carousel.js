const {wordmark}=require('../../../tools/slide_lib');
const row=(label,val,w)=>`<div style="display:flex;align-items:center;gap:28px;margin:18px 0"><div style="width:250px;font:700 44px 'IBM Plex Sans Arabic'">${label}</div><div style="flex:1;height:54px;background:#e9e7dc;border-radius:14px;overflow:hidden;direction:rtl"><div style="width:${w}%;height:100%;background:#1B1A2E;border-radius:14px"></div></div><div style="width:200px;text-align:left;direction:ltr;font:800 52px 'Baloo Bhaijaan 2'">${val}</div></div>`;
module.exports={series:'كلمة بزنس',slides:[
{ground:'paper',body:`<div class="main" style="top:190px;bottom:190px;justify-content:center">
 <div class="h" style="font-size:80px;color:#4a4963">بعت بـ 10,000 دولار؟</div>
 <div class="h" style="font-size:150px;margin-top:10px;line-height:1.25">يعني <span class="hl">ربحت</span> 10,000؟</div>
 <div style="margin-top:80px;width:fit-content;border-radius:32px;background:#1B1A2E;color:#FAFAF7;padding:30px 48px;font:700 54px/1.6 'IBM Plex Sans Arabic'">كلمة بزنس <bdi>#1</bdi><br>الإيراد <span class="en">Revenue</span> والربح <span class="en">Profit</span></div>
 </div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:104px">الإيراد <span class="en" style="font-size:52px;color:#4a4963">Revenue</span></div>
 <div class="body" style="font-size:56px;margin-top:20px">كل المصاري اللي <span class="hl">دخلت</span> من البيع، قبل ما تدفع ولا قرش.</div>
 <div class="card" style="margin-top:56px;text-align:center"><div class="sub" style="font-size:42px">مثلاً: كافيه باع هالشهر بـ</div><div class="h" style="font-size:150px;direction:ltr;line-height:1.2">10,000$</div><div class="tag" style="color:#4a4963">هاد هو الإيراد</div></div>
 </div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:104px;margin-bottom:26px">بس الكافيه عليه <span class="hl">مصاريف</span></div>
 ${row('إيجار','3,000$',33)}${row('رواتب','4,000$',44)}${row('قهوة وحليب','2,000$',22)}
 <div style="height:3px;background:#1B1A2E;margin:30px 0 18px"></div>
 <div style="display:flex;justify-content:space-between;align-items:center"><div class="h" style="font-size:56px">مجموع المصاريف</div><div class="h" style="font-size:76px;direction:ltr">9,000$</div></div>
 </div>`},
{ground:'paper',body:`<div class="main">
 <div class="h" style="font-size:104px">الربح <span class="en" style="font-size:52px;color:#4a4963">Profit</span></div>
 <div class="body" style="font-size:56px;margin-top:14px">الإيراد ناقص المصاريف. هاد اللي بيضل بجيبك فعلياً.</div>
 <div class="card" style="margin-top:50px;direction:ltr;display:flex;align-items:center;justify-content:center;gap:26px;padding:50px 20px;font-family:'Baloo Bhaijaan 2';font-weight:800;font-size:76px"><span>10,000</span><span style="color:#4a4963">−</span><span>9,000</span><span style="color:#4a4963">=</span><span class="hl" style="margin:0 -.18em">1,000$</span></div>
 <div class="sub" style="margin-top:34px;text-align:center">الربح: 1,000 دولار بس. مش 10,000.</div>
 </div>`},
{ground:'ink',body:`<div class="main">
 <div class="h" style="font-size:92px">ممكن الإيراد يكبر… والشركة <span class="hl">خسرانة</span></div>
 <div class="card" style="margin-top:56px"><div class="sub" style="font-size:42px">مثلاً: محل إيراده <bdi dir="ltr">100,000$</bdi> ومصاريفه <bdi dir="ltr">110,000$</bdi></div>
 <div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px"><div class="h" style="font-size:60px">النتيجة: خسارة</div><div class="h" style="font-size:96px;direction:ltr;color:#D63A3F">−10,000$</div></div></div>
 <div class="body" style="font-size:64px;margin-top:44px">العبرة بالربح، مش بالإيراد.</div>
 </div>`},
{ground:'marker',body:`<div class="main" style="justify-content:space-between;gap:40px;top:200px;bottom:175px">
 <div><div class="h" style="font-size:96px">يعني باختصار…</div>
 <div style="display:flex;flex-direction:column;gap:28px;margin-top:24px">
  <div style="background:#FAFAF7;border-radius:36px;padding:24px 44px"><div class="h" style="font-size:66px">الإيراد</div><div class="body" style="font-size:56px;font-weight:700">كل اللي دخل.</div></div>
  <div style="background:#FAFAF7;border-radius:36px;padding:24px 44px"><div class="h" style="font-size:66px"><span class="hl">الربح</span></div><div class="body" style="font-size:56px;font-weight:700">اللي بقي بعد المصاريف.</div></div></div></div>
 <div style="background:#1B1A2E;color:#FAFAF7;border-radius:36px;padding:34px 44px;display:flex;flex-direction:column;gap:26px">
  <div class="h" style="font-size:60px">تابعنا للمزيد</div>${wordmark('ink',60)}</div>
 </div>`},
]};
