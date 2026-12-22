// usage: node tools/series/cover.js OUT.jpg "حلقة 1" "مرزوق صار غني؟!" "300$"   (series cover: Ink ground, Marzouq big, title position fixed)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');const CH=require(root+'/assets/series/marzouq/chars.js');const C=CH.C;
const [out,ep,title,sticker]=process.argv.slice(2);
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
body{width:1080px;height:1920px;overflow:hidden;background:${C.ink};position:relative}
.pill{position:absolute;left:50%;transform:translateX(-50%);top:262px;background:${C.marker};color:${C.ink};font:800 70px/1.2 'Baloo Bhaijaan 2';padding:8px 50px 14px;border-radius:60px;white-space:nowrap}
.t{position:absolute;left:40px;right:40px;top:420px;text-align:center;font:800 118px/1.2 'Baloo Bhaijaan 2';color:${C.paper};white-space:nowrap}
.t span{background:linear-gradient(${C.marker},${C.marker}) no-repeat right 70%/100% 70%;color:${C.ink};padding:0 .14em}
.st{position:absolute;right:70px;top:700px;background:${C.paper};border:8px solid ${C.ink};border-radius:50px;padding:6px 40px 18px;font:800 120px/1.1 'Baloo Bhaijaan 2';color:${C.drop};direction:ltr;transform:rotate(6deg);box-shadow:0 0 0 8px ${C.marker}}
</style></head><body>
<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><circle cx="540" cy="1150" r="470" fill="${C.marker}" opacity=".16"/><circle cx="540" cy="1150" r="340" fill="${C.marker}" opacity=".16"/>
<g transform="translate(540 1500) scale(2.0)">${CH.CHARS.marzouq({eyes:'wide',brows:'up',mouth:'shock',armL:150,armR:150,look:[0,0],phase:1.1})}</g>
<g transform="translate(190 1500) scale(1.0)">${CH.CHARS.lulu({eyes:'dry',brows:'raise1',mouth:'flat',look:[.9,0]})}</g></svg>
<div class="pill">قهوة مرزوق · ${ep}</div><div class="t"><span>${title}</span></div><div class="st">${sticker}</div></body></html>`;
fs.writeFileSync(root+'/preview/_cover.html',html);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+root+'/preview/_cover.html');await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:out,type:'jpeg',quality:95});await b.close();fs.unlinkSync(root+'/preview/_cover.html');})();
