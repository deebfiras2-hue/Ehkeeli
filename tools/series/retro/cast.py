"""The cast of the Hebrew handyman series: zion() dor() ruti()"""
from human import *
C = 'macrodetails/'; U = C + 'universal-'
def mac(sex, age, musc, wt, h=None, race='caucasian'):
    m = {f'{C}{race}-{sex}-{age}': 1}
    for (a, x) in musc.items():
        for (b, y) in wt.items(): m[f'{U}{sex}-{age}-{a}muscle-{b}weight'] = x * y
    return m
def tan(r, g, b): return dict(tint=(r, g, b))
def shirt(a):
    """orange work shirt with the firm's name instead of the asset's print"""
    n = len(a); k = n / 500; f = lambda y0, y1, x0, x1: (slice(int(y0 * k), int(y1 * k)), slice(int(x0 * k), int(x1 * k)))
    for q in (f(56, 84, 98, 148), f(58, 104, 222, 312), f(74, 92, 366, 378)): a[q] = np.median(a[f(110, 150, 40, 90)].reshape(-1, 3), 0)
    a[:int(212 * k)] *= np.array([.95, .47, .12]); L = Image.open(CACHE + '/logo.png')
    for (y0, y1, x0, x1) in ((44, 112, 206, 328),): q = f(y0, y1, x0, x1); h, w = a[q].shape[:2]; l = np.asarray(L.resize((w, h), Image.LANCZOS), float); m = l[:, :, 3:] / 255; a[q] = a[q] * (1 - m) + l[:, :, :3] * m
    return a
def scalp(a):
    """grey stubble instead of the brown one"""
    n = len(a); g = a.mean(2, keepdims=True); y, x = np.mgrid[0:n, 0:n] / n; d = np.hypot((x - .84) / .20, (y - .52) / .36); m = np.clip((190 - g[..., 0]) / 70, 0, 1) * (x > .63) * np.clip((d - .52) * 5, 0, 1) * (y < .87); return a * (1 - m[..., None] * .8) + g * m[..., None] * .8 * np.array([.98, 1.0, 1.04])
def zion():
    return Human(mac('male', 'old', dict(average=.6, max=.4), dict(average=.25, max=.75)), 'old_caucasian_male', [('clothes/male_worksuit01', 256, (1.0, 1.0, 1.0), dict(low=.4)), ('clothes/shoes01', 128, (.75, .65, .5), dict(low=.3))], 1.72,
        {'stomach/stomach-pregnant-incr': .55, 'nose/nose-scale-vert-incr': .3, 'nose/nose-hump-incr': .6, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-scale-depth-incr': .4, 'head/head-fat-incr': .4, 'head/head-square': .4, 'ears/l-ear-scale-incr': .5, 'ears/r-ear-scale-incr': .5}, 768, dict(tint=(.93, .86, .79), con=1.2, sat=.88, paint=scalp), 'eyebrow008', (.5, .47, .45), 'brown', '#3a3634', tag='zion')
def dor():
    return Human(mac('male', 'young', dict(average=.5, min=.5), dict(average=.4, min=.6)), 'young_caucasian_male', [('clothes/male_casualsuit06', 384, (1, 1, 1), dict(low=.4, paint=shirt)), ('clothes/shoes05', 128, (.8, .8, .8), dict(low=.3)), ('hair/afro01', 256, (.75, .6, .5), dict(low=1, alpha=True, smooth=True, interp='Linear'))], 1.80,
        {'nose/nose-scale-vert-incr': .3, 'head/head-oval': .5, 'ears/l-ear-wing-incr': .7, 'ears/r-ear-wing-incr': .7}, 768, dict(tint=(1.0, .9, .8), con=1.12), 'eyebrow001', (.45, .38, .34), 'brown', tag='dor')
def ruti():
    return Human(mac('female', 'old', dict(average=1), dict(average=.5, max=.5)), 'middleage_caucasian_female', [('clothes/female_elegantsuit01', 256, (1.0, .75, .9), dict(low=.45, skirt=True)), ('clothes/shoes06', 128, (.9, .5, .6), dict(low=.3)), ('hair/ponytail01', 256, (1.25, .62, .45), dict(low=1, alpha=True, smooth=True, interp='Linear'))], 1.62,
        {'nose/nose-scale-vert-incr': .3, 'head/head-fat-incr': .3}, 768, dict(tint=(1.0, .92, .83), con=1.12), 'eyebrow001', (.45, .25, .2), 'brown', tag='ruti')
