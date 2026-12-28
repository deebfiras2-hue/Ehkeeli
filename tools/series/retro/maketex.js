// Hebrew textures: node maketex.js FONTDIR OUTDIR
const fs = require('fs'), { chromium } = require('playwright'), [, , F, O] = process.argv; fs.mkdirSync(O, { recursive: true });
const ff = (n, f, w) => { const d = `${F}/fontsource-${f}-6.0.0/package/files`, p = `${d}/${f}-hebrew-${w}-normal.woff2`; return `@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(p, 'base64')});unicode-range:U+0590-05FF}@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(p.replace('hebrew', 'latin'), 'base64')});unicode-range:U+0000-00FF}`; };
const css = ff('H', 'heebo', 800) + ff('G', 'gveret-levin', 400) + ff('R', 'rubik', 700) + '*{margin:0}body{direction:rtl;background:transparent}';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); const shot = async (n, w, h, html) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>${css}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: `${O}/${n}.png`, omitBackground: true }); };
  await shot('inscr', 640, 440, `<div style="font:400 118px/1.02 G;color:#1d2c5c;text-align:center;transform:rotate(-4deg);padding-top:22px">שיפוצי ציון<br>1994<div style="font-size:66px;margin-top:6px">עבודה נקייה!</div></div>`);
  await shot('logo', 256, 128, `<div style="font:700 58px/1 R;color:#fff;text-align:center;padding-top:8px">שיפוצי<br>ציון</div>`);
  await shot('card', 1080, 1920, `<div style="width:1080px;height:1920px;background:#000;display:flex;align-items:center;justify-content:center;font:800 84px/1.2 H;color:#fff;text-align:center">שלושה חודשים<br>אחר כך</div>`);
  if (process.argv[4]) for (const s of JSON.parse(fs.readFileSync(process.argv[4]))) await shot('sub_' + s.id, 1080, 300, `<div style="font:800 ${s.size || 66}px/1.22 H;color:#fff;text-align:center;padding:20px 60px;-webkit-text-stroke:12px #000;paint-order:stroke fill;text-shadow:0 5px 8px rgba(0,0,0,.55)">${s.text.replace(/\n/g, '<br>')}</div>`);
  await b.close();
})();
