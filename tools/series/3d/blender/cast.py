"""The cast in 3D: heads are one numpy-driven surface with a real mouth (lips, teeth, tongue), eyelids, and strand hair. Human.pose(p) sets everything for one frame."""
from kit import *
rng = np.random.default_rng(5)
G = lambda x, y, cx, cy, sx, sy, p=1.: np.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) ** p)
NT, NR, NI = 112, 92, 9; TH = np.linspace(0, 2 * np.pi, NT, endpoint=False); CT, ST = np.cos(TH), np.sin(TH); RHO0 = .30
_u = np.linspace(0, 1, NR); RHO = RHO0 + (np.pi - RHO0 - .002) * (.42 * _u + .58 * _u ** 2.1)
MY = -.5; _m = np.array([0, MY, math.sqrt(1 - MY * MY)]); _eu = np.array([0, _m[2], -_m[1]])  # mouth pole on the unit sphere, its up vector
def sph(a, b):  # (a,b) = angular offsets right/up from the mouth -> unit direction
    r = np.hypot(a, b) + 1e-9; s = np.sin(r) / r; return np.cos(r)[..., None] * _m + (a * s)[..., None] * np.array([1., 0, 0]) + (b * s)[..., None] * _eu
class Head:
    def __init__(s, o): s.o = o; s.A = np.array(o.get('size', (.95, 1.08, .94))); s.fem = o.get('fem', 0)
    def surf(s, d, f):
        """unit directions -> points on the face, with the expression f"""
        A, o = s.A, s.o; P = d * A; x, y, z = d[..., 0], d[..., 1], d[..., 2]; fr = smooth(.0, .5, z); ax = np.abs(x); sm = f['s']; op = f['o']
        P = P * (1 - (o.get('taper', .13)) * smooth(.05, -.95, y))[..., None] ** np.array([1, 0, .45]); P[..., 0] *= 1 + .035 * smooth(.0, .9, y)
        n = d / A; n /= np.linalg.norm(n, axis=-1, keepdims=True)
        e = .085 * G(ax, y, .52, -.28, .26, .2) * (1 + .75 * max(0, sm) + .3 * (f.get('sq', 0))) + o.get('chin', .07) * G(x, y, 0, -.93, .3, .16) - .1 * G(ax, y, .37, .12, .25, .2) + .05 * G(ax, y, .36, .42, .3, .1) - .03 * G(ax, y, .8, .05, .2, .3)
        P = P + n * (e * fr)[..., None]
        nw, nl = o.get('nose', (.15, .27)); P[..., 2] += fr * (nl * G(x, y, 0, -.13, nw, nw * .92, 1.25) + .1 * G(x, y, 0, .06, .1, .2) + .085 * G(ax, y, nw * .95, -.17, .07, .065)); P[..., 1] += -fr * .03 * G(x, y, 0, -.13, nw, nw)
        k = smooth(MY + .06, MY - .22, y) * smooth(-.35, .45, z); P[..., 1] -= op * .2 * k; P[..., 2] -= op * .07 * k; return P
    def mouth(s, f):
        """lip contour (angular a,b) per theta"""
        hw = .36 * f['mw'] * (1 - .28 * max(0, f['o'] - .35)) * (1 + .1 * max(0, f['s'])); u = np.sign(CT) * np.abs(CT) ** .9; q = np.clip(1 - u * u, 0, 1); a = u * hw + f['sk'] * .07; base = f['s'] * .15 * (u * u - .45) + f['sk'] * .05 * u; up = .012 + .10 * f['o'] - .015 * max(0, f['s']); lo = .012 + .34 * f['o']; b = base + np.where(ST > 0, up, -lo) * np.abs(ST) ** (.85) * (q ** .12)
        return a, b
    def geo(s, f):
        a, b = s.mouth(f); fall = 1 - smooth(RHO0, RHO0 + .85, RHO); x = RHO[:, None] * CT + fall[:, None] * (a - RHO0 * CT); y = RHO[:, None] * ST + fall[:, None] * (b - RHO0 * ST); d = sph(x, y); P = s.surf(d, f)
        dist = np.hypot(x - a, y - b); lw = s.o.get('lipw', .075); lp = np.clip(dist / lw, 0, 1); side = clamp(np.abs(ST) * 1.6) ** .6; bul = np.sin(np.pi * np.sqrt(lp)) * (lp < 1) * side * s.o.get('lip', .035); P += d * bul[..., None]; s.lipmask = (1 - smooth(.7, 1.15, dist / lw)) * side; s.P = P; s.d = d; s.xy = (x, y)
        L0 = P[0]; c = L0.mean(0); I = []
        for i in range(1, NI + 1): k = i / NI; q = L0.copy(); q = c + (q - c) * (1 + (.12 * k if i > 1 else -.02)); q[:, 2] -= .03 * i + .42 * k ** 1.5; q[:, :2] = c[:2] + (q[:, :2] - c[:2]) * (1 - .55 * smooth(.6, 1, k)); I.append(q)
        s.c = c; return np.vstack([np.array(I[::-1]).reshape(-1, 3), P.reshape(-1, 3)])
F0 = dict(by=0, bt=0, ang=0, eh=0, ew=0, lid=0, s=.35, o=0, mw=.9, sk=0, sq=0)
def set_arm(o, h, cuff, sh, T, sd, k=1):
    d = T - sh; L = np.linalg.norm(d); l = max(.86, L / 1.94); a = math.sqrt(max(0, l * l - L * L / 4)); bd = np.array([sd * 1, -.75 if T[1] > sh[1] else -.5, .2 if T[1] > sh[1] else -.35]); bd -= d * (bd @ d) / (d @ d); bd /= np.linalg.norm(bd); e = sh + d * .5 + bd * a; fd = (T - e) / np.linalg.norm(T - e); cu = T - fd * .14
    P = spline([sh + [-sd * .3, .06, 0], sh + [0, .02, 0], lerp(sh, e, .55), e, lerp(e, cu, .5), cu], 46); u = np.linspace(0, 1, 46); R = lerp(.29, .185, smooth(.05, 1, u)) + .012 * np.sin(u * 60) * np.exp(-((u - .62) / .13) ** 2) + .012 * np.sin(u * 75) * smooth(.8, 1, u); setv(o, tubev(P, R * k, 20)); h.location = T; h.rotation_quaternion = Vector((0, 1, 0)).rotation_difference(Vector(fd)); cuff.location = (0, -.12, 0); return fd
def mkhand(kind, sd, h, skin):
    def cap(a, b, r0, r1): return tube([a, lerp(np.array(a, float), np.array(b, float), .5), b], np.array([r0, (r0 + r1) / 2, r1]), None, None, 14)
    L = [sphere((.215, .2, .13), loc=(0, .06, 0)), cap((0, -.15, 0), (0, .05, 0), .13, .15)]; X = [-.155, -.052, .052, .155]
    for i, x in enumerate(X):
        ln = [.25, .32, .33, .24][i if sd < 0 else 3 - i]
        if kind == 'open' or kind == 'point' and i == (2 if sd > 0 else 1): L.append(cap((x * .9, .16, 0), (x * 1.55, .2 + ln, .03), .068, .054))
        else: L += [cap((x * .95, .17, 0), (x * .95, .26, .12), .072, .07), cap((x * .95, .26, .13), (x * .92, .1, .2), .07, .062)]
    L.append(cap((-sd * .16, -.02, .03), (-sd * .33, .2, .06), .075, .058) if kind == 'open' else cap((-sd * .17, 0, .05), (-sd * .02, .1, .25), .075, .06)); return blend(L, skin, h, .016, 5, loc=(0, .14, 0), scale=1.12)
class Human:
    def __init__(s, o, parent=None):
        s.o = o; s.g = group(parent); s.body = group(s.g); s.head = group(s.body, (0, 1.3, 0)); s.head.rotation_mode = 'YXZ'; s.H = H = Head(o); s.f = dict(F0); v = H.geo(s.f); s.N = NI * NT
        s.skinm = mat('#fff', .42, sss=.35, attr=True, bump=(38, .06), spec=.45, sssk=.09); s.skc = np.array(hexc(o['skin'])); s.skin = mat(o['skin'], .42, sss=.35, bump=(38, .06), spec=.45, sssk=.09)
        s.cols = s.paint(); s.hm = mesh(v, np.vstack([grid_faces(NI + NR, NT)]), s.skinm, s.head, cols=s.cols)
        for sd in (-1, 1): e = blend([sphere((.12, .25, .2)), sphere((.05, .16, .11), loc=(sd * .1, .02, .06))], s.skin, voxel=.018, parent=s.head, loc=(sd * .95, -.08, -.02), rot=(0, sd * -.35, sd * -.12)) if not o.get('noears') else None
        # eyes
        R0 = s.R0 = o.get('eyeR', .3); s.eyes = []
        for sd in (-1, 1):
            g = group(s.head); b = sphere(R0, mat('#FBF7F2', .12, coat=1, sss=.1), g, 48, 32); ir = group(g); col = s.iris(o.get('iris', '#6B3E1C')); t = np.linspace(0, .62, 26); ph = np.linspace(0, 2 * np.pi, 48, endpoint=False); T, Pp = np.meshgrid(t, ph, indexing='ij'); rr = R0 * (1.004 + .05 * np.cos(np.clip(T / .62, 0, 1) * np.pi / 2)); vv = np.stack([rr * np.sin(T) * np.cos(Pp), rr * np.sin(T) * np.sin(Pp), rr * np.cos(T)], -1).reshape(-1, 3); q = T.ravel() / .62; c0 = np.array(hexc(o.get('iris', '#6B3E1C'))); fib = .75 + .5 * (np.sin(Pp * 17) * np.sin(Pp * 7 + 1)).ravel() * .4; w = lambda a, b: smooth(a, b, q)[:, None]
            cc = lerp(np.array([.004, .003, .004]), c0 * 2.1 * fib[:, None], w(.44, .52)); cc = lerp(cc, c0 * .35, w(.72, .93)); cc = lerp(cc, np.array([.93, .9, .86]), w(.95, 1.0)); mesh(vv, grid_faces(26, 48)[:, ::1], mat('#fff', .06, coat=1, attr=True), ir, cols=cc)
            lid = s.cap(R0 * 1.075, g, 1); low = s.cap(R0 * 1.03, g, -1); s.eyes.append((sd, g, ir, lid, low))
        s.teeth = s.mkteeth(); s.tongue = sphere((.19, .08, .22), mat('#D4606A', .3, sss=.3, coat=.3), s.head)
        s.fur = []; s.arms = []; legs(s); [s.arm(sd) for sd in (-1, 1)]; o['build'](s)
    def iris(s, c): return hexc(c)
    def cap(s, r, g, up):
        e = group(g); t = np.linspace(0, np.pi / 2, 18); P0 = [(r * np.sin(a), r * np.cos(a) * up) for a in t] + [(r - .012, -.012 * up), (r - .035, -.01 * up)]; o = lathe(P0, s.skin, e, 48); 
        if up < 0: o.data.flip_normals()
        lash = s.o.get('lash', .5)
        if up > 0:
            a = np.linspace(.12, np.pi - .12, 30); tube(np.c_[np.cos(a) * (r + .008), 0 * a - .004, np.sin(a) * (r + .008)], .011 + .012 * lash * np.sin(a), mat('#1A1210', .5), e, 8)
            if lash > .6:
                for i in range(7):
                    a = lerp(.35, 1.1, i / 6); 
                    for q in ([a] if g.location else [a]):
                        s.o.setdefault('_l', 0)
        return e
    def mkteeth(s):
        g = group(s.head); a = np.linspace(-1.05, 1.05, 60); w = np.abs(np.sin(a * 6.0)) ** .25; R = .33 + .012 * w; 
        P = np.c_[np.sin(a) * R, 0 * a, np.cos(a) * R * .8]; rows = [(0, -.02), (-.0, .0), (0, -.09), (-.02, -.118), (-.06, -.12)]; V = []
        for dr, y in [(-.05, .06), (0, .05), (.004, -.04), (-.004, -.105), (-.03, -.125), (-.08, -.12)]: V.append(np.c_[np.sin(a) * (R + dr), 0 * a + y, np.cos(a) * (R + dr) * .8])
        mesh(np.vstack(V), grid_faces(6, 60, False), mat('#FFFDF6', .15, coat=.8, sss=.15), g); return g
    def paint(s):
        H = s.H; d = H.d; x, y, z = d[..., 0], d[..., 1], d[..., 2]; sk = s.skc; c = np.broadcast_to(sk, d.shape).copy(); fr = smooth(.1, .5, z)[..., None]; ax = np.abs(x)
        red = np.array([1.12, .72, .66]); w = (.55 * s.o.get('blush', .8) * G(ax, y, .52, -.25, .24, .17) + .5 * G(x, y, 0, -.14, .15, .13))[..., None] * fr; c = c * lerp(1, red, w); c *= lerp(1, np.array([.86, .8, .78]), (.5 * G(ax, y, .37, .12, .27, .22))[..., None] * fr)
        lipc = np.array(hexc(s.o['lips'])) if s.o.get('lips') else sk * np.array([.95, .55, .52]); c = lerp(c, lipc, (H.lipmask * s.o.get('lipa', .75))[..., None])
        if s.o.get('dark'): m, col = s.o['dark'](d); c = lerp(c, np.array(hexc(col)), (m * (1 - H.lipmask))[..., None])
        inn = np.broadcast_to(np.array([.10, .008, .012]), (NI, NT, 3)).copy(); inn[-1] = lipc * .6; inn[-2] = lipc * .3; return np.vstack([inn.reshape(-1, 3), c.reshape(-1, 3)])
    def scalp(s, n, k, m, rootmask, grow, r=.009, dyn=False, parent=None, tip=.35, cl=0., cln=170):
        """strands rooted on the head. rootmask(d)->0..1, grow(P,d,u)->points for u in 0..1 ; dyn = follows the jaw"""
        H = s.H; d = H.d.reshape(-1, 3); w = rootmask(d); Pp = H.P; ar = np.linalg.norm(np.cross(np.gradient(Pp, axis=0), np.roll(Pp, -1, 1) - Pp), axis=-1).ravel(); w = w * ar; ix = rng.choice(len(w), n, p=w / w.sum()); j = rng.random((n, 2)); st = Strands(n, k, m, s.head, r, tip); q = dict(st=st, ix=ix, j=j, grow=grow, k=k, rnd=rng.random((n, 4)), dyn=dyn); q['cl'] = cl; q['lead'] = rng.choice(n, min(n, cln), replace=False); s.fur.append(q); s.setfur(q); return q
    def setfur(s, q):
        P = s.H.P.reshape(-1, 3); D = s.H.d.reshape(-1, 3); i = q['ix']; r, c = i // NT, i % NT; i2 = np.minimum(r + 1, NR - 1) * NT + c; i3 = r * NT + (c + 1) % NT; j = q['j']; p = P[i] + (P[i2] - P[i]) * j[:, :1] + (P[i3] - P[i]) * j[:, 1:]; d = D[i] + (D[i2] - D[i]) * j[:, :1] + (D[i3] - D[i]) * j[:, 1:]; G_ = q['grow'](p, d, np.linspace(0, 1, q['k']), q['rnd'])
        if q['cl']:
            if 'near' not in q: q['near'] = np.array([np.argmin(((p[q['lead']] - a) ** 2).sum(1)) for a in p])
            C = G_[q['lead'][q['near']]]; w = (np.linspace(0, 1, q['k']) ** .8 * q['cl'])[None, :, None]; G_ = G_ + (C - G_) * w
        q['st'].set(G_)
    def arm(s, sd):
        o = mesh(np.zeros((46 * 20, 3)), grid_faces(46, 20), s.clothm(), s.body); h = group(s.body); h.rotation_mode = 'QUATERNION'; H = {k: s.hand(k, sd, h) for k in ('open', 'fist', 'point')}; cuff = lathe([(.185, -.1), (.235, -.08), (.25, 0), (.235, .08), (.185, .1), (.16, .05)], s.clothm(), h, 32); s.arms.append((sd, o, h, H, cuff))
    def clothm(s): return s.o.get('_cm') or s.o.setdefault('_cm', mat(s.o.get('sleeve') or s.o['shirt'], .85, sheen=.4, bump=(60, .12)))
    def hand(s, kind, sd, h): return mkhand(kind, sd, h, s.o.get('glove') or s.skin)
    def pose(s, p):
        f = dict(F0); f.update(p.get('face', {})); t = p.get('talk', 0); f['o'] = float(clamp(f['o'] + t * .62, 0, 1.1)); f['mw'] *= 1 - .1 * t; sq = p.get('sq', 0); k = p.get('k', 1); s.g.location = (p.get('x', 0), p.get('y', 0) + p.get('jump', 0), p.get('z', 0)); s.g.scale = (k * (1 + sq * .5), k * (1 - sq), k * (1 + sq * .5)); s.g.rotation_euler = (p.get('pitch', 0), p.get('ry', 0), -math.radians(p.get('lean', 0))); s.head.rotation_euler = (p.get('nod', 0), p.get('turn', 0), -math.radians(p.get('tilt', 0)))
        H = s.H; setv(s.hm, H.geo(f)); s.f = f; setcol(s.hm.data, s.paint())
        for q in s.fur:
            if q['dyn']: s.setfur(q)
        for q in getattr(s, 'brows', []): s.setbrow(q, f)
        # eyes sit in the sockets
        lk = p.get('look', (0, 0)); bl = p.get('blink', 0); op = float(clamp(1 - bl) * (1 - f['lid'] * .6) * (1 - .93 * f['eh']))
        for sd, g, ir, lid, low in s.eyes:
            c = H.surf(sph(np.array(0.), np.array(0.))[None] * 0 + np.array([[sd * .375, .12, math.sqrt(1 - .375 ** 2 - .12 ** 2)]]), f)[0]; pop = 1 + .1 * f['ew'] + .3 * f.get('pop', 0); g.location = (c[0], c[1] + .03, c[2] - s.R0 * .52); g.rotation_euler = (0, sd * .2, 0); g.scale = (pop, pop * 1.06, pop); ir.rotation_euler = (lk[1] * .38, lk[0] * .46 - sd * .17, 0); up = lerp(.98, -.62 - .22 * f['ew'] + .12 * max(0, f['s']) * 0, op); lid.rotation_euler = (up, 0, -sd * (f['ang'] * .26 - f['bt'] * .2)); dn = lerp(.55, .7, op) - .28 * max(f['sq'], .55 * max(0, f['s'])) - 1.0 * f['eh']; low.rotation_euler = (dn, 0, sd * .06)
        c = H.c; s.teeth.location = (c[0] * .5, H.P[0][NT // 4][1] + .045 - .03 * f['o'], c[2] - .36); s.teeth.scale = (1, 1, 1); s.tongue.location = (c[0], H.P[0][3 * NT // 4][1] - .01, c[2] - .22); s.tongue.hide_render = s.teeth.hide_render = False
        for sd, o, h, HD, cuff in s.arms:
            set_arm(o, h, cuff, np.array([sd * s.o.get('shx', .8), -.36, 0]), np.array(p['L'] if sd < 0 else p['R'], float), sd, s.o.get('armr', 1))
            tw = p.get('twL' if sd < 0 else 'twR', 0); h.rotation_quaternion = h.rotation_quaternion @ Quaternion((0, 1, 0), tw); cuff.location = (0, -.12, 0); kd = p.get('hL' if sd < 0 else 'hR', 'open')
            for kk, q in HD.items(): q.hide_render = kk != kd
    def mkbrows(s, m, n=420, w=.05, ln=.13, r=.011): s.brows = [dict(sd=sd, st=Strands(n, 5, m, s.head, r, .4), rnd=rng.random((n, 4)), w=w, ln=ln) for sd in (-1, 1)]
    def setbrow(s, q, f):
        sd = q['sd']; u = q['rnd'][:, 0]; wd = q['w'] * (.55 + .8 * np.sin(np.pi * clamp(u * .75 + .2))); iy = s.o.get('browy', .46) - f['by'] * .008 + f['bt'] * .1 - f['ang'] * .13; oy = s.o.get('browy', .46) - .03 - f['by'] * .008 - f['bt'] * .07 + f['ang'] * .09 + sd * f['sk'] * .04; ph = np.linspace(0, 1, 5)
        def at(u, v): x = lerp(.13, .66, u); y = lerp(iy, oy, u) + .09 * np.sin(np.pi * clamp(u)) + v; z = np.sqrt(np.maximum(.05, 1 - x * x - y * y * .85)); d = np.stack([sd * x, y, z], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True); return s.H.surf(d, f), d
        v = (q['rnd'][:, 1] - .5) * 2 * wd; P = []
        for h in ph: p, d = at(u + h * q['ln'] * 1.4, v * (1 - .55 * h) + .015 * h * (q['rnd'][:, 2] - .3)); P.append(p + d * (.012 + .05 * np.sin(np.pi * (.15 + .75 * h)) * (.5 + q['rnd'][:, 3]))[:, None])
        q['st'].set(np.stack(P, 1))
def legs(s):
    pm = mat(s.o.get('pants', '#2E2C47'), .85, bump=(50, .12)); sm = mat(s.o.get('shoes', '#1B1A2E'), .35, coat=.4); sole = mat('#F4F1EA', .6)
    for sd in (-1, 1): tube([(sd * .42, -2.3, 0), (sd * .43, -2.9, 0), (sd * .44, -3.42, .02)], np.array([.4, .33, .31]), pm, s.body, 28); sphere((.31, .23, .5), sm, s.body, loc=(sd * .47, -3.4, .2)); rbox(.6, .11, .98, sole, s.body, .05, loc=(sd * .47, -3.56, .2))
def torso(s, shirt, w=1.0, dep=.68):
    pr = spline([[.02, -2.62], [1.0 * w, -2.62], [1.08 * w, -2.52], [1.04 * w, -2.1], [.93 * w, -1.55], [.95 * w, -1.0], [.95 * w, -.65], [.84 * w, -.33], [.6, -.1], [.38, .05], [.31, .12]], 70); n = 110; a = np.linspace(0, 2 * np.pi, n, endpoint=False); V = []
    for x, y in pr: lo = smooth(-1.2, -2.5, y); wst = math.exp(-((y + 1.55) / .35) ** 2); f = 1 + .028 * lo * np.sin(a * 11 + 1.3 * np.sin(a * 3)) + .018 * wst * np.sin(y * 22 + 2.4 * np.sin(a * 4)) + .02 * math.exp(-((y + .45) / .25) ** 2) * np.sin(a * 6 + y * 8); V.append(np.c_[np.cos(a) * x * f, 0 * a + y, np.sin(a) * x * f * dep * (1 + .08 * wst * 0)])
    return mesh(np.vstack(V), grid_faces(len(pr), n)[:, ::-1], shirt, s.body)
def marzouq():
    HAIR = '#1C120D'
    def side(d): return smooth(.62, .98, np.abs(d[..., 0]))
    def hm(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; line = np.where(z > 0, .68 + .05 * np.cos(x * 6) - .7 * side(d), -.5 * smooth(0, .5, -z) - .02); return smooth(line - .03, line + .05, y)
    def bm(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; ax = np.abs(x); top = -.16 - .43 * smooth(.92, .5, ax); m = np.hypot(x / .42, (y + .52) / .165); lower = smooth(top + .04, top - .05, y) * smooth(-.3, .05, z) * smooth(.93, 1.1, m); sb = smooth(.8, .92, ax) * smooth(.3, .1, y) * smooth(-.1, .1, z) * smooth(-.3, -.1, y) * (z < .45); mu = smooth(.045, .02, np.abs(y + .305 + .62 * x * x)) * smooth(.47, .42, ax) * (z > 0); return np.maximum(np.maximum(lower, sb), mu)
    def build(s):
        hair = hairmat(HAIR, .3); wm = s.clothm(); torso(s, wm); lathe([(.30, .02), (.35, .08), (.36, .18), (.33, .22), (.29, .2), (.28, .1)], wm, s.body, 40, (1, .95)); cyl(.27, .28, .7, s.skin, s.body, loc=(0, .3, 0))
        def top(p, d, u, r):  # combed up and back, fuller on top
            x, y, z = d.T; k = smooth(.5, .82, y) * (1 - .8 * side(d)); L = (.07 + .62 * k * (.75 + .35 * smooth(-.4, .5, z))) * (.8 + .4 * r[:, 0]); cl = np.sin(x * 21 + r[:, 1] * 1.2) * .06; v0 = d * .4 + np.c_[.2 * k + .2 * x + cl, .8 + 0 * x, .55 * smooth(.2, .8, z) + 0 * x]; v1 = np.c_[.5 * k + .25 * x + cl, -.1 - .3 * k + 0 * x, -.95 + 0 * x]; v0 /= np.linalg.norm(v0, axis=1, keepdims=True); U = u[None, :, None]; return p[:, None] + L[:, None, None] * (U * v0[:, None] * (1 - .35 * U) + U ** 2 * .7 * v1[:, None]) + (r[:, None, 1:4] - .5) * .05 * U
        s.scalp(16000, 6, hair, hm, top, .0078, cl=.72, cln=150)
        def beard(p, d, u, r): v = d * .8 + np.c_[d[:, 0] * .3, -.75 + 0 * d[:, 0], .15 + 0 * d[:, 0]] + (r[:, 1:4] - .5) * .5; L = (.05 + .03 * r[:, 0]) * (.5 + .5 * smooth(-.3, -.8, d[:, 1])); return p[:, None] + u[None, :, None] * v[:, None] * L[:, None, None]
        s.scalp(11000, 3, hair, bm, beard, .0072, True, cl=.35, cln=500); s.mkbrows(hair, 420, .042, .12, .009)
        ap = mat('#F6B21B', .8, sheen=.3, bump=(45, .15)); a = np.linspace(-1.05, 1.05, 50); rows = [(-2.72, 1.13), (-2.2, 1.12), (-1.6, 1.09), (-1.0, 1.06), (-.72, 1.045)]; rw = spline(np.array(rows)[:, ::-1], 24); V = np.array([[[np.sin(q) * r, y, np.cos(q) * r * .7 + .03 + .03 * smooth(-1.4, -2.7, y) * math.sin(q * 9 + .6 * math.sin(q * 4))] for q in a] for r, y in rw]).reshape(-1, 3); o = mesh(V, grid_faces(24, 50, False), ap, s.body); pk = np.array([[[np.sin(q) * 1.125, y, np.cos(q) * 1.125 * .7 + .075] for q in np.linspace(-.5, .5, 24)] for y in np.linspace(-2.3, -1.72, 6)]).reshape(-1, 3); pq = mesh(pk, grid_faces(6, 24, False), mat('#E09A10', .8, sheen=.3, bump=(45, .15)), s.body); pm_ = pq.modifiers.new('s', 'SOLIDIFY'); pm_.thickness = .05; m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .035; m.offset = 1; b = o.modifiers.new('b', 'SUBSURF'); b.levels = b.render_levels = 1
        for sd in (-1, 1): tube([(sd * .5, -.74, .72), (sd * .5, -.4, .66), (sd * .42, -.1, .42), (sd * .32, .1, .12)], .055, ap, s.body, 12, .5, n=20)
        for sd in (-1, 1): mesh(np.array([(sd * .05, .02, .47), (sd * .34, .12, .30), (sd * .46, -.2, .50), (sd * .2, -.3, .66)]) , [(0, 1, 2, 3) if sd < 0 else (3, 2, 1, 0)], mat('#FFFFFF', .8), s.body, False).modifiers.new('s', 'SOLIDIFY').thickness = .05
        g = group(s.body, (0, -1.25, .80)); dk = mat('#1B1A2E', .35, coat=.5); sphere((.2, .18, .04), dk, g); [rbox(.05, h, .05, ap, g, .012, loc=(x, -.09 + h / 2, .04)) for x, h in ((-.09, .09), (0, .15), (.09, .21))]
    return Human(dict(skin='#D99B6C', shirt='#F4F1EA', iris='#6A3B18', build=build, lipa=.55, lips='#A85A4C', dark=lambda d: (np.maximum(hm(d), bm(d) * .92), HAIR)))

def rolls(L, m, parent, base, n=120, k=20, r=.0105):
    """curled wig rolls: hair wound around an axis. L = [(centre, axis, radius, half length)]"""
    P = []
    for c, ax, R, hl in L:
        c, ax = np.array(c, float), np.array(ax, float); ax /= np.linalg.norm(ax); a = np.cross(ax, [0, .3, 1.]); a /= np.linalg.norm(a); b = np.cross(ax, a); e = sphere((R * .9, hl * .97, R * .9), base, parent, 20, 14, loc=c); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = Vector((0, 1, 0)).rotation_difference(Vector(ax)); u = rng.uniform(-1, 1, n); q = np.sqrt(1 - (u * .93) ** 2); ph0 = rng.uniform(0, 2 * np.pi, n)[:, None]; g = np.linspace(0, 1, k)[None]; ph = ph0 + g * 4.6; rr = (R * q)[:, None] * (.9 + .12 * np.sin(np.pi * g) + rng.uniform(-.03, .05, (n, 1)))
        P.append(c + ax * (hl * u[:, None] + .03 * g)[..., None] + rr[..., None] * (np.cos(ph)[..., None] * a + np.sin(ph)[..., None] * b))
    P = np.vstack(P); st = Strands(len(P), k, m, parent, r, .6); st.set(P); return st
def curls(paths, m, parent, n=34, k=44, R=.13, turns=4.2, r=.0095):
    """spiral ringlets along the given paths"""
    A = []
    for i, p in enumerate(paths):
        C = spline(p, k); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); a = np.cross(T, [0, .1, 1.]); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(T, a); u = np.linspace(0, 1, k); env = smooth(0, .15, u) * (1 - .35 * u); ph = rng.uniform(0, 6.28) + (1 if i % 2 else -1) * u * turns * 6.283; off = np.c_[rng.normal(0, .27, n), rng.normal(0, .27, n)]
        for o in off: A.append(C + (R * env)[:, None] * ((np.cos(ph) + o[0])[:, None] * a + (np.sin(ph) + o[1])[:, None] * b) + T * (o[0] * .05))
    st = Strands(len(A), k, m, parent, r, .5); st.set(np.array(A)); return st
def hassouba():
    HAIR = '#20130F'
    def hm(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; line = np.where(z > 0, .72 - 1.1 * smooth(.6, .95, np.abs(x)), -.9); return smooth(line - .03, line + .05, y)
    def build(s):
        wm = s.clothm(); torso(s, wm, .93, .64); lathe([(.29, .0), (.36, .06), (.37, .3), (.33, .36), (.28, .3), (.28, .1)], wm, s.body, 40, (1, .95)); cyl(.24, .25, .7, s.skin, s.body, loc=(0, .3, 0)); hair = hairmat('#2A1812', .28); under = mat(HAIR, .8)
        for c, q in [((0, .35, -.42), (1.12, 1.0, .75)), ((-.92, -.35, -.25), (.3, .85, .4)), ((.92, -.35, -.25), (.3, .85, .4)), ((0, -.4, -.7), (1.0, .95, .4))]: sphere(q, under, s.head, loc=c)
        P = []
        for i in range(64): # sides and back
            a = -np.pi * (.04 + .92 * (i % 32) / 31) if i < 32 else -np.pi * (.0 + 1.0 * (i % 32) / 31); w = np.array([np.cos(a), 0, np.sin(a) * .85 + .1]); y0 = .95 - .45 * (i >= 32) + rng.uniform(-.08, .08); R0 = .72 if i < 32 else .95; R1 = 1.22 + .14 * rng.random(); end = -1.0 - .4 * rng.random() + .15 * (i >= 32); P.append([w * R0 + [0, y0, 0], w * R1 + [0, .45 - .3 * (i >= 32), 0], w * (R1 + .06) + [0, -.35, 0], w * (R1 - .06) + [0, end, .03]])
        for sd in (-1, 1): # front: middle parting, falling beside the face
            for i in range(9): u = i / 8; P.append([(sd * (.03 + .05 * u), 1.12 - .05 * u, .42 - .5 * u), (sd * (.5 + .1 * u), 1.06 + .06 * u, .62 - .5 * u), (sd * 1.02, .52 + .1 * u, .5 - .45 * u), (sd * 1.13, -.15, .33 - .3 * u), (sd * (1.1 + .06 * u), -.85 - .25 * rng.random(), .3 - .2 * u)])
        for sd in (-1, 1): # soft curls framing the forehead
            for i in range(6): u = i / 5; P.append([(sd * .04, 1.0 + .06 * u, .62 - .1 * u), (sd * .34, .98 + .05 * u, .86 - .1 * u), (sd * .72, .72 + .1 * u, .82 - .12 * u), (sd * 1.0, .25, .5 - .08 * u), (sd * 1.12, -.35 - .1 * u, .34)])
        for i in range(16): u = i / 15 * 2 - 1; P.append([(u * .2, 1.1, .1), (u * .75, 1.24 - .1 * u * u, .1 - .2 * (i % 2)), (u * 1.2, .7, -.1), (u * 1.3, .05, -.12)])
        s.sway = curls(P, hair, s.head).o; s.mkbrows(hair, 360, .03, .11, .008)
        gm = mat('#15131F', .18, coat=1)
        for sd in (-1, 1): a = np.linspace(0, 2 * np.pi, 49)[:-1]; o = mesh(tubev(np.c_[np.cos(a) * .37, np.sin(a) * .35, -.05 * np.cos(a) * sd * 0], .036, 12), grid_faces(48, 12), gm, s.head, loc=(sd * .41, .12, 1.10), rot=(0, sd * .16, 0)); mesh(tubev(np.c_[np.cos(a) * .37, np.sin(a) * .35, 0 * a], .036, 12), [[47 * 12 + i, 47 * 12 + (i + 1) % 12, (i + 1) % 12, i] for i in range(12)], gm, s.head, loc=(sd * .41, .12, 1.10), rot=(0, sd * .16, 0)); tube([(sd * .77, .16, 1.03), (sd * .97, .18, .6), (sd * 1.0, .12, 0)], .028, gm, s.head, 10, n=12)
        tube([(-.06, .15, 1.12), (0, .19, 1.16), (.06, .15, 1.12)], .032, gm, s.head, 10, n=10)
    return Human(dict(skin='#E8B48C', shirt='#0F8A5A', iris='#5A3216', fem=1, lash=1.1, lips='#C4545A', lipa=.95, lip=.05, lipw=.085, nose=(.125, .22), chin=.05, taper=.17, blush=1.1, shoes='#F4F1EA', noears=1, build=build, dark=lambda d: (hm(d), HAIR)))
def judge():
    def hm(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; line = np.where(z > 0, .62 - .9 * smooth(.72, .98, np.abs(x)), -.9); return smooth(line - .03, line + .05, y)
    def build(s):
        wm = s.clothm(); torso(s, wm, 1.08, .74); cyl(.26, .27, .7, s.skin, s.body, loc=(0, .3, 0)); base = mat('#E9E2D2', .9); wh = hairmat('#F3EBDC', .45); gold = mat('#F2B233', .2, 1); w = mat('#FFFFFF', .85, sheen=.4)
        for c, q in [((0, .4, -.35), (1.05, .9, .8)), ((0, -.4, -.65), (.98, .9, .42))]: sphere(q, base, s.head, loc=c)
        L = []
        for i in range(7): u = i / 6 * 2 - 1; L.append(((u * .84, .99 - .36 * u * u, .56 - .34 * u * u), (.9, -.75 * u, -.2 * u), .215, .2))
        for i in range(5): u = i / 4 * 2 - 1; L.append(((u * .7, 1.24 - .3 * u * u, .14), (1, -.7 * u, 0), .24, .24))
        for sd in (-1, 1):
            for j in range(6): L.append(((sd * (1.04 + .04 * math.sin(j)), .45 - j * .345, .2), (1, .12 * sd, .15 * sd), .19, .2)); L.append(((sd * (.98), .5 - j * .345, -.18), (1, 0, .5 * sd), .19, .22))
        rolls(L, wh, s.head, base)
        hb = hairmat('#2A1A14', .3); sphere((.36, .34, .36), mat('#1A0F0B', .7), s.head, loc=(0, 1.66, -.05)); n = 700; a = rng.uniform(0, 6.283, n); u = np.linspace(0, 1, 14); th = lerp(2.2, .08, u)[None]; ph = a[:, None] + u[None] * 1.6; R = .375 + rng.uniform(0, .02, (n, 1)); Strands(n, 14, hb, s.head, .009, .7).set(np.stack([np.sin(th) * np.cos(ph) * R, np.cos(th) * R * .95 + 1.66, np.sin(th) * np.sin(ph) * R - .05], -1)); a = np.linspace(0, 6.283, 40); mesh(tubev(np.c_[np.cos(a) * .25, 0 * a, np.sin(a) * .25], .05, 12, up=(0, 1, 0)), grid_faces(40, 12), gold, s.head, loc=(0, 1.40, -.05))
        for sd in (-1, 1): sphere(.085, gold, s.head, 20, 14, loc=(sd * .9, -.46, .42)); a = np.linspace(0, 6.283, 40); mesh(tubev(np.c_[np.cos(a) * .12, np.sin(a) * .12, 0 * a], .026, 10), grid_faces(40, 10), gold, s.head, loc=(sd * .9, -.62, .42), rot=(0, .5 * sd, 0))
        s.mkbrows(hairmat('#2E1B14', .35), 420, .036, .11, .009)
        for i in range(3): # lace collar: three ruffled layers
            a = np.linspace(-1, 1, 60); V = []
            for q in np.linspace(0, 1, 8): y = .12 - i * .3 - q * .42; V.append(np.c_[a * (.2 + .1 * i + .12 * q), 0 * a + y, .42 + .1 * i + .22 * smooth(0, .6, .12 - y + 0 * a) + (.015 + .05 * q) * np.sin(a * 17 + i)])
            o = mesh(np.vstack(V), grid_faces(8, 60, False), w, s.body); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .02
        lathe([(.28, .02), (.4, .06), (.42, .16), (.38, .24), (.29, .22)], w, s.body, 40)
        for sd in (-1, 1): tube([(sd * .5, .02, .3), (sd * .42, -.5, .68), (sd * .4, -1.4, .8), (sd * .42, -2.5, .8)], .07, mat('#8E1F2B', .6, sheen=.6), s.body, 12, .5, n=30)
    return Human(dict(skin='#D49A6E', shirt='#232145', iris='#5A3216', fem=1, lash=.95, lips='#B3283A', lipa=1, lip=.055, lipw=.09, nose=(.14, .25), blush=1, noears=1, build=build, dark=lambda d: (hm(d), '#CFC4AE')))
def landlord():
    G1 = '#6E6A6C'
    def side(d): return smooth(.62, .98, np.abs(d[..., 0]))
    def hm(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; line = np.where(z > 0, .74 - .12 * np.cos(x * 5) - .72 * side(d), -.45 * smooth(0, .5, -z) - .02); return smooth(line - .03, line + .05, y)
    def mu(d): x, y, z = d[..., 0], d[..., 1], d[..., 2]; ax = np.abs(x); return smooth(.075, .04, np.abs(y + .33 + .25 * x * x)) * smooth(.42, .34, ax) * (z > 0)
    def build(s):
        wm = s.clothm(); torso(s, wm, 1.12, .8); cyl(.29, .3, .7, s.skin, s.body, loc=(0, .3, 0)); w = mat('#FAFAF7', .7); hair = hairmat('#8E888A', .35); red = mat('#C62A33', .45, sheen=.5)
        v = np.array([[x, y, .2 + .56 * smooth(.2, -.6, y) + .02] for y, h in ((.1, .3), (-.4, .27), (-.9, .16), (-1.35, .02)) for x in np.linspace(-h, h, 9)]); mesh(v + [0, 0, .13], grid_faces(4, 9, False), w, s.body); lathe([(.3, .0), (.37, .05), (.36, .2), (.3, .22)], w, s.body, 40)
        tube([(0, -.02, .52), (0, -.3, .8), (0, -.8, .97), (0, -1.3, .99)], np.array([.1, .075, .11, .13]), red, s.body, 14, .35, n=20); sphere((.12, .1, .08), red, s.body, loc=(0, -.05, .5))
        for sd in (-1, 1): tube([(sd * .38, .06, .22), (sd * .42, -.4, .74), (sd * .28, -.95, .9), (sd * .05, -1.5, .94)], np.array([.1, .17, .16, .05]), mat('#3D4258', .7, sheen=.4), s.body, 14, .3, n=24)
        for y in (-1.65, -2.1): sphere((.06, .06, .03), mat('#1B1A2E', .3, coat=.6), s.body, loc=(0, y, .87))
        def top(p, d, u, r): x, y, z = d.T; k = smooth(.45, .85, y) * (1 - .7 * side(d)); L = (.06 + .3 * k) * (.8 + .4 * r[:, 0]); v0 = d * .5 + np.c_[.55 + 0 * x, .5 * k, -.3 + 0 * x]; v1 = np.c_[.6 + 0 * x, -.4 + 0 * x, -.75 + 0 * x]; U = u[None, :, None]; return p[:, None] + L[:, None, None] * (U * v0[:, None] + U ** 2 * .6 * v1[:, None]) + (r[:, None, 1:4] - .5) * .03 * U
        s.scalp(11000, 5, hair, hm, top, .0082, cl=.6, cln=170)
        def m2(p, d, u, r): sx = np.sign(d[:, 0]); v = d * .8 + np.c_[sx * (.5 + 1.6 * np.abs(d[:, 0])), -.45 + 0 * sx, 0 * sx] + (r[:, 1:4] - .5) * .4; return p[:, None] + u[None, :, None] * v[:, None] * (.11 + .07 * r[:, :1])[:, None]
        s.scalp(3200, 4, hair, mu, m2, .009, True, cl=.5, cln=60); s.mkbrows(hair, 420, .05, .13, .01)
    return Human(dict(skin='#DBA27C', shirt='#4A5068', iris='#3B2A20', build=build, lips='#A85A4C', lipa=.6, nose=(.18, .33), chin=.1, shoes='#1B1A2E', pants='#4A5068', dark=lambda d: (np.maximum(hm(d), mu(d) * .9), G1)))
# ---------- the talking costs ----------
class Thing:
    """a thing with a face: big eyes, brows, a talking mouth, optional arms with white gloves"""
    def __init__(s, armc=None, glove='#FBF6EC', sh=((-1, 0, 0), (1, 0, 0)), armr=.6):
        s.g = group(); s.body = group(s.g); s.arms = []; s.sh = sh; s.armr = armr
        if armc is not None:
            gm = mat(glove, .6, sheen=.4, sss=.1)
            for sd in (-1, 1): o = mesh(np.zeros((46 * 20, 3)), grid_faces(46, 20), armc, s.body); h = group(s.body); h.rotation_mode = 'QUATERNION'; cuff = lathe([(.12, -.12), (.2, -.08), (.21, .04), (.12, .08)], gm, h, 28); s.arms.append((sd, o, h, {k: mkhand(k, sd, h, gm) for k in ('open', 'fist')}, cuff))
    def face(s, eyes, r, mouth, mw, tilt=0, brow='#1B1A2E', flat=.6, lidc=None):
        s.fg = group(s.body, rot=(tilt, 0, 0)); s.eyes = []; s.mr = mw; dk = mat('#120D12', .08, coat=1)
        for sd, e in zip((-1, 1), eyes):
            g = group(s.fg, e); g.scale = (1, 1, flat); sphere(r, mat('#FBF7F2', .12, coat=1, sss=.1), g, 40, 28); ir = group(g); sphere((r * .52, r * .52, r * .2), dk, ir, 28, 18, loc=(0, 0, r * .88)); sphere(r * .12, mat('#fff', .3, emit=1), ir, 12, 8, loc=(-r * .17, r * .2, r * 1.06)); lid = group(g); lidm = lathe([(r * 1.07 * np.sin(a), r * 1.07 * np.cos(a)) for a in np.linspace(0, np.pi / 2, 16)] + [(r * .98, -.01)], lidc or mat('#888', .7), lid, 40); b = tube([(-r * .95, 0, 0), (0, r * .18, r * .22), (r * .95, 0, 0)], np.array([.05, .075, .05]) * r * 4, mat(brow, .7), s.fg, 12, n=14, loc=(e[0], e[1] + r * 1.35, e[2] + r * .55)); s.eyes.append((sd, g, ir, lid, b, np.array(e), r))
        s.m = group(s.fg, mouth); sphere((mw, mw * .75, .12), mat('#3A0E14', .5), s.m, 36, 22); s.tg = sphere((mw * .6, mw * .3, .09), mat('#D4606A', .4, coat=.3), s.m, 24, 16, loc=(0, -mw * .4, .06)); a = np.linspace(0, 6.283, 41)[:-1]; V = tubev(np.c_[np.cos(a) * mw, np.sin(a) * mw * .75, 0 * a + .04], mw * .13, 10); V[-10:] = V[-10:]; s.rim = mesh(V, np.vstack([grid_faces(40, 10), [[390 + i, 390 + (i + 1) % 10, (i + 1) % 10, i] for i in range(10)]]), lidc or mat('#888', .7), s.m)
    def pose(s, p):
        k = p.get('k', 1); sq = p.get('sq', 0); s.g.location = (p['x'], p['y'] + p.get('jump', 0), p.get('z', 0)); s.g.scale = (k * (1 + sq * .5), k * (1 - sq), k * (1 + sq * .5)); s.g.rotation_euler = (0, p.get('ry', 0), -math.radians(p.get('lean', 0))); lk = p.get('look', (0, 0)); ang = p.get('ang', 0); o = p.get('o', .1) + p.get('talk', 0)
        for sd, g, ir, lid, b, e, r in s.eyes: ir.rotation_euler = (lk[1] * .45, lk[0] * .5, 0); lid.rotation_euler = (lerp(-.75 + .35 * max(0, ang), 1.3, p.get('blink', 0)), 0, -sd * ang * .35); b.rotation_euler = (0, 0, sd * ang * .42); b.location = (e[0], e[1] + r * (1.35 - .3 * ang), e[2] + r * .55)
        s.m.scale = (p.get('mw', 1) * (1 - .15 * o), .14 + 1.05 * min(1.1, o), 1); s.m.rotation_euler = (0, 0, 0)
        for (sd, a, h, HD, cuff), sh in zip(s.arms, s.sh):
            set_arm(a, h, cuff, np.array(sh, float), np.array(p['L'] if sd < 0 else p['R'], float), sd, s.armr); kd = p.get('hL' if sd < 0 else 'hR', 'open')
            for kk, q in HD.items(): q.hide_render = kk != kd
def sack():
    m = mat('#C49A62', .95, sheen=.3, bump=(28, .5, (1, 6, 1)), noise=.12); s = Thing(m, sh=((-1.0, .15, 0), (1.0, .15, 0)))
    pr = spline([(.02, -1.5), (.8, -1.5), (1.12, -1.25), (1.2, -.4), (1.08, .5), (.8, 1.0), (.62, 1.18)], 50); n = 72; a = np.linspace(0, 2 * np.pi, n, endpoint=False); V = []
    for x, y in pr: w = .035 * np.sin(a * 9 + y * 2) * smooth(.2, 1.1, y) + .02 * np.sin(a * 5 + y * 3); V.append(np.c_[np.cos(a) * (x + w), 0 * a + y, np.sin(a) * (x + w) * .82])
    mesh(np.vstack(V), grid_faces(50, n)[:, ::-1], m, s.body)
    top = [];  # open folded rim
    for x, y in [(.62, 1.18), (.66, 1.3), (.8, 1.45), (.95, 1.42), (.98, 1.28), (.9, 1.2)]: top.append(np.c_[np.cos(a) * (x + .05 * np.sin(a * 6)), y + .05 * np.sin(a * 7 + x * 3), np.sin(a) * (x + .05 * np.sin(a * 6)) * .85])
    mesh(np.vstack(top), grid_faces(6, n)[:, ::-1], m, s.body); a2 = np.linspace(0, 6.283, 60); mesh(tubev(np.c_[np.cos(a2) * .68, 0 * a2 + 1.16, np.sin(a2) * .57], .06, 10, up=(0, 1, 0)), grid_faces(60, 10), mat('#8A5A2B', .9, bump=(40, .5)), s.body)
    bean = mat('#4A2817', .3, coat=.5); cr = mat('#1E0F08', .8)
    def bn(x, y, z, r, rt): g = group(s.body, (x, y, z), rt); sphere((.13 * r, .18 * r, .09 * r), bean, g, 24, 16); tube([(0, -.15 * r, .055 * r), (.03 * r, 0, .092 * r), (0, .15 * r, .055 * r)], .016 * r, cr, g, 8, n=10)
    for i in range(46): q = rng.uniform(0, 6.283); w = math.sqrt(rng.random()) * .72; bn(math.cos(q) * w, 1.3 + .16 * (1 - w) + rng.uniform(0, .08), math.sin(q) * w * .85, 1, (rng.uniform(-1.6, 0), rng.uniform(-1, 1), rng.uniform(0, 3)))
    for x, y, z, rt in [(-.55, -.95, .92, .5), (.1, -1.08, 1.0, -.6), (.62, -.85, .86, .9)]: bn(x, y, z, 1.25, (-.05, x * .6, rt))
    s.face(((-.36, .32, .84), (.36, .32, .84)), .27, (0, -.4, .95), .27, lidc=m); return s
def cloud():
    m = mat('#6A6391', .8, sss=.3, sheen=.5, sssr=(.6, .5, 1)); s = Thing(None); B = [(0, .25, 0, .85), (-.8, -.1, .05, .62), (.8, -.1, .05, .62), (-.4, -.22, .3, .6), (.4, -.22, .3, .6), (-1.2, -.3, 0, .38), (1.2, -.3, 0, .38), (.45, .5, -.1, .55), (-.5, .45, -.1, .5)]; blend([sphere((r, r * .92, r * .8), None, None, loc=(x, y, z)) for x, y, z, r in B], m, s.body, .035, 6)
    s.face(((-.32, .12, .84), (.32, .12, .84)), .25, (0, -.36, .84), .24, lidc=m); s.bm = mat('#FFA800', .3, emit=.45); s.bolt = mesh(np.zeros((90 * 10, 3)), grid_faces(90, 10), s.bm); s.hand = group(); s.hand.rotation_mode = 'QUATERNION'; gm = mat('#FFBE1A', .4, emit=.35); s.HD = {k: mkhand(k, 1, s.hand, gm) for k in ('open', 'fist')}; return s
def set_bolt(s, a, b, t, vis, grab):
    s.bolt.hide_render = not vis; a, b = np.array(a, float), np.array(b, float); n = 7; K = [a]
    for i in range(1, n): u = i / n; K.append(lerp(a, b, u) + np.array([(1 if i % 2 else -1) * (.42 - .15 * u) + .06 * math.sin(t * 30 + i * 2), .1 * (1 if i % 2 else -1), 0]))
    K.append(b); P = np.vstack([np.linspace(K[i], K[i + 1], 13)[:-1] for i in range(n)] + [K[-1:]]); P = P[np.linspace(0, len(P) - 1, 90).astype(int)]; w = np.linspace(.17, .1, 90); setv(s.bolt, tubev(P + rng.uniform(-1e-5, 1e-5, P.shape), w, 10)); s.hand.location = b; s.hand.rotation_quaternion = Vector((0, 1, 0)).rotation_difference(Vector((b - K[-2]) / np.linalg.norm(b - K[-2]))); s.hand.scale = (1.15,) * 3
    for k, q in s.HD.items(): q.hide_render = not vis or k != ('fist' if grab else 'open')
def glassmat():
    m = mat('#EAF7FF', .04, coat=.4, alpha=.09, spec=1); return m
def teaglass():
    gm = glassmat(); s = Thing(gm, sh=((-.8, .1, 0), (.8, .1, 0)), armr=.42); s.whole = group(s.body); pr = [(.02, -1.3), (.62, -1.3), (.72, -1.2), (.7, -.7), (.6, -.1), (.72, .6), (.9, 1.25), (.86, 1.27), (.67, .6), (.55, -.1), (.64, -.7), (.64, -1.12), (.02, -1.12)]; lathe(spline(pr, 80), gm, s.whole, 64); a = np.linspace(0, 6.283, 64); mesh(tubev(np.c_[np.cos(a) * .885, 0 * a + 1.26, np.sin(a) * .885], .03, 10, up=(0, 1, 0)), grid_faces(64, 10), mat('#FFFFFF', .05, coat=1, alpha=.6), s.whole)
    tea = mat('#A8260C', .12, coat=1); lathe(spline([(.02, -1.12), (.72, -1.12), (.725, -.7), (.625, -.1), (.715, .45), (.68, .5), (.02, .5)], 50), tea, s.whole, 56); s.face(((-.24, .12, .58), (.24, .12, .58)), .2, (0, -.4, .66), .2, lidc=tea)
    crack = mat('#FFFFFF', .3, emit=.4); [tube(q, .012, crack, s.whole, 6) for q in ([(.3, 1.2, .82), (.2, .95, .8), (.34, .75, .7), (.24, .55, .68)], [(.2, .95, .8), (.05, .85, .78)])]
    pm = mat('#E8C9A0', .7); s.pl = group(s.whole, (-.42, .85, .62), (0, -.55, .5)); rbox(.55, .2, .04, pm, s.pl, .015); rbox(.18, .19, .05, mat('#D9B27F', .7), s.pl, .01)
    s.sh_ = []
    for i in range(11): q = rng.uniform(.25, .5, 3); o = mesh([(-q[0], -q[1], 0), (q[2], -q[0], 0), (q[1] * .4, q[2] * 1.2, 0), (-q[0], -q[1], .05), (q[2], -q[0], .05), (q[1] * .4, q[2] * 1.2, .05)], [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], mat('#DDF3FF', .05, coat=1, alpha=.55), s.g, False); s.sh_.append((o, rng.random(6)))
    return s
