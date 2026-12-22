// usage: node tools/series/render.js SCRIPT.json VOICEDIR OUTDIR [--workers 4] [--only a-b] [--cover COVER.jpg]
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{spawnSync}=require('child_process');
const root=path.resolve(__dirname,'../..');
const [scriptP,voiceD,outD]=process.argv.slice(2,5).map(p=>path.resolve(p));
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:d};
const TL=require('./timeline')(scriptP,voiceD);fs.mkdirSync(outD,{recursive:true});
// sfx cues (file, time, dB relative to voice) - times follow the same story beats as ep1.page.js
const L=TL.byId,w=(id,k)=>L[id].words[k].s,wE=(id,k)=>L[id].words[k].e;
const S=root+'/assets/series/marzouq/sfx/',G=root+'/assets/sfx/';
const sfx=[
 {t:w('g1',2)-0.1,f:S+'shutter-roll.mp3',db:-12},
 {t:L.g1.t1-0.2+0.5,f:G+'pop.mp3',db:-11},
 {t:L.m1.t0-0.05,f:G+'whoosh.mp3',db:-14},
 ...[3,4,5].map(k=>({t:w('g2',k)+0.55,f:S+'cash-register.mp3',db:-13})),
 {t:w('g2',6)+0.4,f:S+'cash-register.mp3',db:-13},{t:w('g2',6)+0.9,f:S+'cash-register.mp3',db:-13},
 ...[0,1,2].map(k=>({t:w('g2',3+k)-0.35,f:G+'pop.mp3',db:-14})),
 {t:L.m2.t0+0.05,f:S+'cheer-pop.mp3',db:-12},{t:L.m2.t0+0.05,f:G+'hit.mp3',db:-14},
 {t:L.l1.t0-0.35,f:G+'whoosh-fast.mp3',db:-16},
 {t:w('l1',4)-0.1,f:G+'pop.mp3',db:-11},{t:w('l1',5)-0.05,f:G+'snap.mp3',db:-13},
 {t:w('l2',1)-0.1,f:G+'tick.mp3',db:-14},{t:w('l2',7)-0.1,f:G+'tick.mp3',db:-14},
 {t:L.m3.t0+0.0,f:G+'pop.mp3',db:-15},
 {t:L.m3.t1+0.3,f:S+'door-bell.mp3',db:-9},{t:L.m3.t1+0.3,f:G+'impact-boom.mp3',db:-18},
 {t:L.m3.t1+0.8,f:S+'paper-slide.mp3',db:-12},
 {t:L.g4.t0-0.35,f:G+'whoosh.mp3',db:-14},
 {t:w('g3',7)-0.1,f:G+'pop.mp3',db:-13},
];
fs.writeFileSync(outD+'/timeline.json',JSON.stringify({lines:TL.lines.map(l=>({id:l.id,who:l.who,t0:l.t0,t1:l.t1,tempo:l.tempo,file:l.file})),sfx,end:TL.end}));
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
const chars=fs.readFileSync(root+'/assets/series/marzouq/chars.js','utf8'),page=fs.readFileSync(__dirname+'/ep1.page.js','utf8');
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{width:1080px;height:1920px;overflow:hidden;background:#1B1A2E}
#world,#ov,#vig{position:absolute;left:0;top:0;width:1080px;height:1920px}#world{transform-origin:0 0}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;direction:rtl}#ov,#vig{pointer-events:none}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(27,26,46,0) 35%,rgba(27,26,46,.9) 100%)}
.bub{position:absolute;background:#FAFAF7;border:7px solid #1B1A2E;border-radius:50px;padding:20px 30px 26px;font:800 56px/1.5 'Baloo Bhaijaan 2';text-align:center;direction:rtl;color:#1B1A2E;box-shadow:9px 11px 0 rgba(27,26,46,.2)}
.bub .tail{position:absolute;top:100%;margin-top:0;overflow:visible}
.bw{padding:0 8px;border-radius:14px;display:inline-block;line-height:1.35}.bw.on{background:#FFD23F}
.cap{position:absolute;left:50px;right:50px;top:1362px;display:flex;justify-content:center}
.cap .g{display:flex;gap:14px;background:rgba(27,26,46,.93);border-radius:34px;padding:12px 30px 18px;font:800 70px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl;box-shadow:0 8px 0 rgba(0,0,0,.18)}
.cap .w{padding:0 12px;border-radius:16px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.hook{position:absolute;left:46px;right:46px;top:262px;background:#FFD23F;border:8px solid #1B1A2E;border-radius:46px;padding:14px 20px 34px;text-align:center;box-shadow:11px 13px 0 #1B1A2E;color:#1B1A2E}
.hook .h1{font:800 104px/1.25 'Baloo Bhaijaan 2'}.hook .h2{font:800 96px/1.1 'Baloo Bhaijaan 2';margin-top:4px}
.zero{display:inline-block;font:800 200px/.7 'Baloo Bhaijaan 2';color:#D63A3F;vertical-align:-22px;-webkit-text-stroke:10px #1B1A2E;paint-order:stroke fill;padding:0 10px}
.num{position:absolute;left:50%;top:300px;font:800 230px/1 'Baloo Bhaijaan 2';color:#FFD23F;-webkit-text-stroke:18px #1B1A2E;paint-order:stroke fill;direction:ltr;white-space:nowrap;text-shadow:0 12px 0 rgba(27,26,46,.35)}
.card{position:absolute;left:50%;top:262px;width:900px;background:#FAFAF7;border:8px solid #1B1A2E;border-radius:40px;padding:10px 30px 22px;text-align:center;box-shadow:10px 12px 0 #1B1A2E;color:#1B1A2E}
.card .ct{font:700 30px 'IBM Plex Sans Arabic';color:#137A52;letter-spacing:1px}
.card .cab{display:flex;justify-content:center;align-items:baseline;gap:34px;direction:rtl}
.card .ca{font:800 108px/1.15 'Baloo Bhaijaan 2'}.card .cb{font:800 90px/1.15 'Baloo Bhaijaan 2'}
.hlw{font:700 84px 'IBM Plex Sans Arabic';display:inline-block;direction:ltr;padding:0 .22em;background:linear-gradient(#FFD23F,#FFD23F) no-repeat left 60%/calc(var(--p,0)*100%) 80%}
.card .row{font:800 46px/1.4 'Baloo Bhaijaan 2';display:block}.card b{display:inline-block;width:56px;height:56px;line-height:52px;border-radius:50%;color:#FAFAF7;font-size:40px;margin-left:12px}
.card b.ok{background:#137A52}.card b.no{background:#D63A3F}
.tag{position:absolute;left:50%;top:262px;background:#1B1A2E;color:#FFD23F;border-radius:36px;padding:16px 44px 20px;text-align:center;font:800 64px/1.2 'Baloo Bhaijaan 2';white-space:nowrap;border:6px solid #FFD23F}
.tag small{display:block;font:700 36px 'IBM Plex Sans Arabic';color:#FAFAF7}
</style></head><body><div id="stage"><div id="world"><svg id="worldsvg" width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"></svg></div><div id="vig"></div><div id="ov"></div></div>
<script>${chars}</script><script>const TL=${JSON.stringify({byId:TL.byId,end:TL.end})};</script><script>${page}</script></body></html>`;
const hp=outD+'/page.html';fs.writeFileSync(hp,html);
(async()=>{
 const b=await chromium.launch();const N=+arg('--workers',4),fps=30,n=Math.ceil(TL.end*fps);
 let [f0,f1]=(arg('--only','0-'+(n-1))).split('-').map(Number);
 const fd=outD+'/frames';fs.mkdirSync(fd,{recursive:true});
 const work=async(id)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);
  for(let f=f0+id;f<=f1;f+=N){await p.evaluate(t=>setT(t),f/fps);await p.screenshot({path:`${fd}/f${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});}};
 await Promise.all([...Array(N)].map((_,i)=>work(i)));await b.close();console.log('frames',f0,f1,'of',n,'end',TL.end.toFixed(2));
})();
