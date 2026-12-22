const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const icon=require('./icon');const root=path.resolve(__dirname,'..');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
const shot=async(html,out,w,h,transparent)=>{await p.setViewportSize({width:w,height:h});await p.setContent(html);await p.screenshot({path:path.join(root,out),omitBackground:transparent});};
await shot(`<body style="margin:0;background:#FFD23F;display:grid;place-items:center;width:1080px;height:1080px">${icon('ink',630)}</body>`,'assets/logo/profile-picture.png',1080,1080,false);
await shot(`<body style="margin:0;background:transparent;display:grid;place-items:center;width:1000px;height:1000px">${icon('ink',1000)}</body>`,'assets/logo/icon-ink.png',1000,1000,true);
await shot(`<body style="margin:0;background:transparent;display:grid;place-items:center;width:1000px;height:1000px">${icon('marker',1000)}</body>`,'assets/logo/icon-marker.png',1000,1000,true);
await b.close();})();
