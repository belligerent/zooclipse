import type { StoryNode } from "../types";

/**
 * 第一章：值班室入夜（7 个节点）
 * 目标：交代「替失联的月姐代班」、发放 R1 手册 + 半截哑光地图虚线（锚点）+ 排班表 + 暗箱显影残片，绝不提前泄底。
 */
export const CH1_NODES: Record<string, StoryNode> = {
  start: {
    id: "start",
    chapter: 1,
    place: "值班室 · 入园门口",
    title: "闭园后的满月",
    time: "22:00",
    mood: "desk",
    text: [
      "闭园雨刚停。你推开老旧的值班室铁门，黄铜煤油台灯还亮着，桌上压着一张盖了红章的值班单。",
      "今晚本该是夜班主管「月姐」值守，但下午五点起她的内线电话就再没打通过。门卫只留给你一把钥匙和一句话：「别管天上的东西，照手册走完到六点。」",
      "窗外云层骤然散开。玻璃角落冷不丁映出一轮惨白、浑圆得反常的月亮——今晚明明不该是满月。",
    ],
    enter: {
      clues: ["shift_card"],
      flags: ["started"],
    },
    choices: [
      {
        label: "先坐到桌前，翻开《巡园手册》与导览图",
        to: "desk_manual",
      },
      {
        label: "走到窗边，仔细看一眼今晚那轮月亮",
        to: "desk_window",
        effects: { sanity: -12 },
        tag: "异样",
        hint: "理智大幅下滑，但会更早看见月光下的异常",
      },
    ],
  },

  desk_window: {
    id: "desk_window",
    chapter: 1,
    place: "值班室 · 窗边",
    title: "过亮的银色",
    time: "22:04",
    mood: "desk",
    corruptWhisper: "它也在透过玻璃看你——像一个熟识的人在辨认你的脸。",
    text: [
      "你拉开百叶窗。那轮圆月低得极不自然，冷白的轮廓几乎贴着园区东侧黑沉沉的树影边缘，亮得把整片夜雾都照成了失真的银灰色。",
      "冷白的月光顺着窗缝淌到你的手背上。恍惚间，你觉得自己以前似乎也站在这扇窗前，盯着同样的光看过很久。",
      "墙上的旧挂钟忽然停了一拍。「咔哒。」那一声轻得像是从你耳朵里传出来的。",
    ],
    enter: { flags: ["looked_moon_early"] },
    choices: [
      {
        label: "猛地拉回木百叶窗帘，转身去翻《巡园手册》",
        to: "desk_manual",
      },
      {
        label: "再多盯三秒，看清月亮边缘的黑影",
        to: "desk_stare",
        effects: { sanity: -21 },
        tag: "危险",
        hint: "会直接进入「盈凸月」以上档位，提前体验守则被篡改",
      },
    ],
  },

  desk_stare: {
    id: "desk_stare",
    chapter: 1,
    place: "值班室 · 窗边",
    title: "像谁的轮廓",
    time: "22:06",
    mood: "eclipse",
    text: [
      "月亮表面仿佛泛起水波一样的涟漪。有那么半秒，你发誓风声里混进了一句极轻、极模糊的低语——听不清字眼，却让你没来由地喉头发紧。",
      "太阳穴骤然一跳。刚才默记的工号和日期，竟然模糊了一拍。",
      "桌上的《巡园手册》无风翻开了第一页——纸页边缘正微微发凉。",
    ],
    enter: { flags: ["stared_moon"] },
    next: "desk_manual",
  },

  desk_manual: {
    id: "desk_manual",
    chapter: 1,
    place: "值班室 · 办公桌",
    title: "《巡园手册》与虚线",
    time: "22:08",
    mood: "desk",
    text: [
      "桌角摊着两样东西：一本边角起毛的《巡园手册》，和一张印在哑光厚纸上、绝不反光的旧园区导览图。",
      "导览图边缘原本印着一圈极深的黑色虚线，只是左侧早已沿着泛黄的旧撕痕缺了半截；右侧那半截也已被人提前裁下、静静夹在折页里，纸边磨得发软，像是被反复攥过无数次。旁边红笔写着小字：「如果纸上的字变了，攥紧这半截虚线。」",
      "你把那半截暗墨虚线收进了掌心（点击顶部或线索本里的「握住虚线」，可短暂还原被月光改写的规则原文）。",
    ],
    enter: {
      clues: ["r1_manual", "map_dash"],
      flags: ["got_manual"],
    },
    choices: [
      {
        label: "查看桌侧的四格留影观片匣",
        to: "desk_monitor",
      },
      {
        label: "仔细核对值班排班表底下的铅笔签名",
        to: "desk_roster",
      },
    ],
  },

  desk_monitor: {
    id: "desk_monitor",
    chapter: 1,
    place: "值班室 · 留影观片匣",
    title: "01:15 的白影",
    time: "22:11",
    mood: "desk",
    text: [
      "你把煤油灯往观片匣旁挪了挪。四格银盐玻璃底片里，只有白狮子园那张已经泛黄。",
      "第三格。铁栏内侧贴着一团过曝的白影。底片上方的时钟印戳倒还清楚：「01:15」。",
      "你低头翻了翻手册。正是园长室开灯的时刻。",
      "再抬眼时，那团白影好像往前挪了半步。",
    ],
    enter: {
      clues: ["monitor_clip"],
      flags: ["checked_monitor"],
    },
    choices: [
      {
        label: "顺便看看排班表最底下那一行",
        to: "desk_roster",
        hideIf: { flags: ["checked_roster"] },
      },
      {
        label: "拿上黄铜电筒，出发前往兔园与长椅路",
        to: "desk_door",
        effects: { flags: ["left_desk"] },
      },
    ],
  },

  desk_roster: {
    id: "desk_roster",
    chapter: 1,
    place: "值班室 · 抽屉旁",
    title: "熟悉的笔迹",
    time: "22:13",
    mood: "desk",
    text: [
      "排班表主管栏写着：月姐（林月）——状态：今日 17:00 失联。可那行字边缘，却隐约压着极旧的折痕。",
      "最底下一行本来空着，却已有人用铅笔轻轻写上了你的名字，旁边标注着「04-夜班」。",
      "你下意识拿起笔在旁边补签了一笔，手腕忽然一顿——那支旧笔顺手得反常，仿佛你早就在这张表上签过无数回，只是怎么也想不起上一次是什么时候。",
    ],
    enter: {
      flags: ["checked_roster"],
    },
    choices: [
      {
        label: "合上排班表，再去查看留影观片匣",
        to: "desk_monitor",
        hideIf: { flags: ["checked_monitor"] },
      },
      {
        label: "压下心底的不安，拿上黄铜电筒准备出室巡园",
        to: "desk_door",
        effects: { flags: ["left_desk"] },
      },
    ],
  },

  desk_door: {
    id: "desk_door",
    chapter: 1,
    place: "值班室 · 门廊",
    title: "踏入夜风",
    time: "22:18",
    mood: "desk",
    text: [
      "铁门外的夜风很凉。左侧路牌指向「兔园 · 长椅路」，是今晚巡园的第一站。",
      "门口的公告栏上压着一张边缘微微泛白的纸——《兔园与树荫告示》。",
      "远处树梢在风里沙沙作响，煤气路灯把你的影子拉得很长。你握紧黄铜电筒，准备按手册开始今晚的巡园。",
    ],
    enter: {
      clues: ["r2_rabbit"],
      flags: ["left_desk"],
    },
    choices: [
      {
        label: "先读完告示，沿着主路走向兔园",
        to: "rabbit_entry",
        effects: { flags: ["visited_rabbit"] },
      },
    ],
  },
};
