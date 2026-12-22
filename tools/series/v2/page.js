// Scene engine for «قهوة مرزوق» ep1 v2. setT(t) renders frame t deterministically. Uses window.CH (characters.js) and window.WD (voice words).
const C=CH.C, WD=window.WD, O=WD.offsets, END=WD.end;
const W=(c,k)=>WD.chunks[c-1].words[k];            // word (1-based chunk)
const T=(c,ls)=>O[c-1]+ls;                         // chunk-local -> global time
const WS=(c,k)=>T(c,W(c,k)[1]), WE=(c,k)=>T(c,W(c,k)[2]);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,u)=>a+(b-a)*u;
const eo=u=>1-Math.pow(1-clamp(u),3), eio=u=>{u=clamp(u);return u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2};
const back=u=>{u=clamp(u);const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
let t=0;
// ---------- helpers ----------
function put(inner,cx,feet,s,o={}){const bob=o.still?0:Math.sin(t*5.2+(o.ph||0))*3.2,sy=o.still?1:1+Math.sin(t*5.2+(o.ph||0)+1)*.008,fx=o.flip?-s:s;
 return `<g transform="translate(${cx} ${feet+bob-(o.jump||0)}) scale(${fx} ${s*sy}) translate(-230 -730)">${inner}</g>`}
const blinkAt=(ph=0)=>((t+ph+1.6)%3.3)<0.12;
function talk(c,k0,k1){for(let k=k0;k<=k1;k++){if(t>=WS(c,k)-.03&&t<=WE(c,k)+.04)return Math.floor(t*8)%2===0?1:0.0001}return 0}
const talkOpen=(c,k0,k1)=>talk(c,k0,k1)===1;
const wordOn=(c,k)=>t>=WS(c,k)-.03&&t<WE(c,k)+.12;
function sil(i,x,feet,s,ph=0){const col='#3A3556',b=Math.sin(t*4+ph)*3,k=i%4;
 let h=`<g transform="translate(${x} ${feet+b}) scale(${s})"><rect x="-34" y="-250" width="30" height="250" rx="14" fill="${col}"/><rect x="4" y="-250" width="30" height="250" rx="14" fill="${col}"/>`;
 h+=`<path d="M-58 -250 Q-60 -420 0 -430 Q60 -420 58 -250 Z" fill="${col}"/><circle cx="0" cy="-480" r="${k===3?44:50}" fill="${col}"/>`;
 if(k===1)h+=`<path d="M-60 -470 Q-64 -540 0 -540 Q64 -540 60 -470 Q70 -400 40 -380 L-40 -380 Q-70 -400 -60 -470Z" fill="#2A2742"/>`;
 if(k===2)h+=`<path d="M-52 -490 Q0 -560 52 -490 Z M-52 -490 L70 -490" fill="#2A2742" stroke="#2A2742" stroke-width="10"/>`;
 if(k===3)h+=`<path d="M-44 -500 Q0 -560 44 -500 Q0 -520 -44 -500Z" fill="#2A2742"/>`;
 return h+`</g>`}
function cup(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="44" ry="11" fill="#E9E6DD"/><path d="M-28 -34 L28 -34 Q26 6 0 8 Q-26 6 -28 -34Z" fill="#FAFAF7"/><ellipse cx="0" cy="-34" rx="28" ry="8" fill="#6B3E26"/><path d="M28 -26 Q50 -26 44 -8 Q40 0 26 -2" stroke="#FAFAF7" stroke-width="7" fill="none"/></g>`}
// ---------- background (static) ----------
function bgStatic(){let s='';
 s+=`<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E6C6"/><stop offset="1" stop-color="#EBCB98"/></linearGradient></defs>`;
 s+=`<rect x="-250" y="-250" width="1580" height="1500" fill="url(#wall)"/>`;
 // brick hint
 for(let r=0;r<14;r++)for(let c=-3;c<14;c++)s+=`<rect x="${c*120+(r%2)*60}" y="${r*40+1120-560}" width="116" height="36" rx="4" fill="#000" opacity=".025"/>`;
 // interior opening
 s+=`<rect x="40" y="420" width="1000" height="720" rx="14" fill="#7A4A38"/><rect x="60" y="440" width="960" height="690" fill="#4A3027"/>`;
 s+=`<rect x="60" y="440" width="960" height="40" fill="#3B241D"/>`;
 // shelves + cups
 s+=`<rect x="90" y="610" width="360" height="14" rx="5" fill="#B97A4B"/><rect x="90" y="760" width="360" height="14" rx="5" fill="#B97A4B"/>`;
 for(let i=0;i<8;i++){s+=`<path d="M${110+i*42} 610 l0 -34 q0 -4 4 -4 l24 0 q4 0 4 4 l0 34Z" fill="${i%3==0?C.marker:'#FAFAF7'}"/>`;s+=`<path d="M${110+i*42} 760 l0 -34 q0 -4 4 -4 l24 0 q4 0 4 4 l0 34Z" fill="${i%2==0?'#F3E3C3':C.rise}"/>`}
 // menu board
 s+=`<rect x="520" y="500" width="250" height="190" rx="10" fill="${C.ink}"/><rect x="520" y="500" width="250" height="190" rx="10" fill="none" stroke="#B97A4B" stroke-width="10"/>`;
 [0,1,2,3].forEach(i=>s+=`<rect x="548" y="${530+i*36}" width="${110+((i*53)%60)}" height="10" rx="5" fill="${i==0?C.marker:'#FAFAF7'}" opacity=".85"/><rect x="700" y="${530+i*36}" width="40" height="10" rx="5" fill="${C.marker}"/>`);
 // coffee machine
 s+=`<rect x="760" y="840" width="230" height="290" rx="16" fill="#8E1F2B"/><rect x="760" y="840" width="230" height="46" rx="16" fill="#6E1620"/><rect x="790" y="905" width="170" height="120" rx="10" fill="#2A1A18"/><rect x="800" y="990" width="150" height="14" fill="#B8B6C4"/><circle cx="800" cy="868" r="10" fill="${C.marker}"/><circle cx="840" cy="868" r="10" fill="#FAFAF7"/><rect x="850" y="930" width="40" height="50" rx="8" fill="#B8B6C4"/><rect x="740" y="1100" width="270" height="30" fill="#3B241D"/>`;
 // pendant lamps
 [[250,0],[540,1],[830,2]].forEach(([x])=>s+=`<rect x="${x-2}" y="480" width="4" height="40" fill="#1B1A2E"/><path d="M${x-34} 560 Q${x-30} 520 ${x} 520 Q${x+30} 520 ${x+34} 560Z" fill="${C.marker}"/><circle cx="${x}" cy="568" r="60" fill="#FFD23F" opacity=".18"/>`);
 // awning
 for(let i=-3;i<11;i++){s+=`<rect x="${i*120-30}" y="-250" width="120" height="500" fill="${i%2?'#FAFAF7':C.marker}"/><circle cx="${i*120+30}" cy="250" r="60" fill="${i%2?'#FAFAF7':C.marker}"/>`}
 s+=`<rect x="-250" y="305" width="1580" height="14" fill="#000" opacity=".07"/>`;
 s+=`<rect x="320" y="318" width="440" height="100" rx="22" fill="${C.ink}"/><text x="540" y="392" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="70" fill="${C.marker}">قهوة مرزوق</text>`;
 // plants
 const plant=(x)=>`<g transform="translate(${x} 1130)"><path d="M-46 0 L-36 -90 L36 -90 L46 0Z" fill="#C4673D"/><rect x="-44" y="-100" width="88" height="20" rx="8" fill="#D9794B"/>${[-40,-14,14,40].map((d,i)=>`<ellipse cx="${d*1.4}" cy="${-170-(i%2)*26}" rx="22" ry="${70+(i%2)*14}" transform="rotate(${d} 0 -90)" fill="${i%2?C.rise:'#1E9A69'}"/>`).join('')}</g>`;
 s+=plant(10)+plant(1070);
 // pavement
 s+=`<rect x="-250" y="1130" width="1580" height="1100" fill="#D8C3A0"/><rect x="-250" y="1130" width="1580" height="26" fill="#C4AC85"/>`;
 for(let i=-3;i<14;i++)s+=`<path d="M${i*130} 1156 L${i*130-90} 2200" stroke="#C7B188" stroke-width="4"/>`;
 for(let j=0;j<6;j++)s+=`<path d="M-250 ${1300+j*140} H1330" stroke="#C7B188" stroke-width="4"/>`;

 // foreground props on the pavement
 s+=`<ellipse cx="540" cy="1340" rx="330" ry="26" fill="#000" opacity=".08"/>`;
 s+=`<g transform="translate(150 1720)"><ellipse cx="0" cy="110" rx="130" ry="22" fill="#000" opacity=".1"/><rect x="-8" y="-20" width="16" height="130" fill="#3A3556"/><ellipse cx="0" cy="-24" rx="110" ry="34" fill="#E0A06A"/><ellipse cx="0" cy="-30" rx="110" ry="30" fill="#F2BC86"/><g transform="translate(-34 -34) scale(.9)">${cup(0,0,1)}</g></g>`;
 s+=`<g transform="translate(900 1700)"><ellipse cx="0" cy="170" rx="150" ry="22" fill="#000" opacity=".1"/><path d="M-110 170 L-60 -90 L60 -90 L110 170Z" fill="${C.ink}"/><path d="M-96 150 L-52 -76 L52 -76 L96 150Z" fill="#2E2C47"/><text x="0" y="0" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="52" fill="${C.marker}">قهوة</text><text x="0" y="62" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="46" fill="#FAFAF7">ساخنة</text><rect x="-40" y="92" width="80" height="8" rx="4" fill="${C.marker}"/></g>`;
 s+=`<rect x="380" y="1780" width="320" height="90" rx="14" fill="#8A6A4A"/><rect x="392" y="1790" width="296" height="70" rx="8" fill="#9C7B58"/>`;
 return s}
function shutter(up){ // up 0 = closed, 1 = fully rolled
 const h=Math.max(0,700*(1-up));if(h<=1)return '';let s=`<rect x="60" y="440" width="960" height="${h}" fill="#9A97AE"/>`;
 for(let y=440;y<440+h;y+=34)s+=`<rect x="60" y="${y+30}" width="960" height="4" fill="#7E7B94"/>`;
 return s+`<rect x="60" y="${440+h-12}" width="960" height="24" rx="6" fill="#6D6A84"/><rect x="40" y="${440+h+4}" width="1000" height="6" fill="#000" opacity=".12"/>`}
function counter(){let s=`<rect x="-250" y="1150" width="1580" height="190" fill="#B97A4B"/><rect x="-250" y="1150" width="1580" height="34" fill="#E0A06A"/>`;
 for(let i=-3;i<14;i++)s+=`<rect x="${i*130}" y="1200" width="8" height="140" fill="#000" opacity=".07"/>`;
 s+=`<rect x="-250" y="1334" width="1580" height="10" fill="#000" opacity=".15"/>`;
 // cash register on counter
 s+=`<g transform="translate(860 1150)"><rect x="-80" y="-80" width="160" height="80" rx="10" fill="#2E2C47"/><rect x="-70" y="-150" width="140" height="64" rx="10" fill="#3A3858"/><rect x="-56" y="-140" width="112" height="34" rx="6" fill="#BFE8CF"/><rect x="-54" y="-70" width="108" height="14" rx="6" fill="${C.marker}"/></g>`;
 return s}
// ---------- scenes ----------
const sc=[];
const Sc=(a,b,cam,fn)=>sc.push({a,b,cam,fn});
const GOLDHOLD=CH.gold({k:1.5});
// S1 hook
Sc(0,T(1,3.9),{z:[1.04,1.12],x:[540,540],y:[1000,990]},(u)=>{
 const spark=[[300,820,0],[760,860,1.3],[420,1010,2.1],[650,980,.7]].map(([x,y,p])=>CH.sparkle(x,y,.7+.5*Math.abs(Math.sin(t*5+p)),.5+.5*Math.abs(Math.sin(t*5+p)))).join('');
 const m=CH.marzouq({expr:'excited',open:0,blink:blinkAt(),l:'holdL',r:'holdR',propTop:`<g transform="translate(230 498)">${GOLDHOLD}</g>`});
 return {svg:shutter(.5+.02*Math.sin(t*3))+put(m,540,1330,1)+`<g>${spark}</g>`,hook:1}});
// S2 mother hands the gold
Sc(T(1,3.9),T(1,7.0),{z:[1.05,1.12],x:[600,520],y:[1000,1000]},(u)=>{
 const hand=eo((t-T(1,4.3))/1.0), give=eio((t-T(1,5.6))/0.7);
 const hx=lerp(250,80,hand), mX=830, mS=.95, mFeet=1330;
 const hw=[mX+(hx-230)*mS, mFeet+(470-730)*mS]; // world hand pos
 const mom=put(CH.mother({hx,hy:470}),mX,mFeet,mS,{still:1});
 const mzHold=give>0;
 const mz=CH.marzouq({expr:'worried',open:0,blink:blinkAt(),l:mzHold?'holdL':'downL',r:mzHold?'holdR':'reachR',propTop:mzHold?`<g transform="translate(230 498)">${CH.gold({k:1.2})}</g>`:''});
 const mzW=put(mz,330,1330,.95);
 // bundle in transit
 const bx=lerp(hw[0],330,give), by=lerp(hw[1]-30,1330-0.95*(730-505)-5,give);
 const bundle=(give<=0||give>=1)?(give<=0?`<g transform="translate(${hw[0]} ${hw[1]-30}) scale(1.1)">${CH.gold()}</g>`:''):`<g transform="translate(${bx} ${by}) scale(1.1)">${CH.gold()}</g>`;
 return {svg:shutter(.5)+mom+mzW+bundle,bub:{c:1,k0:9,k1:13,x:430,y:290,w:600,h:200,tx:mX-20,ty:760,from:T(1,4.5)}}});
// S3 thumbs up
Sc(T(1,7.0),T(2,0),{z:[1.05,1.15],x:[540,540],y:[1000,990]},(u)=>{
 const op=talkOpen(1,15,21);
 const m=CH.marzouq({expr:'happy',open:op,blink:blinkAt(),l:'downL',r:'thumbR'});
 const mom=put(CH.mother({hx:290,hy:520}),930,1330,.8,{still:1});
 const x2=back((t-WS(1,20))/.3);
 return {svg:shutter(.5)+mom+put(m,500,1330,1),bub:{c:1,k0:15,k1:21,x:60,y:290,w:640,h:230,tx:480,ty:700,from:WS(1,15)-.1},
  x2:t>WS(1,20)?x2:0}});
// S4 shutter up, customers arrive
Sc(T(2,0),T(2,3.0),{z:[1.12,1.04],x:[640,520],y:[1000,1000]},(u)=>{
 const up=eio((t-T(2,0.05))/1.2);
 const m=CH.marzouq({expr:'happy',open:0,blink:blinkAt(),l:'waveL',r:'downR'});
 let cs='';for(let i=0;i<4;i++){const arr=eo((t-T(2,.5+i*.45))/1.1);const x=lerp(-200,150+i*150,arr);cs+=sil(i,x,1345,.6,i)}
 return {svg:shutter(up)+put(m,640,1330,1)+counter()+cs}});
// S5 cups
Sc(T(2,3.0),T(2,5.0),{z:[1.05,1.12],x:[520,620],y:[1000,1030]},(u)=>{
 const k=Math.floor((t-T(2,3.0))/.33);
 const m=CH.marzouq({expr:'happy',open:0,blink:blinkAt(),l:k%2?'holdL':'downL',r:k%2?'downR':'holdR'});
 let cs='';for(let i=0;i<5;i++)cs+=sil(i+1,110+i*130-(Math.min(k,5)>i?0:0),1345,.6,i);
 let cups='';for(let j=0;j<8;j++){const st=T(2,3.1)+j*.33,p=clamp((t-st)/1.3);if(p>0&&p<1)cups+=cup(lerp(560,150,eio(p)),1142-Math.sin(p*Math.PI)*24,.9)}
 const ding=Math.abs(Math.sin((t-T(2,3.1))*Math.PI/.33));
 return {svg:shutter(1)+put(m,600,1330,1)+counter()+cs+cups+`<g transform="translate(860 1000) scale(${1+ding*.06})"><circle r="0"/></g>`}});
// S6 counting money
Sc(T(2,5.0),T(2,7.4),{z:[1.04,1.16],x:[560,700],y:[1000,1060]},(u)=>{
 const m=CH.marzouq({expr:'excited',open:0,blink:blinkAt(),l:'holdL',r:'holdR',prop:`<g transform="translate(230 520)">${[0,1,2].map(i=>`<rect x="${-46+i*10}" y="${-30-i*6}" width="92" height="46" rx="5" fill="${['#7DBB8A','#6AAE79','#8FC79A'][i]}" transform="rotate(${-10+i*10} 0 0)"/><circle cx="${-46+i*10+46}" cy="${-7-i*6}" r="10" fill="#4C8D5C" transform="rotate(${-10+i*10} 0 0)"/>`).join('')}</g>`});
 const n=Math.floor(clamp((t-T(2,5.0))/2.2)*14);
 let pile='';for(let i=0;i<n;i++)pile+=`<rect x="${600+(i%5)*38}" y="${1128-Math.floor(i/5)*16}" width="86" height="40" rx="5" fill="${i%2?'#6AAE79':'#7DBB8A'}"/><circle cx="${643+(i%5)*38}" cy="${1148-Math.floor(i/5)*16}" r="9" fill="#4C8D5C"/>`;
 let fl='';for(let i=0;i<5;i++){const p=((t*.7+i*.21)%1);fl+=`<text x="${720+i*70}" y="${1050-p*400}" font-size="${60+i%2*20}" font-family="Baloo Bhaijaan 2" font-weight="800" fill="${C.rise}" opacity="${1-p}" text-anchor="middle">$</text>`}
 return {svg:shutter(1)+put(m,430,1330,1)+counter()+pile+fl}});
// S7 300$
Sc(T(2,7.4),T(2,9.1),{z:[1.05,1.12],x:[540,540],y:[1000,990]},(u)=>{
 const jump=Math.abs(Math.sin((t-T(2,7.4))*6))*110;
 const m=CH.marzouq({expr:'excited',open:1,blink:0,l:'cheerL',r:'cheerR'});
 let conf='';for(let i=0;i<26;i++){const p=clamp((t-T(2,7.5))/1.6),a=i*2.4,r=p*(260+i*9);conf+=`<rect x="${540+Math.cos(a)*r}" y="${900+Math.sin(a)*r*.8+p*p*350}" width="16" height="26" rx="3" fill="${[C.marker,C.drop,C.rise,'#FAFAF7'][i%4]}" transform="rotate(${i*40+p*500} ${540+Math.cos(a)*r} ${900+Math.sin(a)*r*.8})"/>`}
 return {svg:shutter(1)+put(m,540,1330,1,{jump,still:1})+counter()+conf,num:1}});
// S8 run to mother + line
Sc(T(2,9.1),T(3,0),{z:[1.04,1.1],x:[480,600],y:[1000,1000]},(u)=>{
 const run=eio((t-T(2,9.1))/1.5),x=lerp(120,560,run);const moving=run<1;
 const m=CH.marzouq({expr:'excited',open:talkOpen(2,16,19)?1:0,blink:blinkAt(),l:moving?'cheerL':'cheerL',r:moving?'downR':'downR'});
 const jump=moving?Math.abs(Math.sin(t*14))*40:0;
 let sp='';if(moving)for(let i=0;i<4;i++)sp+=`<rect x="${x-250-i*50}" y="${1000+i*70}" width="${120+i*20}" height="8" rx="4" fill="#fff" opacity=".6"/>`;
 const mom=put(CH.mother({hx:200,hy:560}),880,1330,.95,{still:1});
 return {svg:shutter(1)+sp+put(m,x,1330,1,{jump,still:moving})+mom,bub:{c:2,k0:16,k1:19,x:110,y:290,w:600,h:200,tx:x,ty:690,from:WS(2,16)-.1}}});
// S9/S10/S11 two-shot with Lulu
function two(t0,t1,cam,o){Sc(t0,t1,cam,(u)=>{
 const lx=lerp(1350,740,eo((t-T(3,0))/1.4));
 const lo=o.lulu?talkOpen(3,o.lulu[0],o.lulu[1]):false;
 const l=CH.lulu({expr:o.lulu&&talk(3,o.lulu[0],o.lulu[1])?'explain':'smirk',open:lo,blink:blinkAt(1.1),l:(o.lulu&&talk(3,o.lulu[0],o.lulu[1]))?'pointL':'hipL'});
 const worried=t>WS(3,20);
 const m=CH.marzouq({expr:worried?'worried':'happy',open:0,blink:blinkAt(),l:'downL',r:worried?'thinkR':'downR'});
 const r=o.extra?o.extra(u):{};
 return Object.assign({svg:shutter(1)+put(m,300,1330,.85)+put(l,lx,1330,.85,{flip:0,ph:2}),},r)})}
two(T(3,0),T(3,4.2),{z:[1.04,1.14],x:[520,640],y:[1000,1000]},{});
two(T(3,4.2),T(3,8.1),{z:[1.12,1.04],x:[600,540],y:[1000,1000]},{lulu:[8,13],extra:()=>({bub:{c:3,k0:8,k1:13,x:110,y:285,w:860,h:170,tx:740,ty:790,from:WS(3,8)-.1},card:t>T(3,5.4)?{kind:'neq',p:eo((t-T(3,5.4))/.4)}:null})});
two(T(3,8.1),T(4,0),{z:[1.04,1.1],x:[540,600],y:[1000,1000]},{lulu:[14,24],extra:()=>({bub:{c:3,k0:14,k1:24,x:60,y:275,w:960,h:230,tx:740,ty:790,from:WS(3,14)-.1},card:{kind:'rev',p:eo((t-T(3,8.1))/.4),hl:eio((t-T(3,8.3))/.6)}})});
// S12 bell
Sc(T(4,0),T(4,3.4),{z:[1.04,1.12],x:[560,700],y:[1000,1000]},(u)=>{
 const turn=eio((t-T(4,1.7))/.2);const sx=lerp(1,-1,turn);
 const ring=clamp((t-T(4,1.76))/1.2);const sw=ring>0&&ring<1?Math.sin(ring*40)*(1-ring)*30:0;
 const shock=t>T(4,1.8);
 const m=CH.marzouq({expr:shock?'shocked':'happy',open:0,blink:0,l:'downL',r:'downR'});
 const l=CH.lulu({expr:'smirk',open:0,blink:blinkAt(1.1),l:'hipL'});
 const bell=`<g transform="translate(900 470) rotate(${sw})"><rect x="-4" y="-40" width="8" height="40" fill="${C.ink}"/><path d="M-36 40 Q-34 0 0 0 Q34 0 36 40Z" fill="${C.marker}"/><circle cx="0" cy="46" r="9" fill="${C.ink}"/></g>`;
 const word=ring>0&&ring<.8?`<text x="900" y="400" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="${70+ring*20}" fill="${C.drop}" stroke="${C.ink}" stroke-width="10" paint-order="stroke" transform="rotate(${-8+sw*.3} 900 400)">رنننن!</text>`:'';
 const man=t>T(4,2.3)?`<g transform="translate(${lerp(1250,980,eo((t-T(4,2.3))/.6))} 1330)">${sil(1,0,0,.8,0)}<rect x="-150" y="-230" width="130" height="60" rx="30" fill="#FAFAF7"/></g>`:'';
 return {svg:shutter(1)+bell+word+put(m,300,1330,.85,{flip:sx<0?1:0})+put(l,700,1330,.85,{ph:2})+man}});
// S13 bill unrolls
Sc(T(4,3.4),T(4,10.0),{z:[1.04,1.1],x:[640,420],y:[1000,1050]},(u)=>{
 const L=eio((t-T(4,3.5))/4.6)*1750;
 const m=CH.marzouq({expr:'shocked',open:t>T(4,3.5)&&t<T(4,3.9)?1:0,blink:0,l:'shockL',r:'shockR'});
 const x0=1020,y0=1520,hh=190;
 let paper=`<rect x="${x0-L}" y="${y0}" width="${L}" height="${hh}" fill="#FAFAF7"/><rect x="${x0-L}" y="${y0+hh}" width="${L}" height="10" fill="#000" opacity=".12"/>`;
 const items=['إيجار','كهربا','مي','بن وحليب','رواتب','ضريبة','صيانة'];
 items.forEach((n,i)=>{const px=x0-120-i*240;if(px-90>x0-L){paper+=`<text x="${px}" y="${y0+78}" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="52" fill="${C.ink}">${n}</text><text x="${px}" y="${y0+150}" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="52" fill="${C.drop}" direction="ltr">-$??</text>`}});
 paper+=`<circle cx="${x0-L}" cy="${y0+hh/2}" r="${hh/2+4}" fill="#EDEAE0"/><circle cx="${x0-L}" cy="${y0+hh/2}" r="${hh/2-30}" fill="#D9D5C8"/>`;
 const roll=`<g><circle cx="${x0}" cy="${y0+hh/2}" r="${hh/2+10}" fill="#EDEAE0"/><circle cx="${x0}" cy="${y0+hh/2}" r="${hh/2-30}" fill="#D9D5C8"/></g>`;
 return {svg:shutter(1)+put(m,540,1330,1)+paper+roll}});
// S14 worried: what is left
Sc(T(4,10.0),T(4,15.0),{z:[1.06,1.14],x:[540,540],y:[1000,990]},(u)=>{
 const m=CH.marzouq({expr:'worried',open:0,blink:blinkAt(),l:'downL',r:'thinkR'});
 const x0=1020,y0=1520,L=1750;
 let paper=`<rect x="${x0-L}" y="${y0}" width="${L}" height="190" fill="#FAFAF7"/>`;
 ['إيجار','كهربا','مي','بن وحليب','رواتب','ضريبة','صيانة'].forEach((n,i)=>{const px=x0-120-i*240;paper+=`<text x="${px}" y="${y0+78}" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="52" fill="${C.ink}">${n}</text><text x="${px}" y="${y0+150}" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="52" fill="${C.drop}">-$??</text>`});
 const g=eo((t-WS(4,16))/.4);
 const cloud=g>0?`<g transform="translate(250 ${760-g*0}) scale(${g})"><ellipse cx="0" cy="0" rx="170" ry="120" fill="#FAFAF7" stroke="${C.ink}" stroke-width="7"/><circle cx="120" cy="140" r="20" fill="#FAFAF7" stroke="${C.ink}" stroke-width="6"/><circle cx="160" cy="190" r="11" fill="#FAFAF7" stroke="${C.ink}" stroke-width="5"/><g transform="translate(0 20) scale(1.3)">${CH.gold()}</g><text x="95" y="-35" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="90" fill="${C.drop}" stroke="${C.ink}" stroke-width="8" paint-order="stroke">؟</text></g>`:'';
 return {svg:shutter(1)+put(m,540,1330,1)+paper+cloud,left:t>=T(4,10.0)?{p:eo((t-T(4,10.0))/.3),q:t>WS(4,15)+.1?eo((t-WS(4,15)-.1)/.3):0}:null}});
// S15 to be continued
Sc(T(4,15.0),T(4,17.6),{z:[1.1,1.16],x:[540,540],y:[990,990]},(u)=>{
 const m=CH.marzouq({expr:'worried',open:0,blink:0,l:'downL',r:'thinkR'});
 return {svg:shutter(1)+put(m,540,1330,1,{still:1}),stamp:eo((t-T(4,15.3))/.35),freeze:1}});
// S16 end card
Sc(T(4,17.6),99,{z:[1,1],x:[540,540],y:[960,960]},(u)=>{
 const m=CH.marzouq({expr:'happy',open:talkOpen(4,27,28)?1:0,blink:blinkAt(),l:'waveL',r:'downR'});
 return {svg:`<rect x="-300" y="-300" width="1700" height="2600" fill="${C.marker}"/><circle cx="540" cy="1000" r="430" fill="#FFE27A" opacity=".55"/>`+put(m,540,1330,.62),end:1}});

// ---------- overlay builders ----------
const wordsOf=(c,k0,k1)=>{let a=[];for(let k=k0;k<=k1;k++)a.push([k,W(c,k)[0].replace(/[:]/g,'')]);return a};
function bubble(b){const p=back((t-b.from)/.22);if(t<b.from-.01)return '';
 const ws=wordsOf(b.c,b.k0,b.k1).map(([k,w])=>`<span class="bw${wordOn(b.c,k)?' on':''}">${w}</span>`).join(' ');
 const tx=b.tx,ty=b.ty,bx=clamp(tx,b.x+90,b.x+b.w-90);
 return `<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:${bx}px ${b.y+b.h}px;transform:scale(${.7+.3*p});opacity:${clamp(p*3)}"><svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><polygon points="${bx-34},${b.y+b.h-6} ${bx+34},${b.y+b.h-6} ${tx},${ty}" fill="#FAFAF7" stroke="#1B1A2E" stroke-width="7" stroke-linejoin="round"/></svg><div class="bub" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${ws}</div></div>`}
function captions(){let groups=window.CG;const g=groups.find(g=>t>=g.a&&t<g.b);if(!g)return '';
 return `<div class="cap${WD.endcard&&t>=T(4,17.6)?' dark':''}"><div class="g">${g.w.map(([c,k,w])=>`<span class="w${wordOn(c,k)?' on':''}">${w}</span>`).join('')}</div></div>`}
function buildGroups(){const all=[];WD.chunks.forEach((ch,ci)=>ch.words.forEach((w,k)=>all.push({c:ci+1,k,w:w[0].replace(/[:،,.…!]/g,'').trim(),s:T(ci+1,w[1]),e:T(ci+1,w[2]),p:/[.…!؟:]$/.test(w[0])})));
 const gs=[];let cur=[];const flush=()=>{if(cur.length){gs.push(cur);cur=[]}};
 all.forEach((x,i)=>{if(!x.w)return;cur.push(x);const nx=all[i+1];const len=cur.reduce((a,b)=>a+b.w.length,0);
  if(x.p||cur.length>=3||(len>10&&cur.length>=2)||(nx&&nx.s-x.e>.45))flush()});flush();
 return gs.map((g,i)=>{const nx=gs[i+1];const a=g[0].s-.05;let b=g[g.length-1].e+.18;if(nx)b=Math.min(b,nx[0].s-.05);return {a,b:Math.max(b,a+.3),w:g.map(x=>[x.c,x.k,x.w])}})}
window.CG=buildGroups();
function camOf(S,u){const c=S.cam;return {z:lerp(c.z[0],c.z[1],eio(u)),x:lerp(c.x[0],c.x[1],eio(u)),y:lerp(c.y[0],c.y[1],eio(u))}}
let bgDone=false;
function frameHTML(S,R,cam,u){let h='';
 if(R.hook){h+=`<div class="hook"><div class="h1">باع ذهب إمّه…</div><div class="h2">ليفتح قهوة؟</div></div>`}
 if(R.bub)h+=bubble(R.bub);
 if(R.x2)h+=`<div class="x2" style="transform:rotate(-10deg) scale(${R.x2})">×2</div>`;
 if(R.num){const v=Math.round(eo((t-T(2,7.5))/1.2)*300);h+=`<div class="num">${v}$</div>`}
 if(R.card){const c=R.card;if(c.kind==='neq')h+=`<div class="card" style="transform:translateX(-50%) scale(${.8+.2*c.p});opacity:${c.p};top:500px"><div class="cab"><span class="ca" style="direction:ltr">300$</span><span class="ca" style="color:#D63A3F">≠</span><span class="cb"><span class="hl" style="--p:${c.p}">ربح</span></span></div></div>`;
  else h+=`<div class="card" style="transform:translateX(-50%) scale(${.85+.15*c.p});opacity:${c.p};top:540px"><div class="cab"><span class="ca"><span class="hl" style="--p:${c.hl}">الإيراد</span></span><span class="cb" style="direction:ltr;font-family:'IBM Plex Sans Arabic';font-weight:700;font-size:70px;color:#137A52">Revenue</span></div></div>`}
 if(R.left){const q=R.left.q;h+=`<div class="eq" style="opacity:${R.left.p}"><span style="direction:ltr">300$</span><span class="m">−</span><span>الفواتير</span><span class="m">=</span><span class="qm" style="transform:scale(${q?1+(1-q)*.8:0});opacity:${q}">؟</span></div>`}
 if(R.stamp)h+=`<div class="stamp" style="transform:translateX(-50%) rotate(-7deg) scale(${.4+.6*back(R.stamp)});opacity:${clamp(R.stamp*4)}">يُتبع…</div>`;
 if(R.end){const p=eo((t-T(4,17.6))/.5);h+=`<div class="endc" style="opacity:${p}"><img src="${window.LOGO}" width="190"><div class="e1">قهوة مرزوق</div><div class="e2">الحلقة 1</div><div class="e3">احكيلي بزنس</div></div>`}
 // scene wipe
 const w0=t-S.a;if(S.a>0&&w0<.16&&w0>=0&&!R.end)h+=`<div class="wipe" style="transform:translateX(${lerp(0,-1180,w0/.16)}px)"></div>`;
 return h}
window.COVER=false;
function setT(tt){t=tt;
 if(!bgDone){document.getElementById('bg').innerHTML=bgStatic();bgDone=true}
 const S=sc.find(s=>t>=s.a&&t<s.b)||sc[sc.length-1];const u=clamp((t-S.a)/(Math.min(S.b,END)-S.a));
 const R=S.fn(u);const cam=camOf(S,u);
 document.getElementById('cam').setAttribute('transform',`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`);
 document.getElementById('bg').style.display=R.end?'none':'';
 document.getElementById('dyn').innerHTML=R.svg;
 let h=frameHTML(S,R,cam,u);
 if(!window.COVER)h+=captions();
 document.getElementById('ov').innerHTML=h;
 document.getElementById('vig').style.opacity=R.freeze?clamp((t-T(4,15.0))/.4)*.8:0;
}
window.setT=setT;
