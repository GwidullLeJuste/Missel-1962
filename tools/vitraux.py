"""Images des mystères du chapelet (20) et des stations du chemin de croix (14), dessinées pour l'application
en style vitrail : une fenêtre en ogive, des verres de couleur, un symbole en plombs sombres.
Écrit icons/myst/<clé>.svg. Usage : python3 tools/vitraux.py"""
import os, math
OUT = os.path.join(os.path.dirname(__file__), '..', 'icons', 'myst')
L = '#1c120c'  # contour sombre
def figure(x, y, s=1, robe='#6a93dc', head='#f1d9b5', halo=False, kneel=False):
    h = f'<circle cx="{x}" cy="{y}" r="{9*s}" fill="{head}" stroke="{L}" stroke-width="1.8"/>'
    if halo: h = f'<circle cx="{x}" cy="{y}" r="{14*s}" fill="#f3d36b" stroke="{L}" stroke-width="2"/>' + h
    if kneel: h += f'<path d="M{x-14*s} {y+12*s} Q{x} {y+8*s} {x+14*s} {y+12*s} L{x+20*s} {y+40*s} L{x+30*s} {y+44*s} L{x-16*s} {y+46*s} Z" fill="{robe}" stroke="{L}" stroke-width="1.8"/>'
    else: h += f'<path d="M{x-12*s} {y+11*s} Q{x} {y+7*s} {x+12*s} {y+11*s} L{x+20*s} {y+62*s} L{x-20*s} {y+62*s} Z" fill="{robe}" stroke="{L}" stroke-width="1.8"/>'
    return h
def cross(x, y, h, w=None, c='#d9ad4a', t=7):
    w = w or h * .55; a = h * .28
    return f'<path d="M{x-t/2} {y} h{t} v{a} h{w/2-t/2} v{t} h-{w/2-t/2} v{h-a-t} h-{t} v-{h-a-t} h-{w/2-t/2} v-{t} h{w/2-t/2} z" fill="{c}" stroke="{L}" stroke-width="1.8"/>'
def star(x, y, r, c='#f3d36b', n=5):
    pts = ' '.join(f'{x + (r if i % 2 == 0 else r*.45) * math.cos(-math.pi/2 + i*math.pi/n):.1f},{y + (r if i % 2 == 0 else r*.45) * math.sin(-math.pi/2 + i*math.pi/n):.1f}' for i in range(2*n))
    return f'<polygon points="{pts}" fill="{c}" stroke="{L}" stroke-width="2"/>'
def dove(x, y, s=1, c='#fbfbf5'):
    return f'<path d="M{x} {y} q{-18*s} {-16*s} {-34*s} {-6*s} q{14*s} {2*s} {20*s} {10*s} q{-22*s} {2*s} {-30*s} {14*s} q{22*s} {6*s} {40*s} {-4*s} q{8*s} {10*s} {20*s} {8*s} l{-6*s} {-8*s} q{14*s} {-4*s} {14*s} {-16*s} q{-10*s} {-6*s} {-24*s} {2*s} z" fill="{c}" stroke="{L}" stroke-width="1.8"/>'
def rays(x, y, r1, r2, n=12, c='#f3d36b'):
    return ''.join(f'<line x1="{x + r1*math.cos(i*2*math.pi/n):.1f}" y1="{y + r1*math.sin(i*2*math.pi/n):.1f}" x2="{x + r2*math.cos(i*2*math.pi/n):.1f}" y2="{y + r2*math.sin(i*2*math.pi/n):.1f}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>' for i in range(n))
def flame(x, y, s=1): return f'<path d="M{x} {y} q{-9*s} {-10*s} 0 {-24*s} q{9*s} {14*s} 0 {24*s} z" fill="#f08a2c" stroke="{L}" stroke-width="2"/>'
def hill(c='#6e8f45'): return f'<path d="M20 240 Q100 170 180 240 Z" fill="{c}" stroke="{L}" stroke-width="3"/>'
def chalice(x, y, s=1, host=True):
    h = f'<path d="M{x-22*s} {y} h{44*s} q0 {28*s} {-16*s} {34*s} v{14*s} q{14*s} {4*s} {16*s} {12*s} h{-44*s} q{2*s} {-8*s} {16*s} {-12*s} v{-14*s} q{-16*s} {-6*s} {-16*s} {-34*s} z" fill="#e0b84a" stroke="{L}" stroke-width="1.8"/>'
    if host: h = f'<circle cx="{x}" cy="{y-18*s}" r="{15*s}" fill="#fff8e6" stroke="{L}" stroke-width="1.8"/>' + rays(x, y-18*s, 19*s, 28*s, 10) + h
    return h
def crown(x, y, w, c='#e0b84a'):
    return f'<path d="M{x-w/2} {y} l{w*.12} {-w*.42} l{w*.19} {w*.24} l{w*.19} {-w*.36} l{w*.19} {w*.36} l{w*.19} {-w*.24} l{w*.12} {w*.42} z" fill="{c}" stroke="{L}" stroke-width="1.8"/>'
def thorns(x, y, r):
    pts = ' '.join(f'{x + (r if i % 2 else r*.75) * math.cos(i*math.pi/14):.1f},{y + (r if i % 2 else r*.75) * math.sin(i*math.pi/14)*.45:.1f}' for i in range(28))
    return f'<polygon points="{pts}" fill="none" stroke="#5b6b2e" stroke-width="5" stroke-linejoin="round"/><polygon points="{pts}" fill="none" stroke="{L}" stroke-width="1.5"/>'
def tomb(x, y, open_=True):
    h = f'<path d="M{x-40} {y} v-38 a40 40 0 0 1 80 0 v38 z" fill="#8c8478" stroke="{L}" stroke-width="3"/><path d="M{x-20} {y} v-20 a20 20 0 0 1 40 0 v20 z" fill="#1d1712" stroke="{L}" stroke-width="2"/>'
    h += f'<circle cx="{x + (52 if open_ else 0)}" cy="{y-16}" r="20" fill="#a39b8d" stroke="{L}" stroke-width="3"/>'
    return h
def cloud(x, y, s=1): return f'<path d="M{x-40*s} {y} a14 14 0 0 1 10 -24 a18 18 0 0 1 32 -8 a16 16 0 0 1 28 10 a12 12 0 0 1 10 22 z" fill="#f4f1ea" stroke="{L}" stroke-width="1.8"/>'
def waves(y, c='#4f8fc9'): return ''.join(f'<path d="M20 {y+i*12} q20 -10 40 0 t40 0 t40 0 t40 0" fill="none" stroke="{c}" stroke-width="5" stroke-linecap="round"/>' for i in range(3))
def temple(x, y):
    return f'<path d="M{x-50} {y-62} L{x} {y-90} L{x+50} {y-62} z" fill="#d9c9a3" stroke="{L}" stroke-width="1.8"/>' + ''.join(f'<rect x="{x-46+i*24}" y="{y-60}" width="10" height="60" fill="#e8dcc0" stroke="{L}" stroke-width="2"/>' for i in range(4)) + f'<rect x="{x-54}" y="{y}" width="108" height="8" fill="#d9c9a3" stroke="{L}" stroke-width="2"/>'
def jar(x, y): return f'<path d="M{x-12} {y-40} h24 v6 q10 6 10 18 v16 q0 8 -10 8 h-24 q-10 0 -10 -8 v-16 q0 -12 10 -18 z" fill="#b8744a" stroke="{L}" stroke-width="1.8"/>'
def lily(x, y):
    return (f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-70}" stroke="#4f7a3a" stroke-width="4"/>' +
            ''.join(f'<path d="M{x} {y-70+k*22} q{-16*d} -10 {-22*d} -26 q{14*d} 4 {22*d} 18 z" fill="#fbfbf5" stroke="{L}" stroke-width="2"/>' for k in range(3) for d in (1, -1)))
def column(x, y): return f'<rect x="{x-12}" y="{y-110}" width="24" height="110" fill="#d9d2c4" stroke="{L}" stroke-width="1.8"/><rect x="{x-18}" y="{y-118}" width="36" height="10" fill="#c8bfae" stroke="{L}" stroke-width="2"/><rect x="{x-18}" y="{y}" width="36" height="10" fill="#c8bfae" stroke="{L}" stroke-width="2"/>'
def scourge(x, y): return f'<line x1="{x}" y1="{y}" x2="{x+30}" y2="{y-30}" stroke="#7a4a2a" stroke-width="6"/>' + ''.join(f'<path d="M{x} {y} q{-8+i*8} 20 {-14+i*10} 40" fill="none" stroke="{L}" stroke-width="1.8"/>' for i in range(4))
def basin(x, y): return f'<path d="M{x-34} {y-14} h68 q-4 20 -34 20 q-30 0 -34 -20 z" fill="#c9a24a" stroke="{L}" stroke-width="1.8"/><path d="M{x+10} {y-60} q16 0 16 20 l-10 16 h-14 q-8 -10 0 -24 z" fill="#c9a24a" stroke="{L}" stroke-width="1.8"/>'
def veil(x, y): return f'<rect x="{x-38}" y="{y-60}" width="76" height="66" rx="4" fill="#f4f1ea" stroke="{L}" stroke-width="1.8"/><circle cx="{x}" cy="{y-28}" r="16" fill="#e7c9a0" stroke="{L}" stroke-width="2"/>' + thorns(x, y-40, 16)
def hammer(x, y): return f'<rect x="{x-4}" y="{y-50}" width="8" height="50" fill="#7a4a2a" stroke="{L}" stroke-width="2"/><rect x="{x-18}" y="{y-60}" width="36" height="14" fill="#8a8a8a" stroke="{L}" stroke-width="2"/>' + ''.join(f'<path d="M{x+30+i*14} {y-50} v40 l-4 8 l-4 -8 v-40 z" fill="#6e6e6e" stroke="{L}" stroke-width="1.5"/>' for i in range(3))
def tunic(x, y): return f'<path d="M{x-30} {y-70} l-24 20 l12 16 l12 -8 v42 h60 v-42 l12 8 l12 -16 l-24 -20 q-30 10 -60 0 z" fill="#8e2b2b" stroke="{L}" stroke-width="1.8"/>'
def ladder(x, y): return f'<line x1="{x-14}" y1="{y}" x2="{x+6}" y2="{y-120}" stroke="#7a4a2a" stroke-width="5"/><line x1="{x+10}" y1="{y}" x2="{x+30}" y2="{y-120}" stroke="#7a4a2a" stroke-width="5"/>' + ''.join(f'<line x1="{x-14+k*3.4}" y1="{y-k*20}" x2="{x+10+k*3.4}" y2="{y-k*20}" stroke="#7a4a2a" stroke-width="4"/>' for k in range(1, 6))
def shroud(x, y): return f'<path d="M{x-10} {y} q-6 40 -20 70 h18 q4 -30 12 -70 z" fill="#f4f1ea" stroke="{L}" stroke-width="2"/>'

def window(pal, body, key):
    """Même esprit que le logo (14 déc. 2026) : fenêtre en ogive, fond de couleur profonde avec une lueur
    au centre, fin quadrillage doré, double filet doré autour, sujet au centre."""
    c1, c2, c3 = pal
    ogive = 'M14 258 V100 Q14 24 100 6 Q186 24 186 100 V258 Z'
    inner = 'M26 248 V102 Q26 36 100 20 Q174 36 174 102 V248 Z'
    grid = ''.join(f'<line x1="{i*26-260}" y1="0" x2="{i*26}" y2="260"/><line x1="{i*26}" y1="0" x2="{i*26-260}" y2="260"/>' for i in range(20))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260"><defs>'
            f'<clipPath id="o{key}"><path d="{ogive}"/></clipPath>'
            f'<radialGradient id="g{key}" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="{c3}"/><stop offset=".55" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>'
            f'<linearGradient id="f{key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d98a"/><stop offset=".5" stop-color="#d4a640"/><stop offset="1" stop-color="#a87a22"/></linearGradient></defs>'
            f'<g clip-path="url(#o{key})"><rect width="200" height="260" fill="url(#g{key})"/>'
            f'<g stroke="#d4a640" stroke-width=".8" opacity=".22">{grid}</g>'
            f'{body}</g>'
            f'<path d="{inner}" fill="none" stroke="#d4a640" stroke-opacity=".6" stroke-width="1.6"/>'
            f'<path d="{ogive}" fill="none" stroke="url(#f{key})" stroke-width="8"/></svg>')

JOY = ('#2c4f8f', '#14264a', '#7fa3d6'); SOR = ('#7e1822', '#3a070d', '#c0505a'); GLO = ('#a8791f', '#4f360b', '#f3d98a'); LUM = ('#2f6b5a', '#12332a', '#9fd0b6')
STA = ('#4a2f5c', '#1e1228', '#9a7aa8')
M = {
 'joyeux-1': (JOY, rays(118, 60, 14, 36) + dove(130, 66, .9) + lily(70, 238) + figure(118, 140, 1.1, '#6a93dc', halo=True)),
 'joyeux-2': (JOY, figure(70, 120, 1.1, '#6a93dc', halo=True) + figure(132, 120, 1.1, '#8e5a2b', halo=True) + star(100, 70, 12)),
 'joyeux-3': (JOY, star(100, 54, 20) + rays(100, 54, 22, 40, 8) + f'<path d="M50 200 h100 l-12 30 h-76 z" fill="#b8744a" stroke="{L}" stroke-width="3"/><ellipse cx="100" cy="196" rx="26" ry="14" fill="#fbfbf5" stroke="{L}" stroke-width="1.8"/><circle cx="100" cy="186" r="9" fill="#f1d9b5" stroke="{L}" stroke-width="2"/>' + figure(48, 140, .9, '#6a93dc', halo=True) + figure(152, 140, .9, '#8e5a2b', halo=True)),
 'joyeux-4': (JOY, temple(100, 210) + dove(86, 238, .55) + dove(126, 238, .55) + star(100, 64, 10)),
 'joyeux-5': (JOY, temple(100, 230) + figure(100, 150, .95, '#c9a24a', halo=True) + f'<rect x="58" y="96" width="30" height="40" rx="3" fill="#f4f1ea" stroke="{L}" stroke-width="2"/><rect x="112" y="96" width="30" height="40" rx="3" fill="#f4f1ea" stroke="{L}" stroke-width="2"/>'),
 'douloureux-1': (SOR, f'<path d="M30 240 q40 -60 80 -40 q40 20 60 40 z" fill="#6b5a46" stroke="{L}" stroke-width="3"/>' + chalice(140, 110, .9, host=False) + rays(140, 96, 30, 44, 10, '#f6e7b0') + figure(72, 170, .9, '#8e2b2b', halo=True, kneel=True)),
 'douloureux-2': (SOR, column(100, 230) + scourge(130, 210) + scourge(50, 190)),
 'douloureux-3': (SOR, thorns(100, 120, 56) + thorns(100, 128, 48) + f'<path d="M60 190 l40 -20 l40 20" fill="none" stroke="#8e2b2b" stroke-width="6"/>' + f'<rect x="96" y="160" width="8" height="70" fill="#7a4a2a" stroke="{L}" stroke-width="2"/>'),
 'douloureux-4': (SOR, f'<path d="M10 250 L190 190 V260 H10 Z" fill="#3a2418" stroke="{L}" stroke-width="3"/>' + f'<g transform="rotate(-28 110 130)">{cross(110, 50, 170, 90)}</g>' + figure(82, 130, .9, '#8e2b2b', halo=True)),
 'douloureux-5': (SOR, f'<circle cx="150" cy="60" r="20" fill="#3a2a2a" stroke="{L}" stroke-width="2"/>' + hill('#5a4a3a') + cross(100, 40, 190, 110, '#d9ad4a', 9) + figure(56, 170, .75, '#6a93dc', halo=True) + figure(146, 170, .75, '#b23b3b', halo=True)),
 'glorieux-1': (GLO, rays(100, 110, 50, 92, 16, '#fff6c8') + tomb(100, 240) + figure(100, 70, 1, '#fbfbf5', halo=True) + f'<line x1="128" y1="60" x2="128" y2="140" stroke="{L}" stroke-width="3"/><path d="M128 62 h30 l-8 10 l8 10 h-30 z" fill="#fbfbf5" stroke="{L}" stroke-width="2"/>' + cross(140, 64, 14, 10, '#b23b3b', 3)),
 'glorieux-2': (GLO, rays(100, 90, 40, 80, 14, '#fff6c8') + cloud(110, 150, 1.4) + figure(100, 60, .9, '#fbfbf5', halo=True) + f'<path d="M40 240 q60 -40 120 0 z" fill="#6e8f45" stroke="{L}" stroke-width="3"/>'),
 'glorieux-3': (GLO, dove(124, 70, 1.1) + rays(100, 64, 30, 52, 12, '#fff6c8') + ''.join(flame(40 + i * 30, 190) for i in range(5)) + ''.join(figure(40 + i * 30, 196, .55, ['#6a93dc', '#8e2b2b', '#4f7a3a', '#8e5a2b', '#6b4fa3'][i]) for i in range(5))),
 'glorieux-4': (GLO, cloud(100, 236, 1.6) + figure(100, 110, 1.2, '#6a93dc', halo=True) + rays(100, 120, 60, 84, 16, '#fff6c8') + ''.join(star(40 + i * 30, 70 if i % 2 else 52, 7) for i in range(5))),
 'glorieux-5': (GLO, crown(100, 120, 90) + ''.join(star(100 + 70 * math.cos(i * math.pi / 6), 120 + 56 * math.sin(i * math.pi / 6), 7) for i in range(12)) + figure(100, 160, .9, '#6a93dc', halo=True)),
 'lumineux-1': (LUM, waves(200) + figure(100, 110, 1, '#e8dcc0', halo=True) + dove(118, 70, .8) + rays(100, 50, 14, 30, 10)),
 'lumineux-2': (LUM, ''.join(jar(40 + i * 30, 236) for i in range(6)) + chalice(100, 120, .9, host=False) + star(100, 60, 10)),
 'lumineux-3': (LUM, f'<path d="M20 240 L80 150 L120 200 L150 170 L190 240 Z" fill="#8aa86a" stroke="{L}" stroke-width="3"/>' + figure(100, 104, 1, '#fbfbf5', halo=True) + rays(100, 104, 30, 46, 12) + ''.join(figure(40 + i * 40, 210, .5, '#8e5a2b') for i in range(4))),
 'lumineux-4': (LUM, f'<path d="M20 250 L100 150 L180 250 Z" fill="#7f9a6a" stroke="{L}" stroke-width="3"/>' + rays(100, 90, 34, 70, 16, '#fffbe0') + figure(100, 70, 1, '#fffef6', halo=True) + figure(48, 110, .6, '#8e2b2b') + figure(152, 110, .6, '#6a93dc')),
 'lumineux-5': (LUM, f'<rect x="30" y="200" width="140" height="14" fill="#8e5a2b" stroke="{L}" stroke-width="1.8"/>' + chalice(100, 150, 1.2) + f'<ellipse cx="56" cy="196" rx="18" ry="8" fill="#e8c98a" stroke="{L}" stroke-width="2"/>'),
}
ST = {
 1: basin(100, 210) + figure(100, 100, 1, '#8e2b2b', halo=True),
 2: cross(110, 60, 160, 90) + figure(78, 120, .95, '#8e2b2b', halo=True),
 3: f'<path d="M10 236 H190 V260 H10 Z" fill="#3a2418"/><g transform="rotate(-60 100 200)">{cross(100, 120, 140, 80)}</g>' + figure(70, 176, .7, '#8e2b2b', halo=True, kneel=True) + f'<text x="100" y="60" font-size="34" text-anchor="middle" font-family="serif" fill="#f3d98a">I</text>',
 4: figure(70, 110, 1, '#8e2b2b', halo=True) + figure(134, 110, 1, '#6a93dc', halo=True) + f'<g transform="rotate(-25 100 160)">{cross(96, 90, 140, 70)}</g>',
 5: f'<g transform="rotate(-25 100 160)">{cross(100, 60, 170, 90)}</g>' + figure(70, 120, .9, '#8e2b2b', halo=True) + figure(140, 126, .9, '#6e8f45'),
 6: veil(100, 170) + figure(150, 70, .7, '#8e5a2b'),
 7: f'<path d="M10 236 H190 V260 H10 Z" fill="#3a2418"/><g transform="rotate(-60 100 200)">{cross(100, 120, 140, 80)}</g>' + figure(70, 176, .7, '#8e2b2b', halo=True, kneel=True) + f'<text x="100" y="60" font-size="34" text-anchor="middle" font-family="serif" fill="#f3d98a">II</text>',
 8: figure(60, 110, .9, '#8e2b2b', halo=True) + figure(120, 120, .75, '#6b4fa3') + figure(158, 120, .75, '#6a93dc'),
 9: f'<path d="M10 236 H190 V260 H10 Z" fill="#3a2418"/><g transform="rotate(-60 100 200)">{cross(100, 120, 140, 80)}</g>' + figure(70, 176, .7, '#8e2b2b', halo=True, kneel=True) + f'<text x="100" y="60" font-size="34" text-anchor="middle" font-family="serif" fill="#f3d98a">III</text>',
 10: tunic(100, 190) + f'<rect x="60" y="210" width="16" height="16" fill="#f4f1ea" stroke="{L}" stroke-width="2"/><rect x="124" y="214" width="16" height="16" fill="#f4f1ea" stroke="{L}" stroke-width="2"/>',
 11: cross(100, 40, 190, 120) + hammer(54, 236),
 12: f'<circle cx="160" cy="54" r="18" fill="#3a2a2a" stroke="{L}" stroke-width="2"/>' + hill('#5a4a3a') + cross(100, 46, 180, 100, '#d9ad4a', 9) + cross(40, 120, 100, 56, '#d9ad4a', 6) + cross(160, 120, 100, 56, '#d9ad4a', 6),
 13: cross(100, 40, 190, 110) + ladder(150, 240) + shroud(118, 70) + figure(70, 170, .75, '#6a93dc', halo=True),
 14: tomb(90, 236, open_=False) + f'<path d="M30 236 q40 -20 120 0" fill="none" stroke="#f4f1ea" stroke-width="5"/>' + star(150, 60, 10),
}
os.makedirs(OUT, exist_ok=True)
for k, (pal, body) in M.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(window(pal, body, k.replace('-', '')))
for n, body in ST.items():
    open(os.path.join(OUT, f'station-{n}.svg'), 'w').write(window(STA, body, f's{n}'))
print(len(M), 'mystères,', len(ST), 'stations')
