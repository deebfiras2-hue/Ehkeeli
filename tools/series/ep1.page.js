/* Episode 1 stage: setT(t) renders the whole frame. Uses TL (timeline) and CH (characters). */
const W=1080,H=1920,C=CH.C;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),seg=(t,a,b)=>clamp((t-a)/(b-a));
const E={out:x=>1-Math.pow(1-x,3),io:x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,back:x=>{const c=1.8;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},bounce:x=>{const n=7.56,d=2.75;if(x<1/d)return n*x*x;if(x<2/d)return n*(x-=1.5/d)*x+.75;if(x<2.5/d)return n*(x-=2.25/d)*x+.9375;return n*(x-=2.625/d)*x+.984}};
const lerp=(a,b,k)=>a+(b-a)*k;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('')};
const L=TL.byId,w=(id,k)=>L[id].words[k].s,wE=(id,k)=>L[id].words[k].e;
const rnd=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* ---------------- key times ---------------- */
const T={
  shutter:w('g1',2)-0.1, hop:L.g1.t1-0.2, dusk0:L.g2b.t0-0.1, dusk1:L.g2b.t1+0.5, flip:w('g2b',1),
  m2:L.m2.t0, leave:L.l1.t0-0.4, bell:L.m3.t1+0.3, endcard:L.g4.t0-0.35, hookOut:L.g0.t1+0.4, tag:w('g3',7)-0.1
};
const PAY=[[w('g2',3)+0.05,60],[w('g2',4)+0.05,60],[w('g2',5)+0.05,60],[w('g2',6)-0.05,60],[w('g2',6)+0.45,60]];
const CUST=[
 {kind:0,x:700,y:1345,s:1.0,pay:0},{kind:1,x:470,y:1345,s:1.0,pay:1},{kind:2,x:880,y:1350,s:.82,pay:2},
 {kind:3,x:330,y:1330,s:.95,pay:3},{kind:0,x:960,y:1330,s:.95,pay:4}];
CUST.forEach(c=>{const p=PAY[c.pay][0];c.stop=p-0.1;c.enter=Math.max(L.g2.t0-0.1,c.stop-1.0);c.exit=T.leave+c.pay*0.12;});
const BACK=[{kind:2,x:330,y:1262,s:.68,at:w('g2',6)-0.2},{kind:3,x:850,y:1262,s:.68,at:w('g2',6)+0.1},{kind:1,x:1000,y:1262,s:.68,at:wE('g2',6)-0.1}];
/* ---------------- lip sync ---------------- */
const OPEN='اأإآعهحخغق',RND='وؤ',CLOSE='بم';
function lip(id,t){const l=L[id];if(!l||t<l.t0-.02||t>l.t1+.05)return null;
  for(let i=0;i<l.chars.length;i++){const c=l.chars[i];if(t>=c[0]&&t<c[1]+.03){const ch=c[2];if(OPEN.includes(ch))return'A';if(RND.includes(ch))return'O';if(CLOSE.includes(ch)||ch===' '||/[.…!؟?،]/.test(ch))return'closed';return'M';}}
  return'closed';}
const speaking=(id,t)=>{const l=L[id];return t>=l.t0&&t<=l.t1+.05};
/* ---------------- background ---------------- */
function bg(t){
  const tod=E.io(seg(t,T.dusk0,T.dusk1));
  const sky1=mix('#FFF0B0','#F49A57',tod),sky2=mix('#FFFAE6','#FFD9A6',tod);
  let s=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient>
  <linearGradient id="int" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3760"/><stop offset="1" stop-color="#27254A"/></linearGradient></defs>
  <rect width="${W}" height="1120" fill="url(#sky)"/>`;
  const sy=lerp(420,820,tod);s+=`<circle cx="860" cy="${sy}" r="${lerp(90,120,tod)}" fill="${mix('#FFD23F','#D63A3F',tod*.8)}" opacity="${lerp(.75,.9,tod)}"/>`;
  s+=`<g fill="#fff" opacity="${.8-tod*.5}"><rect x="90" y="400" width="190" height="46" rx="23"/><rect x="150" y="372" width="110" height="50" rx="25"/><rect x="640" y="470" width="220" height="48" rx="24"/></g>`;
  // far buildings
  const B=[[0,150,380],[130,120,470],[240,170,420],[400,110,520],[500,160,440],[640,120,500],[760,170,410],[920,160,480]];
  B.forEach(([x,ww,h],i)=>{s+=`<rect x="${x}" y="${1110-h}" width="${ww}" height="${h}" fill="${mix(i%2?'#EADFC2':'#E2D6B6','#B07A6A',tod)}"/>`;
    for(let r=0;r<Math.floor(h/90);r++)for(let c=0;c<2;c++){s+=`<rect x="${x+22+c*(ww/2-4)}" y="${1110-h+30+r*80}" width="${ww/2-34}" height="38" rx="6" fill="${tod>.35&&rnd(i*9+r*3+c)>.4?C.marker:mix('#CFC6A8','#8A5C58',tod)}" opacity="${tod>.35?.5+tod*.5:1}"/>`;}});
  // facade
  const wall=mix('#FFF7DC','#F6DAB0',tod);
  s+=`<rect x="40" y="556" width="1000" height="552" rx="16" fill="${wall}" stroke="${C.ink}" stroke-width="8"/><rect x="28" y="536" width="1024" height="34" rx="10" fill="${C.ink}"/>`;
  // interior
  const O={x:290,y:812,w:580,h:288};
  s+=`<rect x="${O.x}" y="${O.y}" width="${O.w}" height="${O.h}" fill="url(#int)" stroke="${C.ink}" stroke-width="8"/>`;
  s+=`<g><rect x="${O.x+14}" y="880" width="${O.w-28}" height="9" fill="${C.paper}" opacity=".7"/><rect x="${O.x+14}" y="958" width="${O.w-28}" height="9" fill="${C.paper}" opacity=".7"/>`;
  for(let i=0;i<9;i++){const x=O.x+34+i*60;s+=`<path d="M${x} 880 l5 -34 h26 l5 34Z" fill="${i%3==0?C.marker:i%3==1?C.paper:C.drop}" opacity=".9"/><rect x="${x+4}" y="${918}" width="30" height="40" rx="6" fill="${i%2?C.rise:C.marker}" opacity=".85"/>`;}
  s+=`</g><rect x="${O.x+30}" y="820" width="110" height="46" rx="6" fill="${C.ink}" stroke="${C.paper}" stroke-width="3" opacity="0"/>`;
  s+=`<g><circle cx="430" cy="838" r="44" fill="${C.marker}" opacity=".18"/><circle cx="700" cy="838" r="44" fill="${C.marker}" opacity=".18"/><path d="M430 812 V826 M700 812 V826" stroke="${C.paper}" stroke-width="4"/><path d="M412 846 a18 18 0 0 1 36 0Z M682 846 a18 18 0 0 1 36 0Z" fill="${C.marker}"/></g>`;
  // shutter
  const open=t<T.shutter?0.42:lerp(0.42,1,E.io(seg(t,T.shutter,T.shutter+1.1)));
  const yb=O.y+(1-open)*O.h;
  if(open<1){s+=`<clipPath id="shc"><rect x="${O.x}" y="${O.y}" width="${O.w}" height="${O.h}"/></clipPath><g clip-path="url(#shc)"><rect x="${O.x}" y="${O.y}" width="${O.w}" height="${yb-O.y}" fill="#CFCDC1"/>`;
    for(let y=O.y+14;y<yb;y+=22)s+=`<line x1="${O.x}" x2="${O.x+O.w}" y1="${y}" y2="${y}" stroke="#A9A79B" stroke-width="4"/>`;
    s+=`<rect x="${O.x}" y="${yb-16}" width="${O.w}" height="16" fill="${C.ink}"/><rect x="${O.x+O.w/2-26}" y="${yb-24}" width="52" height="10" rx="5" fill="${C.marker}"/></g>`;}
  // sign
  const glow=.25+tod*.6;
  s+=`<rect x="190" y="578" width="660" height="134" rx="26" fill="${C.ink}"/><rect x="204" y="590" width="632" height="110" rx="18" fill="none" stroke="${C.marker}" stroke-width="5" opacity="${.5+glow*.5}"/>
   <text x="520" y="670" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="84" fill="${C.marker}">قهوة مرزوق</text>`;
  // awning
  let aw='';for(let i=0;i<12;i++){const x=268+i*52;aw+=`<rect x="${x}" y="724" width="52" height="64" fill="${i%2?C.paper:C.marker}"/><path d="M${x} 788 a26 26 0 0 0 52 0Z" fill="${i%2?C.paper:C.marker}"/>`;}
  s+=`<g stroke="${C.ink}" stroke-width="6" stroke-linejoin="round">${aw}</g><rect x="262" y="716" width="640" height="14" rx="6" fill="${C.ink}"/>`;
  // left window
  s+=`<rect x="76" y="822" width="176" height="226" rx="14" fill="${mix('#CFE6E3','#F4C9A0',tod)}" stroke="${C.ink}" stroke-width="7"/><path d="M96 1030 L150 850 M130 1030 L200 850" stroke="#fff" stroke-width="12" opacity=".5" stroke-linecap="round"/>
   <path d="M76 1048 h176" stroke="${C.ink}" stroke-width="7"/><g transform="translate(164 930)"><circle r="54" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/><text y="-2" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="30" fill="${C.drop}">افتتاح</text><text y="30" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="26" fill="${C.ink}">اليوم!</text></g>`;
  // door
  const bellA=(t>T.bell&&t<T.bell+1.6)?Math.sin((t-T.bell)*26)*28*Math.exp(-(t-T.bell)*2.2):0;
  s+=`<rect x="900" y="812" width="130" height="296" rx="10" fill="${mix('#CFE6E3','#F4C9A0',tod)}" stroke="${C.ink}" stroke-width="8"/><rect x="916" y="830" width="98" height="262" rx="6" fill="none" stroke="${C.ink}" stroke-width="5" opacity=".5"/><path d="M930 1080 L972 850 M962 1080 L1004 850" stroke="#fff" stroke-width="12" opacity=".5" stroke-linecap="round"/><circle cx="1006" cy="976" r="8" fill="${C.ink}"/>
   <g transform="translate(965 806) rotate(${bellA})"><path d="M0 0 V14" stroke="${C.ink}" stroke-width="5"/><path d="M-20 52 Q-20 20 0 18 Q20 20 20 52Z" fill="${C.marker}" stroke="${C.ink}" stroke-width="5"/><circle cx="0" cy="56" r="7" fill="${C.ink}"/></g>
   <g transform="translate(965 900)"><rect x="-44" y="-18" width="88" height="40" rx="10" fill="${t<T.flip?C.rise:C.drop}" stroke="${C.ink}" stroke-width="5"/><text y="12" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="30" fill="${C.paper}">${t<T.flip?'مفتوح':'مغلق'}</text></g>`;
  // sidewalk + street
  s+=`<rect x="0" y="1108" width="${W}" height="812" fill="${mix('#E7E2D2','#C9B9A8',tod)}"/><rect x="0" y="1108" width="${W}" height="14" fill="${C.ink}"/>`;
  for(let y=1160;y<1560;y+=84)s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="${C.ink}" stroke-width="3" opacity=".08"/>`;
  for(let k=-4;k<12;k++)for(let y=1122;y<1560;y+=84)s+=`<line x1="${k*110+((y/84)%2)*55}" x2="${k*110+((y/84)%2)*55}" y1="${y}" y2="${y+84}" stroke="${C.ink}" stroke-width="3" opacity=".07"/>`;
  s+=`<rect x="0" y="1560" width="${W}" height="30" fill="${C.ink}" opacity=".85"/><rect x="0" y="1590" width="${W}" height="330" fill="${mix('#6C6A86','#4A4766',tod)}"/><g fill="${C.paper}" opacity=".6">${[0,1,2,3,4].map(i=>`<rect x="${40+i*220}" y="1730" width="120" height="14" rx="7"/>`).join('')}</g>`;
  // plant pots
  s+=`<g transform="translate(40 1112)"><path d="M0 0 h60 l-8 56 h-44Z" fill="${C.drop}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><path d="M30 0 q-30 -40 -14 -72 q18 20 14 72 q10 -50 34 -66 q10 38 -34 66Z" fill="${C.rise}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/></g>`;
  return s;
}
/* ---------------- people ---------------- */
const SKIN=['#F2C9A5','#C98F63','#8D5A3C','#EBC09A'],BODY=[C.rise,C.drop,'#5B5A8C','#E58A2B'];
function person(c,t,x,y,s,mood,walk){
  const k=c.kind,bob=walk?Math.abs(Math.sin(t*11))*10:Math.sin(t*3+k)*2;
  const skin=SKIN[k%4],body=BODY[k%4],hair=k==0?C.ink:k==3?'#E8E4D6':C.ink;
  const hap=mood==='happy';
  let g=`<g transform="translate(${x} ${y-bob}) scale(${s}) rotate(${walk?Math.sin(t*11)*3:0})">
  <ellipse cx="0" cy="${bob+6}" rx="70" ry="12" fill="${C.ink}" opacity=".15"/>
  <rect x="-40" y="-70" width="28" height="70" rx="10" fill="${C.ink}"/><rect x="12" y="-70" width="28" height="70" rx="10" fill="${C.ink}"/>
  <rect x="-56" y="-200" width="112" height="150" rx="40" fill="${body}" stroke="${C.ink}" stroke-width="7"/>
  <path d="M-56 -150 q-30 30 -18 70" fill="none" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/><path d="M56 -150 q30 30 18 70" fill="none" stroke="${C.ink}" stroke-width="16" stroke-linecap="round"/>
  <circle cx="0" cy="-250" r="50" fill="${skin}" stroke="${C.ink}" stroke-width="7"/>`;
  if(k==0)g+=`<path d="M-50 -258 Q-48 -312 0 -308 Q50 -312 50 -258 Q20 -282 -50 -258Z" fill="${hair}" stroke="${C.ink}" stroke-width="5"/>`;
  if(k==1)g+=`<path d="M-56 -240 Q-60 -316 0 -312 Q60 -316 56 -240 Q56 -206 40 -200 Q54 -260 0 -276 Q-54 -260 -40 -200 Q-56 -206 -56 -240Z" fill="${C.marker}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  if(k==2)g+=`<path d="M-52 -262 Q-40 -306 0 -304 Q40 -306 52 -262Z" fill="${C.marker}" stroke="${C.ink}" stroke-width="6"/><rect x="-14" y="-300" width="28" height="14" rx="6" fill="${C.ink}"/>`;
  if(k==3)g+=`<path d="M-50 -262 Q-46 -308 0 -306 Q46 -308 50 -262 Q10 -282 -50 -262Z" fill="${hair}" stroke="${C.ink}" stroke-width="5"/><path d="M-28 -222 Q0 -206 28 -222 Q20 -196 0 -196 Q-20 -196 -28 -222Z" fill="${hair}" stroke="${C.ink}" stroke-width="4"/>`;
  g+=`<circle cx="-18" cy="-252" r="6" fill="${C.ink}"/><circle cx="18" cy="-252" r="6" fill="${C.ink}"/>`;
  g+=hap?`<path d="M-18 -232 Q0 -210 18 -232Z" fill="${C.ink}"/>`:`<path d="M-14 -230 Q0 -222 14 -230" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<ellipse cx="-34" cy="-236" rx="9" ry="6" fill="${C.drop}" opacity=".3"/><ellipse cx="34" cy="-236" rx="9" ry="6" fill="${C.drop}" opacity=".3"/></g>`;
  return g;
}
/* ---------------- world (everything under the camera) ---------------- */
function money(x,y,r,rot){return`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-34" y="-18" width="68" height="36" rx="5" fill="${C.rise}" stroke="${C.ink}" stroke-width="4"/><circle r="9" fill="${C.marker}" stroke="${C.ink}" stroke-width="3"/></g>`}
function coin(x,y,r){return`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${C.marker}" stroke="${C.ink}" stroke-width="4"/><circle r="${r*.58}" fill="none" stroke="${C.markerDk}" stroke-width="3"/></g>`}
function pile(x,y,k,sc){const sk=`<g transform="translate(${x} ${y}) scale(${sc})">`;
  if(k%3==0)return sk+`<ellipse cx="0" cy="-8" rx="28" ry="9" fill="${C.marker}" stroke="${C.ink}" stroke-width="4"/><ellipse cx="0" cy="-20" rx="28" ry="9" fill="${C.marker}" stroke="${C.ink}" stroke-width="4"/><ellipse cx="0" cy="-32" rx="28" ry="9" fill="${C.marker}" stroke="${C.ink}" stroke-width="4"/><ellipse cx="0" cy="-44" rx="28" ry="9" fill="${C.markerLt||'#FFE58A'}" stroke="${C.ink}" stroke-width="4"/></g>`;
  if(k%3==1)return sk+`<rect x="-36" y="-30" width="72" height="30" rx="5" fill="${C.rise}" stroke="${C.ink}" stroke-width="4"/><rect x="-30" y="-44" width="72" height="30" rx="5" fill="${C.rise}" stroke="${C.ink}" stroke-width="4" transform="rotate(-6)"/><circle cx="2" cy="-32" r="9" fill="${C.marker}" stroke="${C.ink}" stroke-width="3"/></g>`;
  return sk+`<path d="M-24 -52 h48 l-8 52 h-32Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="-26" y="-60" width="52" height="10" rx="5" fill="${C.ink}"/><rect x="-18" y="-34" width="36" height="14" rx="4" fill="${C.drop}"/></g>`;}
const PILEX=[470,512,676,720,760,800,846,434];
function mzState(t){
  // position / layer / expression for Marzouq
  const FR={x:540,y:1330,s:1.18},BH={x:600,y:1146,s:.95};
  let p={x:FR.x,y:FR.y,s:FR.s,layer:'front',rot:0,hop:0};
  const hopK=seg(t,T.hop,T.hop+.6);
  if(t>=T.endcard+0.0){const k=seg(t,T.endcard,T.endcard+.6);p.x=lerp(BH.x,FR.x,E.out(k));p.y=lerp(BH.y,FR.y,E.out(k));p.s=lerp(BH.s,FR.s,k);p.hop=Math.sin(k*Math.PI)*170;p.layer=k>.45?'front':'back';}
  else if(t>=T.hop){p.x=lerp(FR.x,BH.x,E.io(hopK));p.y=lerp(FR.y,BH.y,E.io(hopK));p.s=lerp(FR.s,BH.s,hopK);p.hop=Math.sin(hopK*Math.PI)*190;p.layer=hopK>.5?'back':'front';}
  // m2 celebration jumps
  if(t>=T.m2&&t<L.l1.t0){const u=t-T.m2;p.hop+=Math.abs(Math.sin(u*Math.PI/.52))*60*Math.exp(-u*.4);p.rot=Math.sin(u*14)*4;}
  // m1 hop of joy
  if(t>=L.m1.t0&&t<L.m1.t0+.8){const u=(t-L.m1.t0)/.4;p.hop+=Math.abs(Math.sin(u*Math.PI))*44;}
  // cliffhanger tremble
  if(t>T.bell&&t<T.bell+1.2)p.rot+=Math.sin(t*50)*2.4*Math.exp(-(t-T.bell)*2);
  // stage 1 expressions
  let e={eyes:'open',brows:'neutral',mouth:'smile',armL:20,armR:20,look:[0,0]};
  const at=(a,b)=>t>=a&&t<b;
  if(t<L.g1.t1)e={eyes:t<L.g0.t1?'wide':'open',brows:'up',mouth:t<L.g0.t1?'O':'smile',armL:40+25*Math.sin(t*7),armR:40+25*Math.sin(t*7+2),look:[Math.sin(t*2.5)*.6,0]};
  if(at(L.g1.t1,L.m2.t0-0.0))e={eyes:'happy',brows:'up',mouth:'big',armL:150,armR:150,look:[0,0]};
  if(at(L.m1.t1,L.g2.t0+1.2))e={eyes:'open',brows:'up',mouth:'smile',armL:60,armR:60,look:[0,0.2]};
  if(at(L.g2.t0+1.2,L.g2b.t0))e={eyes:'wide',brows:'up',mouth:'smile',armL:90,armR:90,look:[.6,.3]};
  if(at(L.g2b.t0,L.m2.t0))e={eyes:'dry',brows:'sad',mouth:'flat',armL:5,armR:5,look:[0,.2]};
  if(at(L.m2.t0-0.1,L.l1.t0))e={eyes:'happy',brows:'up',mouth:'big',armL:165,armR:165,look:[0,0]};
  if(at(L.l1.t0,L.l2.t0+1.2))e={eyes:'open',brows:'up',mouth:'smile',armL:20,armR:20,look:[-1,0]};
  if(at(L.l2.t0+1.2,L.m3.t0))e={eyes:'wide',brows:'sad',mouth:'closed',armL:5,armR:5,look:[-.7,.3]};
  if(at(L.m3.t0,T.bell))e={eyes:'open',brows:'sad',mouth:'smile',armL:30,armR:90,look:[-.5,.2]};
  if(at(T.bell,L.g4.t0-0.2))e={eyes:'wide',brows:'up',mouth:'shock',armL:80,armR:80,look:[.9,.7]};
  if(t>=T.endcard)e={eyes:'happy',brows:'up',mouth:'big',armL:-40,armR:-40,look:[0,0],logo:true};
  // lipsync
  const lm=lip('m1',t)||lip('m2',t)||lip('m3',t);
  if(lm){e.mouth=lm;e.speak=true;}
  if(e.eyes==='open'&&((t*0.9+0.3)%3.1)<0.12)e.eyes='blink';
  if(e.eyes==='dry'&&((t*0.9+0.3)%3.1)<0.12)e.eyes='blink';
  e.phase=t;return {p,e};
}
function luluState(t){
  const enter=T.m2+0.5,land=L.l1.t0-0.15;let x=215,hop=0,vis=t>=enter;
  if(t>=enter&&t<land){const k=seg(t,enter,land);x=lerp(-200,215,E.out(k));hop=Math.abs(Math.sin(t*12))*22;}
  if(t>=T.endcard+1.2)x=215;
  let e={eyes:'dry',brows:'raise1',mouth:'flat',armL:5,armR:5,look:[.8,.1],phase:t};
  const lm=lip('l1',t)||lip('l2',t);
  if(lm){e.mouth=lm;e.brows='up';e.eyes='open';e.look=[.5,0];e.armR=lerp(30,60,Math.abs(Math.sin(t*5)));}
  else if(t>=L.l2.t1&&t<T.bell){e.look=[.8,.2];}
  if(t>=T.bell){e.eyes='wide';e.brows='up';e.mouth='flat';e.look=[.9,.8];}
  if(t>=T.endcard){e.eyes='dry';e.mouth='smirk';e.brows='raise1';e.look=[.6,0];}
  if((e.eyes==='open'||e.eyes==='dry')&&((t*0.8+1.1)%3.4)<0.12)e.eyes='blink';
  return{x,y:1300,s:1.0,hop,vis,e,sp:!!lm};
}
function charG(name,x,y,s,hop,rot,e,t,sp,extra){
  const sy=1+.016*Math.sin(t*9.5+x)+(sp?.026*Math.abs(Math.sin(t*13)):0)-(hop>5?0.02:0),sx=1/Math.sqrt(sy);
  return`<g transform="translate(${x} ${y-hop}) rotate(${rot}) scale(${s*sx} ${s*sy})">${CH.CHARS[name](e)}${extra||''}</g>`;
}
function world(t){
  let s=bg(t);
  // back-layer: back crowd then Marzouq if behind counter
  BACK.forEach(c=>{if(t>=c.at&&t<T.leave){const k=E.back(seg(t,c.at,c.at+.35));s+=person(c,t,c.x,c.y,c.s*k,'happy',false);}});
  const mz=mzState(t);
  const mzSVG=()=>{let extra='';
    if(mz.e.logo){extra=`<g transform="translate(-100 -118)">${CH.logo(200)}</g>`;extra+=`<circle cx="-96" cy="-40" r="18" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/><circle cx="96" cy="-40" r="18" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>`;}
    return charG('marzouq',mz.p.x,mz.p.y,mz.p.s,mz.p.hop,mz.p.rot,mz.e,t,mz.e.speak,extra);};
  if(mz.p.layer==='back')s+=mzSVG();
  // counter
  const total=PAY.reduce((a,p)=>a+(t>=p[0]+.45?p[1]:0),0);
  s+=`<rect x="276" y="1112" width="628" height="150" fill="${C.rise}" stroke="${C.ink}" stroke-width="8"/><g stroke="${C.ink}" stroke-width="4" opacity=".35">${[0,1,2,3,4,5,6].map(i=>`<line x1="${350+i*90}" x2="${350+i*90}" y1="1126" y2="1250"/>`).join('')}</g>
   <rect x="262" y="1084" width="656" height="32" rx="10" fill="${C.paper}" stroke="${C.ink}" stroke-width="8"/>`;
  // register
  s+=`<g transform="translate(300 1084)"><rect x="0" y="-72" width="112" height="72" rx="10" fill="${C.ink}"/><rect x="10" y="-62" width="92" height="30" rx="6" fill="#E9F1EA"/><text direction="ltr" x="96" y="-40" text-anchor="end" font-family="monospace" font-weight="700" font-size="22" fill="${C.rise}">$${Math.round(total)}</text><g fill="${C.marker}">${[0,1,2].map(i=>`<rect x="${12+i*30}" y="-24" width="22" height="14" rx="3"/>`).join('')}</g></g>`;
  // piles
  PAY.forEach((p,i)=>{if(t>=p[0]+.45){const k=E.back(seg(t,p[0]+.45,p[0]+.8));s+=pile(PILEX[i],1086,i,k*1.05);s+=pile(PILEX[i+5<8?i+5:7],1086,i+1,k*.8*(t>=T.m2-.5?1:0));}});
  // flying coins + float text
  PAY.forEach((p,i)=>{const c=CUST[i];const k=seg(t,p[0],p[0]+.45);if(k>0&&k<1){const fx=lerp(c.x,PILEX[i],E.io(k)),fy=lerp(c.y-190,1060,k)-Math.sin(k*Math.PI)*120;s+=coin(fx,fy,20);}
    const f=seg(t,p[0]+.4,p[0]+1.3);if(f>0&&f<1)s+=`<text x="${PILEX[i]}" y="${1030-f*70}" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="44" fill="${C.rise}" stroke="${C.ink}" stroke-width="2" opacity="${1-f*f}">+$60</text>`;});
  // front customers
  CUST.forEach(c=>{if(t<c.enter||t>c.exit+1.2)return;let x=c.x,walk=false,mood='sm';
    if(t<c.stop){const k=E.out(seg(t,c.enter,c.stop));x=lerp(1250,c.x,k);walk=k<.98;}
    else if(t>=PAY[c.pay][0])mood='happy';
    if(t>=c.exit){x=lerp(c.x,1300,E.io(seg(t,c.exit,c.exit+1.1)));walk=true;mood='happy';}
    s+=person(c,t,x,c.y,c.s,mood,walk);});
  // Lulu
  const lu=luluState(t);if(lu.vis)s+=charG('lulu',lu.x,lu.y,lu.s,lu.hop,0,lu.e,t,lu.sp);
  if(mz.p.layer==='front')s+=mzSVG();
  // confetti money
  if(t>=T.m2-.1&&t<T.m2+2.6){const u=t-(T.m2-.1);for(let i=0;i<26;i++){const d=rnd(i)*.8,k=u-d;if(k<0)continue;const x=80+rnd(i+50)*920+Math.sin(k*3+i)*40,y=250+k*620-0,r=k*(rnd(i+9)>.5?260:-260);if(y<1300)s+=i%3==0?coin(x,y,18):money(x,y,0,r);}}
  // bill strip + shadow (cliffhanger)
  if(t>=T.bell+.5&&t<T.endcard+.5){const k=E.out(seg(t,T.bell+.5,T.bell+1.7))*(1-E.io(seg(t,T.endcard-.1,T.endcard+.5))),len=k*780,x1=1040,x0=x1-len;
    s+=`<g><rect x="${x0-6}" y="1300" width="${len+20}" height="62" rx="8" fill="${C.ink}" opacity=".2" transform="skewX(-8)"/><path d="M${x1} 1280 H${x0+14} Q${x0-6} 1300 ${x0+16} 1318 Q${x0-4} 1336 ${x0+14} 1350 H${x1}Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
    for(let i=0;i<10;i++){const lx=x1-40-i*64;if(lx>x0+90)s+=`<rect x="${lx-40}" y="${1296+(i%2)*14}" width="${34+(i*13%24)}" height="8" rx="4" fill="${C.ink}" opacity=".45"/><rect x="${lx-70}" y="${1296+(i%2)*14}" width="18" height="8" rx="4" fill="${C.drop}"/>`;}
    s+=`<g transform="translate(${x0+66} 1318)"><ellipse cx="-14" cy="0" rx="9" ry="11" fill="#fff" stroke="${C.ink}" stroke-width="3"/><ellipse cx="14" cy="0" rx="9" ry="11" fill="#fff" stroke="${C.ink}" stroke-width="3"/><circle cx="-17" cy="2" r="4.5" fill="${C.ink}"/><circle cx="11" cy="2" r="4.5" fill="${C.ink}"/></g></g>`;}
  return s;
}
/* ---------------- overlays (HTML) ---------------- */
function bubble(id,t,spX,bottomY,flip){const l=L[id];const a=l.t0-.06,b=l.t1+.45;if(t<a||t>b)return'';
  const k=t<a+.3?E.back(seg(t,a,a+.3)):(t>l.t1+.2?1-seg(t,l.t1+.2,b)*0.6:1),op=t>l.t1+.2?1-seg(t,l.t1+.2,b):1;
  const len=l.words.map(x=>x.d).join(' ').length,bw=clamp(len*27+150,420,820);
  const left=clamp(spX-bw/2,40,W-40-bw),tipX=clamp(spX-left,70,bw-90);
  const words=l.words.map(x=>`<span class="bw${t>=x.s-.02&&t<x.e+.05?' on':''}">${x.d}</span>`).join(' ');
  return`<div class="bub" style="left:${left}px;top:${bottomY}px;width:${bw}px;transform-origin:${tipX}px 100%;transform:translateY(-100%) scale(${k});opacity:${op}">${words}
   <svg class="tail" style="left:${tipX-2}px" width="70" height="66" viewBox="0 0 70 66"><path d="M2 0 H60 L2 62Z" fill="${C.paper}"/><path d="M60 0 L2 62 V0" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/></svg></div>`;}
function captions(t){
  let h='';for(const id of['g1','g2','g2b','g3','g4']){const l=L[id];if(t<l.t0-.05||t>l.t1+.4)continue;
    const G=[];let g=[];l.words.forEach(x=>{g.push(x);if(/[.،؟!…]$/.test(x.d)||g.length>=3){G.push(g);g=[]}});if(g.length)G.push(g);
    for(let i=0;i<G.length;i++){const s=G[i][0].s-.03,nx=G[i+1]?G[i+1][0].s-.03:1e9,e=Math.min(G[i][G[i].length-1].e+.35,nx);
      if(t>=s&&t<e){h=`<div class="cap"><div class="g">${G[i].map(x=>`<span class="w${t>=x.s-.02&&t<x.e+.04?' on':''}">${x.d}</span>`).join('')}</div></div>`;break;}}}
  return h;}
function hook(t){if(t>T.hookOut+.5)return'';const out=seg(t,T.hookOut,T.hookOut+.45),y=-out*620;const pulse=1+.025*Math.sin(t*7);
  return`<div class="hook" style="transform:translateY(${y}px)"><div class="h1">مرزوق فتح قهوة…</div><div class="h2">بـ <span class="zero" style="transform:scale(${pulse})">0</span> دولار بجيبه؟</div></div>`;}
function bigNum(t){const a=L.m2.t0+.05;if(t<a||t>L.l1.t0+.2)return'';const k=E.back(seg(t,a,a+.35)),f=1-seg(t,L.l1.t0-.2,L.l1.t0+.2);
  return`<div class="num" style="transform:translateX(-50%) scale(${k*(1+.03*Math.sin(t*9))});opacity:${f}">300$</div>`;}
function card(t){const a=w('l1',4)-.1;if(t<a||t>L.m3.t1+.2)return'';const k=E.back(seg(t,a,a+.4)),hl=E.out(seg(t,w('l1',5)-.05,w('l1',5)+.5));
  const r1=seg(t,w('l2',1)-.1,w('l2',1)+.3),r2=seg(t,w('l2',7)-.1,w('l2',7)+.3),fo=1-seg(t,L.m3.t1-.1,L.m3.t1+.2);
  return`<div class="card" style="transform:translateX(-50%) scale(${k});opacity:${fo}"><div class="ct">كلمة بزنس #1</div><div class="cab"><span class="ca">الإيراد</span><span class="cb"><span class="en hlw" style="--p:${hl}">Revenue</span></span></div>
   <div class="row" style="opacity:${r1};transform:translateY(${(1-r1)*20}px)"><b class="ok">=</b> كل الفلوس اللي دخلت من البيع</div>
   <div class="row" style="opacity:${r2};transform:translateY(${(1-r2)*20}px)"><b class="no">≠</b> اللي بيضل بجيبك</div></div>`;}
function tag(t){if(t<T.tag)return'';const k=E.back(seg(t,T.tag,T.tag+.4));
  return`<div class="tag" style="transform:translateX(-50%) scale(${k})"><div>قهوة مرزوق · الحلقة 2</div><small>${t>=T.endcard?'احكيلي بزنس · <span dir="ltr" style="unicode-bidi:isolate">@ehkeeli.business</span>':'الاثنين الجاي'}</small></div>`;}
function vignette(t){const a=seg(t,T.bell,T.bell+.5)*(1-seg(t,T.endcard,T.endcard+.4));return a>0?`<div class="vig" style="opacity:${a*.55}"></div>`:'';}
function cam(t){let z=1.1,cx=540,cy=1150,dx=0,dy=0;
  z+=0.03*seg(t,0,L.g1.t1);
  if(t>=T.m2&&t<T.m2+.5){z+=.12*(1-E.out(seg(t,T.m2,T.m2+.5)));}
  if(t>=L.l1.t0&&t<L.m3.t1)z=1.1+.05*seg(t,L.l1.t0,L.m3.t1);
  if(t>=T.bell){const k=seg(t,T.bell,T.bell+1.4);z=1.1+.1*E.out(k)*(1-seg(t,T.endcard,T.endcard+.4));cx=lerp(540,640,E.out(k));if(t<T.bell+.6){dx=Math.sin(t*70)*8*(1-seg(t,T.bell,T.bell+.6));dy=Math.cos(t*60)*6*(1-seg(t,T.bell,T.bell+.6));}}
  return`translate(${cx+dx}px,${cy+dy}px) scale(${z}) translate(${-cx}px,${-cy}px)`;}
let _last=-1;
function setT(t){
  document.getElementById('world').style.transform=cam(t);
  document.getElementById('worldsvg').innerHTML=world(t);
  const lu=luluState(t);
  document.getElementById('ov').innerHTML=hook(t)+bigNum(t)+card(t)+
    bubble('m1',t,600,740,0)+bubble('m2',t,620,735,0)+bubble('m3',t,640,800,0)+bubble("l1",t,215,850,0)+bubble("l2",t,215,850,0)+captions(t)+tag(t);
  document.getElementById('vig').innerHTML=vignette(t);
}
window.setT=setT;
