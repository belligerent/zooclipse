/** 8 条动态篡改规则 + 16 条静态证据 = 24 条线索（1.5× 基线） */
export type DynamicClueId =
  | "r1_manual"
  | "r2_rabbit"
  | "r3_elephant"
  | "r4_uniform"
  | "r5_aquarium"
  | "r6_zhou_note"
  | "r7_director_memo"
  | "r8_fourth_rule";

export type StaticClueId =
  | "map_dash"
  | "shift_card"
  | "handwriting"
  | "monitor_clip"
  | "rabbit_note"
  | "rabbit_blood"
  | "elephant_log"
  | "fur_monitor"
  | "lion_count"
  | "toy_sofa"
  | "lunar_folder"
  | "scrap_left"
  | "scrap_right"
  | "aquarium_ticket"
  | "dry_jellyfish"
  | "eclipse_switch";

export type ClueId = DynamicClueId | StaticClueId;

/** 12 个结局（1.33× 基线） */
export type EndingKey =
  | "dawn"
  | "fifth_lion"
  | "eclipse_loss"
  | "rabbit_laugh"
  | "goat"
  | "fake_shift"
  | "lights_out"
  | "red_shift"
  | "borrowed_pen"
  | "take_moon"
  | "wake_moon"
  | "co_eclipse";

export type EndingGrade = "TRUE" | "HIDDEN" | "NORMAL" | "FALSE" | "BAD";

export type MoonPhase =
  | "crescent"
  | "quarter"
  | "gibbous"
  | "full"
  | "blood"
  | "eclipse";

/** 第四类动态规则档位：clear（清醒原文） / warped（盈凸月篡改） / corrupted（满月诱导） */
export type ContentStage = "clear" | "warped" | "corrupted";

export interface ClueVariant {
  title?: string;
  body: string;
  /** 极克制的异常注脚（如“角落铅笔字与你签名一致”） */
  tamperHint?: string;
}

export interface ClueDef {
  title: string;
  body: string;
  /** 是否属于可被月光静默篡改的核心规则 */
  tamperable?: boolean;
  /** 第四类动态文本变体 */
  variants?: Partial<Record<Exclude<ContentStage, "clear">, ClueVariant>>;
  /** 简洁标签：规则 / 证据 / 残页 / 档案 */
  kind?: "rule" | "evidence" | "scrap" | "archive";
}

export interface EndingDef {
  code: string;
  title: string;
  grade: EndingGrade;
  desc: string;
  text: string[];
  accent?: string;
}

export interface Effects {
  clues?: ClueId[];
  flags?: string[];
  sanity?: number;
  anchorCharges?: number;
}

export interface Condition {
  clues?: ClueId[];
  flags?: string[];
  /** 最高理智上限（如 <= 35 时才会出现诱导选项） */
  maxSanity?: number;
  /** 最低理智要求 */
  minSanity?: number;
  /** 最低剩余暗墨（地图虚线）校准次数要求 */
  minAnchorCharges?: number;
  /** 特殊分支解锁条件：完成任意一个结局后解锁 */
  anyEnding?: boolean;
  /** 需要回退（第四面墙）次数 */
  minUndo?: number;
  /** 需要通过锚点对比识破的篡改次数 */
  minDetectedTamper?: number;
}

export interface Choice {
  label: string;
  /** 低理智时该选项文案会静默变化 */
  labelVariants?: Partial<Record<Exclude<ContentStage, "clear">, string>>;
  /** 若为 true，则仅在 warped/corrupted 状态下作为诱导选项混入 */
  corruptOnly?: boolean;
  to: string;
  if?: Condition;
  lockedHint?: string;
  hideIf?: Condition;
  onlyIf?: Condition;
  effects?: Effects;
  hint?: string;
  /** 仅控制选项下的旁白，不影响可见性或选择条件。 */
  hintIf?: Condition;
  branch?: string;
}

export interface PuzzleOption {
  key: string;
  text: string;
}

export interface PuzzlePiece {
  id: string;
  text: string;
}

export type PuzzleKind = "input" | "quiz" | "assemble" | "spot-diff";

export interface Puzzle {
  kind: PuzzleKind;
  prompt: string;
  options?: PuzzleOption[];
  /**
   * - input / quiz: 标准答案字符串
   * - assemble: 按顺序用 "|" 连接的碎片 id
   * - spot-diff: 排序后用 "|" 连接的被篡改项 key（支持单选或多选）
   */
  answer: string;
  pieces?: PuzzlePiece[];
  slots?: number;
  /** spot-diff 可选：提示需找出几处异常 */
  selectCount?: number;
  failText: string;
  /** 误判后直接转入指定节点，否则扣除理智并允许重试。 */
  failTo?: string;
  failSanity?: number;
  successText: string;
  successTo: string;
  successEffects?: Effects;
  length?: number;
}

export interface StoryNode {
  id: string;
  chapter: number;
  place: string;
  title: string;
  time?: string;
  /** 清醒/默认正文 */
  text: string[];
  /** 可选：满月/低理智时附加或替换的短句 */
  corruptWhisper?: string;
  choices?: Choice[];
  next?: string;
  puzzle?: Puzzle;
  ending?: EndingKey;
  enter?: Effects;
  hint?: string;
  /** 氛围色调标签（用于无图阶段渐变氛围） */
  mood?: "desk" | "rabbit" | "elephant" | "lion" | "office" | "aquarium" | "eclipse";
}

export interface GameState {
  nodeId: string;
  clues: ClueId[];
  flags: Record<string, boolean>;
  /** 0–100，越低月相越满、月光污染越强 */
  sanity: number;
  /** 剩余锚点（哑光地图虚线）校准次数 */
  anchorCharges: number;
  /** 是否正握住地图虚线查看清醒原文 */
  anchorActive: boolean;
  /** 本幕已付过校验费用，松开后仍可免费复查。旧档缺少该字段。 */
  anchorCalibrated?: boolean;
  /** 曾在清醒或锚点状态下看过的动态规则 */
  seenClearClues: ClueId[];
  /** 玩家主动使用锚点识破的篡改总数 */
  detectedTamperCount: number;
  visited: string[];
  undoCount: number;
  /** 旧档缺少这组数据时，不推断全程零失误或未用墨。 */
  shift?: {
    errors?: number;
    lionError?: boolean;
    inkUsed?: boolean;
    distinct: number;
    survived: boolean;
  };
}

export interface ProgressContext {
  anyEnding?: boolean;
}
