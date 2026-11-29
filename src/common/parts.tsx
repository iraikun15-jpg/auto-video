import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { BLUE, BLUE_DARK, FONT, GOLD, INK, MUTED, PAPER, RED, RED_DARK, W } from "./theme";

// ---------- 動きの小道具 ----------
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (f: number, from: number, len: number) =>
  interpolate(f, [from, from + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
export const usePop = (f: number, from: number, damping = 12) => {
  const { fps } = useVideoConfig();
  return spring({ frame: f - from, fps, config: { damping, stiffness: 180, mass: 0.6 } });
};

// ---------- 効果音 ----------
export type SfxName =
  | "whoosh" | "impact" | "bar" | "ding" | "beam" | "funnel" | "powerdown"
  | "launch" | "boom" | "lock" | "stamp" | "pop";
const SFX_VOL: Record<SfxName, number> = {
  whoosh: 0.35, impact: 0.8, bar: 0.3, ding: 0.35, beam: 0.4, funnel: 0.35,
  powerdown: 0.4, launch: 0.55, boom: 0.6, lock: 0.3, stamp: 0.85, pop: 0.4,
};
export const Sfx: React.FC<{ name: SfxName; at: number; vol?: number }> = ({ name, at, vol = 1 }) => (
  <Sequence from={Math.max(0, Math.round(at))} layout="none">
    <Audio src={staticFile(`vs/sfx/${name}.wav`)} volume={SFX_VOL[name] * vol} />
  </Sequence>
);

// ---------- 文字 ----------
const stroke = (w: number, c = INK) => ({
  WebkitTextStroke: `${w}px ${c}`,
  paintOrder: "stroke fill" as const,
});
export const BigText: React.FC<{
  children: React.ReactNode;
  size: number;
  color?: string;
  strokeW?: number;
  style?: React.CSSProperties;
}> = ({ children, size, color = PAPER, strokeW = 14, style }) => (
  <div
    style={{
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.15,
      color,
      textAlign: "center",
      whiteSpace: "pre-line",
      ...stroke(strokeW),
      ...style,
    }}
  >
    {children}
  </div>
);

// 字幕（ナレーションの代わりに画面で読ませる）
export const Subtitle: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const p = ease(f, 0, 6);
  return (
    <div
      style={{
        marginLeft: 60,
        marginRight: 60,
        display: "flex",
        justifyContent: "center",
        opacity: p,
        transform: `translateY(${(1 - p) * 18}px)`,
      }}
    >
      <div
        style={{
          background: "rgba(10,14,26,0.82)",
          border: "4px solid rgba(255,255,255,0.9)",
          borderRadius: 26,
          padding: "22px 34px",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 54,
          lineHeight: 1.38,
          color: PAPER,
          textAlign: "center",
          maxWidth: 960,
        }}
      >
        {highlight(text)}
      </div>
    </div>
  );
};
// 数字と「」の中を金色で強調
const highlight = (text: string) => {
  const parts = text.split(/(「[^」]+」|(?<![-A-Za-z0-9])[0-9][0-9,.]*(?:km|kg|kW|m|t|倍|基)?|マッハ約2\.5)/g);
  return parts.map((p, i) =>
    /^(「|[0-9]|マッハ)/.test(p) && i % 2 === 1 ? (
      <span key={i} style={{ color: GOLD }}>
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{noBreak(p)}</React.Fragment>
    ),
  );
};
// 「F-15J」などの型式は途中で改行させない
const noBreak = (text: string) =>
  text.split(/([A-Za-z]+-[0-9A-Za-z]+)/g).map((p, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {p}
      </span>
    ) : (
      p
    ),
  );

// 画面注記（※推測を含みます など）
export const Note: React.FC<{ text: string; f: number }> = ({ text, f }) => (
  <div
    style={{
      textAlign: "center",
      opacity: ease(f, 0, 6),
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: 34,
      color: PAPER,
      textShadow: "0 0 8px rgba(0,0,0,0.9), 0 2px 3px rgba(0,0,0,0.9)",
    }}
  >
    {text}
  </div>
);

// ---------- 上部の対戦カード帯 ----------
export const VsHeader: React.FC<{ red: string; blue: string; f: number; top: number }> = ({ red, blue, f, top }) => {
  const p = ease(f, 0, 10);
  const side = (name: string, color: string, dark: string, dir: 1 | -1): React.CSSProperties => ({
    flex: 1,
    height: 120,
    background: `linear-gradient(${dir > 0 ? 90 : 270}deg, ${dark}, ${color})`,
    display: "flex",
    alignItems: "center",
    justifyContent: dir > 0 ? "flex-start" : "flex-end",
    padding: "0 40px",
    transform: `translateX(${(1 - p) * -dir * 500}px) skewX(${-12 * dir}deg)`,
  });
  return (
    <div style={{ position: "absolute", top, left: -30, right: -30, display: "flex", gap: 120 }}>
      <div style={side(red, RED, RED_DARK, 1)}>
        <BigText size={66} strokeW={0} style={{ transform: "skewX(12deg)" }}>
          {red}
        </BigText>
      </div>
      <div style={side(blue, BLUE, BLUE_DARK, -1)}>
        <BigText size={66} strokeW={0} style={{ transform: "skewX(-12deg)" }}>
          {blue}
        </BigText>
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 60,
          transform: `translate(-50%,-50%) scale(${p})`,
        }}
      >
        <BigText size={88} color={GOLD} strokeW={14}>
          VS
        </BigText>
      </div>
    </div>
  );
};

// ---------- 数値バー ----------
export type SpecSide = { value: number | null; text: string; unit: string };
export type Spec = {
  key: string;
  label: string;
  showAt: string;
  badgeAt?: string;
  badge?: string;
  red: SpecSide;
  blue: SpecSide;
};

const BAR_MAX = 380; // 片側のバーの最大長

const SideBar: React.FC<{ s: SpecSide; max: number; p: number; dir: 1 | -1; color: string; dark: string }> = ({
  s,
  max,
  p,
  dir,
  color,
  dark,
}) => {
  const len = s.value == null ? 0 : (s.value / max) * BAR_MAX * p;
  return (
    <div
      style={{
        width: BAR_MAX + 20,
        display: "flex",
        flexDirection: "column",
        alignItems: dir > 0 ? "flex-start" : "flex-end",
        gap: 6,
      }}
    >
      <div style={{ height: 46, width: BAR_MAX, display: "flex", justifyContent: dir > 0 ? "flex-start" : "flex-end" }}>
        {s.value == null ? (
          <div
            style={{
              width: BAR_MAX * p,
              height: 46,
              borderRadius: 10,
              border: `4px dashed ${MUTED}`,
              boxSizing: "border-box",
            }}
          />
        ) : (
          <div
            style={{
              width: len,
              height: 46,
              borderRadius: 10,
              background: `linear-gradient(${dir > 0 ? 270 : 90}deg, ${dark}, ${color})`,
              boxShadow: `0 0 18px ${color}`,
            }}
          />
        )}
      </div>
      <div style={{ opacity: clamp01(p * 2 - 0.6), textAlign: dir > 0 ? "left" : "right" }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: s.value == null ? 44 : 60,
            color: s.value == null ? "#D4DAE6" : PAPER,
            lineHeight: 1.1,
            ...stroke(8),
          }}
        >
          {s.text}
        </div>
        {s.unit ? (
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#DDE6F5", ...stroke(6) }}>{s.unit}</div>
        ) : null}
      </div>
    </div>
  );
};

export const SpecRow: React.FC<{ spec: Spec; f: number; badgeF: number | null }> = ({ spec, f, badgeF }) => {
  const appear = ease(f, 0, 8);
  const p = ease(f, 6, 22);
  const vals = [spec.red.value ?? 0, spec.blue.value ?? 0];
  const max = Math.max(...vals) || 1;
  const bp = badgeF == null ? 0 : usePopSafe(badgeF);
  return (
    <div
      style={{
        position: "relative",
        width: W,
        height: 184,
        opacity: appear,
        transform: `translateY(${(1 - appear) * 30}px)`,
      }}
    >
      <div style={{ position: "absolute", top: 12, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 2 }}>
        <div
          style={{
            background: PAPER,
            color: INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 34,
            padding: "4px 26px",
            borderRadius: 30,
          }}
        >
          {spec.label}
        </div>
      </div>
      <div style={{ position: "absolute", top: 14, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 170 }}>
        <SideBar s={spec.red} max={max} p={p} dir={-1} color={RED} dark={RED_DARK} />
        <SideBar s={spec.blue} max={max} p={p} dir={1} color={BLUE} dark={BLUE_DARK} />
      </div>
      {spec.badge && badgeF != null ? (
        <div
          style={{
            position: "absolute",
            left: 30,
            top: -34,
            zIndex: 3,
            transform: `scale(${bp}) rotate(-10deg)`,
            background: GOLD,
            color: INK,
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 44,
            padding: "6px 20px",
            borderRadius: 14,
            border: `5px solid ${INK}`,
          }}
        >
          {spec.badge}
        </div>
      ) : null}
    </div>
  );
};
// spring をフック外で使えるように（フレームだけで決まる）
const usePopSafe = (f: number) =>
  spring({ frame: f, fps: 30, config: { damping: 9, stiffness: 200, mass: 0.6 } });

// ---------- 判定・二択 ----------
export const Stamp: React.FC<{ text: string; f: number }> = ({ text, f }) => {
  const s = spring({ frame: f, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.7 } });
  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${3 - 2 * s}) rotate(-8deg)`,
        opacity: clamp01(f / 3),
        border: `10px solid ${GOLD}`,
        borderRadius: 20,
        padding: "8px 40px",
        background: "rgba(10,14,26,0.7)",
      }}
    >
      <BigText size={110} color={GOLD} strokeW={0}>
        {text}
      </BigText>
    </div>
  );
};

export const ChoiceCard: React.FC<{ text: string; color: string; dark: string; f: number; label: string }> = ({
  text,
  color,
  dark,
  f,
  label,
}) => {
  const s = spring({ frame: f, fps: 30, config: { damping: 10, stiffness: 180, mass: 0.6 } });
  return (
    <div
      style={{
        width: 900,
        height: 250,
        borderRadius: 34,
        background: `linear-gradient(135deg, ${color}, ${dark})`,
        border: `8px solid ${PAPER}`,
        boxShadow: `0 0 40px ${color}`,
        display: "flex",
        alignItems: "center",
        gap: 30,
        padding: "0 40px",
        boxSizing: "border-box",
        transform: `scale(${s})`,
      }}
    >
      <div
        style={{
          width: 130,
          height: 130,
          borderRadius: 70,
          background: PAPER,
          color: dark,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {label}
      </div>
      <BigText size={58} strokeW={0} style={{ textAlign: "left" }}>
        {text}
      </BigText>
    </div>
  );
};

// 空の背景（高空）
export const Sky: React.FC<{ f: number; tint?: string }> = ({ f, tint }) => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{ background: "linear-gradient(180deg, #06183D 0%, #123F86 38%, #3F86CF 70%, #A7D3F2 100%)" }}
    />
    {tint ? <AbsoluteFill style={{ background: tint }} /> : null}
    <svg width={W} height={1920} style={{ position: "absolute" }}>
      {CLOUDS.map((c, i) => {
        const x = ((c.x - f * c.v) % 1500 + 1500) % 1500 - 200;
        return <ellipse key={i} cx={x} cy={c.y} rx={c.rx} ry={c.ry} fill="#FFFFFF" opacity={c.o} />;
      })}
    </svg>
  </AbsoluteFill>
);
const CLOUDS = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => (Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
  const a = Math.abs(r(1));
  return {
    x: Math.abs(r(2)) * 1500,
    y: 1350 + a * 560,
    rx: 160 + Math.abs(r(3)) * 260,
    ry: 40 + Math.abs(r(4)) * 50,
    o: 0.25 + a * 0.45,
    v: 1.5 + a * 4,
  };
});
