import type { Condition, StoryNode } from "../types";

const borrowedPen: Condition = {
  clues: ["handwriting"],
  minUndo: 5,
  minDetectedTamper: 3,
};

/** 第四章共 17 个叙事节点，另有 3 个新结局。 */
export const CH4_NODES: Record<string, StoryNode> = {
  lion_entry: {
    id: "lion_entry",
    chapter: 4,
    place: "白狮子园 · 南廊",
    title: "空绳那一头",
    time: "23:44",
    mood: "lion",
    text: [
      "绳子绷到极限，啪地断了。你下意识往后一躲，一枚搪瓷牌擦过你的鞋尖，落进排水沟里。背面还没来得及写名字。",
      "假山后传来沉沉的呼噜声。一头白狮把下巴搁在爪子上，朝你慢慢眨了眨眼。你跟着它呼吸，终于听清了风吹草叶的声音。",
      "巡检台上放着一本系蓝布条的饲养档案。往上两级台阶，正好够到卡死的 3 号暗箱镜头。",
    ],
    enter: { flags: ["visited_lion"], sanity: 12 },
    choices: [
      { label: "蹲在假山背面，翻开老周留下的档案", to: "lion_archive" },
      { label: "先检查 3 号暗箱的镜头", to: "lion_camera" },
    ],
  },

  lion_camera: {
    id: "lion_camera",
    chapter: 4,
    place: "白狮子园 · 检修梯",
    title: "留存一帧",
    time: "23:48",
    mood: "lion",
    text: [
      "黄铜镜筒和快门帘幕的缝里卡着几根白毛。你用指甲挑出一根，拉过手腕，又拉到臂弯，仍旧没碰到末端。",
      "检修单折在防雨铜罩底下。三年前，老园长用红笔把「拆换暗箱快门」划掉，改成了「保留 01:15 参照底片」。",
      "你没有拔下那根长发似的东西。它还在轻轻地往回缩。",
    ],
    enter: { clues: ["fur_monitor"] },
    next: "lion_archive",
  },

  lion_archive: {
    id: "lion_archive",
    chapter: 4,
    place: "白狮子园 · 假山后",
    title: "点名册的最后一行",
    time: "23:55",
    mood: "lion",
    text: [
      "老周把四块名牌的拓印按次序贴在档案里。S-01 到 S-04，每一张下面都有林月按的小爪印。最小的一枚只有你拇指那么宽。",
      "「它们生来就是白的，月光洗不掉它们身上的颜色。」页边又添了一行，「她进门以前，四个小家伙总能先闻见她。」",
      "最末一行的 S-05 被人用力划掉了。隔着纸背，还能摸到笔尖戳出来的小洞。",
    ],
    enter: { clues: ["lion_count"], sanity: 4 },
    next: "lion_quiz",
  },

  lion_quiz: {
    id: "lion_quiz",
    chapter: 4,
    place: "白狮子园 · 巡检台",
    title: "多出来的一声",
    time: "00:00",
    mood: "lion",
    text: [
      "零点。你守在观兽窗前。每有一头白狮踏过回栏踏板，巡检台的黄铜计数盘就亮起一盏绿玻灯。",
      "第四盏亮了。最后一条尾巴刚扫过门框，窗玻璃边上又挤进来一道白影。",
      "铜盘的指针没再动。你却清清楚楚听见拨片又落了一次。「叮。」",
      "那道白影在等你给它挂上名牌。",
    ],
    corruptWhisper: "它在门外站了三年。让它进来吧。",
    puzzle: {
      kind: "quiz",
      prompt: "零点清点，今晚应登记几头白狮？落笔后记录立即生效。",
      options: [
        { key: "5", text: "把白影记作第五头，补挂名牌" },
        { key: "4", text: "标记额外白影为异常，退到假山后" },
      ],
      answer: "4",
      failText: "第五块名牌扣上了。",
      failTo: "end_fifth_lion",
      successText: "四盏绿灯稳稳亮着。栏外那道白影终于散开了。",
      successEffects: { flags: ["lions_safe"] },
      successTo: "lion_roar",
    },
  },

  lion_roar: {
    id: "lion_roar",
    chapter: 4,
    place: "白狮子园 · 避光墙",
    title: "隔墙的合声",
    time: "00:03",
    mood: "lion",
    text: [
      "你背贴假山蹲下。四头白狮隔着墙同时低吼，胸口跟着一震，地图边缘簌簌掉下一层银霜。暗墨虚线重新黑了一截。",
      "半个多钟头里，你隔着高窗守着四盏绿灯，看它们挨个伏回草地。等最后一头睡着，通往园长室的廊灯才亮起来。",
      "廊灯底下钉着一张借灯须知。夜班借用便携强光提灯，须先打开园长室的固定暖灯。",
    ],
    enter: { anchorCharges: 1, sanity: 12 },
    next: "office_door",
  },

  office_door: {
    id: "office_door",
    chapter: 4,
    place: "园长室 · 字轮暗锁",
    title: "冒号磨掉的地方",
    time: "01:00",
    mood: "office",
    text: [
      "一点整，廊下四盏绿灯还亮着。你把 04 号工牌嵌进门侧铜槽。挡板弹开，露出四枚黄铜字轮。",
      "轮框正中的冒号磨得只剩一个小坑。挡板背面刻着两行字。",
      "「主管未归，取手册所定开灯时刻，时、分各两位。若纸面模糊，查 3 号暗箱留存底片。」",
    ],
    puzzle: {
      kind: "input",
      prompt: "拨动字轮或直接输入四位数字，保留开头的零。",
      length: 4,
      answer: "0115",
      failText: "锁舌纹丝不动。再看看手册第一页的开灯时刻，或是 3 号暗箱底片上的印戳。",
      successText: "四枚字轮依次咬合，黄铜锁舌弹开。门内的发条定时钟还剩十五分钟。",
      successTo: "office_lamp",
    },
  },

  office_lamp: {
    id: "office_lamp",
    chapter: 4,
    place: "园长室 · 总控柜",
    title: "一刻钟后",
    time: "01:15",
    mood: "office",
    text: [
      "你把写着「园长室」的布包粗电线从一团乱线里理出来，接回墙上的白瓷座。墙角的发条定时钟刚好归零，强暖钨丝灯亮了。",
      "玻璃上的白雾从中间裂开，露出一张贴得很近的脸。那张脸眯着眼，用月姐哄幼狮时的口气说：「太刺眼了，关一下好不好？」",
      "你手里的开关仍是热的。",
    ],
    choices: [
      { label: "保持强暖灯常亮，把地图铺在灯下", to: "office_warm" },
      {
        label: "按下开关，让窗外的人歇一会儿",
        labelVariants: { corrupted: "关掉暖灯。她怕疼，你一直都知道。" },
        to: "end_lights_out",
      },
    ],
  },

  office_warm: {
    id: "office_warm",
    chapter: 4,
    place: "园长室 · 书桌",
    title: "显墨",
    time: "01:17",
    mood: "office",
    text: [
      "灯丝轻轻嗡鸣。薄霜从地图上化开，虚线又黑了一截。你把开关上那枚防误触的铁盖扣牢，扣到六点才能自动弹开。",
      "窗外的脸退远了。桌上多了一块长方形的干燥痕迹，正好和抽屉里那只牛皮纸袋一样大。",
      "袋口盖着一枚褪色的蓝章：LUNAR。沙发上，四双玻璃眼睛都望着它。",
    ],
    // 即使北闸只剩 1 SAN，也能在查完暗箱和布偶后各承受一次字轮、拼合失误。
    enter: { flags: ["office_lit"], anchorCharges: 1, sanity: 26 },
    choices: [
      { label: "先看看沙发上的四只旧布偶", to: "office_sofa" },
      { label: "拆开 LUNAR 的封线", to: "office_lunar" },
    ],
  },

  office_sofa: {
    id: "office_sofa",
    chapter: 4,
    place: "园长室 · 沙发",
    title: "缝在一起的爪子",
    time: "01:20",
    mood: "office",
    text: [
      "山羊、兔子、大象、白狮，四只布偶的脚爪被缝在同一根蓝线上。你轻轻提起白狮，另外三只也跟着欠了欠身。",
      "沙发背面贴着一张合影。年轻的林月抱着它们，背后是还没刷漆的象栏。",
      "照片背面有老园长的批注：「夜里数一遍。少了哪一只，就别走那一侧的楼梯。」",
    ],
    enter: { clues: ["toy_sofa"] },
    next: "office_lunar",
  },

  office_lunar: {
    id: "office_lunar",
    chapter: 4,
    place: "园长室 · 封水档案",
    title: "被借走的下午",
    time: "01:25",
    mood: "office",
    text: [
      "纸袋里叠着历年的辞职信副本。十一张纸，十一种笔迹，每一张的交接备注都写着同一句话：「月姐今天下午五点失联。」",
      "信下面是海洋馆的剖面图。老园长在穹顶下挖了一座封水池，把那轮多出来的月亮引进倒影里。图旁列着一代代守池人的名字。",
      "最后一行，三年前，01:15。「封水失控。林月代 04 号夜班员顶岗共振。驻留位置：穹顶。」后面三年的交接栏，全空着。",
      "你把图贴在玻璃上。标着林月的那个小圆点，恰好盖住了天上那轮满月。你每次说要替她值一晚班，她都已经替你守了三年。",
    ],
    enter: { clues: ["lunar_folder"], sanity: -6 },
    next: "office_signature",
  },

  office_signature: {
    id: "office_signature",
    chapter: 4,
    place: "园长室 · 历年值班本",
    title: "一张拓片",
    time: "01:32",
    mood: "office",
    text: [
      "你在便签上签了一次名，垫到前年和去年的值班本下面。起笔的小钩、压得特别重的末笔，连写到一半换气留下的断口都合上了。",
      "那些你以为是旁人改坏的守则，一句句躺在页边。「让我睡一会儿。」「别关掉她。」每一句后面，都有你的工号。",
      "三年里，你一次次领走这张地图，又一次次把它送回来。今晚的月光只做了一件事。它把你最怕别人读到的几行字，照回了纸面上。",
    ],
    enter: { clues: ["handwriting"], sanity: -4 },
    next: "desk_confront",
  },

  desk_confront: {
    id: "desk_confront",
    chapter: 4,
    place: "园长室 · 书桌夹层",
    title: "谁借了我的笔",
    time: "01:36",
    mood: "office",
    text: [
      "抽屉拉到底，背板后面还卡着两样东西。第一样是园长室备忘录，第二样是你用值班本封皮裹住的几片碎纸。",
      "纸边一排针孔，恰好能同老周藏在黄铜电筒下的左半张对上。把两半摊平，水渍已经把整页割成五块。",
      "灯光落在笔尖上。你忽然想起，每一次翻回前页，纸背都曾响过一声很轻的叹息。",
    ],
    enter: { clues: ["r7_director_memo", "scrap_right"] },
    choices: [
      {
        label: "按针孔和纸上的动作顺序，拼回第四份守则",
        to: "office_assemble",
        if: { clues: ["scrap_left", "scrap_right"] },
        lockedHint: "纸边只剩半个字，怎么拼都缺了另一半。",
      },
      { label: "先把残片装进口袋，去检查借灯柜", to: "office_dispatch" },
      {
        label: "再翻回那一页，把笔递给纸背的自己",
        to: "end_borrowed_pen",
        onlyIf: borrowedPen,
        if: borrowedPen,
      },
    ],
  },

  office_assemble: {
    id: "office_assemble",
    chapter: 4,
    place: "园长室 · 灯下",
    title: "五块水渍",
    time: "01:40",
    mood: "office",
    text: [
      "你用玻璃镇纸压住五块卷边的碎片。左边的题头还在，最右端只剩一句写给她的话。",
      "纸背有老周标的箭头：「先找准时刻。水面暗下来，才好遮住天。等它们叫了，再叫她。」",
    ],
    puzzle: {
      kind: "assemble",
      prompt: "从题头开始，按执行顺序拼合五块残片。",
      slots: 5,
      pieces: [
        { id: "roar", text: "等四头白狮齐鸣" },
        { id: "dark", text: "关掉海洋馆内的杂光" },
        { id: "name", text: "呼唤林月的真名，撕毁排班表" },
        { id: "hour", text: "03:00，满月悬顶的三分钟里" },
        { id: "curtain", text: "拉合穹顶遮光幕，制造人工月蚀" },
      ],
      answer: "hour|dark|curtain|roar|name",
      failText: "针孔错开了。先熄馆内杂光，再遮住天，听到狮吼才呼唤她。",
      successText: "五排针孔接成直线。《第四份守则》已放入线索本。",
      successEffects: { clues: ["r8_fourth_rule"], sanity: 8 },
      successTo: "office_rule",
    },
    choices: [{ label: "暂不拼合，带上散页离开", to: "office_dispatch" }],
  },

  office_rule: {
    id: "office_rule",
    chapter: 4,
    place: "园长室 · 灯下",
    title: "给醒来的人",
    time: "01:45",
    mood: "office",
    text: [
      "你把纸翻过来。五块残片背后的水渍正好连成一只歪歪扭扭的小狮子，尾巴尖上挂着一轮缺了口的月亮。",
      "「你总记得给它们点名。」小狮子旁边是林月的字，「这一次，能不能也点到我？」",
      "你把拼好的守则夹回手册。窗外的月光又在纸边试探起来。",
    ],
    next: "office_dispatch",
  },

  office_dispatch: {
    id: "office_dispatch",
    chapter: 4,
    place: "园长室 · 借灯柜",
    title: "另一盏灯",
    time: "01:50",
    mood: "office",
    text: [
      "柜门弹开，里面躺着一盏蓄满电的便携黄铜强光提灯。你把手柄上的皮革提带套在腕上。背后的固定暖灯依然亮着，隔着门缝，能在走廊上照出一条金线。",
      "两点巡检铃将响。墙上的巡检灯盘四盏绿灯齐颤，听筒里传来四头白狮朝同一方向低呜的动静。东侧砖墙下，一道门缝正在往外渗水。",
    ],
    enter: { flags: ["portable_lamp"], sanity: 8 },
    choices: [
      {
        label: "留在园长室守灯，按时清点白狮",
        if: { flags: ["lions_safe", "office_lit"] },
        to: "office_watch",
      },
      {
        label: "循着档案上的标记，去找海洋馆的遮光幕",
        to: "office_exit",
        branch: "月蚀线",
        if: { anyEnding: true, clues: ["handwriting", "lunar_folder"] },
        effects: { flags: ["eclipse_route"] },
        lockedHint: "灯一照，纸上的路就断在了东墙根。",
        hintIf: { clues: ["aquarium_ticket"] },
        hint: "旧票洇湿了档案的一角。先去一趟负二层，还来得及。",
      },
      {
        label: "只按旧票上的约定，带强灯去找阿沉",
        to: "office_exit",
        branch: "水镜线",
        onlyIf: { clues: ["aquarium_ticket"] },
        if: { anyEnding: true, clues: ["aquarium_ticket"] },
      },
    ],
  },

  office_watch: {
    id: "office_watch",
    chapter: 4,
    place: "园长室 · 巡检灯盘",
    title: "最后一格",
    time: "05:59",
    mood: "office",
    text: [
      "两点、三点、四点、五点。每到整点你就数一遍。四枚绿灯，一盏暖灯。窗外那张脸没有再出现。",
      "你在六点的空格里写下最后一个「4」。铁盖咔哒一声弹开了。等你拎起钥匙，四只布偶眼里的晨光正一点点亮起来。",
    ],
    next: "end_dawn",
  },

  office_exit: {
    id: "office_exit",
    chapter: 4,
    place: "园长室 · 东侧楼梯",
    title: "水声从楼下传来",
    time: "02:00",
    mood: "aquarium",
    text: [
      "你最后确认了一遍四枚绿灯，把廊道传声线切到腰间的黄铜传话匣。两点整，东侧墙上的门露出了全貌。",
      "玻璃后面有两条楼梯。一条通向穹顶，一条没入深水般的黑暗。门把上搭着一只湿透的红手套。",
    ],
    next: "aquarium_entry",
  },

  end_fifth_lion: {
    id: "end_fifth_lion",
    chapter: 4,
    place: "白狮子园 · 巡检台",
    title: "第五头白狮",
    time: "00:00",
    mood: "lion",
    text: [],
    ending: "fifth_lion",
  },
  end_lights_out: {
    id: "end_lights_out",
    chapter: 4,
    place: "园长室 · 总控柜",
    title: "闭园灯灭",
    time: "01:15",
    mood: "office",
    text: [],
    ending: "lights_out",
  },
  end_borrowed_pen: {
    id: "end_borrowed_pen",
    chapter: 4,
    place: "园长室 · 书桌夹层",
    title: "借笔之人",
    time: "01:36",
    mood: "office",
    text: [],
    ending: "borrowed_pen",
  },
};
