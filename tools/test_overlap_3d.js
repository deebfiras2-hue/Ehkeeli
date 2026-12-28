// Regression test for the 3D part of tools/overlap_check.js (painted sign text).
// usage: node tools/test_overlap_3d.js THREE_DIR [OUT_DIR]   (THREE_DIR has node_modules/three + esbuild, as for the town renderer)
// Renders the v1 ~13 s fixture (tools/series/town/test/v1_13s.js) and asserts the check reports BOTH CEO bugs:
//   sign-overlap: chip «95$ × 12 = 1,140$» on the «موبايلات» sign, and sign-outside: calculator «1,140$» cut by the frame edge.
// Then a fixed layout of the same scene must pass with zero problems. Exit 1 if either assertion fails.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { check } = require('./overlap_check.js');
const root = path.resolve(__dirname, '..'), three = path.resolve(process.argv[2]), out = path.resolve(process.argv[3] || fs.mkdtempSync('/tmp/ov3d-'));
require(three + '/node_modules/esbuild').buildSync({ entryPoints: [root + '/tools/series/town/test/v1_13s.js'], bundle: true, format: 'iife', outfile: out + '/fx.js', nodePaths: [three + '/node_modules'], logLevel: 'error' });
const css = fs.readFileSync(root + '/tools/brand.css', 'utf8').replace(/\.\.\/assets/g, 'file://' + root + '/assets');
const page = mode => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden}#gl{position:absolute;left:0;top:0;width:1080px;height:1920px}#ov{position:absolute;inset:0}
.title{position:absolute;top:120px;left:50%;transform:translateX(-50%);background:#FAFAF7;color:#1B1A2E;border:8px solid #1B1A2E;border-radius:40px;padding:0 44px 14px;font:800 76px/1.35 'Baloo Bhaijaan 2';white-space:nowrap}
.chips{position:absolute;left:40px;right:40px;display:flex;justify-content:center;direction:ltr}
.chip{display:inline-block;font:800 84px/1.25 'Baloo Bhaijaan 2';padding:2px 30px 10px;border-radius:30px;border:6px solid #1B1A2E;white-space:nowrap;direction:ltr}.chip.r{background:#D63A3F;color:#FAFAF7}.chip.sm{font-size:58px;padding:0 22px 8px;border-width:5px}
</style></head><body><canvas id="gl" width="1080" height="1920"></canvas><div id="ov"></div><script>window.MODE='${mode}';document.fonts.load("800 60px 'Baloo Bhaijaan 2'","بهالمدينة $").then(()=>{const s=document.createElement('script');s.src='fx.js';document.body.appendChild(s)})</script></body></html>`;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let ok = true;
  for (const mode of ['v1', 'fixed']) {
    fs.writeFileSync(`${out}/${mode}.html`, page(mode)); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.goto(`file://${out}/${mode}.html`); await p.waitForFunction('window.READY', null, { timeout: 60000 });
    const c = await check(p, 1080, 1920); await p.screenshot({ path: `${out}/${mode}.jpg`, type: 'jpeg', quality: 80 });
    const has = (k, f) => c.some(o => o.kind === k && f(o));
    if (mode === 'v1') {
      const a = has('sign-overlap', o => o.sign === 'موبايلات' && o.a.startsWith('95$')), bb = has('sign-outside', o => o.sign === '1,140$');
      console.log(`v1 ~13 s fixture: chip-on-sign ${a ? 'CAUGHT' : 'MISSED'}, calculator-outside ${bb ? 'CAUGHT' : 'MISSED'}`, JSON.stringify(c)); ok = ok && a && bb;
      // control: the old DOM-only check (no window.__signBoxes) sees nothing wrong on this frame
      const sb = await p.evaluate(() => { const f = window.__signBoxes; delete window.__signBoxes; return !!f; }); const dom = await check(p, 1080, 1920);
      console.log(`DOM-only check on the same frame: ${dom.length} problems (that is why v1 passed)`); ok = ok && sb && dom.length === 0;
    } else { console.log(`fixed layout: ${c.length ? 'FAIL ' + JSON.stringify(c) : 'PASS (no problems)'}`); ok = ok && !c.length; }
  }
  await b.close(); console.log(ok ? 'TEST PASS' : 'TEST FAIL', '(screenshots in ' + out + ')'); process.exit(ok ? 0 : 1);
})();
