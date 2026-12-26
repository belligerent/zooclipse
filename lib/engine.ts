import type {
  Choice,
  ClueDef,
  ClueId,
  Condition,
  Effects,
  GameState,
  ProgressContext,
  Puzzle,
  StoryNode,
} from "./types";
import { contentStage } from "./sanity";
import { countTamperedUnderMoon, isChoiceCorruptVisible } from "./rules";

export const MAX_SANITY = 100;
export const START_SANITY = 86;
export const START_ANCHOR_CHARGES = 3;
export const MAX_ANCHOR_CHARGES = 5;
export const NODE_COST = 2;
export const PUZZLE_FAIL_COST = 8;

export function createState(startNode: string): GameState {
  return {
    nodeId: startNode,
    clues: [],
    flags: {},
    sanity: START_SANITY,
    anchorCharges: START_ANCHOR_CHARGES,
    anchorActive: false,
    anchorCalibrated: false,
    seenClearClues: [],
    detectedTamperCount: 0,
    visited: [startNode],
    undoCount: 0,
    shift: { errors: 0, lionError: false, inkUsed: false, distinct: 0, survived: false },
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function applyEffects(state: GameState, effects?: Effects): GameState {
  if (!effects) return state;
  const clues = new Set(state.clues);
  const seenClear = new Set(state.seenClearClues);
  const isClearNow = contentStage(state.sanity, state.anchorActive) === "clear";
  (effects.clues ?? []).forEach((c) => {
    clues.add(c);
    if (isClearNow) seenClear.add(c);
  });
  const flags = { ...state.flags };
  (effects.flags ?? []).forEach((f) => {
    flags[f] = true;
  });
  return {
    ...state,
    ...(state.shift && (effects.anchorCharges ?? 0) < 0
      ? { shift: { ...state.shift, inkUsed: true } } : {}),
    clues: [...clues],
    seenClearClues: [...seenClear],
    flags,
    sanity: clamp(state.sanity + (effects.sanity ?? 0), 0, MAX_SANITY),
    anchorCharges: clamp(
      state.anchorCharges + (effects.anchorCharges ?? 0),
      0,
      MAX_ANCHOR_CHARGES,
    ),
  };
}

export function meetsCondition(
  state: GameState,
  condition?: Condition,
  ctx?: ProgressContext,
): boolean {
  if (!condition) return true;
  if (condition.anyEnding && !ctx?.anyEnding) return false;
  if (condition.clues && !condition.clues.every((c) => state.clues.includes(c))) {
    return false;
  }
  if (condition.flags && !condition.flags.every((f) => state.flags[f])) {
    return false;
  }
  if (condition.maxSanity !== undefined && state.sanity > condition.maxSanity) {
    return false;
  }
  if (condition.minSanity !== undefined && state.sanity < condition.minSanity) {
    return false;
  }
  if (
    condition.minAnchorCharges !== undefined &&
    state.anchorCharges < condition.minAnchorCharges
  ) {
    return false;
  }
  if (condition.minUndo !== undefined && state.undoCount < condition.minUndo) {
    return false;
  }
  if (
    condition.minDetectedTamper !== undefined &&
    state.detectedTamperCount < condition.minDetectedTamper
  ) {
    return false;
  }
  return true;
}

export function isChoiceAvailable(
  state: GameState,
  choice: Choice,
  ctx?: ProgressContext,
): boolean {
  return meetsCondition(state, choice.if, ctx);
}

export function isChoiceVisible(state: GameState, choice: Choice): boolean {
  if (!isChoiceCorruptVisible(choice, state)) return false;
  if (choice.onlyIf && !meetsCondition(state, choice.onlyIf)) return false;
  if (choice.hideIf && meetsCondition(state, choice.hideIf)) return false;
  return true;
}

export function enterNode(
  state: GameState,
  node: StoryNode,
  opts?: { free?: boolean },
): GameState {
  const base: GameState = { ...state, anchorActive: false, anchorCalibrated: false };
  const applied = applyEffects(base, node.enter);
  const cost = node.ending ? 0 : opts?.free ? 0 : NODE_COST;
  const visited = applied.visited.includes(node.id)
    ? applied.visited
    : [...applied.visited, node.id];
  return {
    ...applied,
    nodeId: node.id,
    sanity: clamp(applied.sanity - cost, 0, MAX_SANITY),
    visited,
  };
}

export function moveTo(
  state: GameState,
  nodes: Record<string, StoryNode>,
  nodeId: string,
  opts?: { free?: boolean; beforeSanity?: number },
): GameState {
  const node = nodes[nodeId];
  if (!node) throw new Error(`未找到剧情节点: ${nodeId}`);
  const next = enterNode(state, node, opts);
  const before = opts?.beforeSanity ?? state.sanity;
  if (!opts?.free && !node.ending && before > 0 && before < 15 && next.sanity > 0) {
    next.shift = { distinct: 0, ...next.shift, survived: true };
  }
  return next;
}

export function choose(
  state: GameState,
  nodes: Record<string, StoryNode>,
  choice: Choice,
  ctx?: ProgressContext,
): GameState {
  if (!isChoiceVisible(state, choice) || !isChoiceAvailable(state, choice, ctx)) {
    throw new Error(`选项不可用: ${choice.label}`);
  }
  const withEffects = applyEffects(state, choice.effects);
  return moveTo(withEffects, nodes, choice.to, { beforeSanity: state.sanity });
}

/** 仅在本幕首次校验出篡改时扣墨。detected 只计本次新识破的条数。 */
export function activateAnchor(
  state: GameState,
  clueMap: Record<ClueId, ClueDef>,
): { ok: boolean; state: GameState; detected: number } {
  if (state.anchorActive) {
    return { ok: true, state, detected: 0 };
  }
  if (state.anchorCalibrated) {
    return { ok: true, state: { ...state, anchorActive: true }, detected: 0 };
  }
  const detected = countTamperedUnderMoon(state.clues, clueMap, state.sanity);
  if (!detected) {
    return { ok: true, state, detected: 0 };
  }
  if (state.anchorCharges <= 0) {
    return { ok: false, state, detected: 0 };
  }
  const seenClear = new Set(state.seenClearClues);
  state.clues.forEach((c) => seenClear.add(c));
  return {
    ok: true,
    detected,
    state: {
      ...state,
      anchorCharges: state.anchorCharges - 1,
      anchorActive: true,
      anchorCalibrated: true,
      // R1–R8 都有两档篡改，线索只增不减。一次校准覆盖手上所有已改写的规则。
      shift: { survived: false, ...state.shift, inkUsed: true, distinct: Math.max(state.shift?.distinct ?? 0, detected) },
      seenClearClues: [...seenClear],
      detectedTamperCount: state.detectedTamperCount + detected,
    },
  };
}

export function deactivateAnchor(state: GameState): GameState {
  if (!state.anchorActive) return state;
  // 旧档中仍握住虚线，说明此前已扣墨。
  return { ...state, anchorActive: false, anchorCalibrated: state.anchorCalibrated ?? true };
}

/** 规范化 spot-diff 多选答案（按字典序用 | 拼接） */
export function normalizeSpotDiff(input: string): string {
  return input
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean)
    .sort()
    .join("|");
}

export function solvePuzzle(
  state: GameState,
  nodes: Record<string, StoryNode>,
  node: StoryNode,
  input: string,
): { ok: boolean; state: GameState; message: string } {
  const puzzle = node.puzzle as Puzzle;
  const value = input.trim();
  const ok =
    puzzle.kind === "assemble"
      ? value === puzzle.answer
      : puzzle.kind === "spot-diff"
        ? normalizeSpotDiff(value) === normalizeSpotDiff(puzzle.answer)
        : puzzle.kind === "quiz"
          ? value.toUpperCase() === puzzle.answer.toUpperCase()
          : value === puzzle.answer;

  if (!ok) {
    const failed = state.shift ? {
      ...state,
      shift: {
        ...state.shift,
        errors: (state.shift.errors ?? 0) + 1,
        lionError: node.id === "lion_quiz" ? true : state.shift.lionError,
      },
    } : state;
    return {
      ok: false,
      state: puzzle.failTo
        ? moveTo(failed, nodes, puzzle.failTo)
        : applyEffects(failed, { sanity: -(puzzle.failSanity ?? PUZZLE_FAIL_COST) }),
      message: puzzle.failText,
    };
  }
  const next = applyEffects(state, puzzle.successEffects);
  return {
    ok: true,
    state: moveTo(next, nodes, puzzle.successTo, { beforeSanity: state.sanity }),
    message: puzzle.successText,
  };
}

export function failureOf(state: GameState): "end_eclipse_loss" | null {
  if (state.sanity <= 0) return "end_eclipse_loss";
  return null;
}

export function endingOf(node: StoryNode) {
  return node.ending ?? null;
}

export function progressOf(state: GameState, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((state.visited.length / total) * 100));
}
