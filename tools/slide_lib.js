// Shared slide chrome + HTML builder for 1080x1350 carousel slides.
const icon = require('./icon');
const GROUNDS = {
  paper:  {bg:'#FAFAF7', fg:'#1B1A2E', sub:'#4a4963', icon:'ink',    pillBorder:'#1B1A2E', card:'#FFFFFF', line:'#e4e2d8'},
  ink:    {bg:'#1B1A2E', fg:'#FAFAF7', sub:'#c9c8d8', icon:'marker', pillBorder:'#FAFAF7', card:'#2a2943', line:'#3b3a5a'},
  marker: {bg:'#FFD23F', fg:'#1B1A2E', sub:'#3a3820', icon:'ink',    pillBorder:'#1B1A2E', card:'#FFE27A', line:'#1B1A2E'},
};
function slide({ground='paper', series, n, total, body, hideChrome=false}) {
  const g = GROUNDS[ground];
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="../tools/brand.css"><style>
  body{width:1080px;height:1350px;background:${g.bg};color:${g.fg};position:relative;overflow:hidden}
  .pill{position:absolute;top:64px;right:70px;border:3px solid ${g.pillBorder};border-radius:999px;padding:6px 30px 8px;font:700 32px 'IBM Plex Sans Arabic';color:${g.fg}}
  .corner{position:absolute;bottom:58px;left:70px}
  .num{position:absolute;bottom:62px;right:70px;font:600 30px 'IBM Plex Sans Arabic';color:${g.sub};direction:ltr}
  .main{position:absolute;top:170px;bottom:170px;right:90px;left:90px;display:flex;flex-direction:column;justify-content:center}
  .h1{font-size:104px}.h2{font-size:80px}.h3{font-size:60px}
  .body{font:600 46px/1.55 'IBM Plex Sans Arabic'}
  .sub{font:400 40px/1.6 'IBM Plex Sans Arabic';color:${g.sub}}
  .ink .hl,.hl{color:#1B1A2E}
  .card{background:${g.card};border:3px solid ${g.line};border-radius:36px;padding:36px 44px}
  .tag{font:700 34px 'IBM Plex Sans Arabic'}
  </style></head><body class="${ground}">
  ${hideChrome?'':`<div class="pill">${series}</div><div class="corner">${icon(g.icon,84)}</div><div class="num"><bdi dir="ltr">${n} / ${total}</bdi></div>`}
  ${body}</body></html>`;
}
const wordmark = (ground='paper', size=64) => {
  const g = GROUNDS[ground];
  return `<div style="display:flex;align-items:center;gap:22px;direction:rtl">${icon(g.icon,size*1.5)}<span class="h" style="font-size:${size}px;color:${g.fg}">احكيلي بزنس</span></div>`;
};
module.exports = {slide, GROUNDS, wordmark, icon};
