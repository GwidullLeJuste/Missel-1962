"""Sons de cloche pour les notifications (synthétisés, libres de droits) : écrit sons/<nom>.wav.
Une cloche = des partiels (rapports classiques d'une cloche d'église) qui s'éteignent chacun à leur rythme.
Usage : python3 tools/cloches.py"""
import numpy as np, wave, os
SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'sons')
P = [(0.5, 1.0, 1.6), (1.0, 0.8, 1.1), (1.2, 0.5, 0.9), (1.5, 0.35, 0.7), (2.0, 0.45, 0.6), (2.5, 0.2, 0.4), (3.0, 0.15, 0.3), (4.2, 0.08, 0.2)]
def strike(f, dur, amp=1.0):
    t = np.arange(int(SR * dur)) / SR
    x = sum(a * np.exp(-t / (d * dur / 2.2)) * np.sin(2 * np.pi * f * r * t + r) for r, a, d in P)
    x *= np.minimum(1, t / 0.004)   # attaque nette sans clic
    return amp * x
def mix(parts, total):
    y = np.zeros(int(SR * total))
    for at, x in parts:
        i = int(SR * at); y[i:i + len(x)] += x[:len(y) - i]
    y /= np.max(np.abs(y)) * 1.12
    y[-int(SR * .05):] *= np.linspace(1, 0, int(SR * .05))
    return y
def save(name, y):
    with wave.open(os.path.join(OUT, name + '.wav'), 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
os.makedirs(OUT, exist_ok=True)
save('cloche', mix([(0, strike(440, 3.2))], 3.3))                                   # une cloche
save('angelus', mix([(i * 1.1, strike(392, 2.6)) for i in range(3)], 4.9))         # trois coups, comme l'Angélus
save('clochette', mix([(i * .16, strike(1320, .9, .7)) for i in range(5)], 1.8))    # clochette d'autel (sonnette)
save('carillon', mix([(i * .55, strike(f, 2.4)) for i, f in enumerate([784, 659, 587, 523])], 4.2))  # quatre notes descendantes
print('ok')
