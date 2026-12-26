import type { Condition, StoryNode } from "../types";

const ready = ["eclipse_route", "lions_safe", "curtain_unlocked", "curtain_calibrated", "aquarium_dark"];
const pact = ["mirror_route", "valve_ready"];
const fourthRule: Condition = { clues: ["r8_fourth_rule"] };
const inShadow = [...ready, "eclipse_active"];
const rescued = [...inShadow, "solved_p6", "roster_torn"];

/** 10 个剧情节点，另有 3 个真结局。悬顶窗口随剧情推进，读档不会重算时间。 */
export const CH6_NODES: Record<string, StoryNode> = {
  eclipse_zenith: {
    id: "eclipse_zenith",
    chapter: 6,
    place: "海洋馆 · 穹顶闸前",
    title: "两轮月亮叠成一轮",
    time: "03:00",
    mood: "aquarium",
    text: [
      "秒针跳过十二。铅坠底下，那枚一直贴着池壁游走的白斑终于滑进正中的圆环。水面平得连你自己的呼吸都看得见。",
      "玻璃上那只左手松开了。她把五指往下一收，做了个拉闸的动作。",
      "这一次，你的手稳稳握住了闸柄。",
    ],
    enter: { sanity: 6 },
    choices: [
      {
        label: "趁倒影重合，独自拉下遮光幕总闸",
        hideIf: { flags: pact },
        if: { flags: ready },
        lockedHint: "须守住四狮，解除安全锁，校准幕轨并熄灭馆内照明。",
        effects: { flags: ["eclipse_active"] },
        to: "eclipse_alone",
      },
      {
        label: "按对好的表拉下总闸，让阿沉同时锁死回流阀",
        onlyIf: { flags: pact },
        if: { flags: [...ready, ...pact] },
        lockedHint: "须守住四狮，解除安全锁，校准幕轨并熄灭馆内照明。",
        effects: { flags: ["eclipse_active", "valve_locked"] },
        to: "eclipse_together",
      },
    ],
  },

  eclipse_alone: {
    id: "eclipse_alone",
    chapter: 6,
    place: "海洋馆 · 幕轨下",
    title: "借来的三分钟",
    time: "03:00",
    mood: "eclipse",
    text: [
      "两幅厚幕在头顶咬合。最后一线银光从池心缩成一根针，灭了。",
      "回水管在你手边慢慢静了下来。压力表上，指针离「锁死」还差一格。旁边的红漆标着「03:03 恢复回流」。",
      "水声里混进一声很轻的咳嗽。你记得这个声音。每回点名，总有人要先清一清嗓子。",
    ],
    enter: { sanity: 18 },
    next: "eclipse_voice",
  },

  eclipse_together: {
    id: "eclipse_together",
    chapter: 6,
    place: "海洋馆 · 幕轨下",
    title: "最后半圈",
    time: "03:00",
    mood: "eclipse",
    text: [
      "合闸的同一秒，一记沉闷的撞击沿着回水管直抵你的掌根。负二层，阿沉拧完了最后半圈。",
      "两幅厚幕在头顶咬合。池心的白光灭了。回流指针第一次越过那道红漆，稳稳落进「锁死」一格。",
      "管壁又震了三下。两短一长。这回你听见阿沉在那一头笑了一声。",
      "紧接着，有人在离你很近的地方清了清嗓子。",
    ],
    enter: { sanity: 18 },
    next: "eclipse_voice",
  },

  eclipse_voice: {
    id: "eclipse_voice",
    chapter: 6,
    place: "海洋馆 · 池心栈桥",
    title: "四号，到",
    time: "03:00",
    mood: "eclipse",
    text: [
      "「四号？」",
      "「到。」你答得太快，尾音都破了。水里的人也愣了一下，随即弯起眼睛。那是月姐每回逮着你打瞌睡时的神情。",
      "她穿着洗得发白的蓝制服，蹲在栈桥的倒影上，伸手替你把翻进去的衣领理好。你低头看，领子还翻着。",
      "「别趴这么近，」她说，「上回我差点没把你推回去。」",
    ],
    choices: [
      { label: "问她这些年，是谁一次次送我回值班室", to: "eclipse_memory" },
      { label: "把今晚的排班表摊在她面前", to: "eclipse_roster" },
    ],
  },

  eclipse_memory: {
    id: "eclipse_memory",
    chapter: 6,
    place: "海洋馆 · 池心栈桥",
    title: "六点以后",
    time: "03:00",
    mood: "eclipse",
    text: [
      "「每回你掉进来，那四个小家伙就叫。趁我还认得你的脸，我就往外推。推到六点，天一亮，你自己就能走了。」",
      "你忽然想起许多个早晨。鞋里满是水，值班室的椅背上晾着一双袜子。你总以为是上夜班的人忘了收。",
      "「我在门口等过你。」你说。",
      "「我知道。你每次都买两份早点。」她伸出两根指头，「红茶放凉了，你就把两杯都喝掉。」",
    ],
    next: "eclipse_roster",
  },

  eclipse_roster: {
    id: "eclipse_roster",
    chapter: 6,
    place: "海洋馆 · 交接台",
    title: "今日十七点",
    time: "03:01",
    mood: "eclipse",
    text: [
      "排班表摊在栈桥尽头。林月从底下用手指托住那一行「今日 17:00 失联」。纸面鼓起一道细细的棱。",
      "「那天下午五点，我给你打过内线电话，想问问你，第二天早上吃什么。」",
      "你伸手抚平纸角。下面压着三年前的日期。那一栏从来没换过。",
      "腰间的传话匣里传来爪子刨地的声音。四个小家伙闻见她了。",
    ],
    choices: [
      {
        label: "取出没拼成整页的残片，把交班栏转向自己",
        hideIf: fourthRule,
        if: { flags: inShadow },
        to: "eclipse_shift",
      },
      {
        label: "沿着小狮子的尾巴展开《第四份守则》",
        onlyIf: fourthRule,
        if: { flags: inShadow, ...fourthRule },
        to: "eclipse_orders",
      },
    ],
  },

  eclipse_shift: {
    id: "eclipse_shift",
    chapter: 6,
    place: "海洋馆 · 交接台",
    title: "空着的接班栏",
    time: "03:02",
    mood: "eclipse",
    text: [
      "四声长吼穿过穹顶。散页被震得翻了个面，纸背上几截蓝线怎么也接不到一处。",
      "你把工牌从胸前摘下来，试着压在空栏里。林月的手指穿过水面，第一次碰到了纸。与此同时，你的袖口开始往水里沉。",
      "她一下子明白了，拼命去推那块牌子。「你答应过我的，六点就回家。」",
      "「月姐，明早替我带杯热红茶吧。」",
    ],
    choices: [{
      label: "把半截虚线交给她，接回三年前那一班",
      if: { flags: inShadow },
      hideIf: fourthRule,
      to: "end_take_moon",
    }],
  },

  eclipse_orders: {
    id: "eclipse_orders",
    chapter: 6,
    place: "海洋馆 · 交接台",
    title: "三份《最后指令》",
    time: "03:01",
    mood: "eclipse",
    text: [
      "交接台的玻璃下压着两张旧抄件。一张记着异月曾经借你的笔迹写下的诱饵，另一张落款的日期，正是你上回扣上安全锁的那一晚。",
      "林月在玻璃另一侧哈了口气，也用指尖写了一份。你眨了下眼。泪水把三行字叠到了一起，连纸的边界都看不清了。",
      "「你总记得给它们点名。」她敲敲你手里那只小狮子。",
    ],
    puzzle: {
      kind: "spot-diff",
      prompt: "对照《第四份守则》，选出清醒的月姐写下的那一份。",
      selectCount: 1,
      options: [
        { key: "A", text: "等四狮齐鸣，喊「林月」。把幕拉开一线，让我看清回去的路。" },
        { key: "B", text: "等四狮齐鸣，喊「林月」。把排班表撕掉，别再给我排明天的班。" },
        { key: "C", text: "等四狮齐鸣，喊「林月」。在接班栏签上你的名字，我就能歇班了。" },
      ],
      answer: "B",
      failText: "纸背的小狮子又缺了一块。回想拼合时的最后一步，老周要你怎么处置排班表？",
      successText: "你认出了她的指印。四头白狮同时开了口。",
      successEffects: { flags: ["solved_p6"], sanity: 6 },
      successTo: "eclipse_call",
    },
  },

  eclipse_call: {
    id: "eclipse_call",
    chapter: 6,
    place: "海洋馆 · 池心栈桥",
    title: "这一次，点到她",
    time: "03:01",
    mood: "eclipse",
    text: [
      "四头白狮的长吼从传话匣里涌出来。栈桥底下也响起同样的合声。水里的女人抬起脸，像当年站在幼狮房门口，等你报出最后一个名字。",
      "你捏住排班表两边。那道折了三年的旧痕，正好穿过「04-夜班」。",
    ],
    choices: [{
      label: "撕毁排班表，喊出「林月，交班了！」",
      if: { flags: [...inShadow, "solved_p6"], ...fourthRule },
      effects: { flags: ["roster_torn"] },
      to: "eclipse_return",
    }],
  },

  eclipse_return: {
    id: "eclipse_return",
    chapter: 6,
    place: "海洋馆 · 栈桥尽头",
    title: "有人应了一声",
    time: "03:02",
    mood: "eclipse",
    text: [
      "「到。」",
      "纸屑还没落地，一只湿漉漉的手已经抓住了你的手腕。林月踉跄着爬上栈桥，伏在你肩上喘气。隔着两层蓝布，你摸到了她的心跳。",
      "她站稳以后做的第一件事，是替你把翻进去的衣领理好。",
      "第二件事，是从胸袋里摸出左半截暗墨虚线。你把自己攥了整晚的右半截摊开。秒针又快走到十二了。",
    ],
    choices: [
      {
        label: "迎着管里的水声，把两半虚线抵在一起",
        hideIf: { flags: ["valve_locked"] },
        if: { flags: rescued, ...fourthRule },
        to: "end_wake_moon",
      },
      {
        label: "趁回流阀已锁死，和她把两半虚线首尾接成圆",
        onlyIf: { flags: ["valve_locked"] },
        if: { flags: [...rescued, ...pact, "valve_locked"], ...fourthRule },
        to: "end_co_eclipse",
      },
    ],
  },

  end_take_moon: {
    id: "end_take_moon",
    chapter: 6,
    place: "海洋馆 · 穹顶",
    title: "替月接班",
    time: "03:03",
    mood: "eclipse",
    text: [],
    ending: "take_moon",
  },
  end_wake_moon: {
    id: "end_wake_moon",
    chapter: 6,
    place: "海洋馆 · 栈桥尽头",
    title: "叫醒月姐",
    time: "03:03",
    mood: "eclipse",
    text: [],
    ending: "wake_moon",
  },
  end_co_eclipse: {
    id: "end_co_eclipse",
    chapter: 6,
    place: "海洋馆 · 穹顶",
    title: "共蚀",
    time: "03:03",
    mood: "eclipse",
    text: [],
    ending: "co_eclipse",
  },
};
