// usage: node overlay.js PLAN.json BG.mp4 OUT.mp4
// Renders captions / number cards / hook line / @tag with headless Chromium (browser does the Arabic shaping)
// as transparent PNG frames, runs tools/overlap_check.js every 3rd frame, overlays them on BG.mp4 (video only).
const {chromium}=require('playwright');const {check}=require('../overlap_check');const fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const [planP,bgP,outP]=process.argv.slice(2).map(p=>path.resolve(p));const plan=JSON.parse(fs.readFileSync(planP,'utf8'));
const font=f=>'file://'+path.resolve(__dirname,'../../assets/fonts/'+f);
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:800;src:url(${font('baloo-bhaijaan-2-arabic-800-normal.woff2')});unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F}
@font-face{font-family:B;font-weight:800;src:url(${font('baloo-bhaijaan-2-latin-800-normal.woff2')})}
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
#tag{position:absolute;top:70px;left:60px;font:800 34px B;color:#FAFAF7;background:rgba(27,26,46,.72);padding:4px 22px 8px;border-radius:999px;direction:ltr}
#cap{position:absolute;left:60px;right:60px;top:1180px;height:240px;display:flex;align-items:center;justify-content:center}
.g{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;background:#1B1A2E;border-radius:36px;padding:14px 30px 24px;font:800 88px/1.25 B;color:#FAFAF7;max-width:940px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.w{padding:0 14px;border-radius:18px}.w.on{background:#FFD23F;color:#1B1A2E}
#hook{position:absolute;left:60px;right:60px;top:820px;display:flex;justify-content:center}
#hook div{font:800 104px/1.25 B;color:#1B1A2E;background:#FFD23F;border-radius:40px;padding:18px 40px 30px;text-align:center;max-width:920px;box-shadow:0 12px 40px rgba(0,0,0,.4)}
#num{position:absolute;left:60px;right:60px;top:150px;height:490px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:80px;transform-origin:50% 50%}
#num .n{font:800 170px/1 B;color:#FFD23F;background:#1B1A2E;border-radius:48px;padding:10px 60px 40px;direction:ltr;box-shadow:0 14px 44px rgba(0,0,0,.45)}
#num .n.rise{color:#FAFAF7;background:#137A52}#num .n.drop{color:#FAFAF7;background:#D63A3F}
#num .l{font:800 60px/1.3 B;color:#1B1A2E;background:#FAFAF7;border-radius:26px;padding:6px 30px 14px}
</style></head><body><div id="tag">@ehkeeli.business</div><div id="hook"></div><div id="num"></div><div id="cap"></div>
<script>
const P=${JSON.stringify(plan)};const ease=x=>1-Math.pow(1-x,3);
function setT(t){
 const h=document.getElementById('hook');const hk=P.hook;let hh='';if(hk&&t<hk.t1)hh='<div>'+hk.text+'</div>';if(h._h!==hh){h.innerHTML=hh;h._h=hh}
 const n=document.getElementById('num');let nn='',sc=1;for(const x of P.numbers){if(t>=x.t0&&t<x.t1){nn='<div class="n '+(x.tone||'')+'">'+x.n+'</div>'+(x.label?'<div class="l">'+x.label+'</div>':'');sc=0.6+0.4*ease(Math.min(1,(t-x.t0)/0.25));break}}
 if(n._h!==nn){n.innerHTML=nn;n._h=nn}n.style.transform='scale('+sc+')';
 const c=document.getElementById('cap');let ch='';for(const g of P.groups){if(t>=g.t0&&t<g.t1){ch='<div class="g">'+g.words.map(w=>'<span class="w'+(t>=w.s-0.03&&t<w.e+0.05?' on':'')+'">'+w.w+'</span>').join('')+'</div>';break}}
 if(c._h!==ch){c.innerHTML=ch;c._h=ch}
}
window.setT=setT;</script></body></html>`;
const hp=path.join(path.dirname(outP),'overlay.html');fs.writeFileSync(hp,html);
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);
 const fps=30,n=Math.round(plan.end*fps);
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-i',bgP,'-f','image2pipe','-framerate','30','-c:v','png','-i','-','-filter_complex','[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]','-map','[v]','-c:v','libx264','-crf','18','-preset','medium','-r','30','-frames:v',String(n),outP],{stdio:['pipe','inherit','inherit']});
 const bad=[];fs.mkdirSync(path.join(path.dirname(outP),'ovl'),{recursive:true});
 for(let f=0;f<n;f++){const t=f/fps;await p.evaluate(t=>setT(t),t);
  if(f%3===0)for(const v of await check(p,1080,1920))bad.push({t:+t.toFixed(2),...v});
  const buf=await p.screenshot({type:'png',omitBackground:true});if(f%60===0)fs.writeFileSync(path.join(path.dirname(outP),'ovl',`o${String(f).padStart(5,'0')}.png`),buf);
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
 fs.writeFileSync(path.join(path.dirname(outP),'overlap.json'),JSON.stringify(bad,null,1));
 console.log(bad.length?'OVERLAP CHECK FAILED '+JSON.stringify(bad.slice(0,5)):'overlap check: PASS ('+Math.ceil(n/3)+' frames checked)');if(bad.length)process.exit(2);
})();
