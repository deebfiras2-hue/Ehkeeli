const segments=require('./segments.json');
const F=(t,k,dur)=>`class="fx" data-k="${k}" data-at="${t}"${dur?` data-dur="${dur}"`:''}`;
const inv=(s,t,extra='')=>`<span ${F(t,'pop',.35)} style="display:inline-block;background:#1B1A2E;color:#FFD23F;border-radius:22px;padding:0 .28em;${extra}">${s}</span>`;
const hl=(s,t)=>`<span class="hl fx" data-k="hl" data-at="${t}" data-dur=".5">${s}</span>`;
const H=(px,extra='')=>`font-family:'Baloo Bhaijaan 2';font-weight:800;line-height:1.3;font-size:${px}px;${extra}`;
const card=(n,title,desc,t,ground,i)=>`<div ${F(t,'pop',.4).replace('class="fx"','class="fx card"')} style="width:100%;display:flex;align-items:center;gap:34px;margin:9px 0;padding:16px 36px"><div style="${H(76)};flex:none;width:96px;height:96px;border-radius:30px;background:#FFD23F;color:#1B1A2E;display:grid;place-items:center;line-height:1">${n}</div><div><div style="${H(80)}">${title}</div><div style="font:600 42px/1.3 'IBM Plex Sans Arabic';opacity:.8">${desc}</div></div></div>`;
module.exports={segments,scene(k,c){const {at,t0,icon}=c;const fx=c.fx;switch(k){
case 0:return{ground:'marker',html:`<div class="center">
  <div ${F(t0+.1,'bars',.9)} class="fx" style="margin-bottom:40px">${icon('ink',380)}</div>
  <div ${F(at('إنت'),'up',.4)} class="fx" style="${H(88,'white-space:nowrap')}">إنت بتقول احكيلي بزنس…</div>
  <div style="${H(88,'white-space:nowrap')}"><span ${F(at('ونحنا'),'up',.4)} class="fx" style="display:inline-block">ونحنا</span> ${inv('منحكيلك!',at('منحكيلك'))}</div></div>`};
case 1:return{ground:'ink',html:`<div class="center">
  <div ${F(at('البزنس'),'pop',.4)} class="fx" style="${H(150)}">البزنس</div>
  <div ${F(at('والمصاري'),'pop',.4)} class="fx" style="${H(150)}">والمصاري</div>
  <div ${F(at('والاقتصاد'),'pop',.4)} class="fx" style="${H(150)}">والاقتصاد</div>
  <div style="${H(92,'margin-top:50px')}"><span ${F(at('بطريقة'),'up',.4)} class="fx" style="display:inline-block">بطريقة</span> ${hl('سهلة',at('سهلة'))}</div>
  <div ${F(at('مقال'),'fade',.5)} class="fx" style="font:600 42px/1.3 'IBM Plex Sans Arabic';margin-top:30px;opacity:.8">حتى لو ما قريت ولا مقال اقتصادي</div></div>`};
case 2:return{ground:'paper',html:`<div class="center" style="justify-content:flex-start;padding-top:20px">
  <div ${F(at('سبع'),'pop',.4)} class="fx" style="${H(120,'margin-bottom:14px')}">${hl('7',at('سبع',0,.15))} أقسام</div>
  ${card(1,'كلمة بزنس','مصطلح واحد بمثال بسيط',at('كلمة بزنس'))}
  ${card(2,'قصة شركة','كيف بدأت وكيف بتكسب',at('قصة شركة'))}
  ${card(3,'الصفقة','شو صار ورا الصفقات الكبيرة',at('والصفقة'))}</div>`};
case 3:return{ground:'ink',html:`<div class="center" style="justify-content:flex-start;padding-top:0">
  ${card(4,'فلوسك','مصاري يومك',at('فلوسك'))}
  ${card(5,'غلط شائع','منكسر الخرافات',at('غلط شائع'))}
  ${card(6,'الخبر بدقيقة','أهم خبر، بدقيقة',at('الخبر'))}
  ${card(7,'اختبر نفسك','جاوب وشوف مستواك',at('واختبر'))}</div>`};
case 4:return{ground:'marker',html:`<div class="center">
  <div ${F(at('يعني'),'up',.4)} class="fx" style="${H(112)}">يعني باختصار…</div>
  <div ${F(at('كل يوم'),'up',.4)} class="fx" style="${H(140,'margin-top:30px')}">كل يوم شي ${inv('جديد',at('جديد'))}</div>
  <div ${F(at('وبدون'),'up',.4)} class="fx" style="${H(100,'margin-top:20px')}">بدون تعقيد</div>
  <div ${F(at('ولا'),'fade',.4)} class="fx" style="font:600 52px 'IBM Plex Sans Arabic';margin-top:22px">ولا مصطلحات صعبة</div></div>`};
case 5:return{ground:'paper',html:`<div class="center">
  <div ${F(t0+.1,'pop',.45)} class="fx" style="margin-bottom:40px">${icon('ink',260)}</div>
  <div ${F(at('احكولنا'),'fade',.4)} class="fx" style="font:700 56px 'IBM Plex Sans Arabic';color:#4a4963">احكولنا بالتعليقات:</div>
  <div style="${H(124,'margin-top:20px')}"><span ${F(at('شو'),'up',.4)} class="fx" style="display:inline-block">شو أكتر كلمة بزنس</span><br>${hl('بتحيرك؟',at('بتحيرك'))}</div></div>`};
case 6:return{ground:'ink',html:`<div class="center">
  <div ${F(t0+.1,'bars',.8)} class="fx" style="margin-bottom:34px">${icon('marker',340)}</div>
  <div ${F(t0+.5,'up',.4)} class="fx" style="${H(140)}">احكيلي بزنس</div>
  <div ${F(at('تابعنا'),'up',.4)} class="fx" style="font:700 58px/1.5 'IBM Plex Sans Arabic';margin-top:14px">تابعنا لتفهم البزنس ببساطة</div>
  <div ${F(at('احكيلي'),'pop',.4)} class="fx" style="margin-top:44px;background:#FFD23F;color:#1B1A2E;border-radius:999px;padding:12px 56px 18px;font:700 56px 'IBM Plex Sans Arabic';direction:ltr">@ehkeeli.business</div></div>`};
}}};
