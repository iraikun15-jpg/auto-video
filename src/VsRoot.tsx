import React from "react";
import { Composition, Still } from "remotion";
import { timelineOf, VsShort } from "./common/VsShort";
import { VS_EPISODES } from "./episodes";
import { Thumbnail as KyubeleyThumb } from "./episodes/kyubeley-vs-f15j/Thumbnail";

// VS Short 専用の入口（src/vs-index.ts から読む）。既存の第2話・怪獣とは別に書き出す
const THUMBS: Record<string, React.FC> = { "kyubeley-vs-f15j": KyubeleyThumb };

// props に部品（関数）を入れると書き出し時に受け渡せないので、回ごとに包む
const wrap = (b: (typeof VS_EPISODES)[number]): React.FC<{ subtitles: boolean }> => {
  const C: React.FC<{ subtitles: boolean }> = ({ subtitles }) => <VsShort bundle={b} subtitles={subtitles} />;
  return C;
};
const COMPS = VS_EPISODES.map(wrap);

export const VsRoot: React.FC = () => (
  <>
    {VS_EPISODES.map((b, i) => {
      const tl = timelineOf(b);
      return (
        <React.Fragment key={b.episode.id}>
          <Composition
            id={`VS-${b.episode.id}`}
            component={COMPS[i]}
            width={1080}
            height={1920}
            fps={b.episode.fps}
            durationInFrames={tl.total}
            defaultProps={{ subtitles: true }}
          />
          {THUMBS[b.episode.id] ? (
            <Still id={`VS-${b.episode.id}-thumb`} component={THUMBS[b.episode.id]} width={1080} height={1920} />
          ) : null}
        </React.Fragment>
      );
    })}
  </>
);
