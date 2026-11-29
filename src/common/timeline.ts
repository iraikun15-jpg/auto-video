// lines.json（台本）と yomi.json（読み辞書）から、各行の表示時間を決める。
// 無音版では「字幕を読み終えられる長さ」、音声版では読み上げの長さの見積もりになる。

export type Line = { id: string; scene: string; text: string; note?: string };
export type ReadingCfg = { moraPerSec: number; padSec: number; minSec: number };
export type TimedLine = Line & { from: number; dur: number };
export type SceneSpan = { key: string; from: number; dur: number; lines: TimedLine[] };

// 読みに置き換えてから、記号・空白を除いた文字数を数える（かな1文字≒1拍として扱う）
export const readingLength = (text: string, yomi: Record<string, string>): number => {
  let s = text;
  const keys = Object.keys(yomi)
    .filter((k) => !k.startsWith("_"))
    .sort((a, b) => b.length - a.length);
  for (const k of keys) s = s.split(k).join(yomi[k]);
  return s.replace(/[\s、。！？「」（）・,.!?"'ー―]/g, "").length;
};

export const buildTimeline = (
  lines: Line[],
  yomi: Record<string, string>,
  cfg: ReadingCfg,
  fps: number,
  tailSec: number,
) => {
  let t = 0;
  const timed: TimedLine[] = lines.map((l) => {
    const sec = Math.max(cfg.minSec, readingLength(l.text, yomi) / cfg.moraPerSec + cfg.padSec);
    const dur = Math.round(sec * fps);
    const tl = { ...l, from: t, dur };
    t += dur;
    return tl;
  });
  // 最後の行は少し長く残す
  const last = timed[timed.length - 1];
  last.dur += Math.round(tailSec * fps);
  const total = last.from + last.dur;

  const scenes: SceneSpan[] = [];
  for (const l of timed) {
    const cur = scenes[scenes.length - 1];
    if (cur && cur.key === l.scene) {
      cur.lines.push(l);
      cur.dur = l.from + l.dur - cur.from;
    } else {
      scenes.push({ key: l.scene, from: l.from, dur: l.dur, lines: [l] });
    }
  }
  return { lines: timed, scenes, total };
};
