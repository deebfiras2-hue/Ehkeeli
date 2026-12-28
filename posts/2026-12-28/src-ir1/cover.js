// cover: Samer sweating in the studio + «قيمة شركتي؟» + series tag (title inside the 3:4 grid crop y 240-1680)
const {chromium}=require('playwright');const fs=require('fs');const IR=require('../../../tools/investor_room');const {check}=require('../../../tools/overlap_check');
const css=fs.readFileSync('../../../tools/brand.css','utf8').replace(/\.\.\/assets/g,'/home/user/Ehkeeli/assets');
const html=`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>${css}body{width:1080px;height:1920px;overflow:hidden;position:relative;background:#1B1A2E}</style></head><body>
<div style="position:absolute;inset:0">${IR.set()}</div>
<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;background:rgba(27,26,46,.35)"></div>
<div style="position:absolute;left:${540-374}px;top:300px;width:748px;height:792px;direction:ltr"><div style="transform:scale(2.2);transform-origin:0 0;width:340px;height:360px">${IR.founder()}</div></div>
<div style="position:absolute;left:0;right:0;top:1000px;display:flex;justify-content:center"><div style="background:#FFD23F;color:#1B1A2E;border:8px solid #1B1A2E;border-radius:44px;padding:0 56px;font:800 150px/1.75 'Baloo Bhaijaan 2';box-shadow:0 24px 60px rgba(0,0,0,.45)">قيمة شركتي؟</div></div>
<div style="position:absolute;left:0;right:0;top:1300px;display:flex;justify-content:center"><div style="background:#FAFAF7;color:#1B1A2E;border:5px solid #1B1A2E;border-radius:999px;padding:0 44px;font:700 62px/1.75 'IBM Plex Sans Arabic'">غرفة المستثمرين <span style="opacity:.6">·</span> <bdi dir="ltr">#1</bdi></div></div>
<script>document.getElementById('S_sweat').style.opacity=1;document.getElementById('S_mouth').style.opacity=1;document.getElementById('S_smile').style.opacity=0;document.getElementById('S_mouth').style.transform='scaleY(.55)';document.getElementById('S_brows').style.transform='translateY(-8px)'</script></body></html>`;
fs.writeFileSync('../../../build/cover-ir1.html',html);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file:///home/user/Ehkeeli/build/cover-ir1.html');await p.evaluate(()=>document.fonts.ready);
const bad=await check(p,1080,1920);console.log('cover text check',bad.length?JSON.stringify(bad):'PASS');
await p.screenshot({path:'../REEL/investor-room-1-cover.jpg',type:'jpeg',quality:92});await b.close();if(bad.length)process.exit(2)})();
