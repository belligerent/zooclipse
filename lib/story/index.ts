import type { StoryNode } from "../types";
import { CH1_NODES } from "./ch1-desk";
import { CH2_NODES } from "./ch2-rabbit";

export { CLUES } from "./clues";
export { ENDINGS } from "./endings";

export const START_NODE = "start";

/** 当前垂直切片已接入 Ch 1 + Ch 2（共 22 个节点），后续 Ch 3–Ch 6 可无缝合并至 81 节点 */
export const STORY: Record<string, StoryNode> = {
  ...CH1_NODES,
  ...CH2_NODES,
};

/** 目标完整体量常量（用于规划进度与测试校验） */
export const TARGET_SCOPE = {
  nodes: 81,
  endings: 12,
  clues: 24,
  puzzles: 6,
  routes: 4,
} as const;
