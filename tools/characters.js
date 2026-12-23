// Original flat cartoon hosts for the two-friends reels. char(who) -> inline SVG (340x360 bust). Animated by window.onFrame (see characters_js()).
const EYES=(id,glasses)=>`<g id="${id}eyes"><ellipse cx="128" cy="152" rx="17" ry="19" fill="#fff"/><ellipse cx="212" cy="152" rx="17" ry="19" fill="#fff"/><g id="${id}pupils"><circle cx="128" cy="154" r="9" fill="#1B1A2E"/><circle cx="212" cy="154" r="9" fill="#1B1A2E"/><circle cx="125" cy="150" r="3" fill="#fff"/><circle cx="209" cy="150" r="3" fill="#fff"/></g></g>${glasses?`<g fill="none" stroke="#FFD23F" stroke-width="6"><circle cx="128" cy="152" r="29"/><circle cx="212" cy="152" r="29"/><path d="M157 150Q170 142 183 150"/></g>`:''}`;
const MOUTH=(id,dark)=>`<path id="${id}smile" d="M146 214Q170 232 194 214" fill="none" stroke="${dark}" stroke-width="6" stroke-linecap="round"/><g id="${id}mouth" style="transform-box:fill-box;transform-origin:center 20%"><ellipse cx="170" cy="216" rx="22" ry="15" fill="#7b1f2d"/><ellipse cx="170" cy="224" rx="12" ry="6" fill="#d9626f"/><path d="M150 210Q170 202 190 210" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/></g>`;
const ARM=(id,x,sleeve,skin)=>`<g id="${id}arm" style="transform-box:view-box"><g transform="translate(${x},0)"><rect x="-30" y="26" width="60" height="260" rx="30" fill="${sleeve}"/><circle cx="0" cy="12" r="31" fill="${skin}"/><rect x="-6" y="-26" width="14" height="40" rx="7" fill="${skin}"/></g></g>`;
function char(who){
 if(who=='ghaida'){const sk='#E9B48F',hair='#3a2216',id='G_';return `<svg id="${id}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:hidden"><g id="${id}body">
  <path d="M64 160Q54 36 170 34Q286 36 276 160L292 318Q170 346 48 318Z" fill="${hair}"/>
  <path d="M26 360L38 308Q58 262 122 250L218 250Q282 262 302 308L314 360Z" fill="#FFD23F"/>
  <rect x="140" y="196" width="60" height="70" rx="22" fill="${sk}"/><path d="M128 250L170 306L212 250Z" fill="${sk}"/><path d="M122 250L170 312L218 250" fill="none" stroke="#e0b21f" stroke-width="6"/>
  <circle cx="84" cy="180" r="14" fill="${sk}"/><circle cx="256" cy="180" r="14" fill="${sk}"/><circle cx="84" cy="198" r="6" fill="#f3c34a"/><circle cx="256" cy="198" r="6" fill="#f3c34a"/>
  <ellipse cx="170" cy="152" rx="86" ry="94" fill="${sk}"/>
  <path d="M82 150Q92 54 172 52Q252 54 260 150Q226 104 170 102Q116 104 82 150Z" fill="${hair}"/>
  <circle cx="112" cy="190" r="15" fill="#f08a7b" opacity=".35"/><circle cx="228" cy="190" r="15" fill="#f08a7b" opacity=".35"/>
  ${EYES(id,false)}
  <g id="${id}brows" fill="none" stroke="${hair}" stroke-width="8" stroke-linecap="round"><path d="M104 122Q128 108 152 120"/><path d="M188 120Q212 108 236 122"/></g>
  <path d="M170 164Q162 188 174 192" fill="none" stroke="#c9906c" stroke-width="5" stroke-linecap="round"/>
  ${MOUTH(id,'#8c2f39')}
  </g>${ARM(id,70,'#FFD23F',sk)}</svg>`}
 const sk='#D49A74',hair='#1c1410',id='F_';return `<svg id="${id}svg" width="340" height="360" viewBox="0 0 340 360" style="overflow:hidden"><g id="${id}body">
  <path d="M26 360L38 308Q58 262 122 250L218 250Q282 262 302 308L314 360Z" fill="#137A52"/>
  <rect x="140" y="196" width="60" height="70" rx="22" fill="${sk}"/><path d="M122 252Q170 290 218 252L218 270Q170 310 122 270Z" fill="#0e5c3d"/><path d="M150 288L146 336M190 288L194 336" stroke="#FAFAF7" stroke-width="6" stroke-linecap="round"/>
  <circle cx="84" cy="160" r="17" fill="${sk}"/><circle cx="256" cy="160" r="17" fill="${sk}"/>
  <ellipse cx="170" cy="152" rx="86" ry="94" fill="${sk}"/>
  <path d="M92 176Q96 262 170 268Q244 262 248 176Q240 224 170 230Q100 224 92 176Z" fill="#2a1d17" opacity=".92"/>
  <path d="M80 140Q76 44 170 40Q264 44 260 140Q246 96 170 92Q94 96 80 140Z" fill="${hair}"/>
  ${EYES(id,true)}
  <g id="${id}brows" fill="none" stroke="${hair}" stroke-width="10" stroke-linecap="round"><path d="M100 112Q128 98 156 110"/><path d="M184 110Q212 98 240 112"/></g>
  <path d="M170 164Q162 188 174 192" fill="none" stroke="#b27c58" stroke-width="5" stroke-linecap="round"/>
  ${MOUTH(id,'#f1d3c0')}
  </g>${ARM(id,270,'#137A52',sk)}</svg>`;
}
// returns JS source (string) defining window.onFrame(t,who) using mouth openness array M (per 1/30 s)
function characters_js(M){return `(function(){const M=${JSON.stringify(M)};const S={g:{rise:0,vol:0},f:{rise:0,vol:0}};const ids={g:'G_',f:'F_'};
function el(i){return document.getElementById(i)}
function upd(k,t,speaking,other){const id=ids[k],st=S[k],f=Math.min(M.length-1,Math.floor(t*30));const o=speaking?(M[f]||0):0;
 st.vol+= (o-st.vol)*.55;st.rise+=((speaking?1:0)-st.rise)*.18;
 const bob=Math.sin(t*2.2+(k=='g'?0:1.7))*4+(speaking?Math.sin(t*10)*3*st.vol:0);
 const sc=0.95+0.15*st.rise;const rot=(speaking?Math.sin(t*5)*2.4*st.rise:Math.sin(t*1.3)*1);
 const body=el(id+'body');body.style.transformOrigin='170px 360px';body.style.transform='translateY('+bob+'px) rotate('+rot+'deg)';
 const svg=el(id+'svg');svg.style.transformOrigin='50% 100%';svg.style.transform='scale('+sc+')';svg.style.opacity=(0.82+0.18*st.rise);
 const m=el(id+'mouth'),sm=el(id+'smile');const open=Math.min(1,st.vol*1.25);m.style.transform='scaleY('+(0.05+0.95*open)+') scaleX('+(0.8+0.3*open)+')';m.style.opacity=open>0.12?1:0;sm.style.opacity=open>0.12?0:1;
 const bl=((t+(k=='g'?0.4:1.9))%3.3)<0.12?0.1:1;const ey=el(id+'eyes');ey.style.transformOrigin='170px 152px';ey.style.transform='scaleY('+bl+')';
 const pu=el(id+'pupils');pu.style.transform='translate('+((k=='g'?-5:5)*(other?1:0.4))+'px,'+(bl<1?0:0)+'px)';
 el(id+'brows').style.transform='translateY('+(-9*st.vol*(speaking?1:0)-(other?3:0))+'px)';
 const arm=el(id+'arm');const drop=390-(165+Math.sin(t*7)*16*st.vol)*st.rise;arm.style.transform='translate('+(Math.sin(t*5)*6*st.rise)+'px,'+drop+'px)';
}
window.onFrame=function(t,who){upd('g',t,who=='g2',who=='f');upd('f',t,who=='f',who=='g2')};})();`}
module.exports={char,characters_js};
