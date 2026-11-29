// VS Short 用の効果音をすべて自前で合成する（既存の効果音素材は使わない）。
// サイン波・ノコギリ波・矩形波・ノイズ＋簡単なフィルタだけで作る。
// 出力: public/vs/sfx/*.wav（44.1kHz / 16bit / モノラル）
// 使い方: node scripts/synth-vs-sfx.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SR = 44100;
const OUT = "public/vs/sfx";
mkdirSync(OUT, { recursive: true });

// 再現性のある乱数（毎回同じ音になるように）
let seed = 12345;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296 * 2 - 1;
};

const buf = (sec) => new Float32Array(Math.round(sec * SR));

// 1次ローパス／ハイパス（係数を毎サンプル変えられるようにする）
const lowpass = (x, cutoff) => {
  const y = new Float32Array(x.length);
  let s = 0;
  for (let i = 0; i < x.length; i++) {
    const fc = typeof cutoff === "function" ? cutoff(i / SR) : cutoff;
    const a = 1 - Math.exp((-2 * Math.PI * fc) / SR);
    s += a * (x[i] - s);
    y[i] = s;
  }
  return y;
};
const highpass = (x, cutoff) => {
  const lp = lowpass(x, cutoff);
  return x.map((v, i) => v - lp[i]);
};

// 周波数を時間で変えられるオシレーター
const osc = (sec, freq, shape = "sine") => {
  const y = buf(sec);
  let ph = 0;
  for (let i = 0; i < y.length; i++) {
    const t = i / SR;
    const f = typeof freq === "function" ? freq(t) : freq;
    ph += f / SR;
    const p = ph % 1;
    y[i] =
      shape === "sine" ? Math.sin(2 * Math.PI * p)
      : shape === "saw" ? 2 * p - 1
      : shape === "square" ? (p < 0.5 ? 1 : -1)
      : 1 - 4 * Math.abs(p - 0.5); // tri
  }
  return y;
};
const noise = (sec) => buf(sec).map(() => rnd());

// 包絡線（アタック a 秒、指数減衰 decay 秒）
const env = (x, a, decay) =>
  x.map((v, i) => {
    const t = i / SR;
    const att = a > 0 ? Math.min(1, t / a) : 1;
    return v * att * Math.exp(-t / decay);
  });
// 山なりの包絡（whoosh 用）
const swell = (x, peakAt) =>
  x.map((v, i) => {
    const t = i / SR / (x.length / SR);
    const p = peakAt;
    const e = t < p ? t / p : 1 - (t - p) / (1 - p);
    return v * Math.pow(Math.max(0, e), 1.6);
  });

const mix = (...xs) => {
  const n = Math.max(...xs.map((x) => x.length));
  const y = new Float32Array(n);
  for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i];
  return y;
};
const gain = (x, g) => x.map((v) => v * g);
const delay = (x, sec) => {
  const d = Math.round(sec * SR);
  const y = new Float32Array(x.length + d);
  y.set(x, d);
  return y;
};

// ピークを -1 dBFS にそろえて書き出す（音量は動画側で決める）
const write = (name, x) => {
  // 最後の 5ms はフェードアウト（プツッ防止）
  const f = Math.round(0.005 * SR);
  for (let i = 0; i < f; i++) x[x.length - 1 - i] *= i / f;
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0 ? Math.pow(10, -1 / 20) / peak : 1;
  const data = Buffer.alloc(44 + x.length * 2);
  data.write("RIFF", 0);
  data.writeUInt32LE(36 + x.length * 2, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(SR, 24);
  data.writeUInt32LE(SR * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), 44 + i * 2);
  }
  writeFileSync(`${OUT}/${name}.wav`, data);
  console.log(`${name}.wav  ${(x.length / SR).toFixed(2)}s`);
};

// ---- 場面転換のシュッ ----
write("whoosh", swell(lowpass(highpass(noise(0.45), 400), (t) => 600 + 5000 * Math.sin(Math.PI * Math.min(1, t / 0.45))), 0.55));

// ---- ドン（タイトル・大きな文字）----
write(
  "impact",
  mix(
    env(osc(0.9, (t) => 40 + 90 * Math.exp(-t / 0.05)), 0.002, 0.28),
    gain(env(lowpass(noise(0.4), 1800), 0.001, 0.06), 0.6),
  ),
);

// ---- 数値バーが伸びる音（上昇トーン）----
write(
  "bar",
  lowpass(
    env(mix(osc(0.5, (t) => 300 + 900 * (t / 0.5), "square"), gain(osc(0.5, (t) => 600 + 1800 * (t / 0.5)), 0.5)), 0.01, 0.3),
    4000,
  ),
);

// ---- 数値が決まるピコン ----
write("ding", mix(env(osc(0.6, 1318.5), 0.002, 0.18), gain(env(osc(0.6, 1975.5), 0.002, 0.12), 0.5)));

// ---- ビーム（ファンネル）----
write(
  "beam",
  mix(
    env(osc(0.55, (t) => 2400 * Math.exp(-t / 0.12) + 500, "saw"), 0.003, 0.18).map((v) => v * 0.6),
    gain(env(highpass(noise(0.55), 3000), 0.001, 0.08), 0.4),
  ),
);

// ---- ファンネル展開（細かい飛翔音）----
write(
  "funnel",
  mix(
    ...Array.from({ length: 6 }, (_, k) =>
      delay(gain(env(osc(0.25, (t) => 900 + k * 120 + 1500 * t, "tri"), 0.005, 0.07), 0.5), k * 0.06),
    ),
  ),
);

// ---- エネルギー切れ（下降トーン）----
write("powerdown", env(lowpass(osc(1.0, (t) => 880 * Math.pow(0.12, t), "square"), 2500), 0.01, 0.5));

// ---- ミサイル発射（シュゴー）----
write(
  "launch",
  mix(
    swell(lowpass(noise(1.3), (t) => 800 + 2500 * Math.exp(-t / 0.4)), 0.12),
    gain(env(osc(1.3, (t) => 70 + 30 * Math.exp(-t / 0.2)), 0.005, 0.25), 0.7),
  ),
);

// ---- 小爆発（迎撃）----
write(
  "boom",
  mix(
    env(lowpass(noise(1.0), (t) => 3000 * Math.exp(-t / 0.15) + 200), 0.002, 0.25),
    gain(env(osc(1.0, (t) => 55 + 60 * Math.exp(-t / 0.08)), 0.002, 0.3), 0.8),
  ),
);

// ---- ロックオン警告（ピピッ）----
write(
  "lock",
  mix(
    gain(env(osc(0.12, 2093, "square"), 0.002, 0.05), 0.4),
    delay(gain(env(osc(0.12, 2093, "square"), 0.002, 0.05), 0.4), 0.14),
  ),
);

// ---- 判定のハンコ（ダンッ＋金属っぽい響き）----
write(
  "stamp",
  mix(
    env(osc(0.8, (t) => 60 + 140 * Math.exp(-t / 0.03)), 0.001, 0.2),
    gain(env(osc(0.8, 523.25, "tri"), 0.002, 0.3), 0.25),
    gain(env(osc(0.8, 784, "tri"), 0.002, 0.25), 0.18),
    gain(env(lowpass(noise(0.2), 2500), 0.001, 0.03), 0.6),
  ),
);

// ---- 選択肢カードのポン ----
write("pop", env(osc(0.3, (t) => 500 + 700 * Math.exp(-t / 0.03)), 0.002, 0.08));
