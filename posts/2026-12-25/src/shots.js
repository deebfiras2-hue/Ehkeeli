const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+process.cwd()+'/src/cover.html');await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'REEL/reel-cover.jpg',type:'jpeg',quality:95});await b.close()})();
