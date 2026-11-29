import React from "react";

// オリジナルの様式化シルエット（公式画像は使わない）。
// どちらも原点(0,0)が中心。SVG の <g> として置く。

// ---- 赤：大きな肩の殻と裾の広いスカートを持つ人型機 ----
export const MobileSuit: React.FC<{ x: number; y: number; s: number; glow?: number; flip?: boolean }> = ({
  x,
  y,
  s,
  glow = 0,
  flip = false,
}) => {
  const body = "#F1ECF4";
  const red = "#E0283A";
  const dark = "#7E0F1E";
  const line = "#1A0E14";
  const shell = (dir: 1 | -1) => (
    <g transform={`translate(${dir * 175} -70) rotate(${dir * 16})`}>
      <ellipse cx={0} cy={0} rx={140} ry={205} fill={red} stroke={line} strokeWidth={8} />
      <ellipse cx={dir * -18} cy={10} rx={92} ry={160} fill={dark} opacity={0.55} />
      <path d={`M ${dir * -60} -150 Q ${dir * 40} -200 ${dir * 90} -110`} stroke="#FF8A96" strokeWidth={10} fill="none" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* 背中の光（推進） */}
      {glow > 0 ? <ellipse cx={0} cy={60} rx={260} ry={300} fill="#FF6A7A" opacity={0.18 * glow} /> : null}
      {shell(-1)}
      {shell(1)}
      {/* 腕 */}
      <path d="M -90 -60 L -120 90 L -100 110 L -70 -40 Z" fill={body} stroke={line} strokeWidth={6} />
      <path d="M 90 -60 L 120 90 L 100 110 L 70 -40 Z" fill={body} stroke={line} strokeWidth={6} />
      {/* スカート */}
      <path d="M -62 40 L -165 280 Q 0 318 165 280 L 62 40 Z" fill={body} stroke={line} strokeWidth={8} />
      <path d="M -40 60 L -95 280 M 40 60 L 95 280" stroke="#C9C1D3" strokeWidth={6} />
      {/* 胸 */}
      <path d="M -82 -130 L 82 -130 L 58 50 L -58 50 Z" fill={body} stroke={line} strokeWidth={8} />
      <path d="M -50 -100 L 50 -100 L 36 -20 L -36 -20 Z" fill={red} stroke={line} strokeWidth={5} />
      {/* 脚の先 */}
      <path d="M -70 290 L -50 345 L -12 345 L -18 295 Z" fill={red} stroke={line} strokeWidth={6} />
      <path d="M 70 290 L 50 345 L 12 345 L 18 295 Z" fill={red} stroke={line} strokeWidth={6} />
      {/* 頭 */}
      <path d="M -40 -150 Q -44 -205 0 -214 Q 44 -205 40 -150 Z" fill={body} stroke={line} strokeWidth={7} />
      <rect x={-28} y={-182} width={56} height={14} rx={7} fill="#FFD23F" />
      <path d="M 0 -214 L 0 -240" stroke={red} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

// ---- 赤の子機（ファンネル）：小さな釣鐘形。向きは angle（度、0で右向き）----
export const Funnel: React.FC<{ x: number; y: number; s?: number; angle?: number; charge?: number }> = ({
  x,
  y,
  s = 1,
  angle = 0,
  charge = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <path d="M -26 -16 L 14 -9 Q 24 0 14 9 L -26 16 Q -34 0 -26 -16 Z" fill="#E0283A" stroke="#1A0E14" strokeWidth={4} />
    <circle cx={22} cy={0} r={6 + 3 * charge} fill="#FFE27A" opacity={0.35 + 0.65 * charge} />
  </g>
);

// ---- 青：双発・双尾翼の戦闘機（上から見た形）。機首は +x 方向 ----
export const Fighter: React.FC<{ x: number; y: number; s: number; angle?: number; burner?: number }> = ({
  x,
  y,
  s,
  angle = 0,
  burner = 0.6,
}) => {
  const skin = "#A9BACB";
  const shade = "#7D90A6";
  const line = "#0C1830";
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
      {/* アフターバーナーの炎 */}
      {burner > 0 ? (
        <>
          <path d={`M -205 -22 L ${-205 - 90 * burner} -14 L -205 -6 Z`} fill="#FFB547" opacity={0.9} />
          <path d={`M -205 6 L ${-205 - 90 * burner} 14 L -205 22 Z`} fill="#FFB547" opacity={0.9} />
          <path d={`M -205 -18 L ${-205 - 50 * burner} -14 L -205 -10 Z`} fill="#FFF2C2" />
          <path d={`M -205 10 L ${-205 - 50 * burner} 14 L -205 18 Z`} fill="#FFF2C2" />
        </>
      ) : null}
      {/* 主翼 */}
      <path d="M 50 -26 L -70 -175 L -112 -175 L -100 -30 Z" fill={skin} stroke={line} strokeWidth={6} />
      <path d="M 50 26 L -70 175 L -112 175 L -100 30 Z" fill={skin} stroke={line} strokeWidth={6} />
      {/* 水平尾翼 */}
      <path d="M -150 -28 L -190 -100 L -214 -100 L -206 -26 Z" fill={shade} stroke={line} strokeWidth={5} />
      <path d="M -150 28 L -190 100 L -214 100 L -206 26 Z" fill={shade} stroke={line} strokeWidth={5} />
      {/* 胴体 */}
      <path
        d="M 205 0 Q 150 -16 90 -22 L 60 -40 L -205 -30 L -205 30 L 60 40 L 90 22 Q 150 16 205 0 Z"
        fill={skin}
        stroke={line}
        strokeWidth={6}
      />
      {/* 垂直尾翼（上から見ると細い線） */}
      <path d="M -120 -34 L -200 -40" stroke={line} strokeWidth={10} strokeLinecap="round" />
      <path d="M -120 34 L -200 40" stroke={line} strokeWidth={10} strokeLinecap="round" />
      {/* キャノピー */}
      <ellipse cx={110} cy={0} rx={38} ry={11} fill="#2D4F7C" stroke={line} strokeWidth={4} />
      {/* 主翼の日の丸 */}
      <circle cx={-78} cy={-120} r={18} fill="#FFFFFF" />
      <circle cx={-78} cy={-120} r={13} fill="#D7263D" />
      <circle cx={-78} cy={120} r={18} fill="#FFFFFF" />
      <circle cx={-78} cy={120} r={13} fill="#D7263D" />
    </g>
  );
};

// ---- ミサイル（上から見た形）。先端は +x ----
export const Missile: React.FC<{ x: number; y: number; s?: number; angle?: number; flame?: boolean }> = ({
  x,
  y,
  s = 1,
  angle = 0,
  flame = true,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    {flame ? <path d="M -40 -6 L -95 0 L -40 6 Z" fill="#FFB547" /> : null}
    <path d="M -40 -6 L 30 -6 Q 46 0 30 6 L -40 6 Z" fill="#F3F5F8" stroke="#0C1830" strokeWidth={3} />
    <path d="M -40 -6 L -50 -16 L -30 -6 M -40 6 L -50 16 L -30 6" fill="#9FB0C4" stroke="#0C1830" strokeWidth={2} />
  </g>
);

// ---- 爆発 ----
export const Burst: React.FC<{ x: number; y: number; p: number; r?: number }> = ({ x, y, p, r = 70 }) => {
  if (p <= 0 || p >= 1) return null;
  const rr = r * (0.3 + 0.7 * Math.sqrt(p));
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      <circle r={rr} fill="#FFB547" />
      <circle r={rr * 0.6} fill="#FFF2C2" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={Math.cos(a) * rr}
            y1={Math.sin(a) * rr}
            x2={Math.cos(a) * rr * 1.5}
            y2={Math.sin(a) * rr * 1.5}
            stroke="#FFE27A"
            strokeWidth={6}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};
