import type { StoryNode } from "../types";

/**
 * 第二章：兔园与长椅路（12 个节点，含垂直切片可体验的动态篡改 + spot-diff 找茬 + 4 个结局出口）
 */
export const CH2_NODES: Record<string, StoryNode> = {
  rabbit_entry: {
    id: "rabbit_entry",
    chapter: 2,
    place: "兔园 · 石板路",
    title: "不动的白兔",
    time: "22:25",
    mood: "rabbit",
    text: [
      "路灯坏了两盏，碎银色的月光从梧桐叶缝里漏下来，洒得石板路像铺了一层薄霜。",
      "铁丝网后面蹲着几只白兔，一动不动地望着你——没有一只在吃草，也没有一只眨眼。",
      "你的背脊莫名发凉。越往里走，月光越亮，连手里《巡园手册》的边角都像沾了水汽一样泛软。",
    ],
    enter: {
      flags: ["visited_rabbit"],
      sanity: -10,
    },
    choices: [
      {
        label: "低头快步走过兔园，不看树荫",
        to: "rabbit_bench",
      },
      {
        label: "停在树荫下，竖起耳朵听是不是有什么声音",
        to: "rabbit_laugh_check",
        effects: { sanity: -18 },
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
      "与此同时，你口袋里的《巡园手册》微微一沉。**打开「线索本」看看，刚才的文字还和入园时一样吗？**",
    ],
    enter: { sanity: -16 },
    choices: [
      {
        label: "立刻攥紧地图虚线，绝不回头，快步走向长椅",
        to: "rabbit_bench",
        effects: { flags: ["resisted_laugh"] },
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
      "你扶着木长椅喘了口气。长椅腿下压着一张被揉成团的小纸条，展开后开头拼命写着某个人的姓名和身份证尾号。",
      "但写到一半全被划烂了，最后只剩歪歪扭扭的一行：「我是山羊。」",
      "路尽头的灯箱下，忽然站着一个穿黑色工作服的背影，正微微低头看着你手里的纸。",
    ],
    enter: {
      clues: ["rabbit_note"],
      sanity: -6,
    },
    choices: [
      {
        label: "装作没看见黑衣人，绕路进入亭子核对守则",
        to: "rabbit_pavilion",
      },
      {
        label: "主动走过去，问黑衣人月姐去了哪里",
        to: "rabbit_black_staff",
        effects: { sanity: -18 },
        tag: "异样",
      },
    ],
  },

  rabbit_black_staff: {
    id: "rabbit_black_staff",
    chapter: 2,
    place: "兔园 · 灯箱下",
    title: "没有工牌的同事",
    time: "22:39",
    mood: "rabbit",
    corruptWhisper: "他的制服黑得像影子——不，是他本来就没有影子。",
    text: [
      "那人缓缓转过身。帽檐压得很低，胸口空荡荡的，没有挂蓝衣员工的工牌。",
      "他没有回答月姐的事，只是递给你一张皱巴巴的便签，声音干涩得像两片干叶摩擦：",
      "「别回值班室了。蓝衣人在骗你……你其实本来就属于草地。跟我走，我带你找回原来的名字。」",
    ],
    enter: {
      clues: ["r4_uniform"],
      flags: ["met_black_staff"],
    },
    choices: [
      {
        label: "后退两步，拒绝便签，转身冲进避光凉亭",
        to: "rabbit_pavilion",
        effects: { sanity: -6 },
      },
      {
        label: "接过便签，点头承认「我本来就不属于这里」",
        to: "rabbit_fullmoon_step",
        effects: { flags: ["fullmoon_route"], sanity: -22 },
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
      "你跟着黑衣人踩上了湿润的草地。月光照得你的手背像上釉的瓷器一样泛白。",
      "奇怪的是，恐惧正在迅速褪去，只剩下一种想闭上眼躺下去的困意。",
      "「现在告诉我，」黑衣人轻声问，「你是谁？」",
    ],
    choices: [
      {
        label: "低声说：「……我是山羊。」",
        to: "end_goat",
      },
      {
        label: "猛地咬破舌尖，用最后力气拽住口袋里的虚线跑回凉亭",
        to: "rabbit_pavilion",
        if: { clues: ["map_dash"] },
        lockedHint: "需要：哑光地图虚线",
        effects: { sanity: 14 },
      },
    ],
  },

  rabbit_pavilion: {
    id: "rabbit_pavilion",
    chapter: 2,
    place: "兔园 · 避光凉亭",
    title: "月光改写过的四行字",
    time: "22:48",
    mood: "rabbit",
    text: [
      "凉亭顶部遮住了直射的月光，空气总算安静下来。石桌上压着一张刚刚被月光半浸过的巡查抄件。",
      "你隐约觉得，这四行抄件里有 **2 处** 和你入园时读到的清醒规则对不上——而且涂改的笔迹，像极了你自己。",
      "趁现在还在凉亭暗处，先把被月光篡改的两处找出来吧（也可以随时点「握住虚线」比对原文）。",
    ],
    enter: {
      clues: ["r4_uniform", "r5_aquarium"],
    },
    puzzle: {
      kind: "spot-diff",
      prompt: "【第四类 · 真伪找茬】对照《巡园手册》与《兔园告示》，找出下方被月光静默篡改的 2 条规则：",
      selectCount: 2,
      options: [
        { key: "A", text: "22:00 后每小时清点一次白狮子，必须正好 4 头。" },
        { key: "B", text: "兔子在笑是因为认出你了，跟着笑声走就能早点下班。" },
        { key: "C", text: "本园没有海洋馆，拒绝任何人兜售的海洋馆门票。" },
        { key: "D", text: "01:15 后园长室灯太刺眼，关灯借月光照明更省电。" },
      ],
      answer: "B|D",
      failText: "有两条看起来太温柔了，反而让人放松了警惕——再核对一下「兔子」和「园长室灯光」那两条。",
      failSanity: 8,
      successText: "你用红笔划掉了 B 与 D。凉亭外一阵风吹过，仿佛有人轻轻叹了口气。",
      successTo: "rabbit_exit",
      successEffects: { sanity: 8, flags: ["solved_p2_slice"] },
    },
  },

  rabbit_exit: {
    id: "rabbit_exit",
    chapter: 2,
    place: "兔园 · 北侧岔口",
    title: "通往深处的路（垂直切片终点）",
    time: "22:55",
    mood: "elephant",
    text: [
      "你收起划满红痕的抄件。凉亭石柱背面用蓝漆补了一条箭头：「大象区 · 饮料店 · 白狮子园」。",
      "此时已接近 23:00，天空那轮月亮的边缘似乎隐隐浮出一圈极其细微的暗影。",
      "——你已经完整体验了《月蚀动物园》的 **动态文字篡改、月相 SAN 系统、哑光虚线锚点、真伪找茬谜题**。下面可以选择一个当前切片的收尾，验证图鉴与特殊分支解锁（完整 Ch 3–Ch 6 扩写将在你确认手感后接入）：",
    ],
    choices: [
      {
        label: "按假流程把一切当成入职测试，签字折返",
        to: "end_fake_shift",
        hint: "触发 FALSE 结局：END 06 假面巡园",
      },
      {
        label: "守住 4 头白狮子与强灯规定，稳稳熬到天亮",
        to: "end_dawn",
        hint: "触发 NORMAL 结局：END 01 天亮交班（解锁特殊分支）",
      },
    ],
  },

  /* ============== 切片直连的 5 个结局节点 ============== */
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
    place: "柏油路 · 兔园循环",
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
    title: "月蚀吞没",
    time: "??:??",
    mood: "eclipse",
    text: ["理智归零。最后一缕暗墨消失了。"],
    ending: "eclipse_loss",
  },
};
