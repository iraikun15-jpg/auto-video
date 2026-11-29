// キュベレイ vs F-15J：台本・読み・設定（JSON）＋回固有の場面
import type { EpisodeBundle, Episode } from "../../common/VsShort";
import { ChoiceScene, RuleScene, SpecScene, VerdictScene } from "../../common/scenes";
import episode from "./episode.json";
import lines from "./lines.json";
import yomi from "./yomi.json";
import { CounterScene, FunnelScene, HookScene, LimitScene, MissileScene } from "./Scenes";

export const kyubeleyVsF15j: EpisodeBundle = {
  episode: episode as unknown as Episode,
  lines,
  yomi,
  noHeader: ["hook"],
  scenes: {
    hook: HookScene,
    rule: RuleScene,
    spec: SpecScene,
    funnel: FunnelScene,
    limit: LimitScene,
    missile: MissileScene,
    counter: CounterScene,
    verdict: VerdictScene,
    choice: ChoiceScene,
  },
};
