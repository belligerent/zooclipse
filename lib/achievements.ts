import { CLUES, ENDINGS } from "./story";
import type { EndingKey, GameState } from "./types";

export const GROUPS = ["值班记录", "异常调查", "认知异常", "特殊行为", "轮回记忆", "绝密档案"] as const;
export type Group = typeof GROUPS[number];

interface Entry {
  group: Group;
  title: string;
  goal: string;
  note: string;
  hint?: string; // 有提示的条目在解锁前隐藏名称与条件
  silver?: string;
}

function entry(group: Group, title: string, goal: string, note: string, hint?: string, silver?: string): Entry {
  return { group, title, goal, note, hint, silver };
}

export const ACHIEVEMENTS = {
  first: entry("值班记录", "第一份薪俸", "离开值班室，进入兔园。", "希望你能领到它。"),
  rabbits: entry("值班记录", "兔子不会笑", "校对凉亭里的巡查抄件。", "至少，手册上是这么写的。"),
  refuse: entry("值班记录", "拒绝签收", "翻开验收单，再放下它接听内线。", "有些名字，签下去就擦不掉了。"),
  dawn: entry("值班记录", "准时交班", "守灯直到早晨六点。", "早上好，夜班员。"),
  timeline: entry("值班记录", "按时间归档", "还原五张时间卡的先后顺序。", "锁芯转动的声音，很熟悉。"),
  call: entry("值班记录", "点名结束", "在最后的交接台完成点名。", "这一次，终于有人答到。"),

  ink: entry("异常调查", "字里行间", "用暗墨识破一次篡改。", "刚才这里写的是这个吗？", undefined, "刚才这里一直是这么写的。"),
  proof: entry("异常调查", "校对员", "一夜内用暗墨识破三条不同的守则。", "你似乎很熟悉这些错误。", undefined, "你又把亲手写下的三句话改了回去。"),
  rule: entry("异常调查", "第四份守则", "正确拼合两张残页。", "终于有人把它们放在一起了。", "有一根蓝线，从守卫亭一直牵到园长室。"),
  ticket: entry("异常调查", "海洋馆不存在", "拿到海洋馆旧票。", "那这张票是做什么用的？", "再来值班时，别忘了找零。"),
  letters: entry("异常调查", "第十二封信", "检查大象区交接箱里的信封。", "幸好你还没动笔。"),
  lens: entry("异常调查", "镜头之外", "检查白狮子园的三号暗箱镜头。", "别急着相信灯盘上的数字。"),
  sofa: entry("异常调查", "缝在一起的爪子", "查看沙发上的四只布偶。", "提起一只，另外三只也醒了。", "坐下之前，先看看沙发。"),
  clues: entry("异常调查", "一页不缺", "单局收齐全部 24 条线索。", "合上本子，纸页终于平了。"),

  full: entry("认知异常", "月色真美", "在满月下保持清醒（理智 15–29）。", "它也在看你。", undefined, "多看一会儿。"),
  survive: entry("认知异常", "命悬一线", "从赤月过曝时继续前进，活着到达下一处。", "再坚持一会儿。"),
  dry: entry("认知异常", "墨尽", "耗尽一次地图上的暗墨。", "接下来，你只能相信自己。", undefined, "接下来，你可以相信我了。"),
  versions: entry("认知异常", "一字之差", "在线索本中看过同一守则的原文、动摇版和诱导版，可跨周目。", "三种笔迹，都像你的。"),
  escape: entry("认知异常", "半步之遥", "跟随黑衣人后，借地图回到凉亭。", "鞋底还沾着那条路上的土。", "跟错人以后，还有一次回头的机会。"),
  refill: entry("认知异常", "墨色如初", "让地图上同时显出五次暗墨。", "吼声和灯光各还给你一笔。"),

  math: entry("特殊行为", "数学很好", "本局第一次登记白狮数量就答对。", "这道题本来不应该这么难。"),
  red: entry("特殊行为", "滴口未沾", "接过红瓶，再把它推回去。", "你突然觉得没那么渴了。", "接到手里，还来得及改主意。"),
  perfect: entry("特殊行为", "模范守夜人", "从开局到守灯交班，不回退、不答错任何谜题。", "园方对你的表现非常满意。"),
  trust: entry("特殊行为", "从不怀疑", "整夜不用暗墨，守灯到天亮。", "你真的看清楚了吗？", undefined, "你果然相信了。"),
  stare: entry("特殊行为", "再看一眼", "在值班室窗前凝视月亮。", "玻璃上多了一层呼吸的雾。", "值班室的百叶窗还没拉严。"),
  sweep: entry("特殊行为", "清扫完毕", "在负二层扫起干涸的水母。", "刷毛上没有一滴水。"),

  again: entry("轮回记忆", "又见面了", "达成任一结局后重新开始夜班。", "你不是第一次来了。"),
  undo: entry("轮回记忆", "似曾相识", "同一局回到上一步五次。", "这段路，我好像走过。", undefined, "怎么只记得五次？"),
  two: entry("轮回记忆", "两条路，一个夜晚", "带着旧票走上月蚀线。", "这一次，也许还有别的办法。", "带上水边的凭证，再去借灯。"),
  pact: entry("轮回记忆", "两短一长", "合闸时让阿沉同步锁死回流阀。", "你听见管子那头有人笑了。", "在楼梯上下，对准同一秒。"),
  truths: entry("轮回记忆", "三次天亮", "收录三种真结局。", "同一个早晨，三种告别。"),
  album: entry("轮回记忆", "交班簿", "集齐结局图鉴的 12 页。", "每一页都有你的工号。"),

  writing: entry("绝密档案", "这是谁的字？", "找到旧签名，且本局累计识破至少三处篡改。", "……你真的不认识吗？", "用暗墨对照过三处，再看看签名。"),
  moon_lady: entry("绝密档案", "月女士", "在线索本中读到 LUNAR 档案的异常称谓。", "原来，祂们是这样称呼她的。", "翻到泛黄纸袋的最后一页。"),
  breakfast: entry("绝密档案", "两份早点", "在栈桥上问起那些被遗忘的早晨。", "这次，别让红茶放凉了。", "在交出排班表之前，先问问她。"),
  final: entry("绝密档案", "你终于记起来了", "收齐其余 35 项成就，并达成「共蚀」。", "今晚，不用再来当值了。", "等所有空页都填满，再看最后一个结局。"),
};

export type AchievementId = keyof typeof ACHIEVEMENTS;
export type Records = Partial<Record<AchievementId, number>>;
export const IDS = Object.keys(ACHIEVEMENTS) as AchievementId[];

export function earnedInShift(s: GameState): AchievementId[] {
  if (!s.flags.started) return []; // ?node= 调试跳转不补发沿途记录
  const visited = (id: string) => s.visited.includes(id);
  const f = s.flags;
  const earned: AchievementId[] = [];
  if (visited("rabbit_entry")) earned.push("first");
  if (f.solved_p2_slice) earned.push("rabbits");
  if (visited("guard_copy") && visited("guard_phone")) earned.push("refuse");
  if (f.curtain_unlocked) earned.push("timeline");
  if (f.roster_torn) earned.push("call");
  if (s.detectedTamperCount > 0) earned.push("ink");
  if ((s.shift?.distinct ?? 0) >= 3) earned.push("proof");
  if (s.clues.includes("r8_fourth_rule")) earned.push("rule");
  if (s.clues.includes("aquarium_ticket")) earned.push("ticket");
  if (s.clues.includes("elephant_log")) earned.push("letters");
  if (s.clues.includes("fur_monitor")) earned.push("lens");
  if (s.clues.includes("toy_sofa")) earned.push("sofa");
  if (s.clues.length === Object.keys(CLUES).length) earned.push("clues");
  if (s.sanity >= 15 && s.sanity <= 29) earned.push("full");
  if (s.shift?.survived) earned.push("survive");
  if (s.anchorCharges === 0) earned.push("dry");
  if (visited("rabbit_fullmoon_step") && visited("rabbit_pavilion")) earned.push("escape");
  if (s.anchorCharges === 5) earned.push("refill");
  if (f.lions_safe && s.shift?.lionError === false) earned.push("math");
  if (visited("drink_offer") && visited("drink_sealed")) earned.push("red");
  if (s.nodeId === "end_dawn") {
    if (s.undoCount === 0 && s.shift?.errors === 0) earned.push("perfect");
    if (s.shift?.inkUsed === false) earned.push("trust");
  }
  if (f.stared_moon) earned.push("stare");
  if (visited("mirror_sweep")) earned.push("sweep");
  if (s.undoCount >= 5) earned.push("undo");
  if (f.eclipse_route && f.mirror_route) earned.push("two");
  if (f.valve_locked) earned.push("pact");
  if (s.clues.includes("handwriting") && s.detectedTamperCount >= 3) earned.push("writing");
  if (visited("eclipse_memory")) earned.push("breakfast");
  return earned;
}

// 旧图鉴可以证明必经的剧情，但不能证明玩家读过档案、从未回退或从未用墨。
export function earnedFromAlbum(album: EndingKey[]): AchievementId[] {
  const earned: AchievementId[] = [];
  if (album.includes("dawn")) earned.push("dawn");
  if (album.some(k => k !== "eclipse_loss")) earned.push("first");
  if (album.some(k => !["rabbit_laugh", "goat", "eclipse_loss"].includes(k))) earned.push("rabbits");
  if (album.includes("red_shift")) earned.push("ticket", "sweep");
  if (album.includes("co_eclipse")) earned.push("ticket", "sweep", "two", "pact");
  if (album.includes("wake_moon") || album.includes("co_eclipse")) earned.push("rule", "call");
  const truths = album.filter(k => ENDINGS[k]?.grade === "TRUE");
  if (truths.length) earned.push("timeline");
  if (truths.length === 3) earned.push("truths");
  if (Object.keys(ENDINGS).every(k => album.includes(k as EndingKey))) earned.push("album");
  return earned;
}
