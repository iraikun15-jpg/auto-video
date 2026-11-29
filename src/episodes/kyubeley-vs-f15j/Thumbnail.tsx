import React from "react";
import { AbsoluteFill } from "remotion";
import { BigText, Sky } from "../../common/parts";
import { BLUE, FONT, GOLD, INK, RED, W } from "../../common/theme";
import { Fighter, MobileSuit } from "./Silhouettes";

// サムネイル（1080×1920）
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <Sky f={0} />
    <svg width={W} height={1920} style={{ position: "absolute" }}>
      <path d={`M 0 0 L ${W * 0.62} 0 L ${W * 0.38} 1920 L 0 1920 Z`} fill={RED} opacity={0.3} />
      <path d={`M ${W * 0.62} 0 L ${W} 0 L ${W} 1920 L ${W * 0.38} 1920 Z`} fill={BLUE} opacity={0.3} />
      <MobileSuit x={300} y={900} s={1.05} glow={1} />
      <Fighter x={800} y={940} s={1.0} angle={-90} burner={1} />
    </svg>
    <div style={{ position: "absolute", top: 230, left: 0, right: 0 }}>
      <BigText size={120} color="#FF5A6A" strokeW={18}>
        キュベレイ
      </BigText>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 26 }}>
        <BigText size={96} color={GOLD} strokeW={16}>VS</BigText>
        <BigText size={120} color="#5FA2FF" strokeW={18}>F-15J</BigText>
      </div>
    </div>
    <div style={{ position: "absolute", top: 1320, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: GOLD,
          border: `10px solid ${INK}`,
          borderRadius: 28,
          padding: "14px 40px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 92,
          color: INK,
          transform: "rotate(-3deg)",
          textAlign: "center",
          lineHeight: 1.2,
        }}
      >
        推力2.9倍でも
        <br />
        勝てない？
      </div>
    </div>
  </AbsoluteFill>
);
