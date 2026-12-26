import type { Condition, StoryNode } from "../types";

const lowerFloor: Condition = {
  flags: ["mirror_route", "portable_lamp"],
  clues: ["aquarium_ticket"],
};
const upperFloor: Condition = {
  flags: ["eclipse_route"],
  clues: ["handwriting", "lunar_folder"],
};

/** 第五章 14 个叙事节点，另有 END 08。合闸与实际锁阀留到三点。 */
export const CH5_NODES: Record<string, StoryNode> = {
  aquarium_entry: {
    id: "aquarium_entry",
    chapter: 5,
    place: "海洋馆 · 检票口",
    title: "地图折进去的那一角",
    time: "02:03",
    mood: "aquarium",
    text: [
      "你把强灯朝脚下压低。光里现出半行磨花的铜字。把导览图那道折痕展平，虚线尽头的缺口恰好嵌得下这三个字。海洋馆。",
      "头顶是玻璃穹顶，脚下也是。你试着挪了一步，底下那座穹顶碎成了几百片。水一直漫到了检票口。",
      "上行的铁梯贴着池壁，尽头挂着「档案间」的牌子。下行的黄铜机械闸机旁，有人用红漆画了一盏朝下照的提灯。",
    ],
    enter: { sanity: 10 },
    choices: [
      {
        label: "把旧票送进闸机，压低提灯下负二层",
        to: "mirror_steps",
        onlyIf: { flags: ["mirror_route"] },
        if: lowerFloor,
        lockedHint: "闸机的吞票口黑洞洞的。底下连第一级台阶都看不清。",
      },
      {
        label: "沿铁梯直接上楼，查穹顶档案",
        to: "dome_archive",
        onlyIf: { flags: ["eclipse_route"] },
        if: upperFloor,
        hintIf: { clues: ["aquarium_ticket"] },
        hint: "你瞥了眼怀表。这一趟上去，怕是赶不及再下负二层了。",
      },
    ],
  },

  mirror_steps: {
    id: "mirror_steps",
    chapter: 5,
    place: "海洋馆 · 水下楼梯",
    title: "多出来的一级",
    time: "02:06",
    mood: "aquarium",
    text: [
      "黄铜闸机在票角咬了个小口，又把票吐了回来。楼梯两边的水隔着玻璃，一直涨过你的头顶。",
      "最后一级台阶上搁着一双红胶鞋，鞋尖朝你。灯束扫过去，鞋底下连着一双倒悬的腿。你及时收回了脚。",
      "右手边的管子响了两短一长。你把灯移过去，照出一排窄窄的防滑钉，一直通到墙后。",
    ],
    next: "mirror_chen",
  },

  mirror_chen: {
    id: "mirror_chen",
    chapter: 5,
    place: "海洋馆 · 负二层",
    title: "少了一只手套的人",
    time: "02:09",
    mood: "aquarium",
    text: [
      "一个穿红衣的人背对你，左手死死压着铁轮，光着的右手握一柄长刷，正把什么东西往墙角赶。那双红胶鞋好端端穿在他脚上。",
      "「四号。」他从你手里抽走票，看了一眼缺口，「总算有一张打过孔了。」",
      "铁轮旁边吊着一串旧票，每张都写着阿沉的名字。他说，以前请人下来帮忙，才说到海洋馆三个字，对方就往白狮子园跑。",
      "「把灯打低点。你踩着我的脸了。」",
    ],
    next: "mirror_jellyfish",
  },

  mirror_jellyfish: {
    id: "mirror_jellyfish",
    chapter: 5,
    place: "海洋馆 · 池沿",
    title: "干涸水母",
    time: "02:12",
    mood: "aquarium",
    text: [
      "你抬起鞋跟。一片透明的薄膜慢慢舒展开来。先是耳朵，然后是鼻梁。阿沉眨眼的时候，薄膜上的眼睛还睁着。",
      "墙上钉着一页红衣维护员交接册。「干涸水母」四个字底下画着一把长刷，旁边一只手被重重打了个叉。",
      "「水退下去，照过的东西有时候会留下来。」阿沉把刷柄递给你，「帮把手。再干一会儿，就扫不起来了。」",
    ],
    enter: { clues: ["dry_jellyfish"] },
    choices: [{ label: "用刷背挑起薄片的边，往铁桶里扫", to: "mirror_sweep" }],
  },

  mirror_sweep: {
    id: "mirror_sweep",
    chapter: 5,
    place: "海洋馆 · 排水槽",
    title: "桶里有人敲门",
    time: "02:18",
    mood: "aquarium",
    text: [
      "你沿着排水槽扫了半圈。最后一片卷起来的时候，里面露出半截蓝袖子。你认得袖口那排歪针脚，月姐第一次学着给你缝的。",
      "盖子一合，桶里响起两短一长。你刚要应，阿沉把刷子横过来，挡在桶口。",
      "「听准了。我敲的是管子。」他拿指节在铸铁管上敲了一遍。掌心贴上去，那点震动一直传到你胸口。",
    ],
    enter: { sanity: 10 },
    next: "mirror_valve",
  },

  mirror_valve: {
    id: "mirror_valve",
    chapter: 5,
    place: "海洋馆 · 水镜回流阀",
    title: "还差半圈",
    time: "02:22",
    mood: "aquarium",
    text: [
      "铁轮下露出一块铜牌。指针在「回流」和「锁死」之间跳，每跳一下，阿沉的左肩就跟着沉下去一点。",
      "「现在松手，水里的东西就会顺管子流到园外。现在拧死，整池水会把玻璃顶破。」",
      "他指了指上面。「三点整，你拉幕，水里的月亮一消失，我就能拧完这半圈。你敢上去吗？」",
    ],
    corruptWhisper: "再扫一遍吧。三分钟很快就过去了。",
    choices: [
      {
        label: "跟阿沉对表，约好三点同时动手",
        to: "mirror_pact",
        onlyIf: { flags: ["eclipse_route"] },
        if: upperFloor,
      },
      {
        label: "熄掉强灯和池灯，留下陪他清扫，任三点过去",
        to: "end_red_shift",
      },
    ],
  },

  mirror_pact: {
    id: "mirror_pact",
    chapter: 5,
    place: "海洋馆 · 检修梯",
    title: "两短一长",
    time: "02:25",
    mood: "aquarium",
    text: [
      "你们把两只黄铜怀表并排按在管壁上，等秒针一起走过十二。阿沉把那张打了孔的票别回你的胸袋。",
      "「到上面把灯全熄了，强灯也算。准备好就敲管子，两短一长。我摸得着。」",
      "你爬上检修梯。快听不见水声的时候，底下又传来一句：「四号，这回我等你。」",
    ],
    enter: { flags: ["valve_ready"] },
    next: "dome_archive",
  },

  dome_archive: {
    id: "dome_archive",
    chapter: 5,
    place: "海洋馆 · 穹顶档案间",
    title: "装订线上的盐",
    time: "02:32",
    mood: "aquarium",
    text: [
      "你拧紧档案间的防水门。水声一下子断了。强灯搁在桌边，照着一册从书脊裂开的旧档，装订线上结了厚厚一层盐。",
      "封面内页贴着遮光幕操作单。满月只有在 03:00 到 03:03 才会和池心的倒影重合。单拉上面的幕，只能借来这三分钟。要截断回流，底下还得有人同时锁阀。",
      "操作单背面是安全锁的复位说明。「依事发先后插回五张原卡，露出解锁孔。」卡槽上方还挂着一把小钥匙。",
    ],
    enter: { clues: ["eclipse_switch"], sanity: 10 },
    next: "dome_timeline",
  },

  dome_timeline: {
    id: "dome_timeline",
    chapter: 5,
    place: "海洋馆 · 穹顶档案间",
    title: "五张褪色的记录卡",
    time: "02:38",
    mood: "aquarium",
    text: [
      "卡上的年份都洇开了。最旧的那张照片里，园外的水井映着两个月亮。井后还是一片空地。",
      "你翻开 LUNAR 的扉页。第一任守池人到岗那天，馆里刚刚蓄满水。林月的名字排在最后。老周那封举报信，夹在她替班以后的第一张排班表里。",
    ],
    puzzle: {
      kind: "assemble",
      prompt: "从最早的异象开始，按时间顺序插入五张记录卡。",
      slots: 5,
      pieces: [
        { id: "shift", text: "三年前 01:15，封水失控，林月替岗共振" },
        { id: "pool", text: "老园长建海洋馆，引流封水" },
        { id: "whistle", text: "老周吹哨，你的 04-夜班签名反复被擦除" },
        { id: "moon", text: "异月首次现身" },
        { id: "lunar", text: "历代共振者陆续记入 LUNAR 档案" },
      ],
      answer: "moon|pool|lunar|shift|whistle",
      failText: "钥匙抵在卡背上。先有池子才有守池人，老周发出警告时，林月已经替了你的班。",
      successText: "五个缺口叠在一起。钥匙转动，遮光幕安全锁解除了。",
      successEffects: { flags: ["curtain_unlocked"], sanity: 8 },
      successTo: "dome_unlock",
    },
  },

  dome_unlock: {
    id: "dome_unlock",
    chapter: 5,
    place: "海洋馆 · 安全锁",
    title: "上次是我锁的",
    time: "02:44",
    mood: "aquarium",
    text: [
      "钥匙转到底，锁舌缩了回去。一张对折的封条从锁壳里落出来，日期是上一次异月降临的夜晚。",
      "「她只剩这么一点光了。再把幕拉上，我上哪儿去看她？」落款处那个小钩扎穿了两层纸。",
      "你记起自己的拇指按下锁扣的触感。那一晚，玻璃上的蓝袖子一直在擦同一块地方。你以为她在冲你招手。",
      "现在你站到玻璃另一面，才看清她在雾里擦出来的那个字。",
      "「拉。」",
    ],
    next: "dome_switch",
  },

  dome_switch: {
    id: "dome_switch",
    chapter: 5,
    place: "海洋馆 · 幕轨控制台",
    title: "偏了两寸",
    time: "02:50",
    mood: "aquarium",
    text: [
      "控制台上，两根细钢丝从穹顶垂下来。左边的铅坠稳稳指着池心刻线，右边那根偏了两寸。照这样合闸，正中会漏进一线月光。",
      "你把手放上校准轮。往右是收紧，往左是放松。合闸柄在另一侧，冰凉地贴着手背。",
    ],
    choices: [{
      label: "收紧右侧钢丝，让两枚铅坠对齐池心",
      if: { flags: ["curtain_unlocked"] },
      to: "dome_calibrate",
    }],
  },

  dome_calibrate: {
    id: "dome_calibrate",
    chapter: 5,
    place: "海洋馆 · 照明总盘",
    title: "最后一盏灯",
    time: "02:56",
    mood: "aquarium",
    text: [
      "铅坠在同一条刻线上轻轻相碰。你插好定位销，两幅幕布仍收在穹顶两侧，等着整点的信号。",
      "总盘只管馆内照明。隔着连廊，园长室那条金色的门缝还亮着。",
      "你逐一按灭廊灯、池灯、检修灯。水面上还浮着一个小小的金圈，跟着你的手移动。",
    ],
    enter: { flags: ["curtain_calibrated"] },
    choices: [{ label: "关掉手里的便携提灯，扣上黄铜灯罩", to: "dome_dark" }],
  },

  dome_dark: {
    id: "dome_dark",
    chapter: 5,
    place: "海洋馆 · 穹顶回水管",
    title: "摸得到的声音",
    time: "02:58",
    mood: "aquarium",
    text: [
      "金圈灭了。池子里只剩下那轮正在往刻线中央移动的满月。",
      "你摸着管壁走回闸柄旁。掌心里的怀表每跳一格，发条齿轮就在指腹间轻轻叩一下。",
    ],
    enter: { flags: ["aquarium_dark"] },
    choices: [
      {
        label: "敲两短一长，等阿沉从负二层回敲",
        hint: "掌心底下传来三下轻震。两短，一长。",
        if: { flags: ["valve_ready"] },
        onlyIf: { flags: ["valve_ready"] },
        to: "dome_exit",
      },
      {
        label: "握住闸柄，独自等候悬顶的三分钟",
        hideIf: { flags: ["valve_ready"] },
        to: "dome_exit",
      },
    ],
  },

  dome_exit: {
    id: "dome_exit",
    chapter: 5,
    place: "海洋馆 · 穹顶闸前",
    title: "还差一分钟",
    time: "02:59",
    mood: "aquarium",
    text: [
      "你摊开攥得发热的手。半截暗墨虚线在掌心压出一排细细的小坑。",
      "玻璃另一侧，一排同样的小坑慢慢浮了出来。隔着一层玻璃，有人把左手贴在了你的右手上。",
      "腰间的传话匣里，四头白狮先后醒了。",
    ],
    next: "eclipse_zenith",
  },

  end_red_shift: {
    id: "end_red_shift",
    chapter: 5,
    place: "海洋馆 · 负二层",
    title: "红衣夜班",
    time: "03:03",
    mood: "aquarium",
    text: [],
    ending: "red_shift",
  },
};
