"""The old Israeli flat: kitchen that can be broken, props, second room. y-up, metres; back wall at z=0."""
from human import *
T = CACHE; rng = np.random.default_rng(7)
def save(a, n): p = f'{T}/{n}.png'; Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(p); return p
def noise(h, w, s, k): r = rng.random((-(-h // s), -(-w // s), 1)); return (np.kron(r, np.ones((s, s, 1)))[:h, :w] - .5) * k
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
def tx():
    n = 64; y, x = np.mgrid[0:n, 0:n] / n; a = np.ones((n, n, 3)) * rgb('#e6d9b8') + noise(n, n, 4, 14) + noise(n, n, 1, 8); r = np.hypot(x - .5, y - .5); th = np.arctan2(y - .5, x - .5); fl = r < .17 + .1 * np.cos(th * 4) ** 2; b = a.copy(); b[fl] = rgb('#c06a2c'); b[(r < .075)] = rgb('#6d3b1c'); b[(abs(r - .36) < .02)] = rgb('#a9823f')
    for q in (a, b): q[(x < .04) | (y < .04)] = rgb('#b3a68c'); q[(x > .96) | (y > .96)] *= .88
    save(a, 'tileA'); save(b, 'tileB'); g = np.zeros((n * 4, n * 4, 3))
    for i in range(4):
        for j in range(4): g[i * n:(i + 1) * n, j * n:(j + 1) * n] = b if (i * 3 + j * 5) % 7 == 0 else a * (1 + .03 * ((i + j) % 3 - 1))
    save(g, 'tiles')
    n = 256; f = np.ones((n, n, 3)) * rgb('#b9b1a2') + noise(n, n, 8, 10)
    for c, k in (('#6e665c', 900), ('#e9e3d6', 900), ('#94603f', 350), ('#3f3c3a', 300)):
        for _ in range(k): i, j = rng.integers(0, n - 3, 2); f[i:i + rng.integers(1, 4), j:j + rng.integers(1, 4)] = rgb(c)
    for i in range(0, n, 128): f[i:i + 2] *= .72; f[:, i:i + 2] *= .72
    save(f, 'floor'); w = np.ones((128, 128, 3)) * rgb('#e8e2d2') + noise(128, 128, 16, 10) + noise(128, 128, 2, 8); save(w, 'plaster')
    c = np.ones((128, 64, 3)) * rgb('#5f8f86') + noise(128, 64, 1, 8); c += (np.sin(np.arange(64) * 1.7)[None, :, None] * 5); c[:4] *= .7; c[-4:] *= .6; c[:, :3] *= .7; c[:, -3:] *= .6; save(c, 'cab'); s = np.ones((64, 128, 3)) * rgb('#d8d2c8') + noise(64, 128, 2, 40) + noise(64, 128, 8, 20); save(s, 'marble')
    b = np.ones((256, 372, 3)) * rgb('#a39c90') + noise(256, 372, 2, 26) + noise(256, 372, 12, 22)
    for r in range(0, 256, 86):
        b[r:r + 5] = rgb('#7d766b') + noise(5, 372, 1, 20)
        for q in range((r // 86 % 2) * 60, 372, 124): b[r:r + 86, q:q + 5] = rgb('#7d766b')
    pl = np.ones((256, 372, 3)) * rgb('#c9c2b3') + noise(256, 372, 3, 16) + noise(256, 372, 24, 14); yy, xx = np.mgrid[0:256, 0:372]; m = (abs((xx - 186) / 168) ** 3 + abs((yy - 122) / 104) ** 3 + .13 * np.sin(xx / 13) + .1 * np.sin(yy / 9 + xx / 21)) < 1; b[m] = pl[m]; save(b, 'blocks')
    ins = Image.open(T + '/inscr.png').resize((262, 180), Image.LANCZOS); im = Image.open(T + '/blocks.png').convert('RGB'); im.paste(ins, (56, 30), ins); im.save(T + '/blocks2.png')
    n = 128; y, x = np.mgrid[0:n, 0:n]; w = np.ones((n, n, 3)) * rgb('#d9b04a') + noise(n, n, 2, 14); u = ((x % 64) - 32) / 32; v = (((y + 32 * (x // 64)) % 64) - 32) / 32; r = np.hypot(u, v); w[abs(r - .62) < .1] = rgb('#a8651f'); w[r < .26] = rgb('#f0e2b0'); save(w, 'paper')
    d = np.ones((128, 64, 3)) * rgb('#8a5a34') + (np.sin(np.arange(64) * .9 + np.sin(np.arange(128) / 9)[:, None] * 2) * 9)[:, :, None] + noise(128, 64, 1, 12); save(d, 'wood'); k = np.zeros((128, 128, 3)); k[:] = rgb('#cfd8da'); k[np.arange(128) % 10 < 2] = rgb('#7f8d92'); k += noise(128, 128, 2, 10); save(k, 'shut')
    a = np.zeros((64, 64, 4)); y, x = np.mgrid[0:64, 0:64] / 32 - 1; r = np.hypot(x, y); nn = np.kron(rng.random((16, 16)), np.ones((4, 4))); a[..., :3] = 214 + 24 * nn[..., None]; a[..., 3] = np.clip((1 - r) * 1.5 - nn * .5, 0, 1) * 200; Image.fromarray(a.astype('uint8'), 'RGBA').save(T + '/puff.png')
def tm(n, **k): return pixmat(f'{T}/{n}.png', k.pop('rough', .7), **k)
def box(w, h, d, m, parent=None, s=None, **k):
    """box with textures at real size: s = metres per texture repeat (None = one texture per face)"""
    x, y, z = w / 2, h / 2, d / 2; V, F, U = [], [], []
    for o, a, b, la, lb in (((-x, -y, z), (1, 0, 0), (0, 1, 0), w, h), ((x, -y, -z), (-1, 0, 0), (0, 1, 0), w, h), ((x, -y, z), (0, 0, -1), (0, 1, 0), d, h), ((-x, -y, -z), (0, 0, 1), (0, 1, 0), d, h), ((-x, y, z), (1, 0, 0), (0, 0, -1), w, d), ((-x, -y, -z), (1, 0, 0), (0, 0, 1), w, d)):
        o, a, b = map(np.array, (o, a, b)); n = len(V); V += [o, o + a * la, o + a * la + b * lb, o + b * lb]; F.append([n, n + 1, n + 2, n + 3]); q = (la / s, lb / s) if s else (1, 1); U += [(0, 0), (q[0], 0), q, (0, q[1])]
    o = mesh(V, F, m, parent, False, **k); o.data.uv_layers.new(name='uv').data.foreach_set('uv', np.array(U, 'f').ravel()); return o
def aim(o, pos, d, up=(0, 0, 1)):
    """put a prop at pos with its +y along d"""
    d = nrm(d); n = np.cross(d, up); n = nrm(n) if np.linalg.norm(n) > 1e-3 else np.array([1., 0, 0]); M = np.stack([n, d, np.cross(n, d)], 1); o.rotation_mode = 'QUATERNION'; o.location = pos; o.rotation_quaternion = Matrix(M.tolist()).to_quaternion()
def vis(o, v):
    for q in [o] + list(o.children_recursive): q.hide_render = not v
HX, HY, HW, HH = -.2, 1.47, .92, .72 # the hole: centre and half sizes in tiles below
class Flat:
    def __init__(s):
        tx(); s.g = G = group(); steel = s.steel = mat('#c9ced2', .25, 1); dk = mat('#3a3d40', .5)
        box(6, .1, 5.2, tm('floor', rough=.45), G, 1.0, loc=(0, -.05, 2.6)); box(6, 2.8, .1, tm('plaster'), G, 1.4, loc=(0, 1.4, 5.2)); box(.1, 2.8, 5.2, tm('plaster'), G, 1.4, loc=(-2.25, 1.4, 2.6)); box(.1, 2.8, 5.2, tm('plaster'), G, 1.4, loc=(2.25, 1.4, 2.6)); box(6, .1, 5.2, mat('#efece2', .9), G, loc=(0, 2.8, 2.6))
        s.door = group(G, (.9, 0, 5.12)); box(.95, 2.1, .08, tm('wood'), s.door, loc=(0, 1.05, 0)); box(1.1, 2.2, .04, mat('#e9e4d6', .7), s.door, loc=(0, 1.1, 0)); sphere(.04, steel, s.door, 12, 8, loc=(-.38, 1.02, -.09))
        t = .15; X0 = -2.25; mt = tm('tiles', rough=.3, spec=.5); A_, B_ = tm('tileA', rough=.3, spec=.5), tm('tileB', rough=.3, spec=.5); w = lambda x0, x1, y0, y1: box(x1 - x0, y1 - y0, .02, mt, G, .6, loc=((x0 + x1) / 2, (y0 + y1) / 2, -.01))
        hx0, hx1, hy0, hy1 = -.9, .6, .9, 2.1; w(-2.25, hx0, 0, 2.1); w(hx1, 2.25, 0, 2.1); w(hx0, hx1, 0, hy0); box(6, .72, .1, tm('plaster'), G, 1.4, loc=(0, 2.45, -.05)); s.tiles = []; s.back = [quad(1.6, 1.24, tm('blocks'), G, loc=(-.15, 1.5, -.05)), quad(1.6, 1.24, tm('blocks2'), G, loc=(-.15, 1.5, -.05))]
        for i in range(10):
            for j in range(8):
                p = np.array([hx0 + (i + .5) * t, hy0 + (j + .5) * t, 0]); o = box(t * .985, t * .985, .025, B_ if (i * 3 + j * 5) % 7 == 0 else A_, G, loc=p); d = math.hypot((p[0] + .16) / .62, (p[1] - 1.52) / .5) + rng.uniform(-.1, .1); s.tiles.append((o, p, d, rng.uniform(-1, 1, 3)))
        # counter, sink, cupboards
        cab = tm('cab', rough=.45); mb = tm('marble', rough=.25, spec=.6); box(4.4, .05, .64, mb, G, .5, loc=(0, .9, .32)); box(4.4, .1, .5, dk, G, loc=(0, .05, .27))
        for i in range(8): box(.53, .74, .55, cab, G, loc=(-1.93 + i * .55, .5, .3)); cyl(.012, .012, .1, steel, G, 8, loc=(-1.75 + i * .55, .76, .59))
        s.sink = box(.6, .03, .44, steel, G, loc=(-.2, .925, .32)); box(.5, .012, .34, mat('#6f767b', .35, .8), G, loc=(-.2, .942, .32)); s.cabs = []
        for i, x in enumerate((-1.75, -1.2, 1.0, 1.55)):
            c = group(G, (x, 1.98, .17)); box(.54, .7, .34, cab, c); cyl(.012, .012, .1, steel, c, 8, loc=(.2, -.24, .18)); s.cabs.append(c)
        fr = group(G, (1.82, 0, 1.05)); box(.7, 1.65, .68, mat('#e9e6da', .35, noise=.05), fr, loc=(0, .85, 0)); box(.02, .3, .04, steel, fr, loc=(-.36, 1.25, .25)); box(.02, .6, .01, dk, fr, loc=(-.352, 1.12, 0))
        wd = group(G, (-2.18, 1.55, 1.9)); box(.05, 1.1, 1.3, tm('shut', rough=.6), wd); [box(.09, *a, mat('#f4f2ea', .6), wd, loc=l) for a, l in (((.07, 1.42), (0, .58, 0)), ((.07, 1.42), (0, -.58, 0)), ((1.1, .07), (0, 0, .68)), ((1.1, .07), (0, 0, -.68)))]
        # wall tap: two handles, long spout
        s.tap = group(G, (-.2, 1.28, 0)); cr = mat('#d5dade', .14, 1); cyl(.028, .028, .24, cr, s.tap, 14, rot=(0, 0, math.pi / 2), loc=(0, 0, .07)); [cyl(.02, .02, .08, cr, s.tap, 12, rot=(math.pi / 2, 0, 0), loc=(sd * .09, 0, .035)) for sd in (-1, 1)]; tube([(0, 0, .07), (0, .05, .12), (0, .06, .2), (0, .02, .26), (0, -.03, .265)], .014, cr, s.tap, 12, n=18, up=(1, 0, 0))
        for sd, c in ((-1, '#c23a2c'), (1, '#2c5fc2')): h = group(s.tap, (sd * .13, 0, .07)); [cyl(.012, .012, .1, cr, h, 8, rot=(a, 0, 0)) for a in (0, math.pi / 2)]; cyl(.02, .02, .02, mat(c, .4), h, 10, rot=(0, 0, 1.57), loc=(sd * .012, 0, 0))
        s.pipe = group(G, (-.2, 1.28, -.01)); [cyl(.016, .016, .06, mat('#a3703c', .4, .8), s.pipe, 12, rot=(math.pi / 2, 0, 0), loc=(sd * .09, 0, .02)) for sd in (-1, 1)]
        s.drop = sphere((.007, .011, .007), mat('#cfeaf5', .05, spec=1), G, 10, 8)
        # tools
        s.wr = group(); box(.03, .3, .012, mat('#b23a2a', .5), s.wr, loc=(0, .1, 0)); box(.075, .07, .02, steel, s.wr, loc=(.01, .28, 0)); s.sl = group(); cyl(.017, .017, .85, tm('wood'), s.sl, 10, loc=(0, .3, 0)); box(.09, .1, .22, mat('#4a4f55', .4, .7), s.sl, loc=(0, .72, 0))
        s.tb = group(); box(.42, .2, .2, mat('#b8322a', .4), s.tb, loc=(0, .1, 0)); box(.43, .03, .21, mat('#8a231d', .4), s.tb, loc=(0, .2, 0)); tube([(-.12, .2, 0), (-.12, .27, 0), (.12, .27, 0), (.12, .2, 0)], .012, dk, s.tb, 8)
        s.tor = group(); cyl(.02, .02, .16, mat('#e0b020', .4), s.tor, 12); cyl(.022, .035, .05, dk, s.tor, 12, loc=(0, .1, 0)); cyl(.03, .03, .01, mat('#fff6cf', .3, emit=5), s.tor, 12, loc=(0, .127, 0)); s.ph = group(); box(.07, .15, .01, mat('#16181b', .2), s.ph)
        # after the storm
        s.rub = group(G); br = [mat('#a39c90', .95, noise=.2), mat('#c8c0b0', .95), A_, mat('#8b5a3c', .95, noise=.2)]
        for i in range(130):
            r = rng.random(); x, z = rng.normal(-.2, .75), abs(rng.normal(.95, .5)); y = .02
            if r < .3: x, z, y = rng.uniform(-1, .7), rng.uniform(.1, .6), .945
            a = rng.uniform(.03, .1) * (1.1 if y < .5 else .55); box(a, a * rng.uniform(.3, .8), a * rng.uniform(.5, 1), br[i % 4], s.rub, loc=(float(np.clip(x, -2, 1.4)), y + a * .2, z), rot=tuple(rng.uniform(-.5, .5, 3) * [1, 6, 1]))
        s.plates = [lathe([(0, 0), (.05, 0), (.095, .018), (.1, .022), (.05, .006), (0, .006)], mat('#f2efe6', .3), G, 16) for _ in range(9)]; s.pv = rng.uniform(-1, 1, (9, 6))
        pm = tm('puff', alpha=False, rough=1, interp='Linear'); N, L = pm.node_tree.nodes, pm.node_tree.links; tn = next(n for n in N if n.type == 'TEX_IMAGE'); bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); s.fade = N.new('ShaderNodeMath'); s.fade.operation = 'MULTIPLY'; L.new(tn.outputs['Alpha'], s.fade.inputs[0]); L.new(s.fade.outputs[0], bs.inputs['Alpha']); L.new(tn.outputs[0], bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value = .35
        s.puffs = [(quad(1, 1, pm), rng.uniform(-1, 1, 5)) for _ in range(16)]; wm = mat('#e4f3f8', .05, spec=1, emit=.3, alpha=.62); s.wat = [(sphere(1, wm, None, 8, 6), rng.uniform(-1, 1, 4)) for _ in range(150)]; ch = [mat('#d9cfb4', .9), mat('#9c958a', .9)]; s.chips = [(box(.03, .022, .02, ch[i % 2]), rng.uniform(-1, 1, 5)) for i in range(60)]
        # leftovers of month three
        s.old = group(G); st = group(s.old, (.45, 0, 1.5)); cyl(.19, .19, .04, tm('wood'), st, 20, loc=(0, .46, 0)); [cyl(.016, .016, .46, dk, st, 8, loc=(a * .13, .23, b * .13)) for a in (-1, 1) for b in (-1, 1)]; pt = group(s.old, (-.2, .95, .3)); lathe([(0, .01), (.13, .01), (.14, .13), (.15, .13), (.145, 0), (0, 0)], mat('#c0392b', .3), pt, 24)
        tb = group(s.old, (.5, 0, 2.05)); box(1.0, .035, .55, tm('wood', rough=.4), tb, loc=(0, .73, 0)); box(.96, .5, .02, mat('#c9b58c', .9, noise=.05), tb, loc=(0, .47, .26)); [box(.045, .72, .045, dk, tb, loc=(a * .46, .36, b * .23)) for a in (-1, 1) for b in (-1, 1)]; lathe([(0, 0), (.03, 0), (.038, .08), (.034, .08), (.028, .01), (0, .01)], mat('#f2efe6', .3), tb, 20, loc=(.3, .75, .02)); s.pl2 = [lathe([(0, 0), (.05, 0), (.095, .018), (.1, .022), (.05, .006), (0, .006)], mat('#f2efe6', .3), tb, 16, loc=(-.32, .75 + i * .012, -.02)) for i in range(4)]
        # the other flat
        s.g2 = group(); box(6, 2.8, .1, tm('paper'), s.g2, .5, loc=(0, 1.4, 3.4)); box(6, .1, 5, tm('wood'), s.g2, .8, loc=(0, -.05, 1.5)); box(6, .1, 5, mat('#efece2', .9), s.g2, loc=(0, 2.6, 1.5)); box(.7, .5, .04, mat('#5b3b22', .5), s.g2, loc=(-.75, 1.75, 3.33)); box(.6, .4, .05, mat('#7fa3a8', .5, noise=.3), s.g2, loc=(-.75, 1.75, 3.32)); box(.95, 2.1, .08, tm('wood'), s.g2, loc=(1.1, 1.05, 3.32))
    def state(s, broken, insc, tap, old=False):
        """broken 0..1: how much of the wall is gone"""
        for o, p, d, r in s.tiles: o.hide_render = d < broken * 1.0; o.location = p; o.rotation_euler = (0, 0, 0)
        s.back[0].hide_render = insc; s.back[1].hide_render = not insc; vis(s.tap, tap); vis(s.pipe, not tap); vis(s.rub, broken > .9); vis(s.old, old); vis(s.cabs[2], broken < .9); [vis(p, False) for p in s.plates]
