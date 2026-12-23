// usage: node cover.js FRAME.jpg OUT.jpg "yellow word" "rest of the hook" "series · episode"
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const [, , fr, out, hl, rest, sub] = process.argv;
const root = path.resolve(__dirname, '../../../..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const ff = require('child_process').execSync(`git -C ${root} ls-files | grep -i 'baloo.*\\(woff2\\|ttf\\)$' || true`).toString().trim().split('\n').filter(Boolean);
  const face = ff.map(f => `@font-face{font-family:B;font-weight:${/800|extra/i.test(f) ? 800 : /700|bold/i.test(f) ? 700 : '400 800'};src:url(data:font/x;base64,${fs.readFileSync(root + '/' + f, 'base64')})}`).join('');
  await p.setContent(`<style>${face}*{margin:0}body{width:1080px;height:1920px;background:url(data:image/jpeg;base64,${fs.readFileSync(fr, 'base64')}) 0 0/1080px 1920px;font-family:B,'Baloo Bhaijaan 2';direction:rtl}
  .h{position:absolute;left:60px;right:60px;top:150px;background:#FBFBF7;border:9px solid #1B1A2E;border-radius:44px;box-shadow:12px 14px 0 #1B1A2E;text-align:center;font-weight:800;font-size:128px;line-height:1.5;padding:6px 0 26px;color:#1B1A2E;transform:rotate(-1deg)}.h b{background:linear-gradient(transparent 20%,#FFD23F 20%,#FFD23F 82%,transparent 82%);padding:0 18px}
  .s{position:absolute;left:50%;transform:translateX(-50%);top:1390px;background:#1B1A2E;color:#FFD23F;font-weight:800;font-size:72px;line-height:1.5;border-radius:60px;padding:4px 54px 18px;white-space:nowrap}</style><div class="h"><b>${hl}</b> ${rest}</div><div class="s">${sub}</div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({ path: out, type: 'jpeg', quality: 94 }); await b.close(); console.log('cover', ff.length, 'fonts');
})();
