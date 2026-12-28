// usage: node render.js BUILD_DIR THREE_DIR [--ep ep1.js] [--times a,b,c] [--workers 3] [--check 3] [--debug]
// THREE_DIR = a folder with node_modules/three and node_modules/esbuild. BUILD_DIR has timeline.json (prep.py).
// Renders every frame (1080x1920, 30 fps) of the three.js town + DOM text layer in headless Chromium (browser Arabic shaping),
// runs tools/overlap_check.js on every Nth frame (default 3; DOM text AND painted 3D sign text) -> BUILD/overlap.json, EXIT 2 on any failure.
// --times: stills at those seconds (+ BUILD/qa/dbg-*.jpg with every checked box outlined when --debug). Finished frames are skipped (restartable).
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.resolve(__dirname, '../../..'), { check, outline } = require(root + '/tools/overlap_check.js');
const [out, three] = process.argv.slice(2, 4).map(p => path.resolve(p)), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
require(three + '/node_modules/esbuild').buildSync({ entryPoints: [path.join(__dirname, arg('--ep', 'ep1.js'))], bundle: true, format: 'iife', outfile: out + '/bundle.js', nodePaths: [three + '/node_modules'], logLevel: 'error' });
const css = fs.readFileSync(root + '/tools/brand.css', 'utf8').replace(/\.\.\/assets/g, 'file://' + root + '/assets');
fs.writeFileSync(out + '/page.html', `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}#gl{position:absolute;left:0;top:0;width:1080px;height:1920px}#ov{position:absolute;inset:0}
.title{position:absolute;top:120px;left:50%;transform:translateX(-50%);background:#FAFAF7;color:#1B1A2E;border:8px solid #1B1A2E;border-radius:40px;padding:0 44px 14px;font:800 76px/1.35 'Baloo Bhaijaan 2';box-shadow:8px 10px 0 #1B1A2E;white-space:nowrap;transition:none}
.title.big{font-size:100px;top:150px}
.chips{position:absolute;top:340px;left:40px;right:40px;display:flex;justify-content:center;align-items:center;gap:16px;direction:ltr;flex-wrap:wrap}
.chip{display:inline-block;font:800 84px/1.25 'Baloo Bhaijaan 2';padding:2px 30px 10px;border-radius:30px;border:6px solid #1B1A2E;box-shadow:6px 8px 0 #1B1A2E;white-space:nowrap;direction:ltr;unicode-bidi:isolate}
.chip.g{background:#137A52;color:#FAFAF7}.chip.y{background:#FFD23F;color:#1B1A2E}.chip.r{background:#D63A3F;color:#FAFAF7}.chip.sl{background:none;border:none;box-shadow:none;color:#FAFAF7;padding:0;-webkit-text-stroke:3px #1B1A2E}
.chips.row2{top:520px;direction:rtl}.chip.rtl{direction:rtl}.chip b{font-weight:800}.chip.sm{font-size:58px;padding:0 22px 8px;border-width:5px}
.cap{position:absolute;left:30px;right:30px;top:1190px;display:flex;justify-content:center;transform-origin:50% 50%}
.cap .g{display:flex;gap:6px;background:rgba(27,26,46,.94);border-radius:34px;padding:6px 22px 16px;font:800 70px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl;white-space:nowrap;box-shadow:0 8px 0 rgba(0,0,0,.25)}
.cap .w{padding:0 12px;border-radius:16px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.small{position:absolute;top:1400px;left:50%;transform:translateX(-50%);background:rgba(27,26,46,.85);color:#FAFAF7;border-radius:20px;padding:2px 22px 8px;font:700 40px/1.4 'Baloo Bhaijaan 2';white-space:nowrap}
.follow{position:absolute;top:1400px;left:50%;transform:translateX(-50%);background:#FFD23F;color:#1B1A2E;border:5px solid #1B1A2E;border-radius:26px;padding:0 26px 8px;font:800 50px/1.4 'Baloo Bhaijaan 2';white-space:nowrap}
</style></head><body><canvas id="gl" width="1080" height="1920"></canvas><div id="ov"></div><script>window.TL=${fs.readFileSync(out + '/timeline.json', 'utf8')};Promise.all([document.fonts.load("800 60px 'Baloo Bhaijaan 2'","بهالمدينة $"),document.fonts.load("700 40px 'Baloo Bhaijaan 2'","معلومة")]).then(()=>{const s=document.createElement('script');s.src='bundle.js';document.body.appendChild(s)})</script></body></html>`);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.error(m.text())); await p.goto('file://' + out + '/page.html'); await p.waitForFunction('window.READY', null, { timeout: 120000 }); return p; };
  const p0 = await mk(), END = await p0.evaluate('END'), n = Math.round(END * 30), T0 = Date.now(), times = arg('--times'), every = +arg('--check', 3), bad = [];
  if (times) { fs.mkdirSync(out + '/qa', { recursive: true }); let nb = 0; for (const t of times.split(',')) { await p0.evaluate(t => setT(t), +t); await p0.screenshot({ path: `${out}/qa/t${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 90 }); const c = await check(p0, 1080, 1920); if (c.length) { nb++; console.log('OVERLAP', t, JSON.stringify(c)); }
    if (process.argv.includes('--debug')) { await outline(p0); await p0.screenshot({ path: `${out}/qa/dbg-${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 80 }); await p0.evaluate(() => document.querySelector('.qa-dbg').remove()); } }
    console.log('END', END, 's/frame', ((Date.now() - T0) / 1000 / times.split(',').length).toFixed(2), nb ? 'OVERLAP FAIL ' + nb : 'overlap PASS'); await b.close(); process.exit(nb ? 2 : 0); }
  const N = +arg('--workers', 3); fs.mkdirSync(out + '/frames', { recursive: true }); let checked = 0;
  await Promise.all([...Array(N)].map(async (_, i) => { const p = i ? await mk() : p0; for (let f = i; f < n; f += N) { const fn = `${out}/frames/f${String(f).padStart(5, '0')}.jpg`; if (fs.existsSync(fn) && f % every) continue; await p.evaluate(t => setT(t), f / 30);
    if (f % every === 0) { checked++; const c = await check(p, 1080, 1920); if (c.length) bad.push({ f, c }); } await p.screenshot({ path: fn, type: 'jpeg', quality: 93 }); if (f % 90 === 0) console.log('f', f, ((Date.now() - T0) / 1000).toFixed(0) + 's'); } }));
  fs.writeFileSync(out + '/overlap.json', JSON.stringify({ checked, every, fails: bad }, null, 1));
  console.log('frames', n, 'END', END, 'seconds', ((Date.now() - T0) / 1000).toFixed(0), 'overlap', bad.length ? 'FAIL ' + bad.length : 'PASS', 'checked', checked); await b.close(); process.exit(bad.length ? 2 : 0);
})();
