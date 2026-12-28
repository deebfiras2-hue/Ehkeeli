// usage: node reel_render.js SPEC.js ALIGN.json OUTDIR   -> OUTDIR/silent.mp4 (video only, 1080x1920@30) + OUTDIR/cues.json (sfx times) + contact frames
const {chromium}=require('playwright');const {check}=require('./overlap_check');const fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const icon=require('./icon');
const [specP,alignP,out]=process.argv.slice(2).map(p=>path.resolve(p));fs.mkdirSync(out,{recursive:true});
const spec=require(specP);const al=JSON.parse(fs.readFileSync(alignP,'utf8'));
const chars=al.alignment.characters.map(c=>c.replace(/[\u064e\u0650]/g,"")),cs=al.alignment.character_start_times_seconds,ce=al.alignment.character_end_times_seconds;
const full=chars.join('');const END=ce[ce.length-1]+0.5;
// segments -> time ranges
let pos=0;const segs=spec.segments.map(text=>{const i=full.indexOf(text,pos);if(i<0)throw new Error('segment not found: '+text);pos=i+text.length;return{text,i};});
segs.forEach((s,k)=>{s.t0=k==0?0:cs[s.i]-0.05;});segs.forEach((s,k)=>{s.t1=k<segs.length-1?segs[k+1].t0:END;});
const LN=[];if(spec.lines){let p2=0;spec.lines.forEach((l,i)=>{const j=full.indexOf(l.text,p2);if(j<0)throw new Error('line not found: '+l.text);p2=j+l.text.length;LN.push({w:l.who,a:i==0?0:cs[j]-0.05,b:0});});LN.forEach((l,i)=>l.b=i<LN.length-1?LN[i+1].a:END+1);}
const sfx=[];
const scenes=segs.map((s,k)=>{
  const at=(sub,occ=0,off=0)=>{let j=-1,from=0;for(let n=0;n<=occ;n++){j=s.text.indexOf(sub,from);if(j<0)throw new Error('cue not found '+sub);from=j+1;}return +(cs[s.i+j]+off).toFixed(3);};
  const body=spec.scene(k,{t0:s.t0,t1:s.t1,at,icon,text:s.text,fx:(t,kind)=>{if(kind)sfx.push({t,kind});return `data-at="${t}"`;}});
  return `<section class="scene ${body.ground}" data-who="${body.who||''}" data-first="${k==0?1:0}" data-t0="${s.t0.toFixed(3)}" data-t1="${s.t1.toFixed(3)}">${body.html}</section>`;
});
// caption words
const words=[];{let w='',st=null,en=null;for(let i=0;i<chars.length;i++){const c=chars[i];if(c===' '){if(w){words.push({w,s:st,e:en});w='';}continue;}if(!w)st=cs[i];w+=c;en=ce[i];}if(w)words.push({w,s:st,e:en});}
const groups=[];{let g=[];for(const x of words){g.push(x);if(/[،.؟!:…]$/.test(x.w)||g.length>=3){groups.push(g);g=[];}}if(g.length)groups.push(g);}
const css=fs.readFileSync(path.join(__dirname,'brand.css'),'utf8').replace(/\.\.\/assets/g,'../assets');
const html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
body{width:1080px;height:1920px;overflow:hidden;background:#000;position:relative}#tag{position:absolute;top:290px;right:60px;border:5px solid #1B1A2E;border-radius:999px;padding:4px 40px 10px;font:700 50px 'IBM Plex Sans Arabic';z-index:9}#tag.g2{background:#FFD23F;color:#1B1A2E}#tag.f{background:#FAFAF7;color:#1B1A2E}#tag:empty{display:none}
.scene{position:absolute;inset:0;display:none;overflow:hidden}
.scene.paper{background:#FAFAF7;color:#1B1A2E}.scene.ink{background:#1B1A2E;color:#FAFAF7}.scene.marker{background:#FFD23F;color:#1B1A2E}
.fx{opacity:0}.center{position:absolute;left:60px;right:60px;top:290px;height:900px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.cap{position:absolute;left:60px;right:60px;top:1260px;display:flex;justify-content:center;pointer-events:none}
.cap .g{display:flex;flex-direction:row;gap:18px;background:rgba(27,26,46,.92);border-radius:34px;padding:16px 36px 22px;font:800 76px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl}
.cap .g.f{background:rgba(250,250,247,.96);color:#1B1A2E;border:5px solid #1B1A2E}.cap .g.g2{border:5px solid #FFD23F}.cap .w{padding:0 14px;border-radius:16px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.card{border-radius:40px;padding:28px 44px;text-align:right}
.ink .card{background:#2a2943;border:3px solid #3b3a5a}.paper .card{background:#fff;border:3px solid #e4e2d8}
.bg1,.bg2{position:absolute;border-radius:50%;opacity:.12;background:currentColor}
.hl{--p:0}
</style></head><body>${scenes.join('\n')}<div class="cap" id="cap"></div><div id="tag"></div>
<script>
const G=${JSON.stringify(groups)};const LN=${JSON.stringify(LN)};
const E={out:x=>1-Math.pow(1-x,3),back:x=>{const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},io:x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const sc=[...document.querySelectorAll('.scene')];
function setT(t){
 for(const s of sc){const a=+s.dataset.t0,b=+s.dataset.t1;const on=t>=a&&t<b;s.style.display=on?'block':'none';if(!on)continue;
  const lt=t-a;const first=s.dataset.first=='1';const e=first?1:Math.min(1,lt/0.22);s.style.transform='translateY('+((1-E.out(e))*50)+'px)';s.style.opacity=first?1:Math.min(1,lt/0.12);
  s.querySelectorAll('.drift').forEach(d=>{const k=lt*(+d.dataset.v||12);d.style.transform='translate('+k+'px,'+(-k*.6)+'px)'});
  s.querySelectorAll('.fx').forEach(el=>{const at=+el.dataset.at,dur=+(el.dataset.dur||0.45);let p=Math.max(0,Math.min(1,(t-at)/dur));const k=el.dataset.k||'pop';
   if(t<at){el.style.opacity=0;if(k=='hl')el.style.setProperty('--p',0);return}
   el.style.opacity=1;
   if(k=='pop'){const q=E.back(p);el.style.transform='scale('+(0.4+0.6*q)+')';el.style.opacity=Math.min(1,p*3)}
   else if(k=='up'){el.style.transform='translateY('+((1-E.out(p))*70)+'px)';el.style.opacity=Math.min(1,p*2.5)}
   else if(k=='fade'){el.style.opacity=p}
   else if(k=='hl'){el.style.setProperty('--p',E.out(p))}
   else if(k=='bars'){el.querySelectorAll('rect').forEach((r,i)=>{const q=E.back(Math.max(0,Math.min(1,(p*1.6-i*0.25))));r.style.transformBox='fill-box';r.style.transformOrigin='bottom';r.style.transform='scaleY('+q+')'});const q=E.back(Math.min(1,p*2.2));el.style.transform='scale('+(0.3+0.7*q)+')'}
   else if(k=='count'){const to=+el.dataset.to,fr=+(el.dataset.from||0);el.textContent=Math.round(fr+(to-fr)*E.out(p)).toLocaleString('en-US')+(el.dataset.suf||'')}
   else if(k=='bar'){el.style.transform='scaleX('+E.out(p)+')';el.style.transformOrigin='right'}
   else if(k=='cd'){const st=JSON.parse(el.dataset.steps);let v=st[0][1];for(let j=1;j<st.length;j++){const q=Math.max(0,Math.min(1,(t-st[j][0])/0.7));if(t>=st[j][0])v=st[j-1][1]+(st[j][1]-st[j-1][1])*E.out(q)}el.textContent=Math.round(v).toLocaleString('en-US')+'$'}
   {const un=el.dataset.until;if(un!==undefined&&t>=+un){el.style.opacity=t>=+un+.3?0:Math.max(0,1-(t-+un)/.3)*parseFloat(el.style.opacity)}
    const da=el.dataset.dimat;if(da!==undefined){let m=1;const ua=el.dataset.undimat?+el.dataset.undimat:1e9,dt=+el.dataset.dimto;if(t>=+da&&t<ua)m=1-(1-dt)*Math.min(1,(t-+da)/.3);else if(t>=ua)m=dt+(1-dt)*Math.min(1,(t-ua)/.3);el.style.opacity=parseFloat(el.style.opacity)*m}}
  });}
 // captions
 const cap=document.getElementById('cap');let html='';let who='';for(const s of sc){if(s.style.display=='block')who=s.dataset.who||''}for(const l of LN){if(t>=l.a&&t<l.b)who=l.w}const tg=document.getElementById('tag');tg.className=who;tg.textContent=who=='f'?'فادي':(who=='g2'?'غيداء':'');if(window.onFrame)window.onFrame(t,who);
 for(let i=0;i<G.length;i++){const g=G[i],s=g[0].s-0.03,nx=G[i+1]?G[i+1][0].s-0.03:1e9,e=Math.min(g[g.length-1].e+0.35,nx);
  if(t>=s&&t<e){html='<div class="g '+who+'">'+g.map(w=>'<span class="w'+(t>=w.s-0.02&&t<w.e+0.04?' on':'')+'">'+w.w.replace(/[…]$/,'…')+'</span>').join('')+'</div>';break}}
 if(cap._h!==html){cap.innerHTML=html;cap._h=html}
}
window.setT=setT;
</script></body></html>`;
const hp=path.resolve(__dirname,'../build/reel.html');fs.writeFileSync(hp,html);
fs.writeFileSync(path.join(out,'cues.json'),JSON.stringify({sfx,end:END}));
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+hp);await p.evaluate(()=>document.fonts.ready);
 const fps=30,n=Math.ceil(END*fps);
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-profile:v','high','-pix_fmt','yuv420p','-r','30','-crf','18','-preset','medium',path.join(out,'silent.mp4')],{stdio:['pipe','inherit','inherit']});
 const sheet=new Set([...Array(8)].map((_,i)=>Math.floor(n*(i+0.5)/8)));fs.mkdirSync(path.join(out,'frames'),{recursive:true});
 const bad=[];
 for(let f=0;f<n;f++){await p.evaluate(t=>setT(t),f/fps);if(f%3===0){for(const v of await check(p,1080,1920))bad.push({t:+(f/fps).toFixed(2),...v});}const buf=await p.screenshot({type:'jpeg',quality:93});
  if(sheet.has(f))fs.writeFileSync(path.join(out,'frames',`f${String(f).padStart(5,'0')}.jpg`),buf);
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 if(process.argv[5])await p.evaluate(t=>setT(t),+process.argv[5]);
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('frames',n,'end',END);
 fs.writeFileSync(path.join(out,'overlap.json'),JSON.stringify(bad,null,1));
 if(bad.length){console.error('TEXT CHECK FAILED ('+bad.length+' problems, see overlap.json). Text overlaps text or leaves the frame. Fix the layout and render again. First:',JSON.stringify(bad.slice(0,5)));process.exit(2);}
 console.log('text check: PASS');
})();
