"""«قهوة مرزوق» episode 1 in 3D («محكمة أم مرزوق»): same story, voices and timing as v9.
usage (python with bpy): ep1.py BUILD --times 0,1.5 | --range a-b [--step n] [--threads n] | --meta   (BUILD has timeline.json; frames go to BUILD/r/)"""
import sys, json, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sets import *
B = sys.argv[1]; arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
TL = json.load(open(B + '/timeline.json')); LN = {l['id']: l for l in TL['lines']}; WD = {(w['line'], w['k']): w for w in TL['words']}; ls = lambda i: LN[i]['s']; le = lambda i: LN[i]['e']; ws = lambda i, k: WD[i, k]['s']; we = lambda i, k: WD[i, k]['e']
# ---------- beats (as v9) ----------
LOOP = le('j7') + .34; END = round(LOOP + .3, 2); G0 = .1; M1 = ls('m1') - .06; H1 = ls('h1') - .08; W1 = ws('h1', 1) - .06; J2 = ls('j2') - .08; IN = ls('h2') - .06
GR = [dict(a=ls('p1'), m=ws('p1', 2), v0=1, v1=.5), dict(a=ls('p2'), m=ws('p2', 3), v0=.5, v1=.17), dict(a=ls('p3'), m=ws('p3', 1), v0=.17, v1=0), dict(a=ws('l08', 0), m=ws('l08', 2), v0=0, v1=0)]
NX0 = ls('n1') - .14; NX1 = le('n1') + .02; HU0 = ws('h2', 1) - .1; HU1 = ws('h2', 5) - .08; OFF = ws('p3', 3)
CU = [(IN, HU0, 'H'), (HU1, GR[0]['a'] - .02, 'H'), (GR[0]['a'] + .12, GR[0]['m'] - .04, 'T'), (GR[1]['a'] + .1, GR[1]['m'] - .04, 'S'), (GR[1]['m'] + .36, GR[2]['a'] - .22, 'M'), (GR[2]['a'] + .02, GR[2]['m'] - .06, 'C'), (GR[2]['m'] + .46, le('p3') + .06, 'C')]
JQ = ls('j3') - .1; m2A = ls('m2') - .12; WIDE = ws('m2', 1) - .08; TOTAL = WIDE + .06; J4 = ls('j4') - .3; G1 = ws('j4', 0); G2 = ws('j4', 1); GUILT = ws('j4', 2) - .06; CAGE = ws('j4', 3) + .02; RULE = ls('j5') - .28; J6 = ls('j6') - .1; G3 = we('j6', 4) + .02; SINK = ls('m3') - .14; MOM = ls('j7') - .1; FALL = MOM + .32; GN = ls('n1') - .02; HITS = [G0, GN, G1, G2, G3]; RAIN = ws('h2', 2) - .05; RN = 26
isNX = lambda T: NX0 <= T < NX1
isWall = lambda T: IN <= T < JQ and not isNX(T) or m2A <= T < J4 or RULE <= T < J6
def shot(T): return 'J' if T < M1 else 'M' if T < H1 else 'H' if T < W1 else 'W' if T < J2 else 'J' if T < IN or isNX(T) else 'wall' if T < JQ else 'J' if T < m2A else 'wall' if T < J4 else 'J' if T < GUILT else 'M' if T < RULE else 'wall' if T < J6 else 'J' if T < SINK or T >= LOOP else 'S'
cuAt = lambda T: next((c for c in CU if c[0] <= T < c[1]), None)
# ---------- timing helpers ----------
c01 = lambda u: max(0., min(1., u))
Ez = dict(out=lambda u: 1 - (1 - c01(u)) ** 3, io=lambda u: c01(u) ** 2 * (3 - 2 * c01(u)), lin=c01, back=lambda u: 1 + 2.70158 * (c01(u) - 1) ** 3 + 1.70158 * (c01(u) - 1) ** 2, **{'in': lambda u: c01(u) ** 3})
def mix(a, b, u):
    if isinstance(a, dict): return {k: mix(a.get(k, 0), b.get(k, 0), u) for k in {**a, **b}}
    if isinstance(a, (list, tuple)): return [mix(x, y, u) for x, y in zip(a, b)]
    return a + (b - a) * u
def kf(T, K):
    if T <= K[0][0]: return K[0][1]
    for p, q in zip(K, K[1:]):
        if T < q[0]: return mix(p[1], q[1], Ez[q[2] if len(q) > 2 else 'io']((T - p[0]) / (q[0] - p[0])))
    return K[-1][1]
pulse = lambda T, t0, d=.35: math.sin(math.pi * (T - t0) / d) if 0 <= T - t0 <= d else 0.
rnd = lambda i: (math.sin(i * 91.7 + 17.3) * 43758.5453) % 1
def talk(who, T):
    if not any(l['who'] == who and l['s'] - .02 <= T <= l['e'] + .03 for l in TL['lines']): return 0.
    e = TL['env']; f = round(T * 30); g = lambda i: e[i] if 0 <= i < len(e) else 0; return c01(((g(f - 1) + 2 * g(f) + g(f + 1)) / 4 - .1) / .7)
def blink(T, ph): p = 2.6 + (ph * 7 % 1.2); l = (T + ph * 1.7) % p; return math.sin(math.pi * l / .15) if l < .15 else 0
EX = dict(neutral=dict(s=.35, mw=.9), happy=dict(by=-4, eh=.25, s=1, o=.2, mw=1), excited=dict(by=-14, ew=1, s=1, o=.5, mw=1), proud=dict(by=-6, eh=.3, s=.9, mw=1), shocked=dict(by=-18, ew=1, s=-.1, o=.7, mw=.6), jaw=dict(by=-20, ew=1.1, s=-.2, o=1, mw=.7), worried=dict(by=0, bt=1, s=-.65, mw=.8), confused=dict(by=-6, bt=.6, ew=.4, s=-.2, o=.08, mw=.75), think=dict(by=-2, bt=.35, s=.1, mw=.75), smirk=dict(by=-4, s=.7, sk=1, mw=.85), explain=dict(by=-9, s=.8, o=.2, mw=1), deadpan=dict(by=4, sk=.4, lid=.5, mw=.65), hopeful=dict(by=-14, bt=.5, ew=.9, s=.5, mw=.65), pop=dict(by=-22, ew=1.3, s=-.3, o=1.1, mw=.9, pop=1))
FZ = dict(by=0, bt=0, ang=0, eh=0, ew=0, lid=0, s=.35, o=0, mw=.9, sk=0, sq=0, pop=0)
X = lambda n, **o: {**FZ, **EX[n], **o}
def bx(p, z=.75): return [(p[0] - 230) * .0098, -.15 + (395 - p[1]) * .0098, z]
# ---------- scene ----------
reset(); sc = setup(int(arg('--w', 720)), int(arg('--w', 720)) * 16 // 9, int(arg('--spp', 5)), bg='#F4F1F4', bgk=.62, threads=int(arg('--threads', 0))); cy = sc.cycles; cy.use_adaptive_sampling = False; cy.max_bounces = 3; cy.diffuse_bounces = cy.glossy_bounces = cy.transmission_bounces = 1; cy.transparent_max_bounces = 6; cy.seed = 3; cy.pixel_filter_type = 'BLACKMAN_HARRIS'; cy.filter_width = 1.1; sc.cycles_curves.shape = 'RIBBONS'; sc.cycles_curves.subdivisions = 2
META = '--meta' in sys.argv
J, M, H, LL = judge(), marzouq(), hassouba(), landlord(); SK, CL, TG = sack(), cloud(), teaglass(); RM, WL, KT = Room(), Wall(), Kitchen()
for m in bpy.data.materials:
    m.cycles.emission_sampling = 'NONE'
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED' and n.inputs['Subsurface Weight'].default_value > 0: n.subsurface_method = 'BURLEY'
    if m.name.startswith('hair'):
        N, L = m.node_tree.nodes, m.node_tree.links; h = next((n for n in N if n.type == 'BSDF_HAIR_PRINCIPLED'), None)
        if h: b = N.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = h.inputs['Color'].default_value; b.inputs['Roughness'].default_value = .36; b.inputs['Specular IOR Level'].default_value = .7; L.new(b.outputs[0], next(n for n in N if n.type == 'OUTPUT_MATERIAL').inputs[0])
cam = Cam(26); key = area((0, 0, 1), (0, 0, 0), 4, 1, '#FFF1E0'); fil = area((0, 0, 1), (0, 0, 0), 5, 1, '#C4DAFF'); rim = area((0, 0, 1), (0, 0, 0), 3, 1, '#FFC98A'); bgk = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]
P = dict(gavel=gavel(J.body), jplate=plate(J.body), mfan=fan(M.body), mplate=plate(M.body), sponge=rbox(.5, .3, .28, mat('#FFC928', .9, bump=(16, .8)), M.body, .06), calc=calc(H.body), chalk=tube([(0, -.05, 0), (0, .38, 0)], .05, mat('#FFFFFF', .8), H.body), keys=keys(LL.body), lfan=fan(LL.body), sfan=fan(SK.body), cfan=fan(CL.g))
ALLP = [J.g, M.g, H.g, LL.g, SK.g, CL.g, TG.g, CL.hand, CL.bolt, RM.g, WL.g, KT.g]
def show(o, v):
    """hide a whole branch"""
    if o.get('v') == int(v): return
    o['v'] = int(v)
    for q in [o, *o.children_recursive]:
        q.hide_render = not v
        if 'v' in q: q['v'] = int(v)
def put(o, loc, rot=(0, 0, 0), k=1, v=True): o.location = loc; o.rotation_euler = rot; o.scale = (k,) * 3 if np.isscalar(k) else k; show(o, v and (not np.isscalar(k) or k > .02))
def fixhands(h, p):  # after show(): only the right hand shape is visible
    for sd, o, hh, HD, cuff in h.arms:
        for kk, q in HD.items(): q.hide_render = kk != p.get('hL' if sd < 0 else 'hR', 'open')
FACES = []
OWN = {}; NOW = [0.]
def act(h, p):
    """living performance on top of the poses: weight shifts, head accents on the voice, breathing, hair that follows"""
    T = NOW[0]; t = p.get('talk', 0); i = [J, M, H, LL].index(h) * 1.7; p['nod'] = p.get('nod', 0) - .07 * t + .025 * math.sin(T * 2.1 + i); p['turn'] = p.get('turn', 0) + (.07 * math.sin(T * 3.4 + i) if t > .05 else .025 * math.sin(T * 1.1 + i)); p['tilt'] = p.get('tilt', 0) + 2.2 * math.sin(T * 4.1 + i) * min(1, t * 2); p['lean'] = p.get('lean', 0) + 1.2 * math.sin(T * 1.6 + i); p['sq'] = p.get('sq', 0) + .006 * math.sin(T * 2.6 + i) - .012 * t; f = p['face'] = dict(p['face']); f['by'] = f.get('by', 0) - 5 * t
    for k, d in (('L', 1), ('R', -1)): p[k] = [p[k][0], p[k][1] + .03 * math.sin(T * 2.6 + i + d) + .05 * t * math.sin(T * 7 + d), p[k][2]]
    if hasattr(h, 'sway'): h.sway.rotation_euler = (.03 * math.sin(T * 5 + 1) * (.4 + t), 0, .03 * math.sin(T * 4.1 - .6) * (.4 + t) - .02 * math.sin(T * 1.6))
def human(h, p):
    p['blink'] = 0 if p['face'].get('pop', 0) > .2 else p.get('blink', 0); act(h, p); show(h.g, True); h.pose(p); [show(P[n], False) for n in OWN[h]];  fixhands(h, p); FACES.append((p['x'], p['y'] + p.get('jump', 0) + 1.3 * p.get('k', 1), p.get('z', 0) + .5, p.get('k', 1), h))
OWN.update({J: ('gavel', 'jplate'), M: ('mfan', 'mplate', 'sponge'), H: ('calc', 'chalk'), LL: ('keys', 'lfan')})
def thing(h, p): show(h.g, True); h.pose(p); fixhands(h, p)
# ================= judge =================
def judge_at(T, base):
    up = dn = 0
    for h in HITS: up = max(up, (1 - Ez['in'](T / h) if T < h else 0) if h == G0 else kf(T, [(h - .26, 0), (h - .09, 1), (h, 0, 'in')]) if T < h else 0); dn = max(dn, kf(T, [(h, 1), (h + .16, 1), (h + .4, 0)]) if T >= h else 0)
    if T >= LOOP: up = Ez['io']((T - LOOP) / .26)
    hit = max(pulse(T, h, .22) for h in HITS); p = dict(base, blink=0 if J4 <= T < RULE else blink(T, .5), talk=talk('mother', T), jump=hit * .12, sq=hit * .05, tilt=math.sin(T * 1.4) * 2, turn=.08, nod=.05 + hit * .12, look=(.05, .1), hL='fist', hR='fist')
    ang = kf(T, [(J2, 1), (J2 + .15, 0), (IN, 0), (JQ, .5), (J4 - .01, .5), (J4, 1)]); 
    if isNX(T) or T >= LOOP: ang = 1
    f = X('worried', bt=0, s=-.6, o=.3) if T < M1 or isNX(T) or T >= LOOP else X('worried', bt=0, s=-.5) if T < J2 else X('confused', by=-10, mw=.7) if T < IN else X('neutral', by=4, s=-.2, mw=.75, lid=.25) if T < J4 else X('worried', bt=0, s=-.4, o=.2) if T < J6 else kf(T, [(J6, X('worried', bt=0, s=-.3)), (ws('j6', 1), X('worried', bt=0, s=-.3)), (ws('j6', 1) + .15, X('neutral', s=.9, o=.1))])
    if J2 <= T < IN: u = Ez['out']((T - J2) / .3); p.update(tilt=p['tilt'] + 10 * u, turn=-.18 * u, look=(-.9, -.4))
    if JQ <= T < m2A: p.update(tilt=p['tilt'] - 6, lean=3 * Ez['io']((T - JQ) / .5), look=(.8, .3), turn=.2)
    if J6 <= T < LOOP: ang = kf(T, [(ws('j6', 1), 1), (ws('j6', 1) + .2, .5)])
    f['ang'] = ang; p['face'] = f; pl = J6 <= T < SINK and T > ws('j6', 1) - .15; hy = lerp(lerp(-.35, .45, up), -.82, dn)
    p['L'] = [-1.12, 1.35 + math.sin(T * 16) * .08, .55] if J2 <= T < IN else kf(T, [(ws('j6', 1) - .15, [-1.15, -.42, 1.0]), (ws('j6', 1) + .1, [-1.35, .75, .9], 'back')]) if pl else [-1.15, -.42, 1.0]
    if J2 <= T < IN: p['hL'] = 'point'
    p['R'] = [lerp(1.45, 1.62, up), hy, lerp(.9, .8, up)]; human(J, p); R = p['R']; put(P['gavel'], (R[0], R[1] + .1, R[2] + .22), (0, 0, -math.radians(lerp(lerp(14, 8, up), -78, dn)))); show(P['jplate'], pl)
    if pl: L = p['L']; put(P['jplate'], (L[0] - .1, L[1] + .75, L[2] + .15), (1.15, 0, .25))
    return p
# ================= Marzouq =================
def mz_room(T):
    p = dict(x=MX, y=FY + 4.1, z=DZ, blink=blink(T, .3), talk=talk('marzouq', T), tilt=math.sin(T * 2) * 3); wr = X('worried', ew=.8, o=.08); a3 = ws('m1', 3)
    if T < J2:
        W_ = shot(T) == 'W'; ca = Ez['back']((T - a3 + .15) / .3) if T > a3 - .15 else 0; c = c01(ca); sh = math.sin(T * 38) * .03 * (1 if T < a3 else .2); p.update(ry=-.12 if W_ else -.25, turn=-.4 if W_ else kf(T, [(M1, -.2), (a3, -.2), (a3 + .15, 0)]), look=(-.8, .1) if W_ else kf(T, [(M1, [-.6, -.4]), (a3, [-.6, -.4]), (a3 + .15, [-.1, 0])]))
        p['face'] = kf(T, [(M1, wr), (a3 - .1, wr), (a3 + .1, X('excited', o=.2)), (H1, X('happy')), (ws('h1', 3) - .1, X('happy', eh=0)), (ws('h1', 3) + .1, X('confused', ew=.8))]); p['jump'] = pulse(T, ws('m1', 4), .3) * .25 + pulse(T, ws('m1', 2), .3) * .12
        p['L'] = [-.62, -.75, 1.05] if W_ else [lerp(-1.1, -1.45, c), lerp(-1.0, .3, c) + (math.sin(T * 10) * .08 if ca > .9 else 0), .8]; p['R'] = [1.5 + sh, 1.0 + sh, .5]; p['hL'] = 'fist' if c > .1 else 'open'; human(M, p); L = p['L']; put(P['mfan'], (L[0], L[1] + .1, L[2] + .25), k=.85 * ca); return p
    show(P['mfan'], False); p['face'] = kf(T, [(GUILT, X('hopeful')), (CAGE - .04, X('hopeful')), (CAGE + .06, X('pop')), (CAGE + .5, X('pop')), (CAGE + .75, X('worried', s=-1))]); p['jump'] = pulse(T, CAGE, .3) * .32; p['sq'] = pulse(T, CAGE + .1, .25) * .1
    g = kf(T, [(GUILT, [-.38, -.62, .95, .38, -.62, .95]), (CAGE, [-.38, -.62, .95, .38, -.62, .95]), (CAGE + .1, [-1.5, 1.3, .5, 1.5, 1.3, .5], 'back'), (CAGE + .5, [-1.5, 1.3, .5, 1.5, 1.3, .5]), (CAGE + .75, [-1.4, -.2, 1.4, 1.4, -.2, 1.4])]); p['L'], p['R'] = g[:3], g[3:]; p['hL'] = p['hR'] = 'open' if CAGE + .02 < T < CAGE + .7 else 'fist'; human(M, p); return p
def mz_wall(T):
    g = GR; p = dict(x=PX(4836), y=3.6, z=0, blink=blink(T, .3), talk=talk('marzouq', T), tilt=math.sin(T * 1.3) * 2, lean=math.sin(T * .9) * .8, turn=-.38, ry=-.2)
    if T >= RULE: p.update(turn=-.1, ry=0, face=kf(T, [(RULE, X('worried')), (ws('j5', 3), X('think')), (ws('j5', 7), X('worried'))]), look=kf(T, [(RULE, [-.9, -.8]), (ws('j5', 6), [-.9, -.8]), (ws('j5', 6) + .2, [0, 0])]), L=[-1.15, -.2, 1.25], R=[1.15, -.2, 1.25], hL='fist', hR='fist'); human(M, p); return p
    p['face'] = kf(T, [(IN, X('confused', ew=.7)), (ws('h2', 2), X('excited')), (ws('h2', 4), X('proud')), (g[0]['a'], X('happy')), (g[0]['m'], X('happy', s=.6)), (g[0]['m'] + .3, X('worried')), (g[1]['m'], X('worried')), (g[1]['m'] + .25, X('shocked')), (g[2]['m'], X('shocked')), (g[2]['m'] + .25, X('jaw')), (g[3]['a'] + .6, X('jaw')), (g[3]['m'], X('jaw')), (g[3]['m'] + .2, X('pop')), (JQ, X('pop')), (m2A, X('worried', s=-1)), (TOTAL, X('worried', s=-1)), (TOTAL + .12, X('shocked'))])
    p['look'] = kf(T, [(IN, [-1, -.8]), (ws('h2', 6), [-1, -.8]), (g[0]['a'] - .1, [-1, .3]), (g[2]['a'], [-1, -.4]), (g[2]['m'] + .3, [-1, .4]), (g[3]['m'] + .3, [-.5, 0]), (m2A, [0, .5]), (WIDE, [0, .5]), (WIDE + .1, [-1, -.8])])
    if m2A <= T < WIDE: p.update(turn=-.05, ry=0)
    dn = [-1.2, -1.75, .3, 1.2, -1.75, .3]; ho = [-.95, -.95, .7, .95, -.95, .7]; hd = [-1.55, 1.2, .3, 1.55, 1.2, .3]; ck = [-.42, -.75, .95, .42, -.75, .95]; a = kf(T, [(IN, dn), (g[1]['m'] + .3, dn), (g[1]['m'] + .55, ho), (g[2]['m'] + .1, ho), (g[2]['m'] + .3, hd, 'back'), (g[3]['a'] + .3, hd), (g[3]['a'] + .7, ho), (m2A - .01, ho), (m2A, ck), (TOTAL, ck), (TOTAL + .15, hd, 'back')]); rk = max(pulse(T, g[i]['m'] - .1, .7) for i in range(3))
    if rk > .05 and T < g[2]['m'] + .1: a = [*mix(a[:3], [-1.75, -.75, .9], rk), *a[3:]]
    p['L'], p['R'] = a[:3], a[3:]; p['x'] -= rk * .7; p['lean'] -= rk * 11
    if OFF < T < OFF + .7: p['face'] = X('pop')
    p['sq'] = sum(pulse(T, q['m'] + .02, .25) * .08 for q in g); p['jump'] = pulse(T, g[2]['m'] + .02) * .32 + pulse(T, g[3]['m'] + .05, .4) * .3 + pulse(T, TOTAL, .3) * .25; human(M, p); return p
def mz_sink(T):
    s = math.sin(T * 13); F = ws('m3', 7); p = dict(x=0, y=0, z=.1, blink=blink(T, .3), talk=talk('marzouq', T), tilt=s * 2 - 3, lean=s * 1.2, jump=0); p['face'] = kf(T, [(SINK, X('worried', lid=.35)), (ws('m3', 5), X('worried', s=-.3)), (ws('m3', 5) + .2, X('hopeful', s=.6)), (F - .05, X('hopeful', s=.6)), (F + .1, X('happy', eh=.2)), (MOM, X('happy', eh=.2)), (MOM + .1, X('pop'))])
    p['look'] = kf(T, [(SINK, [0, .9]), (ws('m3', 2), [0, .9]), (ws('m3', 2) + .15, [0, 0]), (MOM, [0, 0]), (MOM + .1, [-1, -.1])]); p['nod'] = kf(T, [(SINK, .2), (ws('m3', 2), .2), (ws('m3', 2) + .15, 0)])
    if T > MOM: u = Ez['out']((T - MOM) / .15); p.update(turn=-.4 * u, jump=pulse(T, MOM, .3) * .22, x=.4 * u, tilt=0, lean=5 * u)
    L0 = [-.62, -1.12, 1.25]; a = kf(T, [(SINK, [*L0, .5, -1.0, 1.35]), (F - .1, [*L0, .5, -1.0, 1.35]), (F + .08, [*L0, 1.5, .95, .7], 'back'), (MOM, [*L0, 1.5, .95, .7]), (MOM + .12, [-1.55, 1.1, .4, 1.55, 1.2, .4], 'back')]); k = T < F - .1; p['L'], p['R'] = a[:3], a[3:]
    if k: p['R'] = [a[3] + s * .26, a[4] - math.cos(T * 13) * .1, a[5]]
    p['hL'] = 'fist' if T < MOM else 'open'; p['hR'] = 'fist' if k else 'point' if T < MOM else 'open'; human(M, p); show(P['mplate'], T < MOM); show(P['sponge'], k)
    if T < MOM: put(P['mplate'], (-.12, -.95, 1.45), (1.2, 0, -.15 + s * .04))
    if k: R = p['R']; put(P['sponge'], (R[0] - .05, R[1] - .02, R[2] + .28), (.2, 0, s * .2))
    return p
# ================= Hassouba =================
def hs_props(p, ch): L, R = p['L'], p['R']; put(P['calc'], (L[0] + .05, L[1] + .12, L[2] + .25), (-.15, .15, -.1)); put(P['chalk'], (R[0], R[1] + .25, R[2] + .15), (.2, 0, -.5), v=ch)
def hs_room(T):
    p = dict(x=HX, y=FY + 4.1, z=DZ, blink=blink(T, .8), talk=talk('hassouba', T), hL='fist', L=[-.42, -.78, 1.0]); u = c01(Ez['back']((T - H1 + .02) / .22)); W_ = T >= W1; p['jump'] = pulse(T, H1) * .5; p['lean'] = 7 * u - 4 * Ez['out']((T - W1) / .3); p.update(turn=.42 if W_ else .15, ry=.15, look=(.6, -.1) if W_ else (.35, 0)); p['face'] = kf(T, [(H1, X('explain', ang=.35, o=.2, by=0)), (W1, X('explain', by=0)), (we('h1', 4), X('smirk'))]); wag = T > ws('h1', 3) - .05; p['R'] = [1.3 + (math.sin(T * 14) * .14 if wag else 0), 1.1, .7] if W_ else [lerp(1, 1.75, u), lerp(-1.2, .35, u), .95]; p['hR'] = 'point'; human(H, p); hs_props(p, False)
def hs_wall(T):
    p = dict(x=PX(4176), y=3.6, z=0, blink=blink(T, .8), talk=talk('hassouba', T), hL='fist', hR='fist', tilt=math.sin(T * 1.2 + 1) * 2, turn=.3, ry=.12); wr = [(ws('h2', 0), we('h2', 1)), (ws('h2', 4) - .1, we('h2', 4)), *[(g['a'], g['m'] + .25) for g in GR], (TOTAL - .25, TOTAL + .3), (ws('j5', 0) - .2, we('j5', 2)), (ws('j5', 3), we('j5', 6))]
    w = max(min(Ez['io']((T - a + .15) / .2), 1 - Ez['io']((T - b) / .25)) for a, b in wr); call = Ez['back']((T - ws('h2', 5) + .1) / .25) if ws('h2', 5) - .1 < T < GR[0]['a'] else 0; U_ = [1.18 + math.sin(T * 22) * .1 * w, 2.0 + math.cos(T * 17) * .1 * w, .35]; p['R'] = mix([1.05, -1.2, .7], [1.75, .75, .7], min(1.1, call)) if call > .05 else mix([1.05, -1.2, .7], U_, w); p['L'] = [-.4, -.85, 1.0]
    p['face'] = kf(T, [(IN, X('explain')), (ws('h2', 5), X('explain', o=.4)), (GR[0]['a'], X('smirk')), (GR[3]['a'], X('deadpan')), (GR[3]['m'], X('smirk')), (m2A, X('deadpan')), (RULE, X('smirk'))]); q = cuAt(T); p['look'] = [.15, 0] if q and q[2] == 'H' else kf(T, [(IN, [.8, -.6]), (ws('h2', 2), [.6, 0]), (GR[0]['a'], [1, .2]), (GR[3]['m'] + .3, [1, 0]), (m2A, [.8, -.8]), (ws('j5', 6), [.3, 0])]); human(H, p); hs_props(p, True)
# ================= the costs =================
CXW, SXW = PX(4425), PX(4634); STY = 2.95
def cost_cast(T):
    vis = dict(L=0, S=0, C=0, G=0); loc = lambda p, w: [(w[0] - p['x']) / p['k'], (w[1] - p['y']) / p['k'], (w[2] - p['z']) / p['k']]
    def yof(g, y, end): f = g is GR[0]; return kf(T, [(g['a'] - (.08 if f else .34), y - 11), (g['a'] + (.2 if f else -.02), y, 'back'), (end, y), (end + .3, y - 11, 'in')])
    def hand(g, a): return mix(a, [SXW - .55, STY, 1.1], kf(T, [(g['a'] + .1, 0), (g['m'] - .02, 1), (g['m'] + .1, 1), (g['m'] + .38, 0)]))
    g, end = GR[0], GR[1]['a'] - .62
    if g['a'] - .35 < T < end + .32 and not isNX(T): vis['L'] = 1; tk = talk('landlord', T); p = dict(x=CXW, y=yof(g, 3.45, end), z=.55, k=.92, talk=tk, blink=blink(T, .1), look=(.7, .2), turn=.18, tilt=math.sin(T * 9) * 3, face=X('happy', eh=.1, ang=.45, o=.15, by=-2), hL='fist', hR='fist' if T > g['m'] else 'open'); h = hand(g, [CXW + 1.35, p['y'] - .6, 1.4]); p['L'] = [-1.45, .75 + math.sin(T * 12) * .12, .8]; p['R'] = loc(p, h); human(LL, p); L, R = p['L'], p['R']; put(P['keys'], (L[0], L[1] - .1, L[2] + .35), (0, 0, math.sin(T * 18) * .5)); put(P['lfan'], (R[0], R[1] + .1, R[2] + .25), k=.95, v=T > g['m'])
    g, end = GR[1], GR[2]['a'] - .5
    if g['a'] - .35 < T < end + .32: vis['S'] = 1; p = dict(x=CXW - .1, y=yof(g, 2.35, end), z=.6, k=1.12, jump=abs(math.sin(T * 14)) * .1, talk=talk('sack', T), blink=blink(T, .6), ang=.75, look=(.6, .1), lean=math.sin(T * 7) * 3); h = hand(g, [CXW + 1.6, p['y'] + .2, 1.4]); p['L'] = [-1.55, .1 + math.sin(T * 9) * .15, .6]; p['R'] = loc(p, h); p['hR'] = 'fist' if T > g['m'] else 'open'; thing(SK, p); R = p['R']; put(P['sfan'], (R[0], R[1] + .1, R[2] + .25), k=.85, v=T > g['m'])
    g, end = GR[2], le('p3')
    if g['a'] - .1 < T < end + .3: vis['C'] = 1; a = min(Ez['back']((T - g['a'] + .1) / .2), c01((end + .3 - T) / .2)); p = dict(x=CXW + .1 + math.sin(T * 5) * .1, y=4.75 + math.sin(T * 7) * .08, z=.9, k=.95 * max(a, .01), talk=talk('cloud', T), blink=blink(T, .2), ang=1, look=(.5, .2)); h = hand(g, [CXW + 1.0, 2.0, 1.5]); thing(CL, p); show(CL.hand, True); show(CL.bolt, a > .5); set_bolt(CL, (p['x'], p['y'] - .62, .9), h, T, a > .5, T > g['m']); put(P['cfan'], [(h[i] - (p['x'], p['y'], p['z'])[i]) / p['k'] + (0, .1, .28)[i] for i in range(3)], k=.95, v=T > g['m'] and a > .5)
    g, end = GR[3], JQ + 1
    if g['a'] - .1 < T < end: vis['G'] = 1; asm = Ez['io']((T - g['a']) / (we('l08', 1) - g['a'])); hop = abs(math.sin(T * 12)) * .15 if we('l08', 1) < T < g['m'] else 0; done = asm > .93; p = dict(x=CXW - .1, y=2.35, z=.7, k=1.12, jump=hop, talk=talk('hassouba', T) * .2, blink=blink(T, .9), ang=-.6, o=.25, look=(.4, -.1), L=[-1.2, -.5, .5], R=[1.45, .1 + math.sin(T * 9) * .06, .9], lean=math.sin(T * 6) * 2); thing(TG, p); show(TG.whole, done); show(TG.fg, done)
    if vis['G']:
        for sd, o, h, HD, cu in TG.arms: o.hide_render = cu.hide_render = not done; [setattr(q, 'hide_render', not done or k != 'open') for k, q in HD.items()]
        for i, (o, r) in enumerate(TG.sh_): o.hide_render = done; a = i * 2.399; q = [math.cos(a) * .55, -1 + i * .2, math.sin(a) * .4]; put(o, mix([(r[0] - .5) * 3.6, -1.6 + r[1] * .5, (r[2]) * 1.2], q, asm), (r[3] * 6 * (1 - asm), r[4] * 6 * (1 - asm) + a * asm, r[5] * 6 * (1 - asm)), .9, not done)
    show(LL.g, bool(vis['L'])); show(SK.g, bool(vis['S'])); show(TG.g, bool(vis['G']));
    if not vis['C']: show(CL.g, False); show(CL.hand, False); show(CL.bolt, False)
    for j in range(8): show(WL.coins[j], False); show(WL.fbills[j], False)
    for gi in range(3):
        u = (T - GR[gi]['m']) / .55
        if 0 <= u <= 1:
            for j in range(6): a = math.pi / 2 - (j - 2.5) * .4; pos = (SXW + math.cos(a) * 2 * u, STY + math.sin(a) * 3 * u - 5.2 * u * u, .8 + .5 * u); o = (WL.fbills if j % 2 else WL.coins)[j]; put(o, pos, (u * 7, u * 5 * (j - 2), u * 6), 1 - .5 * u)
def pile(T):
    v = c01((T - RAIN - .34) / (RN * .035))
    for g in GR:
        if T >= g['m']: v = g['v1']
    n = math.ceil(v * 8 - .01); [show(o, i < n) for i, o in enumerate(WL.pile)]
    for i, o in enumerate(WL.rain): u = (T - RAIN - i * .035) / .42; show(o, 0 < u < 1); (0 < u < 1) and put(o, (SXW + lerp((rnd(i) - .5) * 7.4, (rnd(i + 3) - .5) * .4, Ez['io'](u)), lerp(7.4, 2.8 + min(12, i * .5) * .16, u * u), .9), (u * 5, u * 3, u * 5 * (1 if i % 2 else -1)))
def drops(D, T, x, y, z, on):
    for i, o in enumerate(D): q = (T * 1.3 + (0, .5, .33, .83)[i]) % 1; s = 1 if i % 2 else -1; show(o, on); on and put(o, (x + s * (1.12 + .55 * q), y + .35 * q - 1.7 * q * q, z + .5), k=1.15 - q * .6)
# ================= camera, light =================
AFF = None
def camera(T):
    global AFF
    s = shot(T); AFF = None; q = cuAt(T) if s == 'wall' else None; f = 26; wob = lambda a: (math.sin(T * .7) * a, math.cos(T * .53) * a)
    if s == 'J': a, d0, d1 = (0, 23.6, 22.8) if T < M1 else (LOOP, 23.6, 23.6) if T >= LOOP else (NX0, 19.6, 18.4) if isNX(T) else (J2, 20.6, 19.6) if T < IN else (JQ, 21, 18.2) if T < m2A else (J4, 22.4, 21.6) if T < GUILT else (J6, 21.6, 20.2); u = c01((T - a) / 1.8); x = lerp(-.9, -.4, Ez['io'](T / 1.1)) if T < M1 else -.9 if T >= LOOP else lerp(1.6, .8, u) if J2 <= T < IN else lerp(-1.8, -.8, u) if JQ <= T < m2A else -.6; ty = 1.5 if T < M1 or T >= LOOP else 1.18; c = (x, ty + .8, lerp(d0, d1, u)), (.12, ty, 0)
    elif s == 'M':
        if T < H1: u = (T - M1) / 3; c = (MX - lerp(6.6, 5.6, Ez['io'](u)), 1.6, DZ + 18.6 - (T - M1) * .3), (MX - .1, .45, DZ)
        else: d = kf(T, [(GUILT, 21), (CAGE, 20.4, 'lin'), (CAGE + .08, 18.6, 'out'), (RULE, 17.8, 'lin')]); c = (MX - 1.6, 1.4, DZ + d), (MX, .3, DZ)
    elif s == 'H': c = (HX - .8 + (T - H1) * .5, .5, DZ + kf(T, [(H1, 19), (H1 + .15, 16.4, 'out'), (W1, 16, 'lin')])), (HX + .5, .1, DZ)
    elif s == 'W': c = (lerp(-2.2, .6, Ez['io']((T - W1) / 2.1)), 4.6, 36 - (T - W1) * .8), (0, 1.0, 0)
    elif s == 'S': d = kf(T, [(SINK, 28.4), (MOM, 27.2, 'lin'), (MOM + .12, 28.6, 'out')]); c = (.8 + math.sin(T * .5) * .3, .9, d), (0, -.3, 0)
    else:
        f = 28.6; z = 1.05
        for g in GR: z *= 1 + pulse(T, g['m'], .3) * .03
        tgt = {'M': (PX(4826), 0), 'H': (PX(4200), -1.6), 'C': (CXW + .4, -2.4), 'T': (CXW + .35, -2.6), 'S': (CXW + .25, 2.2)}
        if q or m2A <= T < WIDE:
            k = q[2] if q else 'M'; a, b = (q[0], q[1]) if q else (m2A, WIDE); u = (T - a) / (b - a); tx, ox = tgt[k]; h = 1920 / (2 + .14 * u) * U * dict(C=1, M=.92, H=.88, T=.84, S=.84)[k]; f = 26; d = h / 2 / math.tan(math.radians(13)); c = (tx + ox + u * .3, 3.4, d), (tx, dict(C=2.4, M=2.7, H=2.75, T=2.6, S=2.3)[k], 0)
        else:
            if WIDE <= T < J4: z *= 1 + pulse(T, TOTAL + .02) * .035
            elif T >= RULE: z = lerp(1.04, 1.07, c01((T - RULE) / 3.5))
            c = (0, CY, BD * 1.05 / z), (0, CY, 0)
    sx = sy = 0
    for t0, a in [(G0, .10), (H1 + .05, .08), (GR[3]['m'], .06), (OFF, .1), (TOTAL, .1), (G1, .09), (G2, .09), (CAGE + .02, .15), (G3, .1), (MOM + .1, .07), (FALL + .5, .1)]:
        if t0 < T < t0 + .35: k = a * (1 - (T - t0) / .35); sx += math.sin(T * 45) * k + math.sin(T * 76 + 1) * k * .5; sy += math.cos(T * 58) * k * .6
    w = wob(.04); sx += w[0]; sy += w[1]; e = [c[0][0] + sx, c[0][1] + sy, c[0][2]]; q_ = [c[1][0] + sx, c[1][1] + sy, c[1][2]]; cam.fov(f); cam.look(e, q_); D = cam.c.dof; D.use_dof = s in 'JMHS' or bool(q); D.focus_distance = math.dist(e, q_) - (1.0 if s != 'J' else -.1); D.aperture_fstop = .12 if s in 'MH' else .15
    if s == 'wall' and c[0][0] == 0 and not q: F = 960 / math.tan(math.radians(f / 2)); d = e[2] - BZ; k = F / d * U * BK; AFF = [k, 540 + F / d * (0 - e[0]), 960 - F / d * (CY - e[1])]  # v9 board px -> screen: x = k*(px-4500)+AFF1, y = k*(px-1090)+AFF2
    dist = e[2] - q_[2]; return s, q, e, q_, f
def aim(o, loc, tg, pw, size): o.data.energy = pw; o.data.size = size; a = Vector((loc[0], -loc[2], loc[1])); b = Vector((tg[0], -tg[2], tg[1])); o.location = a; o.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler()
def light(T, s, q, e, tg):
    k = 1.; w = s == 'W' or s == 'wall' and AFF is not None; r = 2.1 if w else 1.15 if s != 'S' else 1.3; off = 1; x, y, z = tg; z += 1.5 if s == 'wall' and w else 0
    if OFF < T < OFF + .62: d = T - OFF; off = .05 if d < .08 or .16 < d < .5 else .75
    aim(key, (x - 5 * r, y + 6.5 * r, z + 8 * r), (x, y + .5, z), 1950 * r * r * off * (.52 if s == 'S' else 1), 4 * r); aim(fil, (x + 7 * r, y + 2.5 * r, z + 6.5 * r), (x, y, z), 300 * r * r * max(off, .12), 5 * r); aim(rim, (x + 3.5 * r, y + 7 * r, z - 2.2), (x, y + 1, z + .5), 1150 * r * r * off, 3 * r); bgk.default_value = .46 * max(off, .1)
def set_frame(T):
    NOW[0] = T; FACES.clear(); s, q, e, tg, f = camera(T); light(T, s, q, e, tg); room = s in 'JMHW'; wall = s == 'wall'; show(RM.g, room); show(WL.g, wall); show(KT.g, s == 'S')
    if room:
        [show(o, False) for o in (LL.g, SK.g, CL.g, TG.g, CL.hand, CL.bolt)]; jv = s in 'JW' or s == 'M'
        if jv: judge_at(T, dict(x=0, y=1.32, z=-.9))
        else: show(J.g, False)
        if s in 'MW': mz_room(T); show(P['mplate'], False); show(P['sponge'], False)
        else: show(M.g, False)
        if s in 'HW': hs_room(T)
        else: show(H.g, False)
        show(RM.docks, s != 'J'); show(RM.burst, s == 'H'); RM.burst.rotation_euler = (0, 0, math.floor(T * 14) * .11)
        for i, h in enumerate(RM.heads): h.location.y = FY + .8 + (i % 2) * .2 + math.sin(T * 3 + i) * .03 + sum(pulse(T, g + rnd(i) * .12, .4) * .4 for g in (ws('h1', 3), CAGE + .05))
        cg = s == 'M' and T >= GUILT; show(RM.cage, cg and T > CAGE - .2)
        if cg: RM.cage.location = (MX, FY - .3 + kf(T, [(CAGE - .16, 9), (CAGE, 0, 'in'), (CAGE + .07, .28, 'out'), (CAGE + .14, 0, 'in')]), DZ + .1)
        g0, c0, of = ws('m1', 0) - .05, ws('m1', 1) + .1, ws('m1', 3) - .28; pop = lambda a, b: 0 if T < a or T > b + .15 else Ez['back']((T - a) / .25) * (1 - Ez['in']((T - b) / .15)); y = .75 + math.sin(T * 5) * .06; put(RM.gold, (MX - 1.8, y, DZ + .8), (.15, math.sin(T * 3) * .5, 0), .82 * pop(g0, c0), s == 'M'); put(RM.cup, (MX - 1.85, y, DZ + .8), (.25, math.sin(T * 2) * .4, 0), .85 * pop(c0 + .1, of), s == 'M'); drops(RM.drops, T, MX, 1.25, DZ, s == 'M' and (T < H1 or T > CAGE))
        for i, o in enumerate(RM.sparks): u = min(((T - h) / .3 for h in HITS if T >= h), default=9); a = math.pi * (i + .5) / 7; r = .7 + .7 * Ez['out'](u); show(o, 0 < u < 1 and s != 'M'); 0 < u < 1 and put(o, (1.15 + math.cos(a) * r, .95 + math.sin(a) * r * .8, 1.0), (0, 0, a - math.pi / 2), 1 - u * .7)
    elif wall:
        show(J.g, False); only = m2A <= T < WIDE; k = q[2] if q else ''
        if not q or k == 'M': mz_wall(T); [show(P[n], False) for n in ('mfan', 'mplate', 'sponge')]
        else: show(M.g, False)
        if (not q or k == 'H') and not only: hs_wall(T)
        else: show(H.g, False)
        show(WL.stool, T < RULE); pile(T); show(WL.dock, T < JQ and k != 'H'); show(WL.cage, T >= RULE); drops(WL.drops, T, PX(4836), 5.55, 0, (only or k == 'M') and T > GR[0]['m'])
        if T < JQ: cost_cast(T)
        else: [show(o, False) for o in (LL.g, SK.g, CL.g, TG.g, CL.hand, CL.bolt, *WL.coins, *WL.fbills)]
        if T >= RULE:
            st = T * 9; p = dict(x=PX(4395), y=3.35, z=.4, k=.92, jump=abs(math.sin(st)) * .28, tilt=math.sin(st) * 5, face=X('happy', o=.45), blink=0, L=[-1.4, .8, .7], R=[1.35, .9 + math.sin(st) * .1, .7], hL='fist', hR='fist', turn=.12); human(LL, p); put(P['keys'], (-1.4, .7, 1.05), (0, 0, math.sin(T * 18) * .5)); put(P['lfan'], (1.35, p['R'][1] + .1, .95), k=.95)
            p = dict(x=PX(4612), y=1.4, z=1.7, k=.88, jump=abs(math.cos(st)) * .32, o=.75, ang=-.3, look=(.2, 0), L=[-1.5, .7, .5], R=[1.45, .75 + math.sin(st) * .15, .6], hR='fist', lean=math.sin(st) * 5); thing(SK, p); put(P['sfan'], (1.45, p['R'][1] + .1, .85), k=.9)
    else:
        [show(o, False) for o in (H.g, LL.g, SK.g, CL.g, TG.g, CL.hand, CL.bolt)]; mz_sink(T); show(P['mfan'], False)
        if T > MOM - .05:
            dn = kf(T, [(MOM, 0), (FALL - .05, 0), (FALL + .04, 1, 'in')]); p = dict(x=kf(T, [(MOM - .05, -6.5), (MOM + .16, -2.65, 'back')]), y=-.15, z=-.75, k=.95, talk=talk('mother', T), face=X('worried', bt=0, ang=1, s=-.6, o=.4), look=(.8, 0), turn=.35, ry=.25, tilt=5 + math.sin(T * 30) * 1.5, L=[-1.2, -1, .6], R=[1.3, lerp(.75, -.75, dn), .8], hL='fist', hR='fist'); human(J, p); show(P['jplate'], False); put(P['gavel'], (1.3, p['R'][1] + .1, 1.02), (0, 0, -math.radians(lerp(-12, 74, dn))))
        else: show(J.g, False)
        for i, (o, r) in enumerate(KT.bub): u = (T * .32 + i / 13) % 1; sd = 1 if i % 2 else -1; put(o, v=not (T > MOM and sd < 0), loc=(sd * (1.7 + r[0] * .9) + math.sin(u * 9 + i) * .2, -1.4 + u * 4.8, 1.2 + r[1] * .8), k=max(.03, min(1, u * 8, (1 - u) * 8)))
        for i, o in enumerate(KT.tower):
            wob = math.sin(T * 3.2 + i * .12) * i * .014; u = max(0, T - FALL - (14 - i) * .012); x, y, z, r = 2.75 + wob + math.sin(i * 2.7) * .06, -1.68 + i * .2, 1.45, -wob * .3
            if u > 0: x += (.5 + i * .13) * u * (1.1 if i % 3 else -.8); y += 2.3 * u - 17 * u * u; z += u * (1.2 + (i % 4) * .7); r -= u * 4.5 * (1 if i % 2 else -1)
            put(o, (x, y, z), (u * 5 * (1 if i % 2 else -1) * (u > 0), 0, r))
def meta(T, f):
    import bpy_extras; set_frame(T); bpy.context.view_layer.update(); pr = lambda x, y, z: (lambda v: (v.x * 1080, (1 - v.y) * 1920))(bpy_extras.object_utils.world_to_camera_view(sc, cam.o, Vector((x, -z, y)))); K = []
    for x, y, z, k, h in FACES: a, b = pr(x - .72 * k, y + .55 * k, z), pr(x + .72 * k, y - .95 * k, z); K.append(dict(n='face', x0=a[0], y0=a[1], x1=b[0], y1=b[1]))
    for n, h in (('sack face', SK), ('cloud face', CL), ('glass face', TG)): # things with faces count too
        ms = [o for o in h.fg.children_recursive if o.type == 'MESH' and not o.hide_render]
        if ms:
            v = [bpy_extras.object_utils.world_to_camera_view(sc, cam.o, o.matrix_world @ Vector(c)) for o in ms for c in o.bound_box]; x0, x1, y0, y1 = min(q.x for q in v) * 1080, max(q.x for q in v) * 1080, (1 - max(q.y for q in v)) * 1920, (1 - min(q.y for q in v)) * 1920
            if x1 > 0 and x0 < 1080 and min(q.z for q in v) > 0 and x1 - x0 > 30: K.append(dict(n=n, x0=x0, y0=y0, x1=x1, y1=y1))
    if shot(T) in 'JW': a, b = pr(-1.75, .37, 1.1), pr(1.75, -.29, 1.1); K.append(dict(n='name plate', x0=a[0], y0=a[1], x1=b[0], y1=b[1]))
    return dict(aff=AFF, keep=K, shot=shot(T))
if __name__ == '__main__':
    import time; n = math.ceil(END * 30)
    if META: json.dump([meta(f / 30, f) for f in range(n)], open(B + '/meta.json', 'w')); print('meta', n)
    elif '--times' in sys.argv:
        for i, T in enumerate(map(float, arg('--times').split(','))): t0 = time.time(); set_frame(T); render(f'{B}/qa/t{T:06.2f}.png'); print(T, round(time.time() - t0, 1), flush=True)
    else:
        a, b = map(int, arg('--range', f'0-{n-1}').split('-')); st = int(arg('--step', 1)); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 96
        for f in range(a, b + 1, st):
            o = f'{B}/r/f{f:05d}.jpg'
            if not os.path.exists(o): set_frame(f / 30); render(o); os.system('') ; print(f, flush=True)
