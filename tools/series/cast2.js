// usage: node tools/series/cast2.js OUT.png  -> cast poster of the reusable human characters
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');const CH=require(root+'/assets/series/marzouq-human/characters.js');
const css=fs.readFileSync(root+'/tools/brand.css','utf8').replace(/\.\.\/assets/g,'file://'+root+'/assets');
const cell=(svg,lab,x)=>`<g transform="translate(${x} 60)">${svg}</g>`;
const items=[
 [CH.marzouq({expr:'happy',open:1,l:'waveL'}),'happy'],[CH.marzouq({expr:'shocked',open:1,l:'shockL',r:'shockR'}),'shocked'],[CH.marzouq({expr:'worried',l:'downL',r:'thinkR'}),'worried'],
 [CH.lulu({expr:'smirk',l:'hipL'}),'lulu smirk'],[CH.lulu({expr:'explain',open:1,l:'pointL'}),'lulu explaining'],[CH.mother({hx:100,hy:470})+`<g transform="translate(100 470) scale(.8)">${CH.gold()}</g>`,'mother']];
const html=`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><style>${css}body{margin:0;background:#FAFAF7}</style></head><body><svg width="2400" height="900" viewBox="0 0 2400 900">${items.map((it,i)=>cell(it[0],it[1],i*400+(i>2?0:0))).join('')}</svg></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2400,height:900}});await p.setContent(html);await p.waitForTimeout(300);await p.screenshot({path:process.argv[2]});await b.close();})();
