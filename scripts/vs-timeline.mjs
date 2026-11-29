// src/common/timeline.ts と同じ計算（書き出しスクリプトからタイミング表を作るため）
import { readFileSync } from "node:fs";

export const loadTimeline = (id) => {
  const dir = `src/episodes/${id}`;
  const ep = JSON.parse(readFileSync(`${dir}/episode.json`, "utf8"));
  const lines = JSON.parse(readFileSync(`${dir}/lines.json`, "utf8"));
  const yomi = JSON.parse(readFileSync(`${dir}/yomi.json`, "utf8"));
  const keys = Object.keys(yomi).filter((k) => !k.startsWith("_")).sort((a, b) => b.length - a.length);
  const len = (text) => {
    let s = text;
    for (const k of keys) s = s.split(k).join(yomi[k]);
    return s.replace(/[\s、。！？「」（）・,.!?"'ー―]/g, "").length;
  };
  const { moraPerSec, padSec, minSec } = ep.reading;
  let t = 0;
  const timed = lines.map((l) => {
    const dur = Math.round(Math.max(minSec, len(l.text) / moraPerSec + padSec) * ep.fps);
    const r = { ...l, from: t, dur };
    t += dur;
    return r;
  });
  timed[timed.length - 1].dur += Math.round(ep.tailSec * ep.fps);
  const total = timed.at(-1).from + timed.at(-1).dur;
  return { ep, lines: timed, total };
};
