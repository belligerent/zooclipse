import type { StoryNode } from "../types";
import { CH1_NODES } from "./ch1-desk";
import { CH2_NODES } from "./ch2-rabbit";
import { CH3_NODES } from "./ch3-elephant";
import { CH4_NODES } from "./ch4-office";
import { CH5_NODES } from "./ch5-aquarium";
import { CH6_NODES } from "./ch6-eclipse";

export { CLUES } from "./clues";
export { ENDINGS } from "./endings";

export const START_NODE = "start";

/** 各章共用同一张节点表，跨章节跳转与结局均按 ID 查找。 */
export const STORY: Record<string, StoryNode> = {
  ...CH1_NODES,
  ...CH2_NODES,
  ...CH3_NODES,
  ...CH4_NODES,
  ...CH5_NODES,
  ...CH6_NODES,
};

/** 目标完整体量常量（用于规划进度与测试校验） */
export const TARGET_SCOPE = {
  nodes: 81,
  endings: 12,
  clues: 24,
  puzzles: 6,
  routes: 4,
} as const;
