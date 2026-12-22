// usage: node tools/series/build_assets.js  -> assets/series/marzouq/parts/*.svg, sheet.svg, cast.png
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),dir=root+'/assets/series/marzouq';
const CH=require(dir+'/chars.js');const {C}=CH;
fs.mkdirSync(dir+'/parts',{recursive:true});
const faces={eyes:['open','blink','wide','happy','dry'],brows:['neutral','up','angry','sad','raise1'],mouth:['closed','A','O','smile','big','shock','sad','flat','smirk']};
// full-character poses
for(const n of Object.keys(CH.CHARS)){
  fs.writeFileSync(`${dir}/parts/${n}-default.svg`,CH.svgOf(n,{mouth:'smile'}));
  fs.writeFileSync(`${dir}/parts/${n}-talk-A.svg`,CH.svgOf(n,{mouth:'A',brows:'up'}));
  fs.writeFileSync(`${dir}/parts/${n}-shock.svg`,CH.svgOf(n,{mouth:'shock',eyes:'wide',brows:'up'}));
  fs.writeFileSync(`${dir}/parts/${n}-sad.svg`,CH.svgOf(n,{mouth:'sad',brows:'sad'}));
}
// face-part sheet (eyes, brows, mouths) for the animators
const parts=(kind,list)=>list.map((k,i)=>{const cfg={eyes:'open',brows:'neutral',mouth:'closed'};cfg[kind]=k;
  const g=kind==='eyes'?CH.eye(0,0,28,k,[0,0]):kind==='brows'?CH.brow(0,0,58,k,-1)+CH.brow(80,0,58,k,1):CH.mouth(0,0,56,k);
  return `<g transform="translate(${70+i*130} 60)">${g}<text y="80" text-anchor="middle" font-size="18" font-family="monospace" fill="${C.ink}">${kind}:${k}</text></g>`;}).join('');
fs.writeFileSync(`${dir}/parts/face-parts.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 460" width="1260" height="460"><rect width="1260" height="460" fill="${C.paper}"/><g>${parts('eyes',faces.eyes)}</g><g transform="translate(0 130)">${parts('brows',faces.brows)}</g><g transform="translate(0 260)">${parts('mouth',faces.mouth)}</g></svg>`);
// cast poster
const order=['marzouq','lulu','abuLira','mega','bill'];
const poses={marzouq:{mouth:'big',eyes:'happy',armL:150,armR:40,brows:'up'},lulu:{mouth:'flat',eyes:'dry',brows:'raise1',armR:30},abuLira:{mouth:'smile',armR:50},mega:{mouth:'smirk',armL:30,armR:150},bill:{mouth:'smile',len:380}};
const W=2400,H=1640;let g='';
const pos={marzouq:[700,1040,1.55],lulu:[1500,1040,1.3],abuLira:[2060,1040,1.0],mega:[1150,1400,0.0],bill:[0,0,0]};
// layout: top row big two, bottom row three
const lay={marzouq:[560,780,1.35],lulu:[1230,780,1.25],bill:[1830,780,1.1],abuLira:[760,1440,1.05],mega:[1500,1440,0.95]};
for(const n of order){const [x,y,s]=lay[n];g+=`<g transform="translate(${x} ${y}) scale(${s})">${CH.CHARS[n](poses[n])}</g><g transform="translate(${x} ${y+60})"><text text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="62" fill="${C.ink}">${CH.NAMES[n][0]}</text><text y="46" text-anchor="middle" font-family="IBM Plex Sans Arabic" font-weight="700" font-size="28" letter-spacing="6" fill="${C.ink}" opacity=".6">${CH.NAMES[n][1]}</text></g>`;}
const sheet=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${C.paper}"/><rect x="0" y="0" width="${W}" height="150" fill="${C.marker}"/><text x="${W/2}" y="104" text-anchor="middle" font-family="Baloo Bhaijaan 2" font-weight="800" font-size="92" fill="${C.ink}">قهوة مرزوق · شخصيات المسلسل</text>${g}</svg>`;
fs.writeFileSync(dir+'/sheet.svg',sheet);
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:H}});
 fs.writeFileSync(dir+'/_tmp.html',`<style>${css}body{margin:0}</style><body>${sheet}</body>`);await p.goto('file://'+dir+'/_tmp.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 await p.screenshot({path:dir+'/cast.png'});await b.close();fs.unlinkSync(dir+'/_tmp.html');console.log('done');})();
