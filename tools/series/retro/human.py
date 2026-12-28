"""Realistic low-poly people in the look of an old console game, built from the CC0 MakeHuman assets (see README). y-up, metres, z toward the viewer."""
import sys, os, json, gzip, math, glob, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE + '/../3d/blender'); from kit import *; from PIL import Image, ImageFilter, ImageEnhance
A = os.environ.get('MH', '/tmp/claude-0/s/079629356305/scratchpad/mh'); D = A + '/mpfb/mpfb/data/'; AS = A + '/assets/'; CACHE = os.environ.get('TEXCACHE', A + '/tex'); os.makedirs(CACHE, exist_ok=True)
def readobj(p):
    v, t, f, ft, g, G = [], [], [], [], '', []
    for l in open(p, errors='ignore'):
        q = l.split()
        if not q: continue
        if q[0] == 'v': v.append([float(x) for x in q[1:4]])
        elif q[0] == 'vt': t.append([float(x) for x in q[1:3]])
        elif q[0] == 'g': g = q[1] if len(q) > 1 else ''
        elif q[0] == 'f': a = [x.split('/') for x in q[1:]]; f.append([int(x[0]) - 1 for x in a]); ft.append([int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in a]); G.append(g)
    return np.array(v), np.array(t) if t else np.zeros((1, 2)), f, ft, G
BV, BT, BF, BFT, BG = readobj(D + '3dobjs/base.obj'); GV = {}
for f, g in zip(BF, BG): GV.setdefault(g, set()).update(f)
GV = {k: np.array(sorted(v)) for k, v in GV.items()}
def target(n):
    o = np.zeros_like(BV)
    for l in gzip.open(D + 'targets/' + n + '.target.gz', 'rt'):
        q = l.split()
        if len(q) == 4 and q[0] != '#': o[int(q[0])] = [float(x) for x in q[1:]]
    return o
RIG = json.load(open(D + 'rigs/standard/rig.game_engine.json')); WT = json.load(open(D + 'rigs/standard/weights.game_engine.json'))['weights']; BN = []
def _o(b):
    if b in BN: return
    if RIG[b]['parent']: _o(RIG[b]['parent'])
    BN.append(b)
for b in RIG: _o(b)
BI = {b: i for i, b in enumerate(BN)}; W = np.zeros((len(BV), len(BN)))
for b, l in WT.items():
    for i, w in l: W[i, BI[b]] = w
W[W.sum(1) == 0, BI['head']] = 1; W /= W.sum(1, keepdims=True)
class Fit:
    """an .mhclo proxy: vertices bound to three base vertices each"""
    def __init__(s, d, name=None):
        s.dir = glob.glob(AS + d)[0]; m = (glob.glob(f'{s.dir}/{name}.mhclo') if name else glob.glob(s.dir + '/*.mhclo'))[0]; I, w, off = [], [], []; s.dele = set(); s.sc = []; mode = 0
        for l in open(m, errors='ignore'):
            q = l.split()
            if not q or q[0].startswith('#'): continue
            if q[0] in ('x_scale', 'y_scale', 'z_scale'): s.sc.append(('xyz'.index(q[0][0]), int(q[1]), int(q[2]), float(q[3])))
            elif q[0] == 'obj_file': s.obj = s.dir + '/' + q[1]
            elif q[0] == 'verts': mode = 1
            elif q[0] == 'delete_verts': mode = 2
            elif mode == 1:
                if len(q) == 1 and q[0].isdigit(): I.append([int(q[0])] * 3); w.append([1, 0, 0]); off.append([0, 0, 0])
                elif len(q) >= 9 and q[0].isdigit(): I.append([int(x) for x in q[:3]]); w.append([float(x) for x in q[3:6]]); off.append([float(x) for x in q[6:9]])
            elif mode == 2:
                i = 0
                while i < len(q):
                    if i + 2 < len(q) and q[i + 1] == '-': s.dele.update(range(int(q[i]), int(q[i + 2]) + 1)); i += 3
                    else: s.dele.add(int(q[i])) if q[i].isdigit() else 0; i += 1
        s.I, s.w, s.off = np.array(I), np.array(w), np.array(off); _, s.t, s.f, s.ft, _ = readobj(s.obj); s.W = (W[s.I] * s.w[:, :, None]).sum(1); s.W = np.maximum(s.W, 0); s.W /= s.W.sum(1, keepdims=True)
    def at(s, V):
        k = np.ones(3)
        for a, i, j, d in s.sc: k[a] = abs(V[i, a] - V[j, a]) / d
        return (V[s.I] * s.w[:, :, None]).sum(1) + s.off * k
def tex(src, size, out, tint=(1, 1, 1), sat=1, con=1.15, sharp=1.6, paint=None):
    im = Image.open(src).convert('RGBA'); al = im.split()[3]; im = im.convert('RGB').resize((size, size), Image.LANCZOS)
    if sharp: im = im.filter(ImageFilter.UnsharpMask(2, int(sharp * 100), 1))
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(sat)).enhance(con); a = np.asarray(im, float) * np.array(tint)
    if paint: a = paint(a)
    im = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); im.putalpha(al.resize((size, size), Image.LANCZOS)); p = f'{CACHE}/{out}.png'; t = f'{CACHE}/.{out}.{os.getpid()}.png'; im.save(t); os.replace(t, p); return p  # atomic: parallel renders share the cache
def pixmat(path, rough=.75, alpha=False, interp='Closest', spec=.25):
    m = imgmat(path, rough=rough); N, L = m.node_tree.nodes, m.node_tree.links; t = next(n for n in N if n.type == 'TEX_IMAGE'); t.interpolation = interp; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); b.inputs['Specular IOR Level'].default_value = spec
    if alpha == 'soft': L.new(t.outputs['Alpha'], b.inputs['Alpha'])
    elif alpha: mt = N.new('ShaderNodeMath'); mt.operation = 'GREATER_THAN'; mt.inputs[1].default_value = .4; L.new(t.outputs['Alpha'], mt.inputs[0]); L.new(mt.outputs[0], b.inputs['Alpha'])
    return m
def uvmesh(v, f, t, ft, m, smooth, crease=None):
    o = mesh(v, f, m, None, smooth); uv = o.data.uv_layers.new(name='uv'); uv.data.foreach_set('uv', np.array([t[i] for q in ft for i in q], 'f').ravel()); return o
def rot(ax, a): c, s = math.cos(a), math.sin(a); x, y, z = np.asarray(ax, float) / np.linalg.norm(ax); return np.array([[c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s], [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s], [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)]])
RX = lambda a: rot((1, 0, 0), a); RY = lambda a: rot((0, 1, 0), a); RZ = lambda a: rot((0, 0, 1), a)
nrm = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-9)
def frame(d, u): d = nrm(d); n = nrm(np.cross(d, u)); return np.stack([d, n, np.cross(d, n)], 1)
def look2(d0, u0, d1, u1): return frame(d1, u1) @ frame(d0, u0).T
EXP = ['mouth-open', 'mouth-parling', 'mouth-part-later', 'mouth-pursing', 'mouth-compression', 'mouth-corner-puller', 'mouth-depression', 'mouth-retraction', 'mouth-elevation', 'eye-left-closure', 'eye-right-closure', 'eye-left-opened-up', 'eye-right-opened-up', 'eye-left-slit', 'eye-right-slit', 'eyebrows-left-down', 'eyebrows-right-down', 'eyebrows-left-up', 'eyebrows-right-up', 'eyebrows-left-inner-up', 'eyebrows-right-inner-up', 'nose-compression']
_EX = {}
class Human:
    def __init__(s, macro, skin, items, height=1.75, morph={}, seg=512, skinkw={}, brow='eyebrow001', browc=None, eye='brown', mous=None, low=.45, tag='h'):
        """macro {target: weight}; items [(dir, texture size, tint, options)]; mous = colour of a moustache"""
        s.v0 = BV + sum(w * target(n) for n, w in {**macro, **morph}.items()); s.items = []; s.look = (0, 0); dele = set()
        s.k = height / (s.v0[GV['body'], 1].max() - s.v0[GV['joint-ground'], 1].mean()); s.gy = s.v0[GV['joint-ground'], 1].mean()
        for e in EXP: _EX.setdefault(e, target('expression/units/caucasian/' + e))
        sk = glob.glob(f'{AS}skins/{skin}/*diffuse.png')[0]; ms = pixmat(tex(sk, seg, tag + '_skin', **skinkw), .6, interp='Linear')
        for d, size, tint, op in items:
            F = Fit(d, op.get('name')); dele |= F.dele; src = op.get('tex') or [p for p in sorted(glob.glob(F.dir + '/*.png')) if 'normal' not in p and '_ao' not in p][0]
            if op.get('skirt'):
                v = F.at(s.v0); hp = s.v0[GV['joint-l-upper-leg']].mean(0)[1]; b = v[:, 1] < hp + .35; a = smooth(-1.1, 1.1, v[:, 0]); k = smooth(hp + .5, hp - .3, v[:, 1]); N_ = np.zeros_like(F.W); N_[:, BI['thigh_l']] = a * k; N_[:, BI['thigh_r']] = (1 - a) * k; N_[:, BI['pelvis']] = 1 - k; F.W[b] = N_[b]
            m = pixmat(tex(src, size, tag + '_' + os.path.basename(d), tint=tint, paint=op.get('paint'), sat=op.get('sat', 1)), op.get('rough', .85), op.get('alpha', False), op.get('interp', 'Closest')); s.add(F, m, op.get('low', low), op.get('smooth', False), op.get('push', 0))
        vis = set(GV['body']) - dele; f = [i for i, (q, g) in enumerate(zip(BF, BG)) if g == 'body' and all(j in vis for j in q)]; u = np.array(sorted({j for i in f for j in BF[i]})); mp = {j: i for i, j in enumerate(u)}; s.bu = u; s.body = uvmesh(BV[u], [[mp[j] for j in BF[i]] for i in f], BT, [BFT[i] for i in f], ms, True)
        em = pixmat(tex(f'{AS}eyes/materials/{eye}_eye.png', 256, tag + '_eye', con=1.0, sharp=0, sat=.75, tint=(1.35, 1.35, 1.35)), .15, interp='Linear', spec=.5); s.add(Fit('eyes/low-poly'), em, 1, True, 0, 'eye'); s.add(Fit('teeth/teeth_base'), pixmat(tex(glob.glob(AS + 'teeth/teeth_base/teeth.png')[0], 128, tag + '_teeth', tint=(.8, .74, .62)), .4), 1, True, 0)
        if brow: s.add(Fit('eyebrows/' + brow), pixmat(tex(f'{AS}eyebrows/{brow}/{brow}.png', 128, tag + '_brow', tint=browc or (.5, .45, .4), sharp=0, con=1), .9, 'soft', 'Linear'), 1, True, .003)
        if mous: s.moustache(mous, tag)
        J = lambda n: s.v0[GV[n]].mean(0); s.P = np.array([J(RIG[b]['head']['cube_name']) for b in BN]); s.eyec = [J('joint-l-eye'), J('joint-r-eye')]; s.objs = [s.body] + [i[1] for i in s.items]; s.fing = [b for b in BN if any(k in b for k in ('index', 'middle', 'ring', 'pinky'))]
        s.rest = {k: s.P[BI[k]] for k in BN}
    def add(s, F, m, low, smooth, push=0, kind=''):
        v = F.at(s.v0 if hasattr(s, 'v0') else BV); o = uvmesh(v, F.f, F.t, F.ft, m, smooth)
        if low < 1: # fewer polygons, then carry the bindings over
            md = o.modifiers.new('d', 'DECIMATE'); md.ratio = low; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; n = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', n); n = n.reshape(-1, 3)
            j = np.array([((v - p) ** 2).sum(1).argmin() for p in n]); F.I, F.w, F.W = F.I[j], F.w[j], F.W[j]; F.off = F.off[j]; F.extra = n - v[j]
        else: F.extra = 0
        me = o.data; me.update(); nn = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('normal', nn); F.push = nn.reshape(-1, 3) * push * 10; F.kind = kind; s.items.append((F, o))
    def moustache(s, col, tag):
        """a thick patch grown from the skin between nose and lip, so it moves with the mouth"""
        lip = s.v0[GV['body']]; ey = s.v0[GV['joint-l-eye']].mean(0)[1]; mo = s.v0[GV['helper-upper-teeth']].mean(0); c = np.array([0, mo[1] + .10, 0]); V = s.v0
        T = s.mouT = lambda p: (abs(p[0]) < .36) and (mo[1] + .03 - abs(p[0]) * .30 < p[1] < mo[1] + .235 - abs(p[0]) * .34) and p[2] > mo[2] + .05
        f = [i for i, (q, g) in enumerate(zip(BF, BG)) if g == 'body' and T(V[q].mean(0))]; u = sorted({j for i in f for j in BF[i]}); mp = {j: i for i, j in enumerate(u)}; n = len(u); F = Fit.__new__(Fit); F.I = np.repeat(np.array(u)[:, None], 3, 1); F.w = np.tile([1., 0, 0], (n, 1)); F.off = np.zeros((n, 3)); F.sc = []; F.W = W[u]
        rng = np.random.default_rng(3); a = np.ones((64, 64, 3)) * np.array(hexc(col)) ** (1 / 2.2) * 255; a *= (.55 + .75 * np.repeat(rng.random((8, 64)), 8, 0))[:, :, None]; p = f'{CACHE}/{tag}_mous.png'; Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(p); P = V[u]; t = np.c_[(P[:, 0] + .4) / .8, (P[:, 1] - P[:, 1].min()) / .5]; ff = [[mp[j] for j in BF[i]] for i in f]; o = uvmesh(P, ff, t, ff, pixmat(p, .9), False); cx = P[:, 1] - (mo[1] + .13 - abs(P[:, 0]) * .32); e = np.clip(1 - (abs(P[:, 0]) / .37) ** 4 - (abs(cx) / .125) ** 2.5, 0, 1) ** .5
        F.extra = 0; F.push = np.zeros((n, 3)); F.push[:, 2] = -.02 + .13 * e; F.push[:, 1] = -.03 * e; F.kind = ''; s.items.append((F, o)); s.mo = o
    def pose(s, p):
        """p: x z yaw y(crouch, m) lean side twist head(pitch,yaw,roll) L/R hand targets (m, local to the body: x left/right, y up, z front) hLo/hRo (finger dir, palm dir) curlL/curlR footL/footR ex{} look blink"""
        g = lambda k, d=0: p.get(k, d); k = s.k; G = {}; Q = {}; P = s.rest; par = {b: RIG[b]['parent'] for b in BN}; loc = {'pelvis': RY(g('hip')) @ RX(g('lean') * .3) @ RZ(g('side') * .4), 'spine_01': RX(g('lean') * .25) @ RY(g('twist') * .3) @ RZ(g('side') * .2), 'spine_02': RX(g('lean') * .25) @ RY(g('twist') * .35) @ RZ(g('side') * .2), 'spine_03': RX(g('lean') * .2 + .015 * math.sin(g('br'))) @ RY(g('twist') * .35) @ RZ(g('side') * .2)}
        h = g('head', (0, 0, 0)); loc['neck_01'] = RY(h[1] * .4) @ RX(h[0] * .4) @ RZ(h[2] * .4); loc['head'] = RY(h[1] * .6) @ RX(h[0] * .6) @ RZ(h[2] * .6); sh = g('shrug'); loc['clavicle_l'] = RZ(sh * .4); loc['clavicle_r'] = RZ(-sh * .4)
        root = np.array([0, -g('y') / k, g('hz') / k]); arm = {}
        def ik(a, b, c, T, pole, rp):
            S = Q[a]; la, lb = np.linalg.norm(P[b] - P[a]), np.linalg.norm(P[c] - P[b]); d = T - S; n = min(np.linalg.norm(d), (la + lb) * .998); d = nrm(d); x = (la * la - lb * lb + n * n) / (2 * n); hgt = math.sqrt(max(0, la * la - x * x)); pl = np.asarray(pole, float); pl = nrm(pl - d * (pl @ d)); E = S + d * x + pl * hgt; H = S + d * n
            G[a] = look2(P[b] - P[a], rp, E - S, pl); Q[b] = E; G[b] = look2(P[c] - P[b], rp, H - E, pl); Q[c] = H; return H
        for b in BN:
            if b in G and b in Q: continue
            q = par[b]
            if not q: G[b] = np.eye(3); Q[b] = P[b] + root; continue
            Q[b] = Q[q] + G[q] @ (P[b] - P[q]) if b not in Q else Q[b]; S = b[-1]
            if b[:8] == 'upperarm':
                sg = 1 if S == 'l' else -1; T = p.get('L' if S == 'l' else 'R')
                if T is None: T = (sg * .27, .80, .06)
                T = np.array(T, float) / k; T[1] += s.gy; ik(b, 'lowerarm_' + S, 'hand_' + S, T, g('pole' + S.upper(), (sg * .55, -.6, -.6)), (0, 0, -1)); F0 = P['middle_01_' + S] - P['hand_' + S]; N0 = nrm(np.cross(F0, P['index_01_' + S] - P['pinky_01_' + S])) * (-sg); o = p.get('h' + S.upper() + 'o'); G['hand_' + S] = look2(F0, N0, o[0], o[1]) if o else G['lowerarm_' + S] @ RZ(0)
            elif b[:5] == 'thigh':
                sg = 1 if S == 'l' else -1; f = p.get('foot' + S.upper(), (0, 0, 0)); T = P['foot_' + S] + np.array(f[:3]) / k; ik(b, 'calf_' + S, 'foot_' + S, T, (sg * g('knee', .15), 0, 1), (0, 0, 1)); G['foot_' + S] = RY(sg * g('toe', .12)) @ RX(f[3] if len(f) > 3 else 0)
            elif b in s.fing or b[:5] == 'thumb':
                c = g('curl' + S.upper(), .35); hnd = G['hand_' + S]; sg = 1 if S == 'l' else -1; F0 = nrm(P['middle_01_' + S] - P['hand_' + S]); ax = nrm(P['index_01_' + S] - P['pinky_01_' + S]) * sg; a = c * (1.25 if b[:5] != 'thumb' else .35) * (.75 if '_01' in b else 1.1)
                if 'index' in b and g('point' + S.upper()): a *= .05
                G[b] = G[q] @ rot(ax if b[:5] != 'thumb' else nrm(ax * .3 + F0 * sg), -a * sg)
            else: G[b] = G[q] @ loc.get(b, np.eye(3))
        s.Gm, s.Q = G, Q; R = np.array([G[b] for b in BN]); t = np.array([Q[b] - G[b] @ P[b] for b in BN]); E = dict(p.get('ex', {})); bl = g('blink')
        if bl: E['eye-left-closure'] = max(E.get('eye-left-closure', 0), bl); E['eye-right-closure'] = max(E.get('eye-right-closure', 0), bl)
        V = s.v0 + sum(w * _EX[e] for e, w in E.items() if abs(w) > 1e-3) if E else s.v0; Y = RY(g('yaw')); wp = np.array([g('x'), g('up'), g('z')])
        def skin(v, w): u = np.einsum('ij,jkl->ikl', w, R); return ((np.einsum('ikl,il->ik', u, v) + w @ t - [0, s.gy, 0]) * k) @ Y.T + wp
        setv(s.body, skin(V[s.bu], W[s.bu])); s.skin = skin
        for F, o in s.items:
            v = F.at(V) + F.extra + F.push
            if F.kind == 'eye':
                lx, ly = g('look', (0, 0))
                for c in s.eyec: m = abs(v[:, 0] - c[0]) < .25; v[m] = (v[m] - c) @ (RY(lx * .5) @ RX(-ly * .4)).T + c
            setv(o, skin(v, F.W))
        s.hand = {}
        for S in 'lr': m = (Q['hand_' + S] + G['hand_' + S] @ (P['middle_01_' + S] - P['hand_' + S]) * .95); s.hand[S] = (((m - [0, s.gy, 0]) * k) @ Y.T + wp, Y @ G['hand_' + S])
        s.headp = ((Q['head'] + G['head'] @ np.array([0, .9, .3]) - [0, s.gy, 0]) * k) @ Y.T + wp
    def show(s, v):
        for o in s.objs: o.hide_render = not v
def talk(a, u=0): return {'mouth-open': .75 * a, 'mouth-parling': .25 * a * (1 + math.sin(u * 9)), 'mouth-pursing': .35 * max(0, math.sin(u * 6.5)) * min(1, a * 3)}
