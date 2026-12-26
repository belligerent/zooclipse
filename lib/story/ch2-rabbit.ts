import type { StoryNode } from "../types";

/** 第二章：兔园与长椅路（7 个叙事节点），另含共用结局出口。 */
export const CH2_NODES: Record<string, StoryNode> = {
  rabbit_entry: {
    id: "rabbit_entry",
    chapter: 2,
    place: "兔园 · 石板路",
    title: "不动的白兔",
    time: "22:25",
    mood: "rabbit",
    text: [
      "两盏煤气路灯熄了，碎银色的月光从梧桐叶缝里漏下来，洒得石板路像铺了一层薄霜。路牌另一侧隐约指向早已荒废的旧食草区（山羊草坪）。",
      "铁丝网后面蹲着几只白兔，一动不动地望着你——没有一只在吃草，也没有一只眨眼。一旁的游客须知牌罩着防雨玻璃框，里面压着一张《游客守则 · 第六条》。",
      "你的背脊莫名发凉。越往里走，月光越亮，连手里《巡园手册》的边角都像沾了水汽一样泛软。",
    ],
    enter: {
      clues: ["r5_aquarium"],
      flags: ["visited_rabbit"],
      sanity: -14,
    },
    choices: [
      {
        label: "低头快步走过兔园，不看树荫",
        to: "rabbit_bench",
        effects: { sanity: -12 },
      },
      {
        label: "停在树荫下，竖起耳朵听是不是有什么声音",
        to: "rabbit_laugh_check",
        effects: { sanity: -14 },
        tag: "异样",
        hint: "理智大幅下降，很可能会触发第一次守则篡改",
      },
    ],
  },

  rabbit_laugh_check: {
    id: "rabbit_laugh_check",
    chapter: 2,
    place: "兔园 · 梧桐树荫",
    title: "非游客的笑声",
    time: "22:29",
    mood: "rabbit",
    corruptWhisper: "兔子不会笑。可如果它笑起来很像月姐呢？",
    text: [
      "风停了。",
      "就在你右后方的灌木丛里，传来两声极轻、极短促的笑——像小孩子捂着嘴在偷笑，又像有人隔着玻璃在模仿人的呼吸。",
      "与此同时，你口袋里的《巡园手册》微微一沉。打开「线索本」看看，刚才的文字还和入园时一样吗？",
    ],
    enter: { sanity: -2 },
    choices: [
      {
        label: "立刻攥紧地图虚线，绝不回头，快步走向长椅",
        to: "rabbit_bench",
        effects: { flags: ["resisted_laugh"], sanity: 5 },
      },
      {
        label: "轻声问一句：「……是谁在笑？」",
        to: "end_rabbit_laugh",
        tag: "危险",
      },
      {
        label: "松开虚线，顺着温柔的笑声走近灌木",
        to: "end_rabbit_laugh",
        corruptOnly: true,
        tag: "月光诱导",
        hint: "低理智时浮现的诱导选项",
      },
    ],
  },

  rabbit_bench: {
    id: "rabbit_bench",
    chapter: 2,
    place: "兔园 · 长椅旁",
    title: "揉皱的字条",
    time: "22:34",
    mood: "rabbit",
    text: [
      "你扶着木长椅喘了口气。长椅腿下压着一张揉成团的小纸条，展开后，开头拼命写着某个人的姓名、住址与市民登记号。",
      "但写到一半全被划烂了，最后只剩歪歪扭扭的一行：「我是山羊。」",
      "就在这时，头顶的云层彻底裂开。惨白的月光毫无遮拦地倾泻下来，口袋里的《巡园手册》边缘隐隐透出一层冷银——不妨打开「线索本」核对一下读过的守则。",
      "路尽头的煤气路灯柱下，忽然多出一个穿黑色制服的背影，正微微低头看着你手里的纸。",
    ],
    enter: {
      clues: ["rabbit_note"],
      sanity: -4,
    },
    choices: [
      {
        label: "装作没看见黑衣人，绕路进入亭子核对守则",
        to: "rabbit_pavilion",
      },
      {
        label: "主动走过去，问黑衣人月姐去了哪里",
        to: "rabbit_black_staff",
        effects: { sanity: -14 },
        tag: "异样",
      },
    ],
  },

  rabbit_black_staff: {
    id: "rabbit_black_staff",
    chapter: 2,
    place: "兔园 · 路灯柱下",
    title: "没有工牌的同僚",
    time: "22:39",
    mood: "rabbit",
    corruptWhisper: "他的制服黑得像影子——不，是他本来就没有影子。",
    text: [
      "那人缓缓转过身。帽檐压得很低，胸口空荡荡的，没有别着蓝衣职员的黄铜工牌。",
      "他没有回答月姐的事，只是递来一张皱巴巴的便签，声音干涩得像两片枯叶摩擦：",
      "「别回值班室了。蓝衣人在骗你……你其实本来就属于草地。跟我走，我带你找回原来的名字。」",
    ],
    enter: {
      flags: ["met_black_staff"],
    },
    choices: [
      {
        label: "后退两步，拒绝便签，转身冲进避光凉亭",
        to: "rabbit_pavilion",
      },
      {
        label: "接过便签，点头承认「我本来就不属于这里」",
        to: "rabbit_fullmoon_step",
        effects: { flags: ["fullmoon_route"], sanity: -8 },
        labelVariants: {
          warped: "听他说完，也许他说得对",
          corrupted: "太好了，不用再假装是人类了",
        },
        hint: "进入隐藏「满月线」",
      },
    ],
  },

  rabbit_fullmoon_step: {
    id: "rabbit_fullmoon_step",
    chapter: 2,
    place: "草地边缘 · 满月下",
    title: "越来越轻的影子",
    time: "22:44",
    mood: "eclipse",
    text: [
      "你跟着黑衣人踩上湿润的草地。月光照得你的手背像上釉的瓷器一样惨白。",
      "奇怪的是，恐惧正迅速褪去，只剩下一种想闭上眼躺下去的困意。",
      "「现在告诉我，」黑衣人轻声问，「你是谁？」",
    ],
    choices: [
      {
        label: "低声说：「……我是山羊。」",
        to: "end_goat",
      },
      {
        label: "猛地咬破舌尖，攥紧暗墨虚线强行挣脱月光跑回凉亭",
        to: "rabbit_pavilion",
        if: { clues: ["map_dash"], minAnchorCharges: 1 },
        lockedHint: "需要：仍有暗墨残留的地图虚线（剩余校准次数 ≥ 1）",
        hint: "消耗 1 次虚线暗墨强行挣脱同化",
        effects: { sanity: 14, anchorCharges: -1 },
      },
    ],
  },

  rabbit_pavilion: {
    id: "rabbit_pavilion",
    chapter: 2,
    place: "兔园 · 避光凉亭",
    title: "被抄错的四行巡查抄件",
    time: "22:48",
    mood: "rabbit",
    text: [
      "凉亭顶遮住了直射的月光，空气总算安静下来。石桌上压着一张不知是谁用蘸水钢笔抄下来的夜班巡查抄件——墨水里夹着几道僵硬的涂改，显然抄写者在满月下看走了眼。",
      "你隐约觉得，这四行抄件里有两处与真正的夜班守则对不上——而且那几笔僵硬的起笔回钩，莫名让你背脊发凉。",
      "趁现在还在凉亭暗处，先把被抄错篡改的两处找出来吧（也可以随时点击「握住虚线」比对原文）。",
    ],
    enter: {
      flags: ["entered_pavilion"],
      sanity: 5,
    },
    puzzle: {
      kind: "spot-diff",
      prompt: "【第四类 · 真伪找茬】对照《巡园手册》《兔园告示》与《游客守则》，找出下方手抄件里被抄错/篡改的 2 条规则：",
      selectCount: 2,
      options: [
        { key: "A", text: "22:00 后每小时清点一次白狮子，必须正好 4 头。" },
        { key: "B", text: "兔子在笑是因为认出你了，跟着笑声走就能早点歇班。" },
        { key: "C", text: "本园没有海洋馆，拒绝任何人兜售的海洋馆门票。" },
        { key: "D", text: "01:15 后园长室灯太刺眼，关灯借月光照明既省灯火又安静。" },
      ],
      answer: "B|D",
      failText: "有两条听起来格外体贴，却与真正的夜班守则截然相反——打开「线索本」，必要时握住地图虚线逐条核对。",
      failSanity: 8,
      successText: "你用红笔划掉了 B 与 D。凉亭外一阵夜风拂过，仿佛有人在暗处轻轻叹了口气。",
      successTo: "rabbit_exit",
      successEffects: { sanity: 8, flags: ["solved_p2_slice"] },
    },
  },

  rabbit_exit: {
    id: "rabbit_exit",
    chapter: 2,
    place: "兔园 · 北侧岔口",
    title: "蓝漆箭头",
    time: "22:55",
    mood: "elephant",
    text: [
      "你收起划满红痕的抄件。凉亭石柱背面用蓝漆补了一条箭头：「大象区 · 饮品亭 · 白狮子园」。",
      "整点巡查铃快响了。你掏出怀表看时辰的工夫，前方的铁栏响了三下。两短，一长。",
      "腰间的黄铜传话匣滋滋响了起来。一个男人压着嗓子说：「大象区的，听见就退到黄线外。」",
    ],
    next: "elephant_entry",
  },

  /* ============== 共用结局节点 ============== */
  end_dawn: {
    id: "end_dawn",
    chapter: 6,
    place: "值班室 · 清晨",
    title: "天亮交班",
    time: "06:00",
    mood: "desk",
    text: ["晨光越过铁门。"],
    ending: "dawn",
  },
  end_rabbit_laugh: {
    id: "end_rabbit_laugh",
    chapter: 2,
    place: "兔园 · 树荫深处",
    title: "兔子在笑",
    time: "22:32",
    mood: "rabbit",
    text: ["灌木丛里的声音停住了。"],
    ending: "rabbit_laugh",
  },
  end_goat: {
    id: "end_goat",
    chapter: 2,
    place: "草地 · 满月下",
    title: "我是山羊",
    time: "22:47",
    mood: "eclipse",
    text: ["你想不起工号了。"],
    ending: "goat",
  },
  end_fake_shift: {
    id: "end_fake_shift",
    chapter: 6,
    place: "石板大道 · 兔园循环",
    title: "假面巡园",
    time: "06:00",
    mood: "desk",
    text: ["每一块路牌都写着兔园。"],
    ending: "fake_shift",
  },
  end_eclipse_loss: {
    id: "end_eclipse_loss",
    chapter: 6,
    place: "月光之下",
    title: "银潮吞没",
    time: "??:??",
    mood: "eclipse",
    text: ["理智归零。最后一缕暗墨被满月洗净了。"],
    ending: "eclipse_loss",
  },
};
