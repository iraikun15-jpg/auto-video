import { loadFont } from "@remotion/google-fonts/NotoSansJP";

// VS Short 共通の見た目
export const W = 1080;
export const H = 1920;
export const RED = "#E0283A"; // 赤／左
export const RED_DARK = "#8E1020";
export const BLUE = "#1F6FEB"; // 青／右
export const BLUE_DARK = "#0B3A8C";
export const GOLD = "#FFC83D";
export const INK = "#0E1320";
export const PAPER = "#FFFFFF";
export const MUTED = "#8A94A8";

// ショートの UI（上の検索欄・右のボタン・下の説明文）を避ける範囲
export const SAFE_TOP = 170;
export const SUB_Y = 1300; // 字幕の箱の上端
export const NOTE_Y = 1520; // 注記の上端

const { fontFamily } = loadFont("normal", {
  weights: ["900"],
  subsets: ["japanese", "latin"],
  ignoreTooManyRequestsWarning: true,
});
export const FONT = fontFamily;
