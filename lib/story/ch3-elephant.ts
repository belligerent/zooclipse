import type { StoryNode } from "../types";

/** 第三章：大象区、饮品亭与守卫亭。两条路线都从北闸前往白狮子园。 */
export const CH3_NODES: Record<string, StoryNode> = {
  elephant_entry: {
    id: "elephant_entry",
    chapter: 3,
    place: "大象区 · 黄线外",
    title: "白漆还没干",
    time: "23:00",
    mood: "elephant",
    text: [
      "整点铃响了。远处白狮子园廊柱上的信号灯柱依次亮起四盏绿灯。你在手册上打完勾，翻到《大象区观察提示》。",
      "围栏里，一头灰象正用鼻子把泥浆往背上浇。云缝移过它的脊背，泥水顺着两肋淌下来，露出底下一片刺眼的白。",
      "它垂下头。两只耳朵的下沿已经拖到了地上，像两把刷子，沿着铁栏把黄线一点点刷白。",
    ],
    enter: { clues: ["r3_elephant"], flags: ["visited_elephant"] },
    choices: [
      { label: "退到廊下，向蓝衣守卫报备白象", to: "elephant_report" },
      {
        label: "跨过黄线，看看耳朵底下压着什么",
        labelVariants: {
          warped: "走近一点，确认是不是夜灯反光",
          corrupted: "靠近它，陪它待到不怕黑为止",
        },
        to: "elephant_rail",
        tag: "异样",
      },
    ],
  },

  elephant_rail: {
    id: "elephant_rail",
    chapter: 3,
    place: "大象区 · 内栏",
    title: "第三下",
    time: "23:02",
    mood: "elephant",
    text: [
      "象耳底下压着一只掉了漆的黄铜传话匣。机壳上的红玻璃灯珠一闪一闪，铜制通话压片被死死按着。",
      "它抬起鼻子，轻轻敲了两下铁栏。你腰间的分机也跟着响了两下。第三下迟迟没来。",
      "你正要伸手去捡，听筒里突然响起你自己的声音，拖得很长：「我——在——」",
    ],
    corruptWhisper: "把传话匣也放下吧。它还缺一只耳朵。",
    enter: { sanity: -9 },
    choices: [{ label: "松开铜压片，退回廊下呼叫蓝衣守卫", to: "elephant_report" }],
  },

  elephant_report: {
    id: "elephant_report",
    chapter: 3,
    place: "大象区 · 遮雨廊",
    title: "收到，四号",
    time: "23:05",
    mood: "elephant",
    text: [
      "「大象区，发现白象，耳廓拖地。04 已撤离。」你一字一顿地报完，直到听清自己的工号，呼吸才慢下来。",
      "隔着一条排水沟，穿褪色制服的老人抬了抬手。黄铜电筒光扫过袖口，那里紧紧系着一截蓝布。传话匣里传来一声「收到」。",
      "「把饮品亭的柜子锁了，再来守卫亭。沿路要是还有人叫你四号，别答。我的传话匣早掉在象栏里了。」他把两只空手摊开给你看。",
    ],
    enter: { sanity: 8 },
    choices: [
      { label: "查看廊下塞满信封的交接箱", to: "elephant_log" },
      { label: "沿遮雨廊直奔饮品亭", to: "drink_shop" },
    ],
  },

  elephant_log: {
    id: "elephant_log",
    chapter: 3,
    place: "大象区 · 交接箱",
    title: "十一封辞职信",
    time: "23:08",
    mood: "elephant",
    text: [
      "信封按日期排好，最底下一张是老周的离岗记录。往后整整三年，十一任守卫，最短的只干了一夜。",
      "你把信上的日期和箱门背面的《异月观测表》逐一对过。每次那轮多余的月亮出现，第二天早上就有人辞职。",
      "最后一封信上钉着一枚蓝色袖章。你翻到背面，看见一行小字：「大象不会白。除非它开始替月亮站岗。」",
    ],
    enter: { clues: ["elephant_log"] },
    next: "drink_shop",
  },

  drink_shop: {
    id: "drink_shop",
    chapter: 3,
    place: "饮品亭 · 夜间窗口",
    title: "第十三瓶",
    time: "23:12",
    mood: "elephant",
    text: [
      "柜台货单写着「冷泉水，十二瓶」。你隔着玻璃数了一遍，两排，每排六瓶。转身读完窗边的《饮品亭与着装须知》，柜顶又多了一瓶。",
      "暗红的玻璃瓶上贴着一对兔耳朵。正面写「兔子血」，背面印着「月亮味 · 非卖品 · 饮用后不再失眠」。",
      "一只穿黑袖子的手从窗口里探出来，替你拧松了瓶盖。玻璃上映着你、十二瓶水，和一只悬空的瓶盖。",
    ],
    enter: { clues: ["r4_uniform", "rabbit_blood"], sanity: -4 },
    choices: [
      { label: "拉下木质百叶护窗，翻出停售木牌", to: "drink_sealed" },
      {
        label: "接过瓶子，问黑衣人从哪里进的货",
        labelVariants: {
          warped: "接过水，别让好心的同僚一直举着",
          corrupted: "接过热饮，黑衣人才肯帮你",
        },
        to: "drink_offer",
      },
      {
        label: "趁还热，仰头喝一大口",
        to: "end_rabbit_laugh",
        corruptOnly: true,
        tag: "月光诱导",
      },
    ],
  },

  drink_offer: {
    id: "drink_offer",
    chapter: 3,
    place: "饮品亭 · 柜台内侧",
    title: "试饮",
    time: "23:14",
    mood: "elephant",
    text: [
      "「你们主管订的。她说你夜里总睡不好。」",
      "瓶身烫得握不住，瓶口却结着一圈细霜。你把耳朵凑近，一阵压得很低的笑声从瓶底冒上来。",
      "黑袖子在柜台货单上点了点。第十三行已经印出了你的工号。",
    ],
    enter: { sanity: -4 },
    choices: [
      { label: "把瓶子推回柜里，封柜停售", to: "drink_sealed" },
      { label: "抿一口，试试月姐订的味道", to: "end_rabbit_laugh", tag: "危险" },
    ],
  },

  drink_sealed: {
    id: "drink_sealed",
    chapter: 3,
    place: "饮品亭 · 侧门",
    title: "找零碟",
    time: "23:17",
    mood: "elephant",
    text: [
      "铜锁扣上的瞬间，柜子里传来一阵细密的抓挠声。你把「停售」木牌翻到正面，声音停了。",
      "叮。黄铜收银柜的钱屉弹开半寸，找零碟里立着一枚银币，底下压着一小片湿漉漉的蓝色硬纸边。",
      "侧门外，一截蓝布系在守卫亭的窗扣上，正朝你招手。",
    ],
    enter: { sanity: 6 },
    choices: [
      { label: "不碰找零碟，沿蓝布指引去守卫亭", to: "guard_booth" },
      {
        label: "移开银币，抽出浸水的旧票",
        to: "drink_ticket",
        special: true,
        branch: "水镜线",
        if: { anyEnding: true },
        lockedHint: "纸边一离开视线就消失了。完成任意结局后可辨认。",
        effects: { clues: ["aquarium_ticket"], flags: ["mirror_route"] },
      },
    ],
  },

  drink_ticket: {
    id: "drink_ticket",
    chapter: 3,
    place: "饮品亭 · 檐下",
    title: "本园没有海洋馆",
    time: "23:19",
    mood: "aquarium",
    text: [
      "你认出了这张票。拇指还没抹掉水珠，嘴里已经轻轻念出了票头的三个字：「海洋馆」。",
      "没有检票编号钢印，日期却是今晚。背面一行白漆墨字：「别看水面。带强灯来负二层避影——但三点整之前必须熄灯。——阿沉」",
      "票根上盖着借用章，印泥被泡得只剩半圈：「强灯请至园长室领取」。你把它夹在那条否认海洋馆存在的游客守则旁。",
    ],
    next: "guard_booth",
  },

  guard_booth: {
    id: "guard_booth",
    chapter: 3,
    place: "守卫亭 · 值班窗",
    title: "袖口的蓝布",
    time: "23:24",
    mood: "elephant",
    text: [
      "窗扣上的布条被剪成了两半。隔着窗玻璃，你看见一张旧合照，站在象栏前的老人袖口系着另一半。照片背面写着「守卫 周」。",
      "桌面摆着两份东西。一份是从复写纸上揭下来的《夜班验收单》，另一份是老周贴在窗框阴影里的守卫便签。",
      "你把便签收进线索本。亭里唯一亮着的东西，是一台拔掉了双针插头、机座琥珀灯却仍亮着的古董黄铜座机。",
    ],
    enter: { clues: ["r6_zhou_note"], sanity: -1 },
    corruptWhisper: "蓝布早就褪色了。验收单上有章，照着签就好。",
    choices: [
      { label: "对照便签，拿起座机听筒", to: "guard_phone" },
      { label: "翻开验收单，看看还差哪一步能歇班", to: "guard_copy" },
    ],
  },

  guard_copy: {
    id: "guard_copy",
    chapter: 3,
    place: "守卫亭 · 签到台",
    title: "第三份",
    time: "23:26",
    mood: "desk",
    text: [
      "你揭开钉在表头的验收单，底下露出一册手抄本，封面铅笔写着「第三份」。里面那两行劝你跟着笑声走、熄灯省火的字，你在凉亭里亲手划掉过。",
      "最后一页却有一枚鲜红的合格章。「恭喜通过夜班试用期考校。请在天亮后持本单返回值班室，签字离园。」",
      "签字栏里搁着一支蘸水笔，笔尖上已经聚好了一滴墨。",
    ],
    choices: [
      { label: "合上手抄本，拿起响个不停的听筒", to: "guard_phone" },
      { label: "原来是试用期考校。收下验收单，按流程回去签字", to: "end_fake_shift" },
    ],
  },

  guard_phone: {
    id: "guard_phone",
    chapter: 3,
    place: "守卫亭 · 内线",
    title: "今天下午五点",
    time: "23:29",
    mood: "elephant",
    text: [
      "你刚提起听筒，座机背后就响起了发条的轻颤。留声匣里的蜡筒转起来，唱针落下。沙沙声里，你听出了老周的嗓音。",
      "「找月姐？她今天下午五点起就没接内线。你要去狮子园，先把我那支黄铜电筒拿起来。」",
      "你把黄铜复放杆拨回筒头。原来老周开头还报了日期。月和日都淹在杂音里，年份却听得分明。",
      "前年。",
      "听筒里传来两短一长的敲击声。这回你听清了，声音来自桌底。",
    ],
    enter: { sanity: 6 },
    next: "guard_scrap",
  },

  guard_scrap: {
    id: "guard_scrap",
    chapter: 3,
    place: "守卫亭 · 桌下暗格",
    title: "黄铜电筒底下",
    time: "23:32",
    mood: "elephant",
    text: [
      "你摸到桌板底下的一只铁皮盒。黄铜圆筒电筒横放在里面，下面垫着一截蓝布。提起电筒，半张泡皱了的纸跟着粘了起来。",
      "纸角上还能认出「第四份」三个字。右半边被人仔细撕走，水渍把剩下的几行字冲得七零八落。",
      "拧开电筒底盖，干电池铜槽里空空如也。铁皮盒底下，一根水管穿墙而过，管壁又轻轻震了一下。",
    ],
    enter: { clues: ["scrap_left"], sanity: 6 },
    choices: [
      {
        label: "收好残页，沿石阶去白狮子园",
        to: "guard_exit",
        hideIf: { clues: ["aquarium_ticket"] },
      },
      {
        label: "把旧票贴上水管，听另一头的动静",
        to: "guard_pipe",
        onlyIf: { clues: ["aquarium_ticket"] },
      },
    ],
  },

  guard_pipe: {
    id: "guard_pipe",
    chapter: 3,
    place: "守卫亭 · 回水管",
    title: "负二层有人",
    time: "23:35",
    mood: "aquarium",
    text: [
      "纸一贴上铁管，水声就停了。管子深处有个人正贴着另一头喘气。",
      "「四号，听得到吗？我是阿沉。刚才敲了那么多遍，怎么才听见？」",
      "你正想问他怎么过去，那人抢先开了口：「先去白狮子园。从那儿进园长室，借到强灯再下来。我得腾出手来，水位又涨了。」",
      "接着传来一阵吃力的金属摩擦声。你把票折好，放进胸前最干燥的口袋。",
    ],
    next: "guard_exit",
  },

  guard_exit: {
    id: "guard_exit",
    chapter: 3,
    place: "守卫亭 · 北闸",
    title: "点名之前",
    time: "23:40",
    mood: "lion",
    text: [
      "闸门一开，草腥气扑面而来。白狮子园就在石阶上方。入口挂着四块搪瓷名牌，风把它们吹得叮当作响。",
      "你绕过闸门才发现，背面还有一枚钉子。钉子上挂着一根空绳，正在慢慢绷直。",
    ],
    next: "lion_entry",
  },
};
