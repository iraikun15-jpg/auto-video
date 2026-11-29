// VS Short の1回分を out/vs/<id>/ に書き出す
//  ① <id>.mp4（字幕・BGM・効果音入り）
//  ② <id>_thumbnail.png
//  ③ <id>_timing.md（字幕1行ごとの実尺）
// 使い方: node scripts/render-vs.mjs kyubeley-vs-f15j
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { loadTimeline } from "./vs-timeline.mjs";

const id = process.argv[2] ?? "kyubeley-vs-f15j";
const OUT = `out/vs/${id}`;
mkdirSync(OUT, { recursive: true });

// 効果音を合成（毎回同じ音になる）
execFileSync("node", ["scripts/synth-vs-sfx.mjs"], { stdio: "inherit" });

const remotion = (...args) => execFileSync("npx", ["remotion", ...args], { stdio: "inherit" });
remotion("render", "src/vs-index.ts", `VS-${id}`, `${OUT}/${id}.mp4`, "--codec=h264", "--audio-codec=aac", "--log=warn");
remotion("still", "src/vs-index.ts", `VS-${id}-thumb`, `${OUT}/${id}_thumbnail.png`, "--log=warn");

// ---- 検証 ----
const probe = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-count_frames", "-show_streams", "-of", "json", `${OUT}/${id}.mp4`], {
    encoding: "utf8",
  }),
);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const tl = loadTimeline(id);
const frames = Number(v.nb_read_frames);
if (v.width !== 1080 || v.height !== 1920) throw new Error(`解像度が違います: ${v.width}x${v.height}`);
if (frames !== tl.total) throw new Error(`フレーム数: 想定${tl.total} / 実際${frames}`);
if (!a) throw new Error("音声トラックがありません");

// ffmpeg は結果を stderr に出すので、sh 経由でまとめて受け取る
const loudErr = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i ${OUT}/${id}.mp4 -af ebur128=peak=true -f null - 2>&1`], {
  encoding: "utf8",
});
const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(loudErr.split("Summary:")[1])?.[1]);
const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(loudErr.split("Summary:")[1])?.[1]);

const fps = tl.ep.fps;
const sec = (f) => (f / fps).toFixed(2);
const rows = tl.lines.map(
  (l) => `| ${l.id} | ${sec(l.from)} | ${sec(l.from + l.dur)} | ${sec(l.dur)} | ${l.text}${l.note ? `<br>${l.note}` : ""} |`,
);
const md = `# ${tl.ep.title} タイミング表

- 解像度: ${v.width}×${v.height} / ${fps}fps / H.264 ＋ AAC
- 実尺: **${sec(frames)}秒（${frames}フレーム）**
- 音量: ${I} LUFS / ピーク ${peak} dBFS（目安 -14〜-16 LUFS・ピーク -1 dB 以下）
- 音: BGM・効果音のみ（ナレーションなし）。どちらも自前で合成

| 行 | 開始(秒) | 終了(秒) | 長さ(秒) | 字幕・注記 |
|---|---|---|---|---|
${rows.join("\n")}
`;
writeFileSync(`${OUT}/${id}_timing.md`, md);
console.log(md);
if (!(I <= -13.5 && I >= -16.5)) console.warn(`⚠ ラウドネスが目安から外れています: ${I} LUFS`);
if (!(peak <= -1)) console.warn(`⚠ ピークが -1 dB を超えています: ${peak} dBFS`);
