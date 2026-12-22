// usage: node tools/series/v4/cast_sheet.js OUT.png -> v4 cast sheet (Marzouq: joy / eyes-pop forehead slap / hopeful 3/4 / love; Hassouba deadpan + walk; Umm Marzouq; Abu Shukri)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const root=path.resolve(__dirname,'../../..');
const R=require(root+'/assets/series/marzouq-human/rig.js');
const W=(x,y,k)=>(q)=>q; 
const sh=(x,side)=>side<0?138:322;
const T=(p,side,tx,ty,bend=1)=>{const sx=side<0?138:322;return R.ik(sx,395,side,tx,ty,bend)};
let s='';
s+=R.marzouq({x:250,y:900,k:.8,face:R.ex('happy'),la:T(0,-1,60,150,-1),ra:T(0,1,400,150,1)});
s+=R.marzouq({x:700,y:900,k:.8,face:R.ex('pop'),la:[12,4],ra:T(0,1,250,140,-1),bturn:.6,turn:.5,handTop:'R'});
s+=R.marzouq({x:1150,y:900,k:.8,face:R.ex('hopeful'),la:[12,4],ra:T(0,1,300,280,-1),bturn:-.6,turn:-.6,tilt:-8});
s+=R.marzouq({x:1600,y:900,k:.8,face:R.ex('love'),la:[12,4],ra:[12,4]});
s+=R.hassouba({x:250,y:1750,k:.8,face:R.ex('deadpan'),calc:'L',la:[18,-30],ra:[12,4]});
s+=R.hassouba({x:700,y:1750,k:.8,face:R.ex('smirk'),calc:'L',la:[18,-30],ra:[12,4],walk:1});
s+=R.mother({x:1150,y:1750,k:.8,face:R.ex('happy'),la:[40,80],ra:[40,80]}).svg;
s+=R.mother({x:1550,y:1750,k:.8,face:R.ex('neutral'),bag:1,la:[8,4],ra:[12,4],walk:.6}).svg;
s+=R.abuShukri({x:1950,y:1750,k:.8,laugh:1,shawarma:1,ra:[40,150]});
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2200,height:1800}});await p.setContent(`<style>${css}</style><svg width=2200 height=1800 style="background:#EED8AE">${s}</svg>`);await p.screenshot({path:process.argv[2]});await b.close()})();
