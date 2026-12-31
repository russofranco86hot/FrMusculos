"""Compone las pistas de www/musica (originales, sintetizadas: sin licencias de terceros ni publicidad).
Uso: python3 tools/musica/componer.py [pista ...]   Requiere numpy, scipy y ffmpeg."""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
rng = np.random.default_rng(7)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
t_ = lambda d: np.arange(int(d * SR)) / SR
def filt(x, f, tipo='low', o=2): return sosfilt(butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, .99), tipo, output='sos'), x, axis=0)
def env(d, a=.005, r=.05):
    n = int(d * SR); e = np.ones(n); A = max(1, min(n, int(a * SR))); R = max(1, min(n, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e
def sierra(f, t, fase=0):  # diente de sierra suavizado (polyBLEP)
    d = f / SR; p = (f * t + fase) % 1; y = 2 * p - 1
    a = p < d; q = p[a] / d; y[a] -= q + q - q * q - 1; b = p > 1 - d; q = (p[b] - 1) / d; y[b] -= q * q + q + q + 1; return y
def super_(f, t, det=.007, n=5): return sum(sierra(f * (1 + det * k), t, rng.random()) for k in np.linspace(-1, 1, n)) / n
# --- percusión
def bombo(dur=.42, f0=170, f1=47, dr=1.6):
    t = t_(dur); f = f1 + (f0 - f1) * np.exp(-t * 32); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5); x[:200] += .35 * rng.standard_normal(200) * np.linspace(1, 0, 200); return np.tanh(x * dr) * env(dur, .0005, .04)
def caja(dur=.24):
    t = t_(dur); r = filt(rng.standard_normal(len(t)), [1200, 9000], 'band') * np.exp(-t * 20); return np.tanh(1.6 * (r + .7 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28))) * env(dur, .0005, .03)
def palmada(dur=.28):
    t = t_(dur); r = filt(rng.standard_normal(len(t)), [900, 5200], 'band'); e = np.exp(-t * 18) + sum(np.where(t > k, np.exp(-(t - k) * 190), 0) for k in (0, .011, .022)); return np.tanh(r * e * 1.1) * env(dur, .0005, .04)
def plato(dur=.06, dec=70):
    t = t_(dur); return filt(rng.standard_normal(len(t)), 7500, 'high') * np.exp(-t * dec) * env(dur, .0005, .01)
def choque(dur=2.4):
    t = t_(dur); return filt(rng.standard_normal(len(t)), 4200, 'high') * np.exp(-t * 2.1)
def cencerro(n, dur=.32):
    t = t_(dur); f = hz(n); x = np.sign(np.sin(2 * np.pi * f * t)) + .8 * np.sign(np.sin(2 * np.pi * f * 1.483 * t)); return filt(x, [f * .8, min(9000, f * 6)], 'band') * np.exp(-t * 9) * env(dur, .001, .03) * .6
def subida(dur):
    n = int(dur * SR); x = rng.standard_normal(n); y = np.zeros(n); b = 24
    for i in range(b): a, z = i * n // b, (i + 1) * n // b; y[a:z] = filt(x[max(0, a - 2000):z], [300 + 220 * i, 1400 + 560 * i], 'band')[-(z - a):]
    return y * np.linspace(0, 1, n) ** 2
# --- instrumentos
def bajo(n, d, corte=700, sucio=1.4):
    t = t_(d); f = hz(n); return np.tanh(sucio * (filt(sierra(f, t) + .4 * sierra(f * 1.004, t), corte) + .7 * np.sin(2 * np.pi * f * t))) * env(d, .004, .03)
def b808(n, d, n2=None):
    t = t_(d); f = hz(n) * (1 + 1.3 * np.exp(-t * 45)); 
    if n2: f = f * (hz(n2) / hz(n)) ** np.clip((t / d - .6) / .3, 0, 1)
    return np.tanh(2.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.4)) * env(d, .002, .06)
def acorde(ns, d, corte=2400, a=.02, r=.15): t = t_(d); return filt(sum(super_(hz(n), t) for n in ns) / len(ns) ** .6, corte) * env(d, a, r)
def pulso(n, d, corte=3200, dec=9):
    t = t_(d); return filt(super_(hz(n), t, .004, 3), corte) * np.exp(-t * dec) * env(d, .002, .02)
def solo(n, d, corte=4200): t = t_(d); v = 1 + .004 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t * 4, 0, 1); f = hz(n); p = np.cumsum(f * v) / SR; return filt(np.tanh(1.5 * (np.sin(2 * np.pi * p) + .5 * np.sin(4 * np.pi * p) + .3 * np.sin(6 * np.pi * p))), corte) * env(d, .008, .06)
def campana(n, d): t = t_(d); f = hz(n); return (np.sin(2 * np.pi * f * t + 1.1 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3))) * np.exp(-t * 2.2) * env(d, .004, .2)
def suave(ns, d): t = t_(d); return sum(np.sin(2 * np.pi * hz(n) * t * (1 + k)) for n in ns for k in (0, .0022, -.0019)) / (3 * len(ns)) * env(d, d * .3, d * .4)

class Pista:
    def __init__(s, bpm, compases): s.b = 60 / bpm; s.n = int((compases * 4 * s.b + 3) * SR); s.c = {}; s.golpes = []; s.comp = compases
    def pon(s, canal, x, pulso, g=1, pan=0):
        c = s.c.setdefault(canal, np.zeros((s.n, 2))); i = int(pulso * s.b * SR); x = x[:max(0, s.n - i)]; c[i:i + len(x), 0] += x * g * min(1, 1 - pan); c[i:i + len(x), 1] += x * g * min(1, 1 + pan)
    def bom(s, x, p, g=1): s.pon('bombo', x, p, g); s.golpes.append(p)
    def eco(s, canal, pulsos=.75, g=.38, veces=4):
        c = s.c[canal]; d = int(pulsos * s.b * SR); o = c.copy()
        for k in range(1, veces + 1): o[k * d:] += (c[:-k * d][:, ::-1] if k % 2 else c[:-k * d]) * g ** k
        s.c[canal] = o
    def sala(s, canal, seg=1.8, mezcla=.3):
        t = t_(seg); ir = rng.standard_normal((len(t), 2)) * np.exp(-t * 5 / seg)[:, None]; ir = filt(filt(ir, 5500), 250, 'high'); ir /= np.sqrt((ir ** 2).sum(0)); c = s.c[canal]
        s.c[canal] = c + mezcla * np.stack([fftconvolve(c[:, k], ir[:, k])[:s.n] for k in (0, 1)], 1)
    def bombeo(s, canales, prof=.75, dur=.3):
        e = np.ones(s.n); m = int(dur * SR); curva = 1 - prof * (1 - np.linspace(0, 1, m) ** 1.6)
        for p in s.golpes: i = int(p * s.b * SR); z = min(m, s.n - i); e[i:i + z] = np.minimum(e[i:i + z], curva[:z])
        for c in canales:
            if c in s.c: s.c[c] *= e[:, None]
    def guarda(s, id, niveles, rms=.16, graves=.72, brillo=2.2):
        x = sum(s.c[k] * g for k, g in niveles.items() if k in s.c); x = filt(x, 32, 'high'); x = x - graves * filt(x, 170, o=1) + brillo * filt(x, 900, 'high', 1)  # que se oiga en el altavoz del móvil
        b = np.sqrt((x[SR * 20:-SR * 6] ** 2).mean()); x = np.tanh(x * rms / b * 1.05) * .93
        f = int(1.2 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x[:300] *= np.linspace(0, 1, 300)[:, None]
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libopus', '-b:a', '80k', '-vbr', 'on', '-map_metadata', '-1', f'www/musica/{id}.ogg'], input=x.astype('<f4').tobytes(), check=True)
        print(id, round(len(x) / SR), 's  pico', round(np.abs(x).max(), 2), ' rms', round(float(np.sqrt((x ** 2).mean())), 3))

def voltaje():  # techno, 134
    p = Pista(134, 68); raiz = [33, 33, 36, 31]; bo, cl, h, ho = bombo(), palmada(), plato(), plato(.22, 16)
    for c in range(68):
        o = c * 4; r = raiz[(c // 2) % 4]; lleno = 8 <= c < 28 or 36 <= c < 64; caida = 28 <= c < 36
        if not caida and c < 66:
            for k in range(4): (c % 8 == 7 and k == 3) or p.bom(bo, o + k)
        if c >= 4 and not caida:
            for k in range(4): p.pon('hat', ho, o + k + .5, .5, .15)
        if lleno:
            for k in (1, 3): p.pon('cl', cl, o + k, .8)
            for k in range(16): p.pon('hat', h, o + k / 4, .32 if k % 2 else .2, -.2)
        if c >= 2 and not caida and c < 66:
            for k in range(16):
                if k % 4: p.pon('bajo', bajo(r + (12 if k in (7, 14) else 0), .22 * p.b, 420 + 26 * min(c, 30)), o + k / 4, .8)
        if c >= 12:
            pat = [0, 12, 15, 12, 19, 12, 15, 24, 0, 12, 15, 12, 22, 19, 15, 12]
            for k in range(16): p.pon('arp', pulso(r + 24 + pat[k], .25 * p.b, 900 + (2600 if lleno else 900) * (.5 + .5 * np.sin(c / 5)), 11), o + k / 4, .5, .4 * np.sin(k))
        if caida or c >= 44:
            if c % 2 == 0: p.pon('ac', acorde([r + 24, r + 27, r + 31, r + 36], 8 * p.b, 1900 if caida else 2600, .3, .6), o, .7)
        if c in (24, 32, 60): p.pon('fx', subida(16 * p.b), o, .5)
        if c in (8, 36, 52): p.pon('fx', choque(), o, .6)
    p.eco('arp'); p.sala('ac', 2.4, .5); p.sala('cl', .9, .25); p.sala('arp', 1.6, .25); p.bombeo(['bajo', 'arp', 'ac']); p.guarda('voltaje', dict(bombo=1, bajo=.5, hat=.42, cl=.5, arp=.34, ac=.42, fx=.3))

def hierro():  # phonk, 140 a medio tiempo
    p = Pista(140, 72); prog = [29, 29, 32, 27]; bo, sn, h = bombo(.5, 190, 44, 2.4), caja(), plato(.05, 85)
    mel = [(0, 65), (.75, 65), (1.5, 68), (2, 65), (2.75, 63), (3.5, 60), (4, 65), (4.75, 65), (5.5, 70), (6, 68), (6.75, 65), (7.25, 63)]
    for c in range(0, 72, 2):
        o = c * 4; r = prog[(c // 2) % 4]; pausa = 32 <= c < 40; fuerte = 8 <= c < 32 or 40 <= c < 70
        if c < 70:
            for q, n in mel:
                if c < 8 or fuerte or q < 4: p.pon('cen', cencerro(n + (r - 29) + (12 if 48 <= c < 64 and q % 2 == 0 else 0)), o + q, .8, .2 * np.sin(q * 3))
        if fuerte:
            for q in (0, 1.5, 2.75, 4, 5.5, 6.5): p.bom(bo, o + q)
            for q in (2, 6): p.pon('caja', sn, o + q)
            for k in range(16): p.pon('hat', h, o + k / 2, .5 if k % 2 == 0 else .3, .2)
            for k in range(6): p.pon('hat', h, o + 7 + k / 6, .16 + .05 * k, -.2)
            for q, d in ((0, 1.4), (1.5, 1.2), (2.75, 1.2), (4, 1.4), (5.5, 1), (6.5, 1.4)): p.pon('808', b808(r, d * p.b, r + 12 if q == 6.5 else None), o + q)
        if pausa or c >= 56: p.pon('ac', acorde([r + 24, r + 31, r + 36, r + 39], 8 * p.b, 1500, .2, .5), o, .8)
        if c in (6, 38): p.pon('fx', subida(8 * p.b), o, .6)
        if c in (8, 40, 56): p.pon('fx', choque(), o, .7)
    p.eco('cen', .75, .25, 2); p.sala('cen', 1.4, .25); p.sala('caja', 1, .3); p.sala('ac', 2.5, .5); p.bombeo(['808', 'ac'], .6, .16); p.guarda('hierro', {'bombo': .9, '808': .62, 'caja': .75, 'hat': .4, 'cen': .36, 'ac': .4, 'fx': .35}, .17)

def impulso():  # drum & bass, 174
    p = Pista(174, 92); prog = [[38, 53, 57, 60], [34, 53, 58, 62], [41, 53, 57, 60], [36, 52, 55, 60]]; bo, sn, h, hl = bombo(.3, 200, 52, 1.8), caja(), plato(.05, 80), plato(.12, 30)
    mel = [(0, 74, 1.5), (1.5, 72, 1), (2.5, 69, 1.5), (4, 72, 1.5), (5.5, 77, 1), (6.5, 76, 1.5)]
    for c in range(92):
        o = c * 4; a = prog[(c // 4) % 4]; r = a[0]; drop = 16 <= c < 48 or 56 <= c < 88
        if drop or 8 <= c < 16:
            for q in ((0, 2.5) if c % 2 == 0 else (0, 1.75, 2.5)): p.bom(bo, o + q)
            for q in (1, 3): p.pon('caja', sn, o + q)
            for q in (1.75, 2.25) if c % 4 == 3 else (2.25,): p.pon('caja', sn, o + q, .22)
            for k in range(8): p.pon('hat', hl if k % 4 == 2 else h, o + k / 2, .5 if k % 2 == 0 else .32, .15)
        if drop:
            for q, d, n in ((0, 1, 0), (1.25, .5, 0), (2, .75, 12), (3, .9, 7 if c % 2 else 0)): p.pon('bajo', bajo(r - 12 + n + 12 * (r < 36), d * p.b, 650 + 450 * abs(np.sin(c * 1.3 + q)), 2.2), o + q)
        if c % 4 == 0 and c < 90: p.pon('ac', acorde(a[1:] + [a[1] + 12], 16 * p.b, 2600 if drop else 1400, .4, .8), o, .8)
        if c % 2 == 0 and (24 <= c < 48 or 64 <= c < 88):
            for q, n, d in mel: p.pon('solo', solo(n, d * p.b * .95), o + q, .7)
        if c < 88 and not drop:
            for k in range(8): p.pon('arp', pulso(a[1 + k % 3] + 12 * (1 + (k // 3) % 2), .5 * p.b, 2400, 8), o + k / 2, .6, .4 * np.sin(k * 2))
        if c in (14, 54): p.pon('fx', subida(8 * p.b), o, .6)
        if c in (16, 32, 56, 72): p.pon('fx', choque(), o, .7)
    p.eco('solo', 1.5, .35, 3); p.eco('arp'); p.sala('solo', 1.8, .3); p.sala('arp', 2, .3); p.sala('ac', 2.5, .4); p.sala('caja', .8, .18); p.bombeo(['bajo', 'ac'], .55, .14); p.guarda('impulso', dict(bombo=.9, caja=.75, hat=.4, bajo=.5, ac=.4, solo=.26, arp=.34, fx=.3), .17)

def ritmo():  # house, 124
    p = Pista(124, 64); prog = [[45, 57, 60, 64, 67], [41, 57, 60, 64, 65], [48, 55, 59, 64, 67], [43, 55, 59, 62, 67]]; bo, cl, ho, h = bombo(), palmada(), plato(.2, 18), plato()
    for c in range(64):
        o = c * 4; a = prog[c % 4]; pausa = 28 <= c < 36; ritmo_ = c < 62 and not pausa
        if ritmo_:
            for k in range(4): p.bom(bo, o + k)
        if c >= 4 and ritmo_:
            for k in range(4): p.pon('hat', ho, o + k + .5, .55)
            for k in (1, 3): p.pon('cl', cl, o + k)
        if c >= 12 and ritmo_:
            for k in range(16): p.pon('hat', h, o + k / 4, .25 if k % 4 == 3 else .14, .3)
        if c >= 8 and ritmo_:
            for q, n, d in ((.5, 0, .4), (1.5, 0, .4), (2.25, 12, .2), (2.5, 0, .4), (3.5, 7, .4)): p.pon('bajo', bajo(a[0] - 12, d * p.b, 600) if n == 0 else bajo(a[0] - 12 + n, d * p.b, 800), o + q)
        for q in (0, .75, 1.5, 2.5, 3.25): p.pon('piano', acorde(a[1:], .42 * p.b, 1500 + 60 * min(c, 28), .003, .1), o + q, .8)
        if 20 <= c < 28 or 36 <= c < 60:
            for q, n in ((0, 76), (.75, 79), (1.5, 81), (2.5, 79), (3.25, 76)) if c % 2 == 0 else ((0, 74), (.75, 76), (1.5, 72), (2.5, 74)): p.pon('solo', campana(n, 1.1 * p.b), o + q, .6, .2)
        if pausa and c % 2 == 0: p.pon('ac', acorde(a[1:], 8 * p.b, 1800, .4, .8), o, .7)
        if c in (4, 32): p.pon('fx', subida(16 * p.b), o, .45)
        if c in (8, 20, 36, 52): p.pon('fx', choque(), o, .55)
    p.eco('solo'); p.sala('piano', 1.6, .3); p.sala('solo', 2, .35); p.sala('ac', 2.5, .5); p.sala('cl', .8, .2); p.bombeo(['bajo', 'piano', 'ac'], .7, .28); p.guarda('ritmo', dict(bombo=.95, bajo=.55, hat=.4, cl=.5, piano=.5, solo=.26, ac=.4, fx=.28))

def neon():  # synthwave, 108
    p = Pista(108, 56); prog = [[33, 57, 60, 64], [29, 57, 60, 65], [36, 55, 60, 64], [31, 55, 59, 62]]; bo, sn, h = bombo(.4, 150, 50), caja(.32), plato()
    mel = [[(0, 76, 1.5), (1.5, 74, .5), (2, 72, 2)], [(0, 72, 1), (1, 74, 1), (2, 69, 2)], [(0, 67, 1.5), (1.5, 72, .5), (2, 76, 2)], [(0, 74, 3), (3, 71, 1)]]
    for c in range(56):
        o = c * 4; a = prog[c % 4]; r = a[0]; bat = 4 <= c < 24 or 28 <= c < 54
        if bat:
            for k in (0, 2) if c % 2 else (0, 2, 2.5): p.bom(bo, o + k)
            for k in (1, 3): p.pon('caja', sn, o + k)
            for k in range(8): p.pon('hat', h, o + k / 2, .5 if k % 2 else .3, .2)
            if c % 8 == 7:
                for k in range(4): p.pon('caja', sn, o + 3 + k / 4, .35 + .12 * k)
        if c < 54:
            for k in range(8): p.pon('bajo', bajo(r + (12 if k % 2 else 0), .46 * p.b, 500 + 12 * c), o + k / 2)
            p.pon('ac', acorde(a[1:] + [a[1] + 12], 4 * p.b, 1700, .06, .3), o, .8)
        if c >= 8 and c < 54:
            for k in range(16): p.pon('arp', pulso(a[1 + [0, 1, 2, 1][k % 4]] + 12 * (k // 8 % 2) + 12, .25 * p.b, 2600, 10), o + k / 4, .5, .5 * np.sin(k * .8))
        if 12 <= c < 24 or 32 <= c < 52:
            for q, n, d in mel[c % 4]: p.pon('solo', solo(n + (12 if c >= 44 else 0), d * p.b * .97, 3600), o + q, .8)
        if c in (4, 12, 28, 44): p.pon('fx', choque(), o, .6)
    p.eco('arp'); p.eco('solo', .75, .33, 3); p.sala('caja', 1.5, .5); p.sala('solo', 2.2, .35); p.sala('ac', 2.4, .35); p.bombeo(['bajo', 'ac'], .5, .24); p.guarda('neon', dict(bombo=.95, caja=.62, hat=.35, bajo=.5, ac=.4, arp=.27, solo=.27, fx=.28))

def calma():  # ambiente para estirar, 66
    p = Pista(66, 34); prog = [[48, 60, 64, 67, 71], [45, 60, 64, 67, 69], [41, 57, 60, 64, 67], [43, 57, 59, 62, 67]]
    for c in range(0, 34, 2):
        o = c * 4; a = prog[(c // 2) % 4]; p.pon('ac', suave(a, 11 * p.b), o - (0 if c == 0 else .0), 1); p.pon('ac', acorde(a[1:], 10 * p.b, 700, 2.2, 3), o, .35)
        for k, q in enumerate((0, 1.5, 3, 4.5, 5, 6.5)):
            if c >= 2 and rng.random() < .8 and o + q < 34 * 4: p.pon('cam', campana(a[1 + (k * 2 + c // 2) % 4] + 12, 3.2), o + q, .5, .5 * np.sin(k * 2 + c))
    p.eco('cam', 1.5, .4, 4); p.sala('cam', 3.5, .7); p.sala('ac', 3.5, .5); p.guarda('calma', dict(ac=.8, cam=.4), .1, .3, .8)

P = dict(voltaje=voltaje, hierro=hierro, impulso=impulso, ritmo=ritmo, neon=neon, calma=calma)
for k in sys.argv[1:] or P: P[k]()
