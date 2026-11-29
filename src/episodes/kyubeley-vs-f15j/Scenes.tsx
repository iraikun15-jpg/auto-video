import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { BigText, clamp01, ease, Sfx, usePop } from "../../common/parts";
import { BLUE, FONT, GOLD, INK, PAPER, RED, W } from "../../common/theme";
import type { SceneProps } from "../../common/VsShort";
import { Burst, Fighter, Funnel, MobileSuit, Missile } from "./Silhouettes";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);
const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({
  x,
  y,
  text,
  color = PAPER,
  size = 44,
  o = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - 400,
      width: 800,
      top: y,
      textAlign: "center",
      opacity: o,
      fontFamily: FONT,
      fontWeight: 900,
      fontSize: size,
      color,
      WebkitTextStroke: `8px ${INK}`,
      paintOrder: "stroke fill",
    }}
  >
    {text}
  </div>
);

// ---------------- 冒頭：2機が並び、推力差とタイトル ----------------
export const HookScene: React.FC<SceneProps> = ({ f, at }) => {
  const t2 = at("h2");
  const inL = ease(f, 0, 14);
  const pBadge = usePop(f, 8, 9);
  const pTitle = usePop(f, t2, 10);
  const bob = Math.sin(f / 9) * 8;
  return (
    <AbsoluteFill>
      {/* 斜めの赤青の分割 */}
      <Svg>
        <path d={`M 0 0 L ${W * 0.62} 0 L ${W * 0.38} 1920 L 0 1920 Z`} fill={RED} opacity={0.22} />
        <path d={`M ${W * 0.62} 0 L ${W} 0 L ${W} 1920 L ${W * 0.38} 1920 Z`} fill={BLUE} opacity={0.22} />
        <MobileSuit x={lerp(-200, 290, inL)} y={690 + bob} s={0.82} glow={1} />
        <Fighter x={lerp(1300, 800, inL)} y={720 - bob} s={0.85} angle={-90} burner={0.8 + 0.2 * Math.sin(f)} />
      </Svg>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            transform: `scale(${pBadge}) rotate(-4deg)`,
            background: GOLD,
            border: `8px solid ${INK}`,
            borderRadius: 24,
            padding: "10px 36px",
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 86,
            color: INK,
          }}
        >
          推力 約2.9倍
        </div>
      </div>
      {f >= t2 ? (
        <div style={{ position: "absolute", top: 1015, left: 0, right: 0, transform: `scale(${pTitle})` }}>
          <BigText size={104} color="#FF5A6A" strokeW={16}>
            キュベレイ
          </BigText>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 24 }}>
            <BigText size={84} color={GOLD} strokeW={14}>
              VS
            </BigText>
            <BigText size={104} color="#5FA2FF" strokeW={16}>
              F-15J
            </BigText>
          </div>
        </div>
      ) : null}
      <Sfx name="impact" at={8} />
      <Sfx name="impact" at={t2} />
    </AbsoluteFill>
  );
};

// ---------------- 転換：ファンネル10基のオールレンジ攻撃 ----------------
const CENTER = { x: 540, y: 930 };
const ringPos = (i: number, r: number, rot = 0) => {
  const a = (i / 10) * Math.PI * 2 + rot - Math.PI / 2;
  return { x: CENTER.x + Math.cos(a) * r, y: CENTER.y + Math.sin(a) * r * 0.85, a };
};

export const FunnelScene: React.FC<SceneProps> = ({ f, at }) => {
  const t2 = at("f2");
  const msY = 615;
  const launch = ease(f, 10, 30);
  const rot = f / 90;
  return (
    <AbsoluteFill>
      <Svg>
        <MobileSuit x={540} y={msY} s={0.55} glow={1} />
        {f >= t2 ? <Fighter x={CENTER.x} y={CENTER.y + 20} s={0.42} angle={-90} /> : null}
        {Array.from({ length: 10 }, (_, i) => {
          const start = { x: 540 + (i < 5 ? -95 : 95), y: msY - 40 };
          const end = ringPos(i, 330, rot);
          const t = clamp01(launch * 1.4 - i * 0.04);
          const x = lerp(start.x, end.x, t);
          const y = lerp(start.y, end.y, t);
          const ang = (Math.atan2(CENTER.y - y, CENTER.x - x) * 180) / Math.PI;
          // f2：順番にビーム
          const fireAt = t2 + 10 + i * 3;
          const beam = f >= fireAt && f < fireAt + 10;
          return (
            <g key={i}>
              {beam ? (
                <line
                  x1={x}
                  y1={y}
                  x2={CENTER.x + Math.cos(i) * 20}
                  y2={CENTER.y + 20 + Math.sin(i) * 20}
                  stroke="#FFE27A"
                  strokeWidth={10}
                  strokeLinecap="round"
                  opacity={1 - (f - fireAt) / 10}
                />
              ) : null}
              <Funnel x={x} y={y} s={1.3} angle={ang} />
            </g>
          );
        })}
        {f >= t2 + 10 ? (
          <circle cx={CENTER.x} cy={CENTER.y + 20} r={90} fill="#FFFFFF" opacity={0.35 * Math.max(0, Math.sin((f - t2) / 2))} />
        ) : null}
      </Svg>
      <Label x={540} y={360} text="ファンネル ×10" color={GOLD} size={64} o={ease(f, 14, 8)} />
      {f >= t2 ? (
        <div style={{ position: "absolute", top: 1180, left: 0, right: 0, transform: `scale(${usePop(f, t2)})` }}>
          <BigText size={78} color={GOLD}>
            オールレンジ攻撃
          </BigText>
        </div>
      ) : null}
      <Sfx name="funnel" at={10} />
      <Sfx name="funnel" at={22} />
      <Sfx name="impact" at={t2} vol={0.7} />
      {[0, 9, 18].map((d) => (
        <Sfx key={d} name="beam" at={t2 + 10 + d} />
      ))}
    </AbsoluteFill>
  );
};

// ---------------- 逆転の目①：ファンネルは近距離用・エネルギー切れ ----------------
export const LimitScene: React.FC<SceneProps> = ({ f, at }) => {
  const t2 = at("l2");
  const ms = { x: 270, y: 780 };
  const ring = ease(f, 4, 14);
  const drain = clamp01((f - t2 - 8) / 40);
  const back = ease(f, t2 + 52, 26);
  const fpos = [
    { x: 420, y: 640 },
    { x: 470, y: 820 },
    { x: 400, y: 980 },
  ];
  return (
    <AbsoluteFill>
      <Svg>
        <circle
          cx={ms.x}
          cy={ms.y}
          r={300 * ring}
          fill="rgba(224,40,58,0.12)"
          stroke="#FF8A96"
          strokeWidth={6}
          strokeDasharray="22 16"
        />
        <MobileSuit x={ms.x} y={ms.y} s={0.45} />
        <Fighter x={860} y={760} s={0.4} angle={180} />
        {fpos.map((p, i) => {
          const x = lerp(p.x, ms.x + (i - 1) * 60, back);
          const y = lerp(p.y, ms.y - 60, back);
          return (
            <g key={i} opacity={1 - back * 0.6}>
              <Funnel x={x} y={y} s={1.3} angle={back > 0 ? 180 : 0} charge={1 - drain} />
              {/* エネルギーのゲージ */}
              {f >= t2 ? (
                <g opacity={1 - back}>
                  <rect x={x - 45} y={y - 60} width={90} height={22} rx={6} fill="#10182A" stroke="#FFFFFF" strokeWidth={3} />
                  <rect
                    x={x - 41}
                    y={y - 56}
                    width={82 * (1 - drain)}
                    height={14}
                    rx={4}
                    fill={drain > 0.75 ? "#FF4D5E" : "#7CFF8A"}
                  />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* 届かない ×印 */}
        {f < t2 ? (
          <g opacity={ease(f, 20, 8)} transform="translate(860 760)">
            <line x1={-70} y1={-70} x2={70} y2={70} stroke="#FF4D5E" strokeWidth={18} strokeLinecap="round" />
            <line x1={70} y1={-70} x2={-70} y2={70} stroke="#FF4D5E" strokeWidth={18} strokeLinecap="round" />
          </g>
        ) : null}
      </Svg>
      <Label x={270} y={400} text="届く範囲" color="#FFB3BC" size={46} o={ring} />
      {f < t2 ? <Label x={860} y={880} text="届かない" color="#FF8A96" size={50} o={ease(f, 20, 8)} /> : null}
      {f >= t2 + 30 ? (
        <Label x={540} y={1110} text={back > 0 ? "母機へ戻って再充填" : "エネルギー切れ"} color={GOLD} size={64} />
      ) : null}
      <Sfx name="lock" at={20} />
      <Sfx name="powerdown" at={t2 + 8} />
      <Sfx name="whoosh" at={t2 + 50} />
    </AbsoluteFill>
  );
};

// ---------------- 逆転の目②：はるか遠くからミサイル、撃って離脱 ----------------
export const MissileScene: React.FC<SceneProps> = ({ f, at }) => {
  const t2 = at("m2");
  const t3 = at("m3");
  const ms = { x: 170, y: 760 };
  const R = 200; // センサー有効半径（模式）
  const jet = { x: 900, y: 760 };
  const fly = clamp01((f - t2 - 6) / 70);
  const turn = ease(f, t2 + 14, 20);
  const leave = ease(f, t2 + 30, 50);
  const mx = lerp(jet.x - 40, ms.x + R + 40, fly);
  const slam = f >= t3 ? usePop(f, t3, 9) : 0;
  return (
    <AbsoluteFill>
      <Svg>
        <circle cx={ms.x} cy={ms.y} r={R} fill="rgba(224,40,58,0.12)" stroke="#FF8A96" strokeWidth={5} strokeDasharray="18 14" />
        <MobileSuit x={ms.x} y={ms.y} s={0.3} />
        {/* 距離の矢印 */}
        <g opacity={ease(f, 6, 10)}>
          <line x1={ms.x + R + 10} y1={1000} x2={jet.x - 10} y2={1000} stroke={GOLD} strokeWidth={8} />
          <path d={`M ${ms.x + R + 10} 1000 l 26 -16 l 0 32 Z`} fill={GOLD} />
          <path d={`M ${jet.x - 10} 1000 l -26 -16 l 0 32 Z`} fill={GOLD} />
        </g>
        {f >= t2 + 6 && fly < 1 ? <Missile x={mx} y={jet.y + 50} s={1.1} angle={180} /> : null}
        <Fighter
          x={jet.x + leave * 260}
          y={jet.y - turn * 30}
          s={0.36}
          angle={lerp(180, 0, turn)}
          burner={0.4 + turn * 0.6}
        />
        {f < t2 + 6 ? <Missile x={jet.x - 10} y={jet.y + 50} s={1.1} angle={180} flame={false} /> : null}
      </Svg>
      <Label x={ms.x + 30} y={ms.y + R + 20} text="センサー有効半径 10.9km" color="#FFB3BC" size={34} o={ease(f, 4, 10)} />
      <Label x={(ms.x + R + jet.x) / 2 + 20} y={1030} text="数十km先から" color={GOLD} size={46} o={ease(f, 10, 10)} />
      <Label x={jet.x - 10} y={560} text="AAM-4" color="#BFE0FF" size={52} o={ease(f, 12, 8) * (1 - leave)} />
      {f >= t2 + 30 && f < t3 ? <Label x={760} y={560} text="撃ったら離脱" color={GOLD} size={56} o={ease(f, t2 + 30, 8)} /> : null}
      {f >= t3 ? (
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, transform: `scale(${slam})` }}>
          <BigText size={190} color={GOLD} strokeW={20}>
            距離
          </BigText>
        </div>
      ) : null}
      <Sfx name="lock" at={12} />
      <Sfx name="launch" at={t2 + 6} />
      <Sfx name="whoosh" at={t2 + 30} />
      <Sfx name="impact" at={t3} />
    </AbsoluteFill>
  );
};

// ---------------- キュベレイの一手：迎撃しながら間合いを詰める ----------------
export const CounterScene: React.FC<SceneProps> = ({ f, at }) => {
  const t2 = at("c2");
  const adv = interpolate(f, [0, t2 + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ms = { x: lerp(170, 470, adv), y: 780 };
  const jet = { x: 880, y: 780 };
  const ringR = interpolate(f, [t2, t2 + 24], [180, 470], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const inRange = f >= t2 + 24;
  // ミサイル3発と迎撃
  const missiles = [0, 1, 2].map((i) => {
    const s = 8 + i * 16;
    const hit = s + 28;
    const t = clamp01((f - s) / (hit - s));
    const y = jet.y - 90 + i * 90;
    const x = lerp(jet.x - 40, ms.x + 260, t);
    return { s, hit, x, y, t };
  });
  return (
    <AbsoluteFill>
      <Svg>
        <circle
          cx={ms.x}
          cy={ms.y}
          r={ringR}
          fill={inRange ? "rgba(255,200,61,0.12)" : "rgba(224,40,58,0.10)"}
          stroke={inRange ? GOLD : "#FF8A96"}
          strokeWidth={6}
          strokeDasharray="22 16"
        />
        <MobileSuit x={ms.x} y={ms.y} s={0.36} glow={1} />
        <Fighter x={jet.x} y={jet.y} s={0.36} angle={180} />
        {missiles.map((m, i) => {
          const fx = ms.x + 150;
          const fy = m.y;
          return (
            <g key={i}>
              {f >= m.s && f < m.hit ? <Missile x={m.x} y={m.y} angle={180} /> : null}
              {f >= m.s - 6 && f < t2 ? <Funnel x={fx} y={fy} s={1.2} angle={0} /> : null}
              {f >= m.hit - 4 && f < m.hit + 2 ? (
                <line x1={fx + 20} y1={fy} x2={m.x} y2={m.y} stroke="#FFE27A" strokeWidth={8} strokeLinecap="round" />
              ) : null}
              <Burst x={m.x} y={m.y} p={(f - m.hit) / 20} />
            </g>
          );
        })}
        {/* 間合いに入ったら、ファンネルが戦闘機を囲む */}
        {inRange
          ? Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 2 + f / 40;
              const r = lerp(260, 120, ease(f, t2 + 24, 20));
              return (
                <Funnel
                  key={i}
                  x={jet.x - 60 + Math.cos(a) * r * 0.6}
                  y={jet.y + Math.sin(a) * r}
                  s={1}
                  angle={(a * 180) / Math.PI + 180}
                />
              );
            })
          : null}
      </Svg>
      <Label x={540} y={400} text="迎え撃ちながら前進" color={GOLD} size={58} o={ease(f, 4, 8) * (1 - ease(f, t2, 6))} />
      {inRange ? (
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, transform: `scale(${usePop(f, t2 + 24, 9)})` }}>
          <BigText size={110} color={GOLD} strokeW={16}>
            間合い IN！
          </BigText>
        </div>
      ) : null}
      {missiles.map((m, i) => (
        <React.Fragment key={i}>
          <Sfx name="launch" at={m.s} vol={0.5} />
          <Sfx name="beam" at={m.hit - 4} vol={0.8} />
          <Sfx name="boom" at={m.hit} />
        </React.Fragment>
      ))}
      <Sfx name="whoosh" at={t2} />
      <Sfx name="impact" at={t2 + 24} />
      <Sfx name="funnel" at={t2 + 26} />
    </AbsoluteFill>
  );
};
