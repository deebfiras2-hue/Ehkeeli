// usage: node tools/series/v3/render.js BUILD_DIR [--workers 4] [--only a-b] [--times 0,0.5,1] [--cover cover.jpg]
// BUILD_DIR must contain timeline.json (prep.py). Writes frames/fNNNNN.jpg, cues.json, page.html.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '../../..'); const outD = path.resolve(process.argv[2]);
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d };
const TL = JSON.parse(fs.readFileSync(outD + '/timeline.json', 'utf8'));
const css = fs.readFileSync(root + '/tools/brand.css', 'utf8').replace(/\.\.\/assets/g, 'file://' + root + '/assets');
const lib = ['assets/series/marzouq-human/rig.js', 'assets/series/marzouq-human/world.js', 'tools/series/v3/ep1.js'].map(f => fs.readFileSync(root + '/' + f, 'utf8'));
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1B1A2E}
#stage{position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden}
#tint{position:absolute;inset:0;mix-blend-mode:multiply;pointer-events:none}
#vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(27,26,46,0) 55%,rgba(27,26,46,.35) 100%)}
#ov{position:absolute;inset:0}
.cap{position:absolute;left:30px;right:30px;top:1480px;display:flex;justify-content:center}
.cap .g{display:flex;gap:10px;background:rgba(27,26,46,.92);border-radius:34px;padding:6px 26px 16px;font:800 74px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl;white-space:nowrap;box-shadow:0 8px 0 rgba(0,0,0,.2)}
.cap.mz .g{border:6px solid #FFD23F}.cap.lu .g{border:6px solid #2FB37A}.cap.mo .g{border:6px solid #C46A7A}
.cap.top{top:300px}.cap .w{padding:0 12px;border-radius:16px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.hook{position:absolute;left:50px;right:50px;top:250px;background:#FAFAF7;border:9px solid #1B1A2E;border-radius:44px;padding:14px 20px 30px;text-align:center;box-shadow:12px 14px 0 #1B1A2E;color:#1B1A2E;font:800 104px/1.22 'Baloo Bhaijaan 2'}
.hl{display:inline-block;padding:0 .18em;background:linear-gradient(#FFD23F,#FFD23F) no-repeat right 62%/calc(var(--p,0)*100%) 78%}
.num{position:absolute;left:0;right:0;top:330px;text-align:center;font:800 260px/1 'Baloo Bhaijaan 2';color:#FFD23F;-webkit-text-stroke:22px #1B1A2E;paint-order:stroke fill;direction:ltr;text-shadow:0 14px 0 rgba(27,26,46,.35)}
.x2{position:absolute;left:60px;top:300px;font:800 200px/1 'Baloo Bhaijaan 2';color:#FFD23F;-webkit-text-stroke:18px #1B1A2E;paint-order:stroke fill;direction:ltr}
.rule{position:absolute;left:50%;top:420px;width:930px;box-sizing:border-box;background:#FAFAF7;border:10px solid #1B1A2E;border-radius:44px;box-shadow:14px 16px 0 #1B1A2E;text-align:center;padding:10px 30px 26px;color:#1B1A2E}
.rule .rh{display:inline-block;background:#1B1A2E;color:#FFD23F;font:800 64px/1.3 'Baloo Bhaijaan 2';border-radius:40px;padding:0 40px 10px;margin-top:6px}
.rule .rb{font:800 128px/1.3 'Baloo Bhaijaan 2';direction:rtl}.rule .rf{font:700 40px 'Baloo Bhaijaan 2';color:#6B6880}
.ms{position:relative;color:#D63A3F}.ms:after{content:'';position:absolute;right:0;bottom:22px;height:12px;border-radius:6px;background:#D63A3F;width:calc(var(--x,0)*100%)}
.tbc{position:absolute;left:50%;top:330px;background:#FFD23F;border:10px solid #1B1A2E;border-radius:36px;padding:0 60px 24px;font:800 170px/1.2 'Baloo Bhaijaan 2';color:#1B1A2E;box-shadow:12px 14px 0 #1B1A2E;white-space:nowrap}
.endc{position:absolute;inset:0;background:#FFD23F;text-align:center;color:#1B1A2E}
.endc .e0{margin-top:250px}.endc .e1{font:800 156px/1.15 'Baloo Bhaijaan 2'}.endc .e2{display:inline-block;font:800 78px/1.25 'Baloo Bhaijaan 2';background:#1B1A2E;color:#FFD23F;border-radius:50px;padding:0 50px 12px}
.endc .e3{font:800 64px 'Baloo Bhaijaan 2';margin-top:16px}.endc .e4{font:700 46px 'Baloo Bhaijaan 2';margin-top:8px;color:#3A3858}
</style></head><body><div id="stage"><svg id="svgroot" width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0"><g id="cam"><g id="ext"></g><g id="int"></g><g id="dyn"></g></g></svg><div id="tint"></div><div id="vig"></div><div id="ov"></div></div>
<script>window.LOGO="file://${root}/assets/logo/icon-ink.png";window.LOGO2="file://${root}/assets/logo/icon-marker.png";window.TL=${JSON.stringify(TL)};</script>${lib.map(l => `<script>${l}</script>`).join('')}</body></html>`;
const hp = outD + '/page.html'; fs.writeFileSync(hp, html);
(async () => {
  const b = await chromium.launch(); const fps = 30;
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGEERR', e.message)); await p.goto('file://' + hp); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => { setT(0) }); await p.waitForTimeout(200); return p };
  const p0 = await mk(); const info = await p0.evaluate(() => ({ END: window.END, CUES: window.CUES, S: window.S, MUSIC: window.MUSIC }));
  fs.writeFileSync(outD + '/cues.json', JSON.stringify(info, null, 1)); const n = Math.ceil(info.END * fps);
  const times = arg('--times'); if (times) { fs.mkdirSync(outD + '/qa', { recursive: true }); for (const s of times.split(',')) { await p0.evaluate(t => setT(t), +s); await p0.screenshot({ path: `${outD}/qa/t${(+s).toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }) } await b.close(); return }
  const cv = arg('--cover'); if (cv) { await p0.evaluate(t => { setT(t); document.querySelectorAll('.cap').forEach(e => e.remove()); document.getElementById('ov').insertAdjacentHTML('beforeend', '<div style="position:absolute;left:50%;transform:translateX(-50%);top:1470px;background:#1B1A2E;color:#FFD23F;font-weight:800;font-size:70px;line-height:1.3;border-radius:60px;padding:0 54px 14px;white-space:nowrap;font-family:\'Baloo Bhaijaan 2\'">قهوة مرزوق · الحلقة 1</div>') }, +arg('--cover-t', '0.3')); await p0.screenshot({ path: cv, type: 'jpeg', quality: 94 }); await b.close(); return }
  const N = +arg('--workers', 4); let [f0, f1] = (arg('--only', '0-' + (n - 1))).split('-').map(Number); const fd = outD + '/frames'; fs.mkdirSync(fd, { recursive: true });
  await Promise.all([...Array(N)].map(async (_, i) => { const p = i ? await mk() : p0; for (let f = f0 + i; f <= f1; f += N) { await p.evaluate(t => setT(t), f / fps); await p.screenshot({ path: `${fd}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }) } }));
  await b.close(); console.log('frames', f0, f1, 'of', n, 'END', info.END)
})();
