// usage: node tools/series/v2/render.js OUTDIR [--workers 4] [--only a-b] [--cover cover.jpg]
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../../..');const outD=path.resolve(process.argv[2]);
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:d};
const vd=root+'/preview/marzouq-ep1-v2/src/voice';const chunks=JSON.parse(fs.readFileSync(vd+'/words.json','utf8'));
const GAP=0.2;const offsets=[];let o=0;chunks.forEach(c=>{offsets.push(+o.toFixed(3));o+=c.dur+GAP});const end=offsets[3]+chunks[3].words.at(-1)[2]+1.2;
fs.mkdirSync(outD,{recursive:true});fs.writeFileSync(outD+'/timeline.json',JSON.stringify({offsets,end,files:chunks.map(c=>c.file)}));
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
const chars=fs.readFileSync(root+'/assets/series/marzouq-human/characters.js','utf8'),page=fs.readFileSync(__dirname+'/page.js','utf8');
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1B1A2E}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden}#ov,#vig{position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none}
#vig{background:radial-gradient(ellipse at 50% 55%,rgba(27,26,46,0) 30%,rgba(27,26,46,.92) 100%)}
.bub{position:absolute;box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 8px;background:#FAFAF7;border:7px solid #1B1A2E;border-radius:50px;padding:6px 26px 14px;font:800 56px/1.35 'Baloo Bhaijaan 2';text-align:center;direction:rtl;color:#1B1A2E;box-shadow:9px 11px 0 rgba(27,26,46,.2)}
.bw{padding:0 8px;border-radius:14px;display:inline-block}.bw.on{background:#FFD23F}
.cap{position:absolute;left:40px;right:40px;top:1340px;display:flex;justify-content:center}
.cap .g{display:flex;gap:12px;background:rgba(27,26,46,.94);border-radius:34px;padding:8px 28px 16px;font:800 76px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl;box-shadow:0 8px 0 rgba(0,0,0,.18);white-space:nowrap}
.cap .w{padding:0 12px;border-radius:16px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.hook{position:absolute;left:46px;right:46px;top:262px;background:#FFD23F;border:8px solid #1B1A2E;border-radius:46px;padding:10px 20px 30px;text-align:center;box-shadow:11px 13px 0 #1B1A2E;color:#1B1A2E}
.hook .h1{font:800 100px/1.25 'Baloo Bhaijaan 2'}.hook .h2{font:800 96px/1.1 'Baloo Bhaijaan 2'}
.x2{position:absolute;right:90px;top:560px;font:800 190px/1 'Baloo Bhaijaan 2';color:#FFD23F;-webkit-text-stroke:16px #1B1A2E;paint-order:stroke fill}
.num{position:absolute;left:0;right:0;top:300px;text-align:center;font:800 250px/1 'Baloo Bhaijaan 2';color:#FFD23F;-webkit-text-stroke:20px #1B1A2E;paint-order:stroke fill;direction:ltr;text-shadow:0 12px 0 rgba(27,26,46,.35)}
.card{position:absolute;left:50%;width:900px;background:#FAFAF7;border:8px solid #1B1A2E;border-radius:40px;padding:8px 30px 20px;text-align:center;box-shadow:10px 12px 0 #1B1A2E;color:#1B1A2E;box-sizing:border-box}
.card .cab{display:flex;justify-content:center;align-items:baseline;gap:34px;direction:rtl}
.card .ca{font:800 104px/1.2 'Baloo Bhaijaan 2'}.card .cb{font:800 96px/1.2 'Baloo Bhaijaan 2'}
.hl{display:inline-block;padding:0 .2em;background:linear-gradient(#FFD23F,#FFD23F) no-repeat right 60%/calc(var(--p,0)*100%) 80%}
.eq{position:absolute;left:0;right:0;top:300px;display:flex;justify-content:center;align-items:center;gap:16px;direction:ltr;font:800 86px/1.2 'Baloo Bhaijaan 2';color:#FAFAF7;-webkit-text-stroke:14px #1B1A2E;paint-order:stroke fill;text-shadow:0 10px 0 rgba(27,26,46,.3)}
.eq .m{color:#FFD23F}.eq .qm{color:#D63A3F;font-size:130px;display:inline-block}
.stamp{position:absolute;left:50%;top:380px;font:800 200px/1.1 'Baloo Bhaijaan 2';color:#FFD23F;background:#1B1A2E;border:12px solid #FFD23F;border-radius:40px;padding:0 50px 20px;white-space:nowrap}
.wipe{position:absolute;left:1080px;top:0;width:1180px;height:1920px;background:#FFD23F;border-left:16px solid #1B1A2E;transform-origin:0 0}
.endc{position:absolute;left:0;right:0;top:290px;text-align:center;color:#1B1A2E}.endc img{display:block;margin:0 auto 6px}
.e1{font:800 150px/1.15 'Baloo Bhaijaan 2'}.e2{display:inline-block;font:800 74px/1.2 'Baloo Bhaijaan 2';background:#1B1A2E;color:#FFD23F;border-radius:50px;padding:0 44px 10px}.e3{font:800 66px 'Baloo Bhaijaan 2';margin-top:18px}
.cap.dark .g{background:#1B1A2E}
.pillc{position:absolute;left:50%;transform:translateX(-50%);top:1385px;background:#1B1A2E;color:#FFD23F;font:800 62px 'Baloo Bhaijaan 2';border-radius:60px;padding:0 50px 12px;white-space:nowrap}
</style></head><body><div id="stage"><svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0"><g id="cam"><g id="bg"></g><g id="dyn"></g></g></svg><div id="vig"></div><div id="ov"></div></div>
<script>window.LOGO="file://${root}/assets/logo/icon-ink.png";window.WD=${JSON.stringify({offsets,end,chunks,endcard:1})};</script><script>${chars}</script><script>${page}</script></body></html>`;
const hp=outD+'/page.html';fs.writeFileSync(hp,html);
(async()=>{const b=await chromium.launch();const N=+arg('--workers',4),fps=30,n=Math.ceil(end*fps);
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text())});await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);return p};
 const cv=arg('--cover');if(cv){const p=await mk();await p.evaluate(()=>{window.COVER=true;setT(0.4);const h=document.querySelector('.hook');h.querySelector('.h1').textContent='باع ذهب إمّه؟';h.querySelector('.h2').remove();document.getElementById('ov').insertAdjacentHTML('beforeend','<div class="pillc">قهوة مرزوق · الحلقة 1</div>')});await p.screenshot({path:cv,type:'jpeg',quality:94});await b.close();return}
 let [f0,f1]=(arg('--only','0-'+(n-1))).split('-').map(Number);const fd=outD+'/frames';fs.mkdirSync(fd,{recursive:true});
 await Promise.all([...Array(N)].map(async(_,i)=>{const p=await mk();for(let f=f0+i;f<=f1;f+=N){await p.evaluate(t=>setT(t),f/fps);await p.screenshot({path:`${fd}/f${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}}));
 await b.close();console.log('frames',f0,f1,'of',n,'end',end.toFixed(2))})();
