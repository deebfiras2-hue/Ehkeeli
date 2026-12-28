"""Episode 1 «מי עשה לך את זה?». ep1.py BUILD --times a,b | --range a-b [--step n] [--threads n] [--w 720 --spp 5]   (BUILD/env.json = voice loudness per frame, made by sound.py)"""
import sys; sys.argv_ = sys.argv; from cast import *; from flat import *; from lines import *
B = sys.argv[1]; arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
WD = int(arg('--w', 720)); reset(); sc = setup(WD, WD * 16 // 9, int(arg('--spp', 5)), '#e8eef2', .5, int(arg('--threads', 0))); sc.view_settings.view_transform = 'Standard'; sc.cycles.max_bounces = 2; sc.cycles.diffuse_bounces = sc.cycles.glossy_bounces = 1; sc.cycles.transparent_max_bounces = 24; sc.cycles.seed = 3; sc.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; sc.cycles.filter_width = 1.1; cam = Cam(50); R0 = Flat(); Z, H, R = zion(), dor(), ruti(); ENV = json.load(open(B + '/env.json'))
for m in bpy.data.materials: m.cycles.emission_sampling = 'NONE'
top = area((0, 2.7, 2.2), (0, 0, 1.6), 1.6, 52, '#fff1d8'); win = area((-2.1, 1.7, 1.9), (0, 1.1, 1), 1.1, 34, '#dcecff'); fil = area((.5, 1.7, 4.6), (0, 1.2, 0), 2, 34, '#fff'); key = area((0, 1.8, .2), (0, 1.5, 1), .5, 5, '#fff3e0')
def at(o, p, q): p = Vector((p[0], -p[2], p[1])); q = Vector((q[0], -q[2], q[1])); o.location = p; o.rotation_euler = (q - p).to_track_quat('-Z', 'Y').to_euler()
c01 = lambda x: min(1., max(0., x)); ez = lambda u: u * u * (3 - 2 * u)
def kf(t, K):
    if t <= K[0][0]: return K[0][1]
    for a, b in zip(K, K[1:]):
        if t < b[0]:
            u = (t - a[0]) / (b[0] - a[0]); u = u * u if len(b) > 2 and b[2] == 'in' else 1 - (1 - u) ** 3 if len(b) > 2 and b[2] == 'out' else ez(u); return np.asarray(a[1], float) * (1 - u) + np.asarray(b[1], float) * u if np.ndim(a[1]) else a[1] * (1 - u) + b[1] * u
    return K[-1][1]
def say(who, T): f = int(T * 30); e = ENV.get(who, []); return e[f] if f < len(e) else 0
def blink(T, s): u = (T + s * 1.7) % (2.9 + s); return max(0, 1 - abs(u - .08) / .07) if u < .16 else 0
def ang(a): return {'eyebrows-left-down': a, 'eyebrows-right-down': a}
def wor(a): return {'eyebrows-left-inner-up': a, 'eyebrows-right-inner-up': a, 'eyebrows-left-up': a * .4, 'eyebrows-right-up': a * .4}
def P(who, T, s, ex=(), **k):
    """base performance: breathing, weight shift, head accents on the voice, lips"""
    a = say(who, T); h = np.array(k.pop('head', (0, 0, 0)), float) + [.05 * a + .012 * math.sin(T * 1.9 + s), .025 * math.sin(T * 1.3 + s * 2) + .05 * a * math.sin(T * 5), .02 * math.sin(T * 1.1 + s) + .03 * a * math.sin(T * 6.3)]
    k['lean'] = k.get('lean', 0) + .012 * math.sin(T * 1.6 + s); k['side'] = k.get('side', 0) + .015 * math.sin(T * .9 + s); return dict(k, head=h, br=T * 2.2 + s, blink=k.get('blink', blink(T, s)), ex={**talk(a, T), **dict(ex)})
def loc(p, x, z, yaw): d = RY(-yaw) @ (np.array(p, float) - [x, 0, z]); return d
def shot(T): return next(n for n, t in reversed(SHOTS) if T >= t)
def cut(n): return dict(SHOTS)[n]
def shake(T, hits, a=.02): return sum(a * math.exp(-(T - h) * 7) * math.sin((T - h) * 70) for h in hits if T >= h)
def puffs(T, src, k=1.):
    """dust billboards after each hit: src [(t0, (x,y,z), size)]"""
    n = len(R0.puffs); per = max(1, n // max(1, len(src))); al = 0
    for i, (o, r) in enumerate(R0.puffs):
        t0, p, sz = src[min(i // per, len(src) - 1)] if src else (1e9, (0, 0, 0), 1); u = T - t0; on = 0 <= u < 3.2; o.hide_render = not on
        if on: g = 1 - math.exp(-u * 2.4); o.location = (p[0] + r[0] * sz * g, p[1] + r[1] * sz * .6 * g + .08 * u, p[2] + (.2 + abs(r[2]) * .8) * sz * g); o.scale = (sz * (.35 + .9 * g),) * 3; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (Matrix.Rotation(-math.pi / 2, 3, 'X') @ cam.o.rotation_euler.to_matrix()).to_quaternion() @ Quaternion((0, 0, 1), r[3] * 3); al = max(al, math.exp(-u * 1.1))
    R0.fade.inputs[1].default_value = al * .75 * k
def chips(T, hits, p):
    for i, (o, r) in enumerate(R0.chips):
        t0 = hits[i % len(hits)] if hits else 1e9; u = T - t0; on = 0 <= u < 1.4; o.hide_render = not on
        if on: y = max(.02, p[1] + r[1] * .25 + (1.2 + r[1] * 1.2) * u - 4.9 * u * u); w = min(u, .7); o.location = (p[0] + r[0] * (.25 + 1.1 * w), y, p[2] + (.4 + abs(r[2]) * 1.7) * w); o.rotation_euler = tuple(r[2:5] * 9 * w)
def water(T, a, b, src, dst, spread=.05):
    """pressure jet from src to dst, then splash"""
    s, d = np.array(src, float), np.array(dst, float)
    for i, (o, r) in enumerate(R0.wat):
        on = a <= T < b
        if on:
            if i < 90: u = (i / 90 + T * 4.3 + r[0] * .02) % 1; on = u < (T - a) * 5; p = s + (d - s) * u + np.array([r[1], r[2], r[3]]) * spread * (.2 + 1.3 * u * u) + [0, .16 * u * (1 - u), 0]; o.location = p; dv = Vector((d - s).tolist()); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = dv.to_track_quat('Z', 'Y'); o.scale = (.004 + .004 * abs(r[2]) + .003 * u,) * 2 + (.05 + .05 * abs(r[1]),)
            else: u = (T * 2.6 + r[0]) % 1; on = T - a > .22; o.location = d + np.array([r[1] * .55 * u, .28 * u * (1 + r[2]) - 1.1 * u * u, (.1 + .35 * abs(r[3])) * u]); o.scale = (.005 + .004 * abs(r[1]),) * 3
        o.hide_render = not on
SW = [cut('sledge') + x for x in (.55, 1.75)] + [cut('wall') + x for x in (.35, 1.05, 1.75)] + [cut('fall') + .5]
def sledge(T, hits, x=-.05, z=.98):
    """Zion faces the wall and swings: tool pose first, hands follow"""
    n = next((h for h in hits if h + .28 > T), None); prev = max([h for h in hits if h <= T], default=None); hit = np.array([-.18, 1.45, .06])
    if n is None: th = .15
    elif T > n: th = lerp(1.0, .75, ez(c01((T - n) / .28)))
    else: st = n - .95 if prev is None else max(prev + .28, n - .95); th = kf(T, [(st, .75 if prev is not None else .1), (n - .2, -.75), (n, 1.0, 'in')])
    a = th * 1.25; g = np.array([x + .1, 1.18 + .1 * math.sin(max(0, -th) * 2), z - .38 - .04 * th]); d = np.array([-.22, math.cos(a), -math.sin(a)]); return g, nrm(d), th
def tool(o, g, d): vis(o, True); aim(o, g, d)
def two(g, d, x, z, yaw, a=.05, b=.42): return loc(g + d * a, x, z, yaw), loc(g + d * b, x, z, yaw)
def frame_(T):
    s = shot(T); t = T - cut(s); hid = lambda *o: [vis(q, False) for q in o]; hid(R0.wr, R0.sl, R0.tb, R0.tor, R0.ph); R0.drop.hide_render = True; key.hide_render = True; vis(R0.g, s != 'new'); vis(R0.g2, s == 'new'); [q.show(False) for q in (Z, H, R)]
    [setattr(o.__class__, 'x', 0) if 0 else setattr(o, 'hide_render', True) for o, _ in R0.puffs + R0.wat + R0.chips]; late = T >= cut('later'); done = T >= cut('ugly')
    dmg = 1 if done else kf(T, [(SW[0], 0), (SW[0] + .01, .28), (SW[1], .28), (SW[1] + .01, .45), (SW[2], .45), (SW[2] + .01, .58), (SW[3], .58), (SW[3] + .01, .72), (SW[4], .72), (SW[4] + .01, .85), (SW[5], .85), (SW[5] + .01, .95)]); tapon = T < POP
    if s != 'new': R0.state(dmg, T >= cut('read'), tapon, late)
    top.data.energy = 52; win.data.energy = 34; fil.data.energy = 27; sh = 0; E = Q = None; F = 50
    if not done and s in ('sledge', 'wall', 'fall'):
        for i, (o, p, d, r) in enumerate(R0.tiles): # tiles that just broke off keep falling
            for h, lv in zip(SW, (.28, .45, .58, .72, .85, .95)):
                pr = {.28: 0, .45: .28, .58: .45, .72: .58, .85: .72, .95: .85}[lv]
                if pr <= d < lv and 0 <= T - h < .7: u = T - h; o.hide_render = False; o.location = (p[0] + r[0] * .4 * u, p[1] - 4.9 * u * u + .3 * u, .03 + (.3 + abs(r[1])) * u); o.rotation_euler = tuple(r * 7 * u)
    def zi(yaw, x, z, ex=(), **k): Z.show(True); Z.pose(P('z', T, .3, ex, x=x, z=z, yaw=yaw, **k))
    def do(yaw, x, z, ex=(), **k): H.show(True); H.pose(P('d', T, 1.1, ex, x=x, z=z, yaw=yaw, **k))
    def ru(yaw, x, z, ex=(), **k): R.show(True); R.pose(P('r', T, 2.2, ex, x=x, z=z, yaw=yaw, **k))
    fold = dict(L=(-.10, 1.02, .24), R=(.12, 1.06, .22), poleL=(.6, -.6, .1), poleR=(-.6, -.6, .1), curlL=.6, curlR=.6); hips = dict(L=(.30, .98, .02), R=(-.30, .98, .02), poleL=(1, 0, -.35), poleR=(-1, 0, -.35), curlL=.9, curlR=.9)
    if s in ('hook', 'new'):
        n = s == 'new'; u = t / (SHOTLEN['new'] if n else SHOTLEN['hook']); sp = SP['z9'] if n else SP['z1']; key.hide_render = False; key.data.energy = 7; at(key, (.5, 1.9, .1), (-.2, 1.5, 1)); x = -.2
        hd = kf(T, [(sp[0] - .3, (.16, 0, 0)), (sp[0] + .15, (.10, .12, .06)), (sp[0] + .5, (.12, -.12, -.05)), (sp[0] + .85, (.06, 0, 0)), (sp[1], (0, .02, .04))]); lk = kf(T, [(sp[0] + .6, (0, -.7)), (sp[0] + .95, (.05, .15))])
        zi(math.pi, x, 1.0, wor(.55) | {'mouth-depression': .35}, lean=.26, head=hd, look=tuple(lk), L=(.2, 1.0, .35), R=(-.22, 1.0, .35)); E = (-.24 + .02 * u, 1.36, .16 + .05 * u); Q = (-.2, 1.50, .9); F = 50
    elif s == 'drip':
        R0.drop.hide_render = False; u = (t - .15) % .95; y0 = 1.236; gr = c01(u / .55); f = max(0, u - .55); y = y0 - 4.9 * f * f - .012 * gr; R0.drop.location = (-.2, max(y, .95), .265); R0.drop.scale = (gr,) * 3 if y > .95 else (2.2, .25, 2.2); E = (.12, 1.27, .72); Q = (-.19, 1.17, .16); F = 34
    elif s in ('who', 'five'):
        w = s == 'who'; ap = ez(c01((T - SP['z2'][0]) / .5)) if not w else 0
        if w:
            zi(math.pi - .35, -.25, 1.05, (), lean=.08, head=(.05, kf(T, [(SP['r1'][0], -.1), (SP['r1'][0] + .5, -.75)]), 0), **hips); do(1.0, -.86, 1.5, wor(.2), head=(.05, .25, 0), R=(-.27, .74, .06), curlR=1.2); vis(R0.tb, True); q = H.hand['r'][0]; R0.tb.location = (q[0], q[1] - .30, q[2]); R0.tb.rotation_euler = (0, 1.0, 0); a = ez(c01((T - SP['r1'][0]) / .3)) * (1 - ez(c01((T - SP['r1'][1]) / .4)))
            ru(-1.1, .60, 1.4, wor(.6), head=(0, .1, 0), L=lerp(np.array((.12, 1.0, .24)), np.array((.05, 1.22, .42)), a), R=(-.12, .98, .22), pointL=1, curlL=.9); E = (.0, 1.5, 4.75 - .12 * t); Q = (-.1, 1.2, .6); F = 55
        else:
            zi(.35, -.2, 1.0, ang(.25) | {'mouth-corner-puller': .5 * ap}, head=(-.06 * ap, .06, .05), L=(.30, .98, .02), poleL=(1, 0, -.35), curlL=.9, R=kf(T, [(cut(s), (-.26, 1.0, .25)), (SP['z2'][0] + .1, (-.24, 1.34, .34))]), poleR=(-.7, -.7, -.1), curlR=1.25, hRo=((0, 1, .25), (0, -.25, 1))); q = Z.hand['r'][0]; tool(R0.wr, q - np.array([0, .02, 0]), (.12, 1, .1)); E = (.3, 1.52, 2.25 - .06 * t); Q = (-.2, 1.44, 1.0); F = 41
    elif s in ('wrench', 'jet'):
        x, z, yaw = -.2, .86, math.pi
        if s == 'wrench':
            a = kf(T, [(cut(s), 0), (cut(s) + .35, .5), (cut(s) + .5, .1), (cut(s) + .9, .65), (cut(s) + 1.05, .2), (POP, .9, 'in'), (POP + .25, 1.8, 'out')]); q0 = np.array([-.11, 1.28, .05]); d = np.array([math.sin(a) * .8 + .1, math.cos(a) * .3 - .5, .9]); b = nrm(d); g = q0 + b * .27; tp = T >= POP; u = T - POP
            zi(yaw, x, z, ang(.6), lean=.22, head=(.2, 0, 0), R=loc(g, x, z, yaw), L=loc((-.36, 1.2, .16), x, z, yaw), curlR=1.3, curlL=.8, hRo=((0, .2, 1), (0, -1, .2))); q = Z.hand['r'][0]; dr = nrm(q0 - q); tool(R0.wr, q0 - dr * .27, dr)
            if tp: vis(R0.tap, True); vis(R0.pipe, True); R0.tap.location = (-.2 + .5 * u, 1.28 + 1.2 * u - 4.9 * u * u, .1 + 1.1 * u); R0.tap.rotation_euler = (5 * u, 3 * u, 6 * u); water(T, POP, 1e9, (-.24, 1.28, .03), (-.75, 1.45, 1.35)); sh = shake(T, [POP], .02)
            else: R0.tap.location = (-.2, 1.28, 0); R0.tap.rotation_euler = (0, 0, .05 * math.sin(a * 9))
            E = (.42, 1.5, .72); Q = (-.18, 1.27, .1); F = 46
        else:
            k = ez(c01(t / .25)); off = cut('see') - .35; wet = c01((off - T) / .15); do(2.6, -.75, 1.4, {'eye-left-closure': 1 * wet, 'eye-right-closure': 1 * wet, 'mouth-compression': .8, 'mouth-depression': .5 * (1 - wet)} | wor(.4), head=(-.12 * k + .03 * math.sin(T * 31) * wet, 0, .03 * math.sin(T * 23) * wet), lean=-.06 * k, blink=blink(T, .4) if wet < .1 else 0, R=(-.27, .74, .06), curlR=1.2); h = H.headp
            water(T, cut(s) - .5, off, (-.24, 1.28, .03), (h[0] + .03, h[1] - .03, h[2] - .12), .03); vis(R0.tb, True); q = H.hand['r'][0]; R0.tb.location = (q[0], q[1] - .30, q[2]); R0.tb.rotation_euler = (0, 2.6, 0); E = (.05, 1.56, .42); Q = (-.72, 1.55, 1.4); F = 44; key.hide_render = False; key.data.energy = 5; at(key, (.2, 1.9, .3), (-.75, 1.5, 1.4))
    elif s == 'see':
        k = ez(c01(t / .4)); zi(.45, -.25, 1.05, ang(.35) | {'mouth-elevation': .5}, head=(-.02, .15 + .1 * math.sin(T * 5) * c01((T - SP['z3'][0]) * 2), .06), R=lerp(np.array((-.3, 1.0, .3)), np.array((-.24, 1.22, .32)), k), poleR=(-.7, -.7, -.1), curlR=1.2, L=(.30, .98, .02), poleL=(1, 0, -.35), curlL=.9); q = Z.hand['r'][0]; vis(R0.tap, True); R0.tap.location = q + np.array([.02, .03, .03]); R0.tap.rotation_euler = (.4, .5, .5 + .1 * math.sin(T * 5)); do(.6, -.92, 1.0, {'mouth-compression': .6} | wor(.5), head=(.12, .2, 0), look=(.6, 0)); E = (.42, 1.5, 2.45 - .05 * t); Q = (-.36, 1.42, 1.0); F = 44
    elif s in ('sledge', 'fall'):
        hs = SW[:2] if s == 'sledge' else SW[5:]; x, z = -.05, .98; g, d, th = sledge(T, hs, x, z); r, l = two(g, d, x, z, math.pi); zi(math.pi, x, z, ang(1) | {'mouth-retraction': .7}, R=l, L=r, curlL=1.4, curlR=1.4, lean=.12 + .16 * th, twist=-.25 * th, head=(.05, 0, 0), y=.03 + .04 * max(0, th), footL=(.05, 0, -.18), footR=(-.05, 0, .16)); tool(R0.sl, g, d); sh = shake(T, hs, .03)
        chips(T, hs, (-.18, 1.45, .05)); puffs(T, [(h, (-.18, 1.4, .1), .55 if s == 'sledge' else 1.0) for h in hs])
        if s == 'sledge': do(1.9, -.98, 1.5, wor(.7), head=(.05, 0, 0), shrug=.5 * max(math.exp(-(T - h) * 3) if T >= h else 0 for h in hs)); E = (1.35, 1.62, 2.5); Q = (-.2, 1.25, .62); F = 47
        else:
            h = SW[5]; u = max(0, T - h - .18); c = R0.cabs[2]; vis(c, True); a = min(1.5, 4.2 * u * u); y = 1.98 - .5 * 9.8 * max(0, u - .28) ** 2; c.location = (1.0, max(.32, y), .17 + .5 * min(u, .8)); c.rotation_euler = (a, 0, .25 * min(1, u * 2)); sh += shake(T, [h + .85], .04)
            for i, (o, r) in enumerate(zip(R0.plates, R0.pv)):
                w = u - .15 - i * .03
                if w > 0: vis(o, w < .8); o.location = (1.0 + r[0] * .22 + r[1] * .4 * w, max(.03, 1.9 + .8 * w - 4.9 * w * w), .4 + (.5 + abs(r[2])) * w); o.rotation_euler = tuple(r[3:] * 8 * w)
            ju = math.exp(-max(0, T - h - .85) * 3) if T > h + .85 else 0; ru(-.8, .82 + .08 * c01(u), 1.75, wor(1) | {'mouth-open': .5 * c01(u * 2), 'eye-left-opened-up': .8, 'eye-right-opened-up': .8}, head=(0, -.3, 0), up=.06 * ju, L=lerp(np.array((.16, 1.0, .25)), np.array((.13, 1.42, .16)), c01(u * 3)), poleL=(.35, -1, .1), poleR=(-.35, -1, .1), R=lerp(np.array((-.12, 1.0, .25)), np.array((-.12, 1.40, .16)), c01(u * 3))); E = (.2, 1.6, 4.8); Q = (.13, 1.2, .5); F = 57
    elif s == 'wall':
        hs = SW[2:5]; x, z = -.05, .98; g, d, th = sledge(T, hs, x, z); tool(R0.sl, g, d); r, l = two(g, d, x, z, math.pi); zi(math.pi, x, z, ang(1), R=l, L=r, curlL=1.4, curlR=1.4, lean=.12 + .16 * th, twist=-.25 * th, y=.03); chips(T, hs, (-.18, 1.45, .05)); puffs(T, [(h, (-.18, 1.35, .0), .34) for h in hs], .5); sh = shake(T, hs, .03); E = (-.95, 1.75, .85); Q = (-.12, 1.4, .1); F = 48
    elif s == 'ugly':
        puffs(T, [(cut(s) - .9, (.2, 1.0, 1.0), 1.2)], .5); ru(-.25, .35, 2.2, wor(1), head=(.02, kf(T, [(cut(s), -.5), (cut(s) + .9, .15), (SP['r2'][0] + .2, -.25)]), .03), L=(.13, 1.0, .25), R=kf(T, [(SP['r2'][0] - .1, (-.12, .98, .25)), (SP['r2'][0] + .35, (-.34, 1.12, .3))]), look=(-.3, 0)); E = (.05, 1.5, 3.35); Q = (.34, 1.36, 2.2); F = 44
    elif s == 'before':
        a, b = SP['z4']; g = np.array([-.42, 1.18, 1.32]); zi(.3, -.3, 1.1, ang(.2) | {'mouth-corner-puller': .35 * c01((T - b + .8) * 2)}, head=(-.04, .1, .04), R=(-.24, 1.22, .22), poleR=(-.8, -.6, -.2), curlR=1.4, L=kf(T, [(a, (.28, .85, .1)), (a + .5, (.36, 1.22, .36)), (a + 1.5, (.33, 1.12, .36)), (a + 1.9, (.4, 1.3, .34)), (b, (.32, 1.0, .25))]), poleL=(.8, -.6, -.2), curlL=.25, hLo=((.35, .75, .5), (-.2, .2, 1))); q = Z.hand['r'][0]; tool(R0.sl, q + np.array([.03, -.02, -.02]), (-.30, .93, -.3)); E = (.22, 1.53, 2.62 - .05 * t); Q = (-.24, 1.42, 1.1); F = 45
    elif s == 'found':
        a = SP['d1'][0]; do(math.pi - .15, -.15, .92, wor(1.2) | {'eyebrows-left-up': .9, 'eyebrows-right-up': .9, 'eye-left-opened-up': .7, 'eye-right-opened-up': .7}, lean=.2, head=(.06, kf(T, [(a - .1, 0), (a + .1, -.75), (a + .9, -.7), (a + 1.3, 0)]), 0), R=(-.24, 1.16, .30), curlR=1.3, poleR=(-.8, -.6, 0), L=(.3, 1.0, .3)); q = H.hand['r'][0]; dr = nrm(np.array([-.12, 1.5, 0]) - q); tool(R0.tor, q, dr); key.hide_render = False; key.data.energy = 7; at(key, (.1, 1.35, .12), (-.15, 1.55, .9)); E = (-.02 + .02 * t, 1.55, .06); Q = (-.16, 1.56, .9); F = 58
    elif s == 'read0':
        zi(1.15, -.62, 1.35, ang(.3), head=(.12, .1, 0), L=(.16, 1.12, .3), R=(-.04, 1.14, .3), curlL=.9, curlR=.9); q = Z.hand['r'][0]; vis(R0.ph, True); aim(R0.ph, (Z.hand['l'][0] + q) / 2 + [0, .05, 0], (.2, .9, -.2), (1, 0, .4)); E = (.45, 1.5, 2.0); Q = (-.58, 1.47, 1.35); F = 42
    elif s == 'read':
        u = t / SHOTLEN[s]; key.hide_render = False; key.data.energy = 9; kx = kf(T, [(cut(s), .25), (SP['d2'][0] + 1.0, -.45), (SP['d2'][0] + 1.5, 0), (SP['d2'][1], -.2)]); key.data.size = .25; at(key, (kx - .1, 1.75, 1.0), (kx - .1, 1.65, 0)); top.data.energy = 20; win.data.energy = 9; fil.data.energy = 9; E = (-.13, 1.6, 2.0 - .22 * u); Q = (-.15, 1.62, 0); F = 48
    elif s == 'quiet':
        a = cut(s); hy = kf(T, [(a + 1.2, 0), (a + 1.6, 1.0)]); do(math.pi, -.70, 1.15, wor(.5), head=(.02, kf(T, [(a + 1.1, -.1), (a + 1.6, -1.15)]), 0)); zi(math.pi, -.12, 1.2, (), head=(.02, 0, 0), R=(-.27, .82, .06)); ru(math.pi, .52, 1.25, ang(.7), head=(0, kf(T, [(a + 1.5, .1), (a + 2.0, 1.1)]), 0), **hips); vis(R0.sl, True); aim(R0.sl, (.13, .28, 1.22), (.03, 1, .1)); E = (-.08, 1.95, 4.3 - .1 * t); Q = (-.1, 1.24, .6); F = 50
    elif s == 'nice':
        a, b = SP['z6'][0], SP['z7'][0]; key.hide_render = False; key.data.energy = 5; at(key, (.3, 1.8, .15), (-.15, 1.5, 1.1)); zi(math.pi, -.15, 1.1, {'mouth-corner-puller': .45 * c01((T - a) * 2) * (1 - c01((T - b + .5) * 3)), 'mouth-depression': .5 * c01((T - b + .3) * 3)} | ang(.35 * c01((T - b + .3) * 3)), head=kf(T, [(a, (.02, 0, 0)), (a + .35, (.13, 0, 0)), (a + .8, (0, 0, 0)), (b - .55, (0, 0, 0)), (b - .1, (0, .75, .03)), (b + 1.4, (.02, .75, 0))]), look=tuple(kf(T, [(a - 1, (0, 0)), (b - .75, (0, 0)), (b - .45, (.55, 0)), (b, (.1, 0))]))); E = (-.2, 1.52, .1); Q = (-.15, 1.53, 1.1); F = 44
    elif s == 'ruti':
        key.hide_render = False; key.data.energy = 4; at(key, (-.2, 1.8, .5), (.4, 1.4, 1.3)); ru(math.pi + .55, .4, 1.3, ang(1.1) | {'eye-left-slit': .5, 'eye-right-slit': .5, 'mouth-compression': .5, 'mouth-depression': .9}, head=(.03, .05, .05), blink=blink(T - cut(s) - .25, 0), look=(.2, 0)); E = (-.05, 1.43, .38); Q = (.38, 1.43, 1.3); F = 42
    elif s == 'later':
        a = SP['r3'][0]; e = SP['z8'][1]; ru(-.3, .45, 1.52, ang(.9 * (T < e)) | wor(.6 * (T > e)), y=.42, hz=-.02, footL=(.02, 0, .34), footR=(-.02, 0, .32), lean=.06, head=kf(T, [(a, (.02, 0, -.05)), (e, (.02, 0, -.05)), (e + .5, (.12, .1, -.02))]), R=(-.115, 1.0, .10), curlR=1.0, poleR=(-1, -.5, .2), hRo=((.1, 1, -.05), (.9, 0, .2)), L=(.17, .80, .38), curlL=.3, hLo=((-.5, 0, 1), (0, -1, 0))); q = R.hand['r'][0]; hp = R.headp; vis(R0.ph, True); aim(R0.ph, (hp[0] - .098, hp[1] - .05, hp[2] + .01), (.05, 1, -.1), (1, 0, .1)); R0.drop.hide_render = False; u = T % 1.1; f = max(0, u - .5); R0.drop.location = (-.24, max(.98, 1.27 - 4.9 * f * f), .06 + .0 * f + .15 * min(1, f * 4)); E = (.2, 1.42, 4.3 - .07 * t); Q = (.2, 1.13, .8); F = 46; win.data.energy = 26; top.data.energy = 48
    if s != 'new' and not done and s != 'wrench' and s != 'see': R0.tap.location = (-.2, 1.28, 0); R0.tap.rotation_euler = (0, 0, 0)
    cam.fov(F); cam.look((E[0] + sh * .5, E[1] + sh, E[2]), (Q[0] + sh * .5, Q[1] + sh, Q[2]))
if __name__ == '__main__':
    import time; n = round(END * 30)
    if '--times' in sys.argv:
        for T in map(float, arg('--times').split(',')): t0 = time.time(); frame_(T); render(f'{B}/qa/t{T:06.2f}.png'); print(T, shot(T), round(time.time() - t0, 1), flush=True)
    else:
        a, b = map(int, arg('--range', f'0-{n - 1}').split('-')); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 96
        for f in range(a, min(b + 1, n), int(arg('--step', 1))):
            o = f'{B}/r/f{f:05d}.jpg'
            if shot(f / 30) != 'card' and not os.path.exists(o): frame_(f / 30); render(o)
