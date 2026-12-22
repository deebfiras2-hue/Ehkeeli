// usage: node render_carousel.js spec.js outdir   (spec.js exports {series, ground?, slides:[{ground, body}]})
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const {slide}=require('./slide_lib');
(async()=>{
  const spec=require(path.resolve(process.argv[2]));const out=path.resolve(process.argv[3]);fs.mkdirSync(out,{recursive:true});
  const tmp=path.resolve(__dirname,'../build');fs.mkdirSync(tmp,{recursive:true});
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
  const total=spec.slides.length;
  for(let i=0;i<total;i++){const s=spec.slides[i];
    const html=slide({ground:s.ground||'paper',series:spec.series,n:i+1,total,body:s.body,hideChrome:s.hideChrome});
    const f=path.join(tmp,`slide${i+1}.html`);fs.writeFileSync(f,html);
    await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);
    await p.screenshot({path:path.join(out,`${i+1}.jpg`),type:'jpeg',quality:95});
  }
  await b.close();console.log('rendered',total);
})();
