import React from "react";
import { AbsoluteFill } from "remotion";
import { BigText, ChoiceCard, ease, Sfx, SpecRow, Stamp, usePop } from "./parts";
import { BLUE, BLUE_DARK, FONT, GOLD, INK, PAPER, RED, RED_DARK } from "./theme";
import type { SceneProps } from "./VsShort";

// どの回でもそのまま使える場面（中身は episode.json から読む）

const CONTENT_TOP = 340; // 対戦カード帯の下

// 条件のチップ。最後の1つは2行目の台詞で出す（パイロット等の想定）
export const RuleScene: React.FC<SceneProps> = ({ f, span, ep }) => {
  const second = span.lines[1] ? span.lines[1].from - span.from : 0;
  const n = ep.conditions.length;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: CONTENT_TOP + 60, left: 0, right: 0, textAlign: "center" }}>
        <BigText size={84} color={GOLD} style={{ opacity: ease(f, 0, 8) }}>
          対戦条件
        </BigText>
      </div>
      <div
        style={{
          position: "absolute",
          top: CONTENT_TOP + 230,
          left: 90,
          right: 90,
          display: "flex",
          flexDirection: "column",
          gap: 34,
          alignItems: "center",
        }}
      >
        {ep.conditions.map((c, i) => {
          const start = i < n - 1 ? 6 + i * 8 : second + 4;
          const p = usePop(f, start, 11);
          return (
            <div
              key={c}
              style={{
                transform: `scale(${p})`,
                background: i < n - 1 ? PAPER : GOLD,
                color: INK,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 60,
                padding: "16px 50px",
                borderRadius: 60,
                border: `6px solid ${INK}`,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
      {ep.conditions.map((c, i) => (
        <Sfx key={c} name="pop" at={i < n - 1 ? 6 + i * 8 : second + 4} />
      ))}
    </AbsoluteFill>
  );
};

// 数値バーの表。各行は spec.showAt の台詞で伸び、badgeAt で倍率バッジが出る
export const SpecScene: React.FC<SceneProps> = ({ f, span, ep }) => {
  const lineStart = (id?: string) => {
    const l = span.lines.find((x) => x.id === id);
    return l ? l.from - span.from : null;
  };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: CONTENT_TOP + 30,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          gap: 0,
        }}
      >
        {ep.specs.map((s, i) => {
          const at = lineStart(s.showAt) ?? 0;
          // 同じ台詞で2行出るときは少しずらす
          const sameBefore = ep.specs.slice(0, i).filter((x) => x.showAt === s.showAt).length;
          const start = at + sameBefore * 24;
          const badge = lineStart(s.badgeAt);
          if (f < start) return <div key={s.key} style={{ height: 184 }} />;
          return <SpecRow key={s.key} spec={s} f={f - start} badgeF={badge != null && f >= badge ? f - badge : null} />;
        })}
      </div>
      {ep.specs.map((s, i) => {
        const at = lineStart(s.showAt) ?? 0;
        const sameBefore = ep.specs.slice(0, i).filter((x) => x.showAt === s.showAt).length;
        const start = at + sameBefore * 24;
        const badge = lineStart(s.badgeAt);
        return (
          <React.Fragment key={s.key}>
            <Sfx name="bar" at={start + 6} />
            <Sfx name="ding" at={start + 26} />
            {badge != null ? <Sfx name="impact" at={badge} /> : null}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// 判定：1行目でハンコと結論、2行目で負け側の「逆転の条件」を強調
export const VerdictScene: React.FC<SceneProps> = ({ f, span, ep }) => {
  const second = span.lines[1] ? span.lines[1].from - span.from : 9999;
  const v = ep.verdict;
  const panel = (side: "red" | "blue", text: string, active: boolean, start: number) => {
    const color = side === "red" ? RED : BLUE;
    const dark = side === "red" ? RED_DARK : BLUE_DARK;
    const p = usePop(f, start, 12);
    const name = side === "red" ? ep.red.name : ep.blue.name;
    return (
      <div
        style={{
          width: 440,
          height: 360,
          borderRadius: 30,
          background: `linear-gradient(160deg, ${color}, ${dark})`,
          border: `8px solid ${active ? GOLD : "rgba(255,255,255,0.6)"}`,
          boxShadow: active ? `0 0 50px ${GOLD}` : "none",
          transform: `scale(${p * (active ? 1.04 : 0.96)})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          padding: 20,
          boxSizing: "border-box",
        }}
      >
        <BigText size={58} strokeW={0}>
          {name}
        </BigText>
        <BigText size={40} color={active ? GOLD : PAPER} strokeW={8}>
          {text}
        </BigText>
      </div>
    );
  };
  const winRed = v.winner === "red";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: CONTENT_TOP + 40, left: 0, right: 0, textAlign: "center" }}>
        <Stamp text="判定" f={f - 2} />
      </div>
      <div style={{ position: "absolute", top: CONTENT_TOP + 260, left: 40, right: 40, opacity: ease(f, 14, 8) }}>
        <BigText size={70} color={PAPER}>
          {v.headline}
        </BigText>
      </div>
      <div
        style={{
          position: "absolute",
          top: CONTENT_TOP + 440,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 40,
        }}
      >
        {/* 勝ち側は最初から、負け側は2行目（逆転の条件）から光らせる */}
        {panel("red", v.red, winRed || f >= second, 20)}
        {panel("blue", v.blue, !winRed || f >= second, 26)}
      </div>
      <Sfx name="stamp" at={2} />
      {second < 9999 ? <Sfx name="ding" at={second} /> : null}
    </AbsoluteFill>
  );
};

export const ChoiceScene: React.FC<SceneProps> = ({ f, ep }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", top: CONTENT_TOP + 50, left: 0, right: 0, textAlign: "center" }}>
      <BigText size={92} color={GOLD} style={{ transform: `scale(${usePop(f, 0)})` }}>
        あなたはどっち派？
      </BigText>
    </div>
    <div
      style={{
        position: "absolute",
        top: CONTENT_TOP + 260,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 50,
      }}
    >
      <ChoiceCard label="A" text={ep.choice.blue} color={BLUE} dark={BLUE_DARK} f={f - 10} />
      <ChoiceCard label="B" text={ep.choice.red} color={RED} dark={RED_DARK} f={f - 20} />
    </div>
    <Sfx name="pop" at={10} />
    <Sfx name="pop" at={20} />
  </AbsoluteFill>
);
