// usage: node tools/series/3d/render3d.js BUILD_DIR THREE_DIR [--times a,b] [--workers 3]   (THREE_DIR = folder with node_modules/three and esbuild; BUILD_DIR has timeline.json)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), root = path.resolve(__dirname, '../../..');
const [out, three] = process.argv.slice(2, 4).map(p => path.resolve(p)), arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
require(three + '/node_modules/esbuild').buildSync({ entryPoints: [__dirname + '/court3d.js'], bundle: true, format: 'iife', outfile: out + '/bundle.js', nodePaths: [three + '/node_modules'], logLevel: 'error' });
const css = fs.readFileSync(root + '/tools/brand.css', 'utf8').replace(/\.\.\/assets/g, 'file://' + root + '/assets'), v9 = fs.readFileSync(root + '/tools/series/v9/render.js', 'utf8'), pick = v9.split('\n').filter(l => /^\.(cap|hook|hl)/.test(l)).join('\n');
fs.writeFileSync(out + '/page.html', `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden}#gl{position:absolute;left:0;top:0;width:1080px;height:1920px}#ov{position:absolute;inset:0}#vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(27,26,46,0) 55%,rgba(27,26,46,.42) 100%)}
${pick}</style></head><body><canvas id="gl" width="1080" height="1920"></canvas><div id="vig"></div><div id="ov"></div><script>window.TL=${fs.readFileSync(out + '/timeline.json', 'utf8')};document.fonts.load("800 60px 'Baloo Bhaijaan 2'","مرزوق $").then(()=>{const s=document.createElement('script');s.src='bundle.js';document.body.appendChild(s)})</script></body></html>`);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.error(m.text())); await p.goto('file://' + out + '/page.html'); await p.waitForFunction('window.READY', null, { timeout: 90000 }); return p; };
  const p0 = await mk(), END = await p0.evaluate('END'), n = Math.round(END * 30), T0 = Date.now(), times = arg('--times');
  if (times) { fs.mkdirSync(out + '/qa', { recursive: true }); for (const t of times.split(',')) { await p0.evaluate(t => setT(t), +t); await p0.screenshot({ path: `${out}/qa/t${(+t).toFixed(2)}.jpg`, type: 'jpeg', quality: 92 }); } console.log('END', END, 's/frame', ((Date.now() - T0) / 1000 / times.split(',').length).toFixed(2)); return b.close(); }
  const N = +arg('--workers', 3); fs.mkdirSync(out + '/frames', { recursive: true });
  await Promise.all([...Array(N)].map(async (_, i) => { const p = i ? await mk() : p0; for (let f = i; f < n; f += N) { await p.evaluate(t => setT(t), f / 30); await p.screenshot({ path: `${out}/frames/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); } }));
  console.log('frames', n, 'END', END, 'seconds', ((Date.now() - T0) / 1000).toFixed(0)); await b.close();
})();
