"""VS系（対決・対戦）汎用BGMを合成するスクリプト。

150 BPM / Eマイナー。ナレーションや実況を乗せやすいよう、メロディは控えめにしている。
出力:
  vs_bgm_loop.wav    … 継ぎ目なしでループできる本体（16小節）
  vs_bgm_full.wav    … イントロ → 本体×2 → 締めのヒット（そのまま1本で使える版）
  vs_stinger.wav     … 「VS!」のタイトルカード用の短いジングル
使い方: python3 make_vs_bgm.py
"""
import wave
import numpy as np

SR = 44100
BPM = 150
BEAT = 60 / BPM
BAR = BEAT * 4
rng = np.random.default_rng(42)

CHORDS = {  # [ルート(低音), 5度, 和音...]
    "Em": [40, 47, 52, 55, 59],
    "C":  [36, 43, 48, 52, 55],
    "D":  [38, 45, 50, 54, 57],
    "B":  [35, 42, 47, 51, 54],
    "G":  [43, 50, 55, 59, 62],
}
NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6,
        "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def N(s):
    return NOTE[s[:-1]] + 12 * (int(s[-1]) + 1)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ---------------- 音源 ----------------
def env(n, a=0.005, d=0.1, s=0.7, r=0.05):
    t = np.arange(n) / SR
    dur = n / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    return e * np.clip((dur - t) / r, 0, 1)


def saw(f, dur, harm=40, detune=0.0):
    t = np.arange(int(dur * SR)) / SR
    out = np.zeros_like(t)
    ph = rng.uniform(0, 2 * np.pi)
    for k in range(1, int(min(harm, (SR / 2 - 500) / f)) + 1):
        out += np.sin(2 * np.pi * k * f * (1 + detune) * t + ph * k) / k
    return out * 0.6


def square(f, dur, harm=30, vib=0.0):
    t = np.arange(int(dur * SR)) / SR
    v = 1 + vib * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1)
    phase = 2 * np.pi * f * np.cumsum(v) / SR
    out = np.zeros_like(t)
    for k in range(1, int(min(harm, (SR / 2 - 500) / f)) + 1, 2):
        out += np.sin(k * phase) / k
    return out * 0.8


def fft_filter(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    H = np.ones_like(f)
    if hi:
        H *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        H *= 1 / np.sqrt(1 + (lo / f) ** (2 * order))
    return np.fft.irfft(X * H, len(x))


def mk_kick():
    n = int(0.4 * SR); t = np.arange(n) / SR
    f = 42 + 130 * np.exp(-t * 32)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    click = rng.normal(0, 1, n) * np.exp(-t * 300) * 0.3
    return np.tanh((body + click) * 2.8) * 0.9


def mk_snare():
    n = int(0.3 * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 22)
    noise = fft_filter(rng.normal(0, 1, n), lo=1200, hi=9000) * np.exp(-t * 12)
    return np.tanh((tone * 0.7 + noise * 1.3) * 1.6) * 0.75


def mk_hat(open_=False):
    n = int((0.3 if open_ else 0.06) * SR); t = np.arange(n) / SR
    return fft_filter(rng.normal(0, 1, n), lo=7000) * np.exp(-t * (10 if open_ else 70)) * 0.35


def mk_crash():
    n = int(2.5 * SR); t = np.arange(n) / SR
    return fft_filter(rng.normal(0, 1, n), lo=3500) * np.exp(-t * 1.8) * 0.4


def mk_impact():
    """タイトルカード向けの重いヒット（低音ブーム＋金属的な残響）。"""
    n = int(3.0 * SR); t = np.arange(n) / SR
    f = 30 + 90 * np.exp(-t * 6)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.8)
    hit = fft_filter(rng.normal(0, 1, n), hi=3000) * np.exp(-t * 10)
    metal = sum(np.sin(2 * np.pi * fr * t) for fr in (523, 787, 1131, 1640)) * np.exp(-t * 2.5) * 0.08
    return np.tanh((boom * 1.2 + hit * 0.6 + metal) * 2) * 0.9


def mk_riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.normal(0, 1, n)
    # 前半はこもらせ、だんだん明るく（2分割でざっくりスイープ）
    a = fft_filter(noise, lo=300, hi=1500)
    b = fft_filter(noise, lo=1500, hi=10000)
    x = t / dur
    tone = np.sin(2 * np.pi * np.cumsum(110 * 2 ** (x * 2)) / SR) * 0.3
    return (a * (1 - x) + b * x + tone) * x ** 2 * 0.35


KICK, SNARE, HAT, OHAT, CRASH = mk_kick(), mk_snare(), mk_hat(), mk_hat(True), mk_crash()
IMPACT = mk_impact()

# ---------------- フレーズ ----------------
# 本体16小節: 前半8小節はリフ中心（ナレーション向け）、後半8小節でフックが入る
LOOP = (["Em", "Em", "C", "D"] * 2) + ["Em", "Em", "C", "D", "Em", "C", "D", "B"]
HOOK = [  # 後半8小節のリードフック (音, 拍数)
    ("E5", .75), ("E5", .75), ("G5", .5), ("F#5", 1), ("E5", 1),
    ("B4", 1.5), ("D5", .5), ("E5", 2),
    ("C5", .75), ("C5", .75), ("E5", .5), ("G5", 1), ("F#5", 1),
    ("D5", 1.5), ("E5", .5), ("F#5", 2),
    ("E5", .75), ("E5", .75), ("G5", .5), ("B5", 1), ("A5", 1),
    ("G5", 1.5), ("F#5", .5), ("E5", 2),
    ("C5", 1), ("E5", 1), ("D5", 1), ("F#5", 1),
    ("B4", 2), ("D#5", 1), ("F#5", 1),
]
# 刻みのリズム（16分。1=鳴らす）。ドンドン・ダダッという対決感のある刻み
RIFF = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1]


def lead_note(m, dur, gain=1.0):
    f = mtof(m)
    s = square(f, dur + .12, harm=22, vib=.006) * .5 + saw(f, dur + .12, harm=28, detune=.004) * .5
    return s * env(len(s), a=.01, d=.25, s=.75, r=.1) * gain


class Song:
    TRACKS = ["kick", "snare", "hat", "crash", "fx", "bass", "chug", "pad", "arp", "lead", "brass"]

    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.t = {k: np.zeros(self.n) for k in self.TRACKS}

    def put(self, track, t, sig):
        i = int(round(t * SR))
        if i < 0:
            sig, i = sig[-i:], 0
        m = min(len(sig), self.n - i)
        if m > 0:
            self.t[track][i:i + m] += sig[:m]

    def bar(self, t0, ch, *, drums="full", chug=True, pad=True, arp=True, brass=False,
            fill=False, crash=False):
        root, fifth = CHORDS[ch][0], CHORDS[ch][1]
        tones = CHORDS[ch]
        if crash:
            self.put("crash", t0, CRASH)
        # ドラム
        if drums == "full":
            kicks = [0, .5, 1.5, 2, 2.5, 3.5] if not fill else [0, .5, 1.5, 2]
            snares = [1, 3] if not fill else [1, 3, 3.25, 3.5, 3.75]
            hats = np.arange(0, 4, .5)
        elif drums == "drive":  # 後半：ツーバス寄りで熱く
            kicks = list(np.arange(0, 4, .25)) if not fill else list(np.arange(0, 3, .25))
            snares = [1, 3] if not fill else [1, 3, 3.25, 3.5, 3.625, 3.75, 3.875]
            hats = np.arange(0, 4, .5)
        elif drums == "half":
            kicks, snares, hats = [0, 2.5], [2], np.arange(0, 4, 1)
        else:
            kicks, snares, hats = [], [], []
        for k in kicks:
            self.put("kick", t0 + k * BEAT, KICK * (1 if k % 1 == 0 else .8))
        for s in snares:
            self.put("snare", t0 + s * BEAT, SNARE * (1 if s in (1, 3) else .75))
        for h in hats:
            self.put("hat", t0 + h * BEAT, OHAT if h % 1 == .5 else HAT)
        # ベース & 刻み（同じリズムでユニゾン＝重さが出る）
        for i, on in enumerate(RIFF):
            if not on:
                continue
            d = .25 * BEAT * .85
            m = root if i != 14 else root + 12
            b = saw(mtof(m - 12 if m > 40 else m), d + .02, harm=25)
            self.put("bass", t0 + i * .25 * BEAT, b * env(len(b), a=.003, d=.07, s=.6, r=.02))
            if chug:
                f = mtof(root + 12)
                g = saw(f, d, 30) + saw(f * 1.4983, d, 25) * .8 + saw(f * 2, d, 20) * .5
                g = np.tanh(g * 4.5) * env(len(g), a=.002, d=.05, s=.35, r=.015)
                self.put("chug", t0 + i * .25 * BEAT, g * (1 if i % 4 == 0 else .75))
        # パッド
        if pad:
            d = BAR + .1
            p = np.zeros(int(d * SR))
            for m in tones[2:] + [tones[2] + 12]:
                for dt in (-.006, 0, .006):
                    w = saw(mtof(m), d, harm=16, detune=dt)
                    p[:len(w)] += w
            self.put("pad", t0, p * env(len(p), a=.3, d=1, s=.9, r=.2) * .09)
        # アルペジオ（緊張感を出す8分音符の上下）
        if arp:
            seq = [tones[2], tones[4], tones[3], tones[4]] * 4
            for i in range(16):
                d = .25 * BEAT
                s = square(mtof(seq[i] + 12), d, harm=10) * np.exp(-np.arange(int(d * SR)) / SR * 20)
                self.put("arp", t0 + i * d, s * .3)
        # ブラススタブ
        if brass:
            for b in [0, .75, 1.5]:
                d = .5 * BEAT
                s = np.zeros(int(d * SR))
                for m in tones[2:5]:
                    w = saw(mtof(m + 12), d, harm=20)
                    s[:len(w)] += w
                self.put("brass", t0 + b * BEAT, s * env(len(s), a=.01, d=.1, s=.7, r=.05) * .3)

    def melody(self, mel, t0, gain=.45):
        t = t0
        for note, d in mel:
            self.put("lead", t, lead_note(N(note), d * BEAT, gain))
            t += d * BEAT

    def loop_body(self, t0):
        for i, ch in enumerate(LOOP):
            second = i >= 8
            self.bar(t0 + i * BAR, ch,
                     drums="drive" if second else "full",
                     brass=second and i % 2 == 0,
                     arp=not second or i >= 12,
                     fill=i in (7, 15), crash=i in (0, 8))
        self.melody(HOOK, t0 + 8 * BAR)

    # ---------- ミックスダウン ----------
    def render(self):
        t = self.t
        t["bass"] = fft_filter(t["bass"], hi=800)
        t["chug"] = fft_filter(t["chug"], lo=90, hi=3500)
        t["pad"] = fft_filter(t["pad"], lo=200, hi=5000)
        t["lead"] = fft_filter(t["lead"], lo=250, hi=6000)   # ナレーション帯域とぶつかりにくく
        t["arp"] = fft_filter(t["arp"], lo=500, hi=8000)
        kenv = np.convolve(np.abs(t["kick"]), np.ones(800) / 800, mode="same")
        duck = 1 - .5 * np.clip(kenv / (kenv.max() + 1e-9) * 3, 0, 1)
        mix = {  # 音量, パン, リバーブ
            "kick": (1, 0, 0), "snare": (.8, 0, .2), "hat": (.45, .3, 0), "crash": (.55, -.2, .15),
            "fx": (.9, 0, .3), "bass": (.9, 0, 0), "chug": (.42, 0, .05), "pad": (.8, 0, .35),
            "arp": (.3, -.4, .2), "lead": (.7, .1, .3), "brass": (.5, -.15, .25),
        }
        L = np.zeros(self.n); R = np.zeros(self.n)
        for name, (g, pan, rv) in mix.items():
            x = t[name] * g
            if name in ("pad", "chug", "arp"):
                x = x * duck
            if name == "chug":
                dly = int(.012 * SR)
                L += x * .8; R[dly:] += x[:-dly] * .8
            else:
                L += x * (1 - pan) / 2 * 1.4; R += x * (1 + pan) / 2 * 1.4
            if rv:
                rl, rr = reverb(x, rv)
                L += rl; R += rr
        return np.stack([L, R], axis=1)


def reverb(x, wet, secs=1.6):
    n = int(secs * SR); tt = np.arange(n) / SR
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    X = np.fft.rfft(x, size)
    out = []
    for _ in range(2):
        ir = rng.normal(0, 1, n) * np.exp(-tt * 4)
        out.append(np.fft.irfft(X * np.fft.rfft(ir, size), size)[:len(x)] / np.sqrt(np.sum(ir ** 2)) * wet)
    return out


def master(st, ref=None):
    peak = ref if ref is not None else np.max(np.abs(st)) + 1e-9
    return np.tanh(st / peak * 1.6) / np.tanh(1.6)


def write(path, st):
    pcm = (np.clip(st, -1, 1) * .95 * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{path}: {len(pcm) / SR:.1f} sec")


LOOP_SEC = len(LOOP) * BAR

# ---- 1) 継ぎ目なしループ: 本体を2回鳴らし、2周目だけ切り出す（1周目の残響が頭に乗るので自然につながる）
s = Song(LOOP_SEC * 2 + 3)
s.loop_body(0)
s.loop_body(LOOP_SEC)
st = s.render()
a, b = int(LOOP_SEC * SR), int(2 * LOOP_SEC * SR)
loop = st[a:b].copy()
tail = st[b:b + int(2 * SR)]          # 2周目の残響を頭に折り返す
loop[:len(tail)] += tail
ref = np.max(np.abs(loop)) + 1e-9
write("vs_bgm_loop.wav", master(loop, ref))

# ---- 2) フル版: イントロ(4小節) → 本体×2 → 締め
INTRO_BARS = 4
total = INTRO_BARS * BAR + LOOP_SEC * 2 + 4
f = Song(total)
f.put("fx", 0, IMPACT)
f.bar(0, "Em", drums="none", chug=False, pad=True, arp=True)
f.bar(BAR, "Em", drums="half", chug=False, pad=True, arp=True)
f.bar(2 * BAR, "C", drums="full", chug=True, pad=True, arp=True)
f.bar(3 * BAR, "B", drums="full", chug=True, pad=True, arp=True, fill=True)
f.put("fx", 2 * BAR, mk_riser(2 * BAR))
body0 = INTRO_BARS * BAR
f.loop_body(body0)
f.loop_body(body0 + LOOP_SEC)
end_t = body0 + 2 * LOOP_SEC
f.put("fx", end_t, IMPACT)
f.put("crash", end_t, CRASH)
f.put("kick", end_t, KICK)
fs = f.render()
fs = fs[:int((end_t + 3.2) * SR)]
fs[-int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR))[:, None]
write("vs_bgm_full.wav", master(fs, np.max(np.abs(fs)) + 1e-9))

# ---- 3) VSスティンガー: ライザー → ドンッ（約4秒）
g = Song(2 * BAR + 3.2)
g.put("fx", 0, mk_riser(1.5 * BAR))
for k in np.arange(1, 1.5 * 4, .25):   # 加速していくスネアロール
    g.put("snare", k * BEAT, SNARE * (.3 + .7 * k / 6))
hit = 1.5 * BAR
g.put("fx", hit, IMPACT)
g.put("crash", hit, CRASH)
g.put("kick", hit, KICK)
d = 1.5
p = np.zeros(int(d * SR))
for m in (40, 47, 52, 55, 59):
    w = saw(mtof(m), d, harm=25)
    p[:len(w)] += np.tanh(w * 2)
g.put("brass", hit, p * env(len(p), a=.005, d=.4, s=.3, r=.6) * .35)
gs = g.render()
gs[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
write("vs_stinger.wav", master(gs, np.max(np.abs(gs)) + 1e-9))
