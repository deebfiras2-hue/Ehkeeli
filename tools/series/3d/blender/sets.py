"""Courtroom, evidence wall, kitchen and hand props for «محكمة أم مرزوق» in 3D."""
from cast import *
import os; T_ = os.path.dirname(os.path.abspath(__file__)) + '/tex/'
FY = -4.6; MX, HX, DZ = 3.15, -3.15, 3.6
def wood(c, r=.42, st=(6, .5, 6)): return mat(c, r, coat=.25, bump=(2.2, .12, st), noise=.16)
def W(): return wood('#5E3422'), wood('#7E4A2E'), wood('#A56C42'), mat('#E9A92B', .22, 1), mat('#F3E4C8', .8)
def dock(g, x, z, w, y0=FY, h=3.0, d=1.0):
    W1, W2, W3, _, _ = W(); rbox(w + .34, .26, d + .1, W3, g, .1, loc=(x, y0 + h, z)); rbox(w, h, d * .6, W1, g, .06, loc=(x, y0 + h / 2, z)); n = 4
    for i in range(n): rbox(w / n - .16, h * .76, .12, W2, g, .05, loc=(x + (i - (n - 1) / 2) * w / n, y0 + h / 2, z + d * .3 + .04))
def paneling(g, x0, x1, y0, h, z, step=2.5):
    W1, W2, W3, _, _ = W(); rbox(x1 - x0, h, .3, W1, g, loc=((x0 + x1) / 2, y0 + h / 2, z)); rbox(x1 - x0, .36, .62, W3, g, .1, loc=((x0 + x1) / 2, y0 + h, z + .1)); rbox(x1 - x0, .5, .45, W3, g, .08, loc=((x0 + x1) / 2, y0 + .25, z + .1)); n = int((x1 - x0) / step)
    for i in range(n): x = x0 + (i + .5) * (x1 - x0) / n; rbox(step - .4, h - 1.1, .2, W2, g, .08, loc=(x, y0 + h / 2 + .1, z + .18)); rbox(step - .95, h - 1.65, .2, W1, g, .09, loc=(x, y0 + h / 2 + .1, z + .26))
def floor(g, y, z0=-5, z1=14, x=16):
    F = [wood(c, .35, (.6, 6, 6)) for c in ('#A9794F', '#9C6C45', '#B58458')]; k = 0
    for i, z in enumerate(np.arange(z0, z1, 1.1)):
        for j in range(-2, 3): rbox(7.94, .3, 1.07, F[(k * 7 + j) % 3], g, .02, 1, loc=(j * 8 + (i % 3) * 2.4, y - .15, z)); k += 1
def scales(g, loc, k=1):
    GOLD = W()[3]; e = group(g, loc); e.scale = (k,) * 3; cyl(1.15, 1.15, .16, W()[0], e, 60, rot=(math.pi / 2, 0, 0)); a = np.linspace(0, 6.283, 70); mesh(tubev(np.c_[np.cos(a) * 1.15, np.sin(a) * 1.15, 0 * a + .06], .085, 12), grid_faces(70, 12), GOLD, e)
    def t(p, r=.04): tube(p, r, GOLD, e, 10)
    t([(0, -.62, .2), (0, 0, .2), (0, .66, .2)], .05); t([(-.7, .48, .2), (0, .5, .2), (.7, .48, .2)]); t([(-.3, -.62, .2), (.3, -.62, .2)], .055); sphere(.09, GOLD, e, 16, 12, loc=(0, .7, .2))
    for s in (-1, 1):
        for q in (-.22, .22): t([(s * .66, .46, .2), (s * .66 + q, -.08, .2)], .016)
        lathe([(.02, -.26), (.16, -.22), (.27, -.08), (.29, -.07)], GOLD, e, 28, loc=(s * .66, 0, .2))
def column(g, x, z, y0, h):
    C = W()[4]; a = np.linspace(0, 2 * np.pi, 96, endpoint=False); r = .72 + .05 * np.abs(np.sin(a * 8)); V = [np.c_[np.cos(a) * r, 0 * a + y, np.sin(a) * r] for y in (0, h)]; mesh(np.vstack(V), grid_faces(2, 96)[:, ::-1], C, g, loc=(x, y0, z)); rbox(2.1, .6, 2.1, C, g, .12, loc=(x, y0 + .3, z)); cyl(.95, .85, .4, C, g, loc=(x, y0 + .8, z))
class Room:
    def __init__(s):
        W1, W2, W3, GOLD, CR = W(); g = s.g = group(); floor(g, FY); rbox(40, 26, .4, mat('#EAD3AE', .9), g, loc=(0, 8, -4.6)); paneling(g, -15, 15, FY, 5.7, -4.2)
        for x in (-6.4, 6.4): column(g, x, -3.1, FY, 16)
        rbox(6.6, 11.6, .5, W1, g, .25, loc=(0, 3.4, -3.6)); [rbox(2.8, 10.6, .2, W2, g, .1, loc=(x, 3.3, -3.3)) for x in (-1.55, 1.55)]; scales(g, (0, 6.75, -3.05))
        red = mat('#B01F2E', .55, sheen=.8, bump=(30, .06)); a = np.linspace(0, np.pi, 40); out = np.r_[[[-1.6, -3]], np.c_[-np.cos(a) * 1.6, 1.9 + np.sin(a) * 1.15], [[1.6, -3]]]
        def slab(k, z, d, m): o = out * [k, 1] + [0, (k - 1) * 1.6]; n = len(o); V = np.vstack([np.c_[o, 0 * o[:, :1]], np.c_[o, 0 * o[:, :1] + d]]); q = mesh(V, [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], m, g, False, loc=(0, 1.6, z)); b = q.modifiers.new('b', 'BEVEL'); b.width = .14; b.segments = 5; b.limit_method = 'ANGLE'; q.data.shade_smooth()
        slab(1.12, -2.75, .3, GOLD); slab(1, -2.6, .42, red)
        for x in (-1, 0, 1):
            for y in (1.1, 2.3, 3.5): sphere((.075, .075, .05), GOLD, g, 16, 10, loc=(x * 1.05, y + .2, -2.15))
        rbox(6.4, .3, 1.9, W3, g, .1, loc=(0, .55, .2)); rbox(6, 5, 1.5, W1, g, .1, loc=(0, FY + 2.55, .2))
        for x, w in ((-2, 1.7), (0, 1.9), (2, 1.7)): rbox(w, 3.5, .14, W2, g, .07, loc=(x, FY + 2.05, .98)); rbox(w - .4, 3.1, .1, W1, g, .05, loc=(x, FY + 2.05, 1.05))
        rbox(3.5, .66, .14, GOLD, g, .07, loc=(0, .04, 1.05)); quad(3.3, .5, imgmat(T_ + 'plate.png', rough=.5), g, loc=(0, .04, 1.125)); cyl(.6, .55, .16, W2, g, loc=(1.15, .78, .6))
        for x in (-4.45, 4.45): # brass wall lamps
            e = group(g, (x, 4.1, -4.3)); cyl(.3, .3, .12, GOLD, e, rot=(1.57, 0, 0)); tube([(0, 0, .05), (0, -.3, .45), (0, -.05, .7), (0, .25, .7)], .06, GOLD, e, 12, n=20); lathe([(.12, .2), (.3, .3), (.33, .36), (.1, .3)], GOLD, e, 28, loc=(0, 0, .7)); sphere((.36, .42, .36), mat('#FFE0A0', .4, emit=2.2), e, loc=(0, .72, .7))
        for x in (-9.2, 9.2): rbox(3, 5, .2, W2, g, .08, loc=(x, 5.2, -4.3)); rbox(2.5, 4.5, .1, mat('#2F5D50', .7, noise=.3, bump=(2, .2)), g, loc=(x, 5.2, -4.18))
        for x in (-4.9, 4.9): # velvet banners with a gold rail
            a_ = np.linspace(-.8, .8, 40); V_ = np.vstack([np.c_[a_ + x, 0 * a_ + y, -4.15 + .09 * np.sin(a_ * 16)] for y in np.linspace(11.5, 6.0, 8)]); mesh(V_, grid_faces(8, 40, False), mat('#8E1F2B', .7, sheen=.8), g); rbox(1.7, .14, .16, GOLD, g, .04, loc=(x, 6.0, -4.1))
        s.docks = group(g); dock(s.docks, MX, DZ + 1, 3); dock(s.docks, HX, DZ + 1, 3)
        HM_ = [hairmat(c, .35) for c in ('#2B1D15', '#5A3B2A', '#17131F', '#8A7565', '#38211A')]; s.heads = []; C = ['#2F6FA8', '#D06A3B', '#6C5B9E', '#1E8A67', '#B23A48']; Hh = ['#231913', '#4A342A', '#14111C', '#7A6A5E', '#2A1A14']
        for i in range(9):
            q = group(g, (-6.2 + i * 1.55, FY + .8 + (i % 2) * .2, 7.4)); hm = mat(Hh[i % 5], .6, bump=(9, .9, (6, 1, 6))); sphere((.62, .68, .62), mat('#D9A27B', .5, sss=.2) if i in (3, 6) else hm, q); lathe(spline([(.3, -.62), (.75, -.9), (1.02, -1.5), (1.1, -2.6)], 20), mat(C[i % 5], .85, sheen=.4), q, 40, (1, .7))
            if i == 6: cyl(.6, .56, .7, mat('#FFFFFF', .8), q, loc=(0, .75, 0)); [sphere(.34, mat('#FFFFFF', .8), q, 20, 14, loc=(math.cos(k * 1.26) * .36, 1.15, math.sin(k * 1.26) * .36)) for k in range(5)]
            elif i % 3 == 1: sphere((.68, .85, .55), hm, q, loc=(0, -.4, .14))
            elif i == 3: lathe([(.02, .72), (.35, .66), (.6, .35), (.66, .05), (.64, -.2)], mat('#8A3B2E', .85, bump=(20, .4)), q, 40)
            if i not in (3, 6): # real hair on the public
                n = 2600; u = rng.uniform(-.5, 1, n); ph = rng.uniform(0, 6.283, n); d = np.c_[np.sqrt(1 - u * u) * np.cos(ph), u, np.sqrt(1 - u * u) * np.sin(ph)]; lg = 1.0 if i % 3 == 1 else .3; g_ = np.linspace(0, 1, 6)[None, :, None]; w = np.sin(ph * 13) * .1; dv = np.c_[w, -1 + 0 * u, w * .5] + d * (.55 if lg < .5 else .25); Strands(n, 6, HM_[i % 5], q, .012, .5).set(d[:, None] * [.63, .7, .63] + (g_ * dv[:, None] * [1, 1, 1] + g_ ** 2 * [0, -.35, 0]) * lg * rng.uniform(.6, 1.1, (n, 1, 1)))
            s.heads.append(q)
        s.cage = cage(group(g)); s.burst = quad(17, 17, imgmat(T_ + 'burst.png', 1.15), g, loc=(HX, .2, DZ - 1.9)); s.sparks = [tube([(0, -.16, 0), (0, .16, 0)], .05, mat('#FFC61A', .4, emit=1.2), g, 10) for _ in range(7)]
        s.gold = goldbag(g); s.cup = cup(g); s.drops = [sphere((.09, .13, .09), mat('#7CC9FF', .05, coat=1), g, 18, 12) for _ in range(4)]
def cage(g, w=2.05, h=8.1, d=1.5):
    m = mat('#4A4E66', .28, .85)
    for y in (0, h): rbox(w * 2 + .3, .34, d * 2 + .3, m, g, .08, loc=(0, y, 0)) if y else [rbox(w * 2 + .3, .3, .3, m, g, .06, loc=(0, 0, z)) for z in (-d, d)]
    for x in (-w, -max(.68 * w, 1.15), -max(.36 * w, .72), max(.36 * w, .72), max(.68 * w, 1.15), w): [tube([(x, 0, z), (x, h, z)], .085, m, g, 12) for z in (-d, d)]
    [tube([(sx * w, 0, z), (sx * w, h, z)], .085, m, g, 12) for sx in (-1, 1) for z in (-.5, .5)]; tube([(-w, h * .4, d), (w, h * .4, d)], .06, m, g, 10); return g
def goldbag(g):
    q = group(g); cl = mat('#C9A36B', .9, bump=(40, .4)); G_ = W()[3]; lathe(spline([(.02, -.5), (.45, -.48), (.68, -.1), (.5, .3), (.36, .42), (.5, .62)], 40), cl, q, 48); a = np.linspace(0, 6.283, 48)
    ring = lambda R, r, **k: mesh(tubev(np.c_[np.cos(a) * R, np.sin(a) * R, 0 * a], r, 12), grid_faces(48, 12), G_, q, **k)
    ring(.38, .05, rot=(1.57, 0, 0), loc=(0, .42, 0)); ring(.3, .07, loc=(-.22, .75, .1), rot=(1.2, .35, .35)); ring(.3, .07, loc=(.25, .78, 0), rot=(1.3, -.3, -.3)); ring(.27, .06, loc=(0, .9, .15), rot=(1.0, .1, .1)); ring(.3, .055, loc=(.05, .66, .36), rot=(.6, 0, 0)); return q
def cup(g):
    q = group(g); w = mat('#FFFFFF', .12, coat=1); a = np.linspace(0, 6.283, 48); lathe(spline([(.02, -.5), (.24, -.5), (.32, -.4), (.47, 0), (.51, .4), (.46, .4), (.4, 0), (.02, -.3)], 50), w, q, 56); cyl(.45, .45, .03, mat('#2A130A', .12, coat=1), q, loc=(0, .31, 0)); mesh(tubev(np.c_[np.cos(a) * .497, 0 * a + .2, np.sin(a) * .497], .035, 10, up=(0, 1, 0)), grid_faces(48, 10), mat('#0F8A5A', .3, coat=.5), q); mesh(tubev(np.c_[np.cos(a) * .2, np.sin(a) * .22, 0 * a], .055, 12), grid_faces(48, 12), w, q, loc=(.6, .02, 0)); lathe([(.02, -.58), (.5, -.58), (.85, -.46), (.87, -.43), (.5, -.52), (.02, -.52)], w, q, 56); return q
_b = None
def bill(parent, w=1.15, **k):
    global _b
    _b = _b or imgmat(T_ + 'bill.png', rough=.75); return quad(w, w * .47, _b, parent, .06, 6, **k)
def fan(parent):
    g = group(parent)
    for i in range(6): q = group(g, (0, 0, i * .035 + .1), (0, 0, (2.5 - i) * .24)); bill(q, 1.15, loc=(.08, .44, 0), rot=(0, 0, .16))
    return g
def gavel(parent):
    W1, W2, W3, GOLD, _ = W(); g = group(parent); cyl(.09, .075, 1.55, W3, g, loc=(0, .5, 0)); sphere((.12, .1, .12), W3, g, loc=(0, -.28, 0)); h = group(g, (0, 1.32, 0), (0, 0, math.pi / 2)); cyl(.32, .32, 1.05, W2, h); [cyl(.345, .345, .12, GOLD, h, loc=(0, y, 0)) for y in (-.36, .36)]; [cyl(.36, .36, .12, W1, h, bev=.05, loc=(0, y, 0)) for y in (-.56, .56)]; return g
def calc(parent):
    g = group(parent); rbox(.7, 1.02, .16, mat('#1B1A2E', .35, coat=.4), g, .07, loc=(0, .3, 0)); rbox(.54, .24, .03, mat('#BFE8CF', .15, coat=1), g, .01, loc=(0, .62, .085)); [sphere((.06, .06, .035), mat('#FFC61A' if (i, j) == (2, 2) else '#FFFFFF', .4), g, 16, 10, loc=(-.17 + j * .17, .36 - i * .17, .085)) for i in range(3) for j in range(3)]; return g
def keys(parent):
    g = group(parent); G_ = W()[3]; a = np.linspace(0, 6.283, 40); mesh(tubev(np.c_[np.cos(a) * .2, np.sin(a) * .2, 0 * a], .025, 10), grid_faces(40, 10), mat('#C9CBD6', .2, 1), g)
    for i, r in enumerate((-.45, 0, .45)): k = group(g, (math.sin(r) * .2, -math.cos(r) * .2, 0), (0, 0, r)); mesh(tubev(np.c_[np.cos(a) * .1, np.sin(a) * .1 - .1, 0 * a], .04, 10), grid_faces(40, 10), G_, k); tube([(0, -.2, 0), (0, -.62, 0)], .04, G_, k, 10); [rbox(.12, .05, .05, G_, k, .01, loc=(.07, y, 0)) for y in (-.5, -.6)]
    return g
def plate(parent, r=.78):
    g = group(parent); w = mat('#FFFFFF', .12, coat=1); lathe([(.02, -.05), (r * .55, -.05), (r * .62, -.01), (r, .09), (r, .115), (r * .62, .025), (r * .55, -.01), (.02, -.01)], w, g, 48); a = np.linspace(0, 6.283, 48); mesh(tubev(np.c_[np.cos(a) * r * .84, 0 * a + .082, np.sin(a) * r * .84], .013, 6, up=(0, 1, 0)), grid_faces(48, 6), mat('#2F6FA8', .3), g); sphere((r * .3, .025, r * .22), mat('#7A3B1C', .3, coat=.6), g, 20, 8, loc=(r * .15, 0, 0)); return g
# ---------- evidence wall: x = (px-4500)*U, floor y=0 (px = v9 pixels), feet at z=0 ----------
U = .01225; PX = lambda x: (x - 4500) * U; PY = lambda y: (1700 - y) * U
BZ, CY, BD = -3.0, PY(1090), 44.; BK = (BD - BZ) / BD  # board plane depth; at the reference camera it lands exactly where the 2D board was
class Wall:
    def __init__(s):
        W1, W2, W3, GOLD, CR = W(); g = s.g = group(); floor(g, 0, -4, 16); rbox(40, 34, .4, mat('#EAD3AE', .9), g, loc=(0, 10, -3.6)); paneling(g, -15, 15, 0, 7.0, -3.5); bx = lambda px: PX(px) * BK; by = lambda px: CY + (PY(px) - CY) * BK; x0, x1, y1, y0 = bx(4064), bx(4936), by(324), by(1006)
        rbox(x1 - x0, y1 - y0, .2, mat('#1C3A30', .85, noise=.10, bump=(3, .1)), g, .03, loc=((x0 + x1) / 2, (y0 + y1) / 2, BZ - .1)); f = .42
        for x in (x0 - f / 2, x1 + f / 2): rbox(f, y1 - y0 + 2 * f, .5, W3, g, .1, loc=(x, (y0 + y1) / 2, BZ))
        for y in (y0 - f / 2, y1 + f / 2): rbox(x1 - x0 + .1, f, .5, W3, g, .1, loc=((x0 + x1) / 2, y, BZ))
        rbox(4.5, .14, .8, W3, g, .05, loc=(-2, y0 - .32, BZ + .4)); [tube([(x, y0 - .2, BZ + .5), (x + .5, y0 - .2, BZ + .5)], .06, mat(c, .8), g, 10) for x, c in ((-3.6, '#FFFFFF'), (-2.6, '#FFD23F'), (-1.6, '#FF9AA2'))]
        s.dock = group(g); dock(s.dock, PX(4425), 2.1, 3.3, 0, .95, 1.0)
        s.stool = st = group(g, (PX(4634), 0, .4)); cyl(.8, .8, .22, mat('#F0B429', .4, coat=.4), st, bev=.08, loc=(0, 2.45, 0)); [tube([(sx * .45, 2.4, sz * .45), (sx * .68, 0, sz * .68)], .09, W1, st, 12) for sx in (-1, 1) for sz in (-1, 1)]; [tube([(-.6, .85, z), (.6, .85, z)], .06, W1, st, 10) for z in (-.6, .6)]
        s.pile = []; em = mat('#9FDCA8', .8, bump=(4, .9, (1, 30, 1))); bd = mat('#FFC928', .6)
        for i in range(8): e = group(st, (rng.uniform(-.06, .06), 2.69 + i * .262, rng.uniform(-.05, .05)), (0, rng.uniform(-.16, .16), 0)); rbox(1.35, .25, .68, em, e, .02); quad(1.33, .66, imgmat(T_ + 'bill.png', rough=.75), e, loc=(0, .131, 0), rot=(-1.57, 0, 0)); rbox(.26, .272, .71, bd, e, .02); s.pile.append(e)
        s.rain = [bill(g, 1.15) for _ in range(26)]; s.cage = cage(group(g, (PX(4836), 0, 0)), 1.62, 7.0, 1.35); s.coins = [cyl(.17, .17, .05, W()[3], g, 24, .02) for _ in range(8)]; s.fbills = [bill(g, .9) for _ in range(8)]; s.drops = [sphere((.09, .13, .09), mat('#7CC9FF', .05, coat=1), g, 18, 12) for _ in range(4)]
class Kitchen:
    def __init__(s):
        g = s.g = group(); T = [mat(c, .18, coat=.6) for c in ('#9FD4C6', '#8AC8B8', '#62AE9C', '#B4DFD3')]; rbox(30, 22, .3, mat('#F4FAF7', .8), g, loc=(0, 2, -3.0)); r = np.random.default_rng(3); q = 1.25
        for i in range(-6, 7):
            for j in range(-2, 8):
                if abs(i * q) < 1.6 and 2 <= j <= 4: continue
                rbox(q - .07, q - .07, .16, T[int(r.choice(4, p=[.45, .3, .1, .15]))], g, .05, 3, loc=(i * q, j * q - 1, -2.85))
        w = mat('#FFFFFF', .4, coat=.3); nt = mat('#1D2360', .5, emit=.35); rbox(3.4, 3.6, .1, nt, g, loc=(0, 2.75, -2.82)); [rbox(a, b, .4, w, g, .06, loc=(x, y, -2.62 - (.03 if a > b else 0))) for a, b, x, y in ((3.9, .3, 0, 4.6), (3.9, .3, 0, .9), (.3, 3.9, -1.75, 2.75), (.3, 3.9, 1.75, 2.75), (.16, 3.6, 0, 2.75), (3.6, .16, 0, 2.75))]; sphere((.45, .45, .05), mat('#FFF1B8', .5, emit=1.6), g, loc=(1.0, 3.75, -2.74)); [sphere((.04, .04, .02), mat('#FFFFFF', .5, emit=2), g, 10, 6, loc=(x, y, -2.75)) for x, y in ((-1.1, 4.0), (-.5, 3.3), (-1.2, 2.2), (.6, 2.1), (.4, 4.1))]
        for sx in (-1, 1):
            rbox(2.5, .16, .8, wood('#A56C42'), g, .04, loc=(sx * 3.6, 2.2, -2.3))
            for j in range(3): cyl(.24, .2, .5, mat(('#E0533D', '#F2B233', '#2F6FA8')[(j + (sx > 0)) % 3], .2, coat=1), g, loc=(sx * 3.6 + (j - 1) * .75, 2.55, -2.2)); mesh(tubev(np.c_[np.cos(np.linspace(0, 6.283, 30)) * .13, np.sin(np.linspace(0, 6.283, 30)) * .14, np.zeros(30)], .04, 8), grid_faces(30, 8), mat(('#E0533D', '#F2B233', '#2F6FA8')[(j + (sx > 0)) % 3], .2, coat=1), g, loc=(sx * 3.6 + (j - 1) * .75 + .27, 2.55, -2.2))
        top = mat('#F7F4EE', .15, coat=.8, noise=.03); rbox(16, .4, 3.0, top, g, .1, loc=(0, -1.95, 1.4)); cb = wood('#B97C3E', .4, (6, .5, 6)); cb2 = wood('#CC9150', .4, (6, .5, 6)); rbox(16, 7, 2.4, cb, g, loc=(0, -5.6, 1.4))
        for i in range(-3, 4): rbox(2.35, 4.9, .16, cb2, g, .09, loc=(i * 2.6, -4.95, 2.65)); rbox(1.75, 4.3, .12, cb, g, .08, loc=(i * 2.6, -4.95, 2.72)); sphere(.13, W()[3], g, 20, 14, loc=(i * 2.6 + .85, -3.6, 2.85))
        floor(g, -8.6, -2, 14); steel = mat('#D5DAE3', .12, 1); tube([(1.62, -1.8, .5), (1.62, -.4, .5), (1.45, .02, .6), (1.15, .08, .8), (1.0, -.25, .95)], .11, steel, g, 16, n=30); cyl(.2, .2, .16, steel, g, loc=(1.62, -1.7, .5))
        foam = mat('#FFFFFF', .5, sss=.4, sssr=(.8, .9, 1)); r = np.random.default_rng(8); blend([sphere(r.uniform(.2, .36), None, None, 20, 14, loc=(r.uniform(-1.75, 1.75), -1.72 + r.uniform(0, .16), 1.75 + r.uniform(-.35, .5))) for _ in range(46)], foam, g, .035, 2)
        bm = mat('#DDF4FF', .03, coat=1, alpha=.22, spec=1); s.bub = [(sphere(r.uniform(.12, .26), bm, g, 24, 16), r.random(4)) for _ in range(13)]; s.sb = [sphere(r.uniform(.1, .22), bm, g, 24, 16, loc=(r.uniform(-1.8, 1.8), -1.45 + r.uniform(0, .2), 1.9 + r.uniform(-.1, .4))) for _ in range(14)]
        for i in range(4): p = plate(g); p.location = (-2.85 + math.sin(i * 2) * .05, -1.68 + i * .2, 1.6)
        s.tower = [plate(g) for _ in range(15)]
