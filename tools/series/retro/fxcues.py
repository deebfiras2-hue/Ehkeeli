def cues(put, C, POP):
    for t in (.55, 1.5): pass
    put('drip', C['drip'] + .78, .30); put('gulp', C['who'], .03, fo=.6); put('clank', C['who'] + .1, .10); put('wrench', C['wrench'] + .1, .22); put('pop', POP - .02, .5); put('spray', POP + .1, .28, 0, C['see'] - .35 - POP, .15)
    S = [C['sledge'] + x for x in (.55, 1.75)] + [C['wall'] + x for x in (.35, 1.05, 1.75)] + [C['fall'] + .5]
    for i, s in enumerate(S): put('sledge', s - .03, .5 + .05 * (i % 2))
    put('tile', S[0] + .45, .22); put('tile', S[1] + .5, .2); put('collapse', S[5] + .2, .5, fo=.8); put('tile', C['ugly'] + 1.75 - 1.5, .1)
    for k in (.9, 2.3): put('drip', C['quiet'] + k, .3)
    put('fly', C['quiet'] + .2, .035, fo=.6); put('drip', C['ruti'] + .55, .28); put('drip', C['later'] + .3, .22); put('drip', C['later'] + 5.3, .28); put('gulp', C['later'], .03, fo=.6)
