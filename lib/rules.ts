/* 第四类动态规则解析层：纯函数，零 UI 依赖。
 * 统一负责把 ClueDef / Choice 按当前 (sanity, anchorActive) 解析为可见内容，
 * 并标记该条规则是否正被月光篡改，供线索本 / 提示助手 / 对话助手复用。 */

import type { Choice, ClueDef, ClueId, ContentStage, GameState } from "./types";
import { contentStage } from "./sanity";

export interface ResolvedClue {
  id: ClueId;
  title: string;
  body: string;
  /** 当前展示的认知档位 */
  stage: ContentStage;
  /** 当前是否处于锚点校准还原态 */
  anchored: boolean;
  /** 若不启用锚点，当前理智下该条规则原本是否会被篡改 */
  tamperedUnderMoon: boolean;
  /** 在当前展示文本中是否已经呈现篡改版 */
  showingTampered: boolean;
  /** 仅当 anchorActive 且原本会被篡改时为 true，供 UI 显示对照差异 */
  revealedDiff: boolean;
  /** 可选异常注脚 */
  tamperHint?: string;
  /** 玩家是否曾在清醒/锚点状态下看过原文 */
  seenClear: boolean;
  /** 原文（仅在 revealedDiff 为 true 或 stage === "clear" 时暴露，避免未锚定时剧透） */
  clearBody?: string;
  /** 当前月相下的污染版（仅在 revealedDiff 为 true 时返回，方便对比） */
  moonBody?: string;
  kind: NonNullable<ClueDef["kind"]>;
}

/** 根据给定认知档位选取线索文本（缺省时回退 warped → clear） */
function pickVariant(def: ClueDef, stage: ContentStage): {
  title: string;
  body: string;
  tamperHint?: string;
  usedTampered: boolean;
} {
  if (!def.tamperable || !def.variants || stage === "clear") {
    return { title: def.title, body: def.body, usedTampered: false };
  }
  const hit =
    stage === "corrupted"
      ? def.variants.corrupted ?? def.variants.warped
      : def.variants.warped;
  if (!hit) {
    return { title: def.title, body: def.body, usedTampered: false };
  }
  return {
    title: hit.title ?? def.title,
    body: hit.body,
    tamperHint: hit.tamperHint,
    usedTampered: true,
  };
}

export function resolveClue(
  id: ClueId,
  clueMap: Record<ClueId, ClueDef>,
  state: Pick<GameState, "sanity" | "anchorActive" | "seenClearClues">,
): ResolvedClue {
  const def = clueMap[id];
  const moonStage = contentStage(state.sanity, false);
  const effectiveStage = contentStage(state.sanity, state.anchorActive);
  const moonPick = pickVariant(def, moonStage);
  const activePick = pickVariant(def, effectiveStage);
  const revealedDiff = state.anchorActive && moonPick.usedTampered;

  return {
    id,
    title: activePick.title,
    body: activePick.body,
    stage: effectiveStage,
    anchored: state.anchorActive,
    tamperedUnderMoon: moonPick.usedTampered,
    showingTampered: activePick.usedTampered,
    revealedDiff,
    tamperHint: revealedDiff ? moonPick.tamperHint ?? "这道冷银改痕的起笔回钩，莫名让你手腕一紧。" : activePick.tamperHint,
    seenClear: state.seenClearClues.includes(id),
    clearBody: effectiveStage === "clear" ? def.body : undefined,
    moonBody: revealedDiff ? moonPick.body : undefined,
    kind: def.kind ?? (def.tamperable ? "rule" : "evidence"),
  };
}

export function resolveChoiceLabel(
  choice: Choice,
  state: Pick<GameState, "sanity" | "anchorActive">,
): string {
  const stage = contentStage(state.sanity, state.anchorActive);
  if (stage === "clear" || !choice.labelVariants) return choice.label;
  if (stage === "corrupted") {
    return choice.labelVariants.corrupted ?? choice.labelVariants.warped ?? choice.label;
  }
  return choice.labelVariants.warped ?? choice.label;
}

export function isChoiceCorruptVisible(
  choice: Choice,
  state: Pick<GameState, "sanity" | "anchorActive">,
): boolean {
  if (!choice.corruptOnly) return true;
  // 锚点激活时，低理智诱导选项会现出原形/隐去
  const stage = contentStage(state.sanity, state.anchorActive);
  return stage !== "clear";
}

export function countTamperedUnderMoon(
  clueIds: ClueId[],
  clueMap: Record<ClueId, ClueDef>,
  sanity: number,
): number {
  const moonStage = contentStage(sanity, false);
  if (moonStage === "clear") return 0;
  return clueIds.filter((id) => pickVariant(clueMap[id], moonStage).usedTampered).length;
}
