/* 月相 & 理智值（SAN）系统：纯函数。
 * SAN 越低，月相越满，画面越冷灰/暗红，守则墨水越容易被月光改写。 */

import type { ContentStage, MoonPhase } from "./types";

export type SanityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface SanityState {
  level: SanityLevel;
  phase: MoonPhase;
  label: string;
  note: string | null;
}

const THRESHOLDS: {
  level: SanityLevel;
  phase: MoonPhase;
  label: string;
  max: number;
  note: string | null;
}[] = [
  {
    level: 5,
    phase: "eclipse",
    label: "月蚀吞没",
    max: 0,
    note: "最后一缕暗墨被白光浸透了……你听见头顶传来温柔的呼唤。",
  },
  {
    level: 4,
    phase: "blood",
    label: "血月临蚀",
    max: 14,
    note: "月色泛红。纸上的字几乎不再听话——快握紧地图虚线。",
  },
  {
    level: 3,
    phase: "full",
    label: "满月",
    max: 29,
    note: "满月当空，墨迹开始渗出陌生的字句。别轻易信守则。",
  },
  {
    level: 2,
    phase: "gibbous",
    label: "盈凸月",
    max: 49,
    note: "月光透进纸背，某些规则好像和你刚入园时读到的不太一样了。",
  },
  {
    level: 1,
    phase: "quarter",
    label: "上弦月",
    max: 74,
    note: "屏幕边缘泛起一层冷银色，远处似乎有谁在数数。",
  },
];

export const RECOVER_NOTE = "你压低呼吸，月色稍微退开了一点。";

export const ANCHOR_NOTE = "你攥紧了不反光的地图虚线——墨迹正在恢复原状。";

export function sanityState(sanity: number): SanityState {
  const s = Number.isFinite(sanity) ? Math.max(0, Math.min(100, sanity)) : 100;
  for (const t of THRESHOLDS) {
    if (s <= t.max) {
      return { level: t.level, phase: t.phase, label: t.label, note: t.note };
    }
  }
  return { level: 0, phase: "crescent", label: "残月", note: null };
}

export function sanityLevel(sanity: number): SanityLevel {
  return sanityState(sanity).level;
}

export function sanityPhase(sanity: number): MoonPhase {
  return sanityState(sanity).phase;
}

/**
 * 第四类核心：决定当前读取守则/选项时使用的认知档位。
 * - anchorActive 为 true 时，强制返回 "clear"（清醒原文）
 * - 否则：>=50 clear，30–49 warped，<=29 corrupted
 */
export function contentStage(sanity: number, anchorActive: boolean): ContentStage {
  if (anchorActive) return "clear";
  const s = Number.isFinite(sanity) ? sanity : 100;
  if (s >= 50) return "clear";
  if (s >= 30) return "warped";
  return "corrupted";
}

export function sanityNote(level: SanityLevel): string | null {
  const hit = THRESHOLDS.find((t) => t.level === level);
  return hit ? hit.note : null;
}

/** 给 <main> 使用的月相视觉 class */
export function sanityClass(sanity: number, anchorActive = false): string {
  if (anchorActive) return "moon-anchored";
  const { phase } = sanityState(sanity);
  return phase === "crescent" ? "" : `moon-${phase}`;
}

/** 极简 Unicode / 文本月相符号 */
export function moonGlyph(phase: MoonPhase): string {
  switch (phase) {
    case "crescent":
      return "☾";
    case "quarter":
      return "☽";
    case "gibbous":
      return "🌔";
    case "full":
      return "🌕";
    case "blood":
      return "◉";
    case "eclipse":
      return "🌑";
  }
}
