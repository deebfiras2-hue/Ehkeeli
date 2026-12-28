// Text-over-text guard (owner rule, 28 Dec 2026: "a number is on the word").
// check(page, W, H) -> list of problems on the CURRENT frame/slide:
//  - two visible pieces of text overlap (glyph boxes, 3 px tolerance)
//  - text leaves the frame or the 40 px safe margin
// Elements (or their parents) with class "qa-skip" are ignored (painted scenery only).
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
      for (const b of r.getClientRects()) if (b.width > 2 && b.height > 2) items.push({ t: t.slice(0, 30), el, b });
    }
    const out = [], M = 40, T = 3;
    for (const a of items) {
      if (a.b.left < M - T || a.b.top < M - T || a.b.right > W - M + T || a.b.bottom > H - M + T) out.push({ kind: 'outside', text: a.t });
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (a.el === b.el) continue;
      const x = Math.min(a.b.right, b.b.right) - Math.max(a.b.left, b.b.left);
      const y = Math.min(a.b.bottom, b.b.bottom) - Math.max(a.b.top, b.b.top);
      if (x > T && y > T) out.push({ kind: 'overlap', a: a.t, b: b.t });
    }
    const seen = new Set(); return out.filter(o => { const k = JSON.stringify(o); if (seen.has(k)) return false; seen.add(k); return true; });
  }, [W, H]);
}
module.exports = { check };
