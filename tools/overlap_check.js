// Text-over-text guard (owner rule, 28 Dec 2026: "a number is on the word").
// check(page, W, H) -> list of problems on the CURRENT frame/slide:
//  - two visible pieces of DOM text overlap (glyph boxes, 3 px tolerance)
//  - DOM text leaves the frame or the 40 px safe margin
//  - 3D: if the page defines window.__signBoxes() (three.js town: tools/series/town/kit.js signBoxes), every piece of text painted on a
//    sign / prop / texture is projected to the screen (glyph box of the canvas text -> world -> screen, occlusion-tested) and
//      * 'sign-overlap'  DOM text or its plate (title pill, chip, caption bar) touches painted 3D text
//      * 'sign-sign'     two different painted texts overlap on screen (e.g. a prop in front of a shop sign); tiny/deco text excluded
//      * 'sign-outside'  a painted text with a number (or flagged key) is not fully inside the frame with the 40 px margin
//      * 'sign-cut'      any other painted text is cut by the frame edge while mostly on screen (>= 40 px tall, >= 50 % of its box inside;
//                    a sign that is mostly off screen is just entering/leaving in a camera move)
//    deco = coin glyphs / Zzz: checked against DOM text, not for cut or sign-sign.
// Elements (or their parents) with class "qa-skip" are ignored (painted DOM scenery only).
async function check(page, W, H) {
  return page.evaluate(([W, H]) => {
    const opa = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return 0; o *= parseFloat(s.opacity); } return o; };
    const skip = el => !!el.closest('.qa-skip');
    const items = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const t = n.textContent.trim(); if (!t) continue;
      const el = n.parentElement; if (!el || skip(el) || opa(el) < 0.15) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      // plate = the nearest ancestor that paints a background (pill, chip, caption bar): it hides whatever 3D text is behind it
      let plate = null; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none') { plate = e.getBoundingClientRect(); break; } }
      for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2) items.push({ t: t.slice(0, 30), el, b, plate: plate || b });
    }
    const out = [], M = 40, T = 3;
    const ov = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > T && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > T;
    for (const a of items) {
      if (a.b.left < M - T || a.b.top < M - T || a.b.right > W - M + T || a.b.bottom > H - M + T) out.push({ kind: 'outside', text: a.t });
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (a.el === b.el) continue;
      if (ov(a.b, b.b)) out.push({ kind: 'overlap', a: a.t, b: b.t });
    }
    // painted 3D text
    const signs = typeof window.__signBoxes === 'function' ? window.__signBoxes() : [];
    const r1 = b => ({ left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom) });
    for (const s of signs) {
      for (const a of items) if (ov(a.plate, s.b)) out.push({ kind: 'sign-overlap', a: a.t, sign: s.t, box: r1(s.b) });
      const inside = s.b.left >= M - T && s.b.top >= M - T && s.b.right <= W - M + T && s.b.bottom <= H - M + T;
      if (s.key && !inside) out.push({ kind: 'sign-outside', sign: s.t, box: r1(s.b) });
      if (!s.key && !s.deco) { const cut = s.b.left < 0 || s.b.top < 0 || s.b.right > W || s.b.bottom > H;
        const on = Math.max(0, Math.min(s.b.right, W) - Math.max(s.b.left, 0)) * Math.max(0, Math.min(s.b.bottom, H) - Math.max(s.b.top, 0)) / Math.max(1, s.b.width * s.b.height);
        if (cut && s.b.height >= 40 && on >= .5) out.push({ kind: 'sign-cut', sign: s.t, box: r1(s.b) }); }
    }
    const big = signs.filter(s => !s.deco && s.b.height >= 24);
    for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) if (big[i].id !== big[j].id && ov(big[i].b, big[j].b)) out.push({ kind: 'sign-sign', a: big[i].t, b: big[j].t });
    const seen = new Set(); return out.filter(o => { const k = JSON.stringify(o); if (seen.has(k)) return false; seen.add(k); return true; });
  }, [W, H]);
}
// for debug stills: outline every checked box (DOM text yellow, painted 3D text cyan) as qa-skip divs; returns a remover
async function outline(page) {
  return page.evaluate(() => { const g = document.createElement('div'); g.className = 'qa-skip qa-dbg'; g.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:99'; document.body.appendChild(g);
    const add = (b, c) => { const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${b.left}px;top:${b.top}px;width:${b.right - b.left}px;height:${b.bottom - b.top}px;outline:3px solid ${c}`; g.appendChild(d); };
    for (const s of (window.__signBoxes ? window.__signBoxes() : [])) add(s.b, s.key ? '#ff00ff' : '#00e5ff');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim() || n.parentElement.closest('.qa-skip')) continue; const r = document.createRange(); r.selectNodeContents(n); for (const b of r.getClientRects()) add(b, '#ffee00'); }
    const m = document.createElement('div'); m.style.cssText = 'position:absolute;left:40px;top:40px;right:40px;bottom:40px;outline:2px dashed #f00'; g.appendChild(m); });
}
module.exports = { check, outline };
