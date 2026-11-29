import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Note, Sfx, Sky, Subtitle, VsHeader } from "./parts";
import type { Spec } from "./parts";
import { NOTE_Y, SAFE_TOP, SUB_Y } from "./theme";
import { buildTimeline, Line, ReadingCfg, SceneSpan } from "./timeline";

// episode.json の形（回ごとに中身だけ変える）
export type Episode = {
  id: string;
  title: string;
  fps: number;
  reading: ReadingCfg;
  tailSec: number;
  red: { name: string; sub: string };
  blue: { name: string; sub: string };
  conditions: string[];
  specs: Spec[];
  verdict: { winner: "red" | "blue"; headline: string; red: string; blue: string };
  choice: { red: string; blue: string };
  audio: { bgm: string; bgmVolume: number; stinger?: string };
  credit?: string;
};

// 回固有の場面に渡す情報
export type SceneProps = {
  f: number; // 場面の中のフレーム
  at: (lineId: string) => number; // その行が始まる場面内フレーム
  span: SceneSpan;
  ep: Episode;
};
export type SceneMap = Record<string, React.FC<SceneProps>>;

export type EpisodeBundle = {
  episode: Episode;
  lines: Line[];
  yomi: Record<string, string>;
  scenes: SceneMap;
  noHeader?: string[]; // 上の対戦カード帯を出さない場面
};

export const timelineOf = (b: EpisodeBundle) =>
  buildTimeline(b.lines, b.yomi, b.episode.reading, b.episode.fps, b.episode.tailSec);

const SceneHost: React.FC<{ b: EpisodeBundle; span: SceneSpan; Comp: React.FC<SceneProps> }> = ({ b, span, Comp }) => {
  const f = useCurrentFrame();
  const at = (id: string) => {
    const l = span.lines.find((x) => x.id === id);
    if (!l) throw new Error(`場面 ${span.key} に行 ${id} がありません`);
    return l.from - span.from;
  };
  return <Comp f={f} at={at} span={span} ep={b.episode} />;
};

const Header: React.FC<{ b: EpisodeBundle }> = ({ b }) => {
  const f = useCurrentFrame();
  return <VsHeader red={b.episode.red.name} blue={b.episode.blue.name} f={f} top={SAFE_TOP} />;
};
const SubHost: React.FC<{ text: string; note?: string }> = ({ text, note }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: text ? SUB_Y : NOTE_Y, display: "flex", flexDirection: "column", gap: 12 }}>
      {text ? <Subtitle text={text} f={f} /> : null}
      {note ? <Note text={note} f={f} /> : null}
    </div>
  );
};

export const VsShort: React.FC<{ bundle: EpisodeBundle; subtitles?: boolean }> = ({ bundle: b, subtitles = true }) => {
  const frame = useCurrentFrame();
  const tl = timelineOf(b);
  const { fps } = b.episode;
  const noHeader = new Set(b.noHeader ?? []);

  // 帯は「帯なし場面」が終わった最初の場面から最後まで続けて出す
  const headerSpans: { from: number; dur: number }[] = [];
  for (const s of tl.scenes) {
    if (noHeader.has(s.key)) continue;
    const last = headerSpans[headerSpans.length - 1];
    if (last && last.from + last.dur === s.from) last.dur += s.dur;
    else headerSpans.push({ from: s.from, dur: s.dur });
  }

  // BGM はタイトルのジングルが終わる（＝2つ目の場面）から入れる
  const bgmFrom = tl.scenes[1]?.from ?? 0;
  const bgmLen = tl.total - bgmFrom;
  const fadeOut = Math.round(1.2 * fps);

  return (
    <AbsoluteFill style={{ background: "#06183D" }}>
      <Sky f={frame} />
      {tl.scenes.map((s) => {
        const Comp = b.scenes[s.key];
        if (!Comp) throw new Error(`場面 ${s.key} の部品がありません`);
        return (
          <Sequence key={s.key + s.from} from={s.from} durationInFrames={s.dur} name={`場面:${s.key}`}>
            <SceneHost b={b} span={s} Comp={Comp} />
          </Sequence>
        );
      })}
      {headerSpans.map((h) => (
        <Sequence key={`hd${h.from}`} from={h.from} durationInFrames={h.dur} name="対戦カード帯">
          <Header b={b} />
        </Sequence>
      ))}
      {subtitles
        ? tl.lines.map((l) => (
            <Sequence key={`sub-${l.id}`} from={l.from} durationInFrames={l.dur} name={`字幕:${l.id}`}>
              <SubHost text={l.text} note={l.note} />
            </Sequence>
          ))
        : tl.lines
            .filter((l) => l.note)
            .map((l) => (
              <Sequence key={`note-${l.id}`} from={l.from} durationInFrames={l.dur} name={`注記:${l.id}`}>
                <SubHost text="" note={l.note} />
              </Sequence>
            ))}

      {/* ---- 音 ---- */}
      {b.episode.audio.stinger ? (
        <Sequence from={0} durationInFrames={bgmFrom + 6} name="ジングル">
          <Audio
            src={staticFile(b.episode.audio.stinger)}
            volume={(f) => 0.5 * interpolate(f, [bgmFrom - 8, bgmFrom + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          />
        </Sequence>
      ) : null}
      <Sequence from={bgmFrom} durationInFrames={bgmLen} name="BGM">
        <Audio
          loop
          src={staticFile(b.episode.audio.bgm)}
          volume={(f) =>
            b.episode.audio.bgmVolume *
            interpolate(f, [0, 10, bgmLen - fadeOut, bgmLen], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>
      {tl.scenes.slice(1).map((s) => (
        <Sfx key={`wh${s.from}`} name="whoosh" at={s.from - 4} />
      ))}
    </AbsoluteFill>
  );
};
