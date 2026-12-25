import type { StoryNode } from "../types";

/**
 * 第一章：值班室入夜（10 个节点）
 * 目标：交代「替失联的月姐代班」、发放 R1 手册 + 哑光地图虚线（锚点）+ 排班表 + 监控残帧。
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
      "闭园雨刚刚停。你推开老旧的值班室铁门，暖黄台灯还亮着，桌上压着一张盖了红章的值班单。",
      "今晚本该是夜班主管「月姐」值守，但下午五点起她的电话就再没打通过。门卫只留给你一把钥匙和一句话：「别管天上的东西，照手册走完到六点。」",
      "窗外云层忽然散开。你不经意瞥见玻璃角落映着一轮白得发冷、圆得不正常的月亮——今晚明明不该是满月。",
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
        effects: { sanity: -18 },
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
      "你拉开百叶窗。月亮低得几乎贴在海洋馆——不对，动物园东侧并没有海洋馆。",
      "银白的光顺着窗缝滑到你的手背上。一瞬之间，你忽然觉得自己以前好像也站在这个窗口，盯着同样的光看过很久。",
      "耳膜里响起极轻的“咔哒”一声，像是有人把时钟倒拨了一格。",
    ],
    enter: { flags: ["looked_moon_early"] },
    choices: [
      {
        label: "猛地拉回窗帘，转身去翻《巡园手册》",
        to: "desk_manual",
      },
      {
        label: "再多盯三秒，看清月亮边缘的黑影",
        to: "desk_stare",
        effects: { sanity: -26 },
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
      "月亮表面泛起水波一样的涟漪。有那么半秒，你发誓自己看见了一个穿着蓝色工作服、被困在银光背后的人影。",
      "你的太阳穴骤然发紧。刚才背下来的工号和日期，竟然模糊了一拍。",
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
      "桌角摊着两样东西：一本边角起毛的《巡园手册》，和一张印在不反光哑光厚纸上的旧园区导览图。",
      "导览图最边缘印着一条极深的黑色虚线，旁边用红笔写着小字：「如果纸上的字变了，撕下这条虚线攥在手里。」",
      "你已经撕下那条暗墨虚线（点击右上/底部「握住虚线」可短暂还原被月光改写的规则原文）。",
    ],
    enter: {
      clues: ["r1_manual", "map_dash"],
      flags: ["got_manual"],
    },
    choices: [
      {
        label: "检查桌上的老旧监控屏幕",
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
    place: "值班室 · 监控台",
    title: "01:15 的白影",
    time: "22:11",
    mood: "desk",
    text: [
      "四格黑白监控里，兔园和大象区都静悄悄的。",
      "唯独 3 号白狮子园区的画面卡在了一帧旧录像上——右上角时间戳写着「01:15」。栅栏内侧，一团轮廓模糊的白光正在缓缓踱步。",
      "你把时间戳默默记在了心里。也许它和园长室有关。",
    ],
    enter: {
      clues: ["monitor_clip"],
      flags: ["checked_monitor"],
    },
    choices: [
      {
        label: "顺便看看排班表最底下那一行",
        to: "desk_roster",
      },
      {
        label: "拿上手电筒，出发前往兔园与长椅路",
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
      "排班表主管栏写着：月姐（林月）——状态：失联。",
      "最底下一行本来空着，却有人用铅笔轻轻写上了你的名字，旁边写着「04-夜班」。",
      "你下意识拿起笔在旁边签了一笔，随即僵住了——那个「回钩」的起笔习惯，和手册页边被涂改过的字迹如出一辙。",
    ],
    enter: {
      clues: ["handwriting"],
      flags: ["saw_handwriting"],
    },
    choices: [
      {
        label: "把拓片折好，再去检查监控屏幕",
        to: "desk_monitor",
        hideIf: { flags: ["checked_monitor"] },
      },
      {
        label: "压下心底的不安，拿手电筒准备出室巡园",
        to: "desk_door",
        effects: { flags: ["left_desk"] },
      },
      {
        label: "质问手册本身：上一轮改写规则的人，到底是不是我？",
        to: "desk_confront",
        onlyIf: { minUndo: 5, minDetectedTamper: 3 },
        tag: "隐藏",
        hint: "第四面墙：回退 ≥ 5 次且识破 ≥ 3 处篡改时浮现",
      },
    ],
  },

  desk_confront: {
    id: "desk_confront",
    chapter: 1,
    place: "值班室 · 台灯下",
    title: "借笔之人",
    time: "??:??",
    mood: "eclipse",
    text: [
      "你没有再翻往下一章，而是把手册摊平在台灯下，一遍又一遍对着那道熟悉的回钩发呆。",
      "「不是怪物……不是月光……每次都是我自己怕你忘了，又忍不住涂掉重写。」",
      "灯丝轻颤。手册的空白页自己浮出了最后一行字。",
    ],
    next: "end_borrowed_pen",
  },

  desk_door: {
    id: "desk_door",
    chapter: 1,
    place: "值班室 · 门廊",
    title: "两条走廊",
    time: "22:18",
    mood: "desk",
    text: [
      "铁门外的夜风很凉。左侧路牌指向「兔园 · 长椅路」，是今晚巡园的第一站。",
      "门口的公告栏上新贴了一张被月光晒得微微泛白的纸——《兔园与树荫告示》。",
      "门缝底下还压着一张湿漉漉的旧票根，隐约印着「海洋馆」三个字。",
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
      {
        label: "捡起脚边湿漉漉的海洋馆旧票（特殊分支）",
        to: "desk_special_preview",
        if: { anyEnding: true },
        special: true,
        branch: "水镜线",
        lockedHint: "特殊分支：完成任意一个结局后解锁",
        hint: "通关任意结局后开放：提前切入海洋馆与阿沉的水镜线",
        effects: { clues: ["aquarium_ticket"], flags: ["mirror_route"] },
      },
    ],
  },

  desk_special_preview: {
    id: "desk_special_preview",
    chapter: 1,
    place: "旧票背面 · 暗巷",
    title: "水镜线入口（预告切片）",
    time: "22:22",
    mood: "aquarium",
    text: [
      "你蹲下身拾起那张浸水的蓝票。背面用防水笔写着：「别看水面。带强灯来负二层。——阿沉」",
      "你抬头望向园内东侧——刚才明明是一堵实心砖墙的地方，月光下竟浮出了一扇潮湿的玻璃门。",
      "（当前为 Ch 1–2 垂直切片版本，完整 Ch 3–Ch 6 海洋馆水镜线将在下一阶段接入。）",
    ],
    next: "rabbit_entry",
  },

  end_borrowed_pen: {
    id: "end_borrowed_pen",
    chapter: 6,
    place: "值班室 · 纸页之间",
    title: "借笔之人",
    time: "??:??",
    mood: "eclipse",
    text: ["真相先于黎明抵达了你的笔尖。"],
    ending: "borrowed_pen",
  },
};
