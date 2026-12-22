// usage: node tools/series/v8/render.js BUILD_DIR [--workers 4] [--only a-b] [--times 0,0.5,1] [--cover cover.jpg --cover-t 26.0] [--check]
// BUILD_DIR must contain timeline.json (prep.py). Writes frames/fNNNNN.jpg, cues.json, page.html and overlap.json.
// AUTOMATED OVERLAP CHECK (spec section 8): on EVERY frame it reads the screen boxes of all visible text elements (.tx, getBoundingClientRect)
// and fails (exit code 2) if two intersect, more than 2 are visible, one leaves the frame/safe area, or one sits outside its layout zone.
// The board counts as ONE element, but each text on it is compared with every other. No text may cover a face or the painted shop sign (keepClear()).
// --check runs only the check (all frames, no screenshots).
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '../../..'); const outD = path.resolve(process.argv[2]);
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d };
const TL = JSON.parse(fs.readFileSync(outD + '/timeline.json', 'utf8'));
const css = fs.readFileSync(root + '/tools/brand.css', 'utf8').replace(/\.\.\/assets/g, 'file://' + root + '/assets');
const lib = ['assets/series/marzouq-human/rig.js', 'assets/series/marzouq-human/world.js', 'assets/series/marzouq-human/props.js', 'assets/series/marzouq-human/board.js', 'assets/series/marzouq-human/court.js', 'tools/series/v8/ep1.js'].map(f => fs.readFileSync(root + '/' + f, 'utf8'));
const ZONES = { top: [120, 420], mid: [420, 1330], bot: [1330, 1500], board: [150, 960] }, SAFE = [40, 100, 1040, 1720], MAXN = 2;
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#1B1A2E}
#stage{position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden}
#tint{position:absolute;inset:0;mix-blend-mode:multiply;pointer-events:none}
#vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(27,26,46,0) 55%,rgba(27,26,46,.4) 100%)}
#flash{position:absolute;inset:0;background:#FFFDF2;opacity:0}
#ov{position:absolute;inset:0}
.dim{position:absolute;inset:0;background:#1B1A2E}
.cap{position:absolute;left:30px;right:30px;top:1352px;display:flex;justify-content:center}
.cap .g{display:flex;gap:8px;background:rgba(27,26,46,.92);border-radius:32px;padding:4px 24px 14px;font:800 66px/1.3 'Baloo Bhaijaan 2';color:#FAFAF7;direction:rtl;white-space:nowrap;box-shadow:0 6px 0 rgba(0,0,0,.2)}
.cap.mz .g{border:6px solid #FFD23F}.cap.hs .g{border:6px solid #2FB37A}
.cap.in{top:1366px}.cap.in .g{font-size:54px;padding:4px 16px 10px;gap:4px}.cap .w{padding:0 10px;border-radius:14px}.cap .w.on{background:#FFD23F;color:#1B1A2E}
.hook{position:absolute;left:60px;right:60px;top:150px;background:#FAFAF7;border:9px solid #1B1A2E;border-radius:44px;padding:8px 20px 26px;text-align:center;box-shadow:10px 12px 0 #1B1A2E;color:#1B1A2E;font:800 84px/1.15 'Baloo Bhaijaan 2'}
.hl{display:inline-block;padding:0 .18em;background:linear-gradient(#FFD23F,#FFD23F) no-repeat right 62%/calc(var(--p,0)*100%) 78%}
.rule{position:absolute;left:50%;top:560px;width:880px;box-sizing:border-box;background:#FAFAF7;border:10px solid #1B1A2E;border-radius:44px;box-shadow:14px 16px 0 #1B1A2E;text-align:center;padding:12px 30px 30px;color:#1B1A2E}
.rule .rh{display:inline-block;background:#1B1A2E;color:#FFD23F;font:800 62px/1.3 'Baloo Bhaijaan 2';border-radius:40px;padding:0 40px 10px;margin-top:6px}
.rule .rb{font:800 112px/1.3 'Baloo Bhaijaan 2';direction:rtl}.rule .rs{font:800 58px/1.3 'Baloo Bhaijaan 2';color:#137A52;margin-top:4px}
.ms{position:relative;color:#D63A3F}.ms:after{content:'';position:absolute;right:0;bottom:22px;height:12px;border-radius:6px;background:#D63A3F;width:calc(var(--x,0)*100%)}
.money{position:absolute;left:50%;top:180px;background:#1B1A2E;color:#FFD23F;border:8px solid #FAFAF7;border-radius:44px;padding:0 50px 16px;font:800 130px/1.15 'Baloo Bhaijaan 2';direction:ltr;white-space:nowrap}
.fol{position:absolute;left:50%;top:150px;background:#FFD23F;border:9px solid #1B1A2E;border-radius:44px;padding:4px 44px 18px;text-align:center;box-shadow:10px 12px 0 #1B1A2E;color:#1B1A2E;white-space:nowrap}.fol .f1{font:800 92px/1.25 'Baloo Bhaijaan 2'}.fol .f2{font:800 72px/1.15 'Baloo Bhaijaan 2';direction:ltr}
.tbc{position:absolute;left:50%;top:175px;background:#FFD23F;border:10px solid #1B1A2E;border-radius:36px;padding:0 60px 20px;font:800 120px/1.2 'Baloo Bhaijaan 2';color:#1B1A2E;box-shadow:12px 14px 0 #1B1A2E;white-space:nowrap}
.endc{position:absolute;inset:0;background:#FFD23F;text-align:center;color:#1B1A2E}
.endc .eA{position:absolute;left:60px;right:60px;top:428px}.endc .eq{font:800 68px/1.25 'Baloo Bhaijaan 2';margin-top:10px}.endc .e1{font:800 92px/1.2 'Baloo Bhaijaan 2';margin-top:10px;white-space:nowrap}
.endc .eB{position:absolute;left:50%;transform:translateX(-50%);top:935px;white-space:nowrap}.endc .e2{display:inline-block;font:800 88px/1.25 'Baloo Bhaijaan 2';background:#1B1A2E;color:#FFD23F;border-radius:60px;padding:0 60px 14px}.endc .e3{font:800 80px/1.3 'Baloo Bhaijaan 2';margin-top:10px}
</style></head><body><div id="stage"><svg id="svgroot" width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0"><g id="cam"><g id="ext"></g><g id="dyn"></g></g></svg><div id="tint"></div><div id="vig"></div><div id="flash"></div><div id="ov"></div></div>
<script>window.LOGO="file://${root}/assets/logo/icon-ink.png";window.TL=${JSON.stringify(TL)};</script>${lib.map(l => `<script>${l}</script>`).join('')}</body></html>`;
const hp = outD + '/page.html'; fs.writeFileSync(hp, html);
function check(f, boxes, bad, keep) {
  const t = (f / 30).toFixed(2), push = m => bad.push(`${t}s f${f}: ${m}`);
  const nb = boxes.filter(b => b.z !== 'board').length + (boxes.some(b => b.z === 'board') ? 1 : 0); if (nb > MAXN) push(`${nb} text elements visible (${boxes.map(b => b.n).join(', ')})`);
  for (const b of boxes) {
    if (b.x0 < SAFE[0] || b.y0 < SAFE[1] || b.x1 > SAFE[2] || b.y1 > SAFE[3]) push(`${b.n} leaves the safe area [${b.x0},${b.y0},${b.x1},${b.y1}]`);
    const z = ZONES[b.z]; if (!z || b.y0 < z[0] - .5 || b.y1 > z[1] + .5) push(`${b.n} outside its zone ${b.z} (y ${b.y0}-${b.y1})`);
  }
  for (const b of boxes) for (const k of keep) if (b.x0 < k.x1 && k.x0 < b.x1 && b.y0 < k.y1 && k.y0 < b.y1) push(`${b.n} covers ${k.n}`);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) push(`${a.n} overlaps ${b.n}`); }
}
(async () => {
  const b = await chromium.launch(); const fps = 30;
  const mk = async () => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('PAGEERR', e.message)); await p.goto('file://' + hp); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => { setT(0) }); await p.waitForTimeout(250); return p };
  const p0 = await mk(); const info = await p0.evaluate(() => ({ END: window.END, CUES: window.CUES, S: window.S, MUSIC: window.MUSIC }));
  fs.writeFileSync(outD + '/cues.json', JSON.stringify(info, null, 1)); const n = Math.ceil(info.END * fps);
  const times = arg('--times'); if (times) { fs.mkdirSync(outD + '/qa', { recursive: true }); for (const s of times.split(',')) { await p0.evaluate(t => setT(t), +s); await p0.screenshot({ path: `${outD}/qa/t${(+s).toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }) } await b.close(); return }
  const cv = arg('--cover'); if (cv) { await p0.evaluate(t => { window.COVER = 1; setT(t); document.getElementById('ov').innerHTML = '<div class="hook" style="top:150px"><span class="hl" style="--p:1">إمّي</span> حاكمتني!</div><div style="position:absolute;left:50%;transform:translateX(-50%);top:1420px;background:#1B1A2E;color:#FFD23F;font-weight:800;font-size:72px;line-height:1.3;border-radius:60px;padding:0 54px 14px;white-space:nowrap;font-family:\'Baloo Bhaijaan 2\'">قهوة مرزوق · الحلقة 1</div>' }, +arg('--cover-t', '26')); await p0.screenshot({ path: cv, type: 'jpeg', quality: 94 }); await b.close(); return }
  const N = +arg('--workers', 4); let [f0, f1] = (arg('--only', '0-' + (n - 1))).split('-').map(Number); const fd = outD + '/frames'; if (!process.argv.includes('--check')) fs.mkdirSync(fd, { recursive: true });
  const bad = [], counts = {}; let maxN = 0;
  await Promise.all([...Array(N)].map(async (_, i) => { const p = i ? await mk() : p0; for (let f = f0 + i; f <= f1; f += N) {
    const { boxes, keep } = await p.evaluate(t => { setT(t); return { boxes: textBoxes(), keep: keepClear() } }, f / fps); check(f, boxes, bad, keep); maxN = Math.max(maxN, boxes.filter(b => b.z !== 'board').length + (boxes.some(b => b.z === 'board') ? 1 : 0)); boxes.forEach(x => counts[x.n] = (counts[x.n] || 0) + 1);
    if (!process.argv.includes('--check')) await p.screenshot({ path: `${fd}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }) } }));
  await b.close(); bad.sort((a, c) => parseFloat(a) - parseFloat(c));
  fs.writeFileSync(outD + '/overlap.json', JSON.stringify({ frames: f1 - f0 + 1, rules: { zones: ZONES, safe: SAFE, max_visible: MAXN }, max_visible_seen: maxN, frames_with_element: counts, violations: bad.length, list: bad.slice(0, 400) }, null, 1));
  console.log('frames', f0, f1, 'of', n, 'END', info.END, '| overlap check:', bad.length ? `FAIL ${bad.length}` : 'PASS', '| max visible', maxN);
  bad.slice(0, 25).forEach(x => console.log('  ', x)); if (bad.length) process.exitCode = 2;
})();
