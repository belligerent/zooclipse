# 《月蚀动物园》技术架构

[工作进度](04-progress.md) · [变更记录](05-changelog.md) · [故事圣经](01-story-bible.md) · [规则矩阵](02-rules-matrix.md)

项目使用 Next.js App Router、React 和 TypeScript。构建按 [next.config.ts](../next.config.ts) 静态导出到 `out/`。浏览器负责推进游戏、渲染动态文本和保存进度，无需后端服务。

## 从哪里开始读

| 入口 | 职责 |
| --- | --- |
| [封面](../app/page.tsx) `/` | 开始或继续游戏，读取自动存档、图鉴和成就，显示夜班证和破晓奖励。巡园须知收录玩法和内容规模 |
| [游戏页](../app/game/page.tsx) `/game/` | `GameBody` 持有本局状态和回退历史，处理输入、提示、存档及结局解锁 |
| [图鉴](../app/gallery/page.tsx) `/gallery/` | 用结局定义和本地解锁记录生成图鉴，隐藏未解锁内容 |
| [成就](../app/achievements/Archive.tsx) `/achievements/` | 封面、图鉴、结局页可进入。线索本以内嵌对话框复用同一组件，保留当前回退栈 |
| [布局](../app/layout.tsx) 与 [全局样式](../app/globals.css) | 共享页面外壳、场景氛围和月相视觉效果 |

### 界面与插画

背景原画和游戏 WebP 中的字迹随物件绘制，不使用字库、字体转轮廓或网页文字叠层。必要的编号、字母和线索分别用手刻、手写或刷漆表现，非必要的表盘数字可用刻度代替。更新时同步检查 PNG、WebP、画册和全图视图。字轮拨片和成就月牙用 SVG 路径绘制。标题、正文、可操作标签与无障碍说明仍保留为网页文本。

[理智表](../app/game/SanityDial.tsx)从 `GameBody` 接收 `state.sanity`，将 0–100 映射到 −120° 至 120°。月相、文字和 SAN 数字仍使用原数据。界面不单独维护或持久化仪表状态。

封面与通用操作按钮使用[双款铭牌原稿](../art/ui/source/plates.png)导出的 [WebP](../public/ui/)。在 `globals.css` 用 `border-image` 九切片绘制，标签、计数和图标保留为网页元素。多行选项、谜题和小按钮通过 CSS 绘制边框和反馈灯，适应可变高度。

[纹章与图标](../app/Insignia.tsx)由封面、剧情和图鉴复用。[封面样式](../app/cover.css)负责园门背景、菜单与减少动态效果偏好。[游戏样式](../app/game/shift.css)负责状态栏、插画、正文与选项布局、线索和存档抽屉。低理智滤镜作用在场景与正文，固定定位的抽屉和成就通知不随长页滚动。

[Panorama](../app/game/Panorama.tsx) 按当前节点 ID 查表，只加载对应的 WebP，点图可打开原画幅视图。主图取自 `illustrations`，结局正文之后的尾图通过 `epilogue` 选择 `epilogues` 表。没有对应图片时组件不渲染。四狮只映射到 `lion_roar`，显墨只映射到 `office_warm`。第六章的指令只映射到 `eclipse_orders`，上岸只映射到 `eclipse_return`。END 10 有穹顶俯视主图，END 11 有列车尾图，END 12 的碎月主图和三人倒影尾图共用一个节点。组件不写入存档，不参与条件判断。

守卫亭的值班窗和签到台（`guard_booth`、`guard_copy`）共用亭内全景，接听内线（`guard_phone`）切到蜡筒留声匣。按这三个节点 ID 保持同一 `GuardPhoto` 实例，场景换图不影响合影。合影对话框独立于全景，按 `guardPhotos` 配对 WebP、替代文本与旁白。每次关闭合影后准备下一张，依次为 `clear`、`faces`、`alone`，停在第三张。索引只存在组件内，离开这三处或刷新后重置，不读写存档。

另外两幅[夜巡特写](../art/scenes/patrol-details.md)只出现在可选的调查分支。跨过黄线（`elephant_rail`）才看见象耳下的传话匣，登上检修梯（`lion_camera`）才显示暗箱与白毛。直接报备或查阅点名册时跳过特写。

新增场景时保留 [PNG 原图](../art/scenes/)，在 [public/scenes](../public/scenes/) 放置同名 WebP，并在映射表中指定展示节点。静态构建只发布运行素材。[界面图册](../art/ui/index.html)和[第六章分支画册](../art/scenes/eclipse.html)均为独立预览。

第五章 `dome_archive` 和 `dome_timeline` 共用档案间空卡槽图，`dome_switch` 独占校准前的铅坠图。END 01–09 使用正文后的尾图。[结局图鉴](../app/gallery/page.tsx)仅对本机已经解锁的结局调用两次 Panorama，按 `end_${key}` 依次查主图和尾图，未匹配的位置不输出图片。共享全图对话框样式放在 `app/globals.css`。[穹顶上层与十二个结局](../art/scenes/endings.html)是供审图的离线画册，展开后可看全部结局，与游戏存档无关。

## 数据与逻辑

| 模块 | 负责的内容 |
| --- | --- |
| [类型](../lib/types.ts) | `StoryNode` 描述剧情，`GameState` 保存本局状态，`Condition` 和 `Effects` 描述前置条件与状态变化 |
| [剧情入口](../lib/story/index.ts) | 合并各章节点为 `STORY`，导出起点、[线索](../lib/story/clues.ts)和[结局](../lib/story/endings.ts)字典。`TARGET_SCOPE` 记录完整版目标 |
| [引擎](../lib/engine.ts) | 计算选项条件、节点转移、谜题结果、锚点消耗和失败判定，返回新状态 |
| [理智](../lib/sanity.ts) 与 [规则](../lib/rules.ts) | 前者将 SAN 映射为月相和文本档位，后者解析线索、选项文案及锚点对照内容 |
| [路线](../lib/route.ts) | 从本局标记推导当前路线。从满月线脱身后若取得旧票，优先显示水镜线。剧情分岔由节点选项和条件控制 |
| [成就定义](../lib/achievements.ts) | 六类 36 项成就文案，按单局状态、结局图鉴分别推导可证实的成就 |
| [成就提示](../app/game/ShiftNotices.tsx) | 检查本局进度、观察实际可见的档案正文并排队展示新成就 |
| [存储](../lib/save.ts) | 封装浏览器 `localStorage`，分别保存游戏快照、跨周目图鉴、成就及守则阅读进度 |

## 一次操作如何生效

1. **初始化。** 游戏页优先处理有效的 `?node=<id>`，其次按 `?continue=1` 恢复有效自动存档，否则从 `START_NODE` 免费进入。直接跳到节点不会补齐沿途线索和标记，验证路线时应从起点推进。
2. **展示。** 页面按 `state.nodeId` 读取节点。`isChoiceVisible` 决定是否展示，`isChoiceAvailable` 判断能否选择。页面从图鉴计算 `anyEnding` 并传给条件检查。线索和选项通过 `resolveClue`、`resolveChoiceLabel` 获取当前文案。可选时按 `meetsCondition` 检查可选字段 `hintIf` 后展示 `hint`，例如仅持票时在借灯柜和铁梯旁提醒负二层的行程。锁定时只展示 `lockedHint`。旁白不改变选项条件，也不写入存档。
3. **推进。** 选择调用 `choose`，引擎复查可见性和可用性，应用选项效果后调用 `moveTo`。直连节点通过 `next` 前进。解谜调用 `solvePuzzle`，成功时应用奖励再转到 `successTo`。失败且配置了 `failTo` 时直接转场，否则扣除理智并留在原节点。游戏页按节点是否改变决定是否保存回退快照，允许从误判结局回到题目。
4. **进入节点。** `enterNode` 松开锚点，应用 `enter`，扣除节点消耗并记录访问。免费进入和结局节点免收节点消耗。握住锚点会改变当前文本档位，SAN 数值保持不变。
5. **处理结果。** 游戏页在非结局状态自动保存，并通过 `failureOf` 检查理智归零。归零时页面跳转至 `end_eclipse_loss`。进入结局后解锁图鉴并清空自动档，保留手动档。

## 存档与兼容性

| 存储位置 | 内容 | 生命周期 |
| --- | --- | --- |
| `zooclipse.saves.v1` | 1 个自动档、3 个手动档，每档含 `GameState` 快照、节点标题和时间 | 同一浏览器、同一站点下可恢复 |
| `zooclipse.album.v1` | 已解锁结局键及首次解锁时间 | 跨周目保留，供特殊分支判断 |
| `zooclipse.achievements.v1` | 成就键及首次解锁时间 | 跨周目保留，独立于结局和路线判断 |
| `zooclipse.readRules.v1` | 按守则 ID 保存实际看过的文本档位 | 跨周目累计，用于「一字之差」 |
| 游戏页 React 状态 | 回退栈、谜题输入、弹窗和提示 | 读档或重开会清空回退栈，快照仅保留回退次数 |

读取自动档和手动档时，`restoreSlot` 将旧预告 `desk_special_preview` 和 `rabbit_mirror_preview` 分别映射回 `desk_door` 和 `rabbit_exit`。经过预告的旧档会移除预告访问记录、临时旧票及水镜标记，保留 SAN 和图鉴，供玩家在饮料店重新选择。新取得的正式旧票不受影响。其他失效节点仍按原逻辑处理，自动档回到新开局，手动档提示无法读取。兼容性测试见 [save.test.ts](../tests/save.test.ts)。

### 夜班异常档案

游戏页通过 `GameState.shift` 记录误答、白狮首答、用墨、校准过的不同规则数量和赤月脱险。剧情回退保留这些记录，读档恢复对应快照，重开清零。旧档可继续积累正向行为，缺少历史时不会推断整局未用墨、零失误或首次答对白狮。跳过开场的调试跳转缺少 `started`，不会写入图鉴与成就。

`syncAchievements` 从本地图鉴、自动档和手动档静默补发可证明的条目。`award` 批量去重并保留已有时间戳。最后一项要求其余 35 项及 END 12 均已登记，无需按特定顺序重打。成就不参与特殊路线判断。

游戏页的两个「握住虚线」入口共用 `activateAnchor`。本幕首次识破改写时扣 1 次暗墨并设置 `GameState.anchorCalibrated`。没有改写时保留原状态。松开仅解除 `anchorActive`，复查可在零余量时重新握住，`detected` 返回 0。是否打开线索本取决于校验后的握持状态，对照卡按 `revealedDiff` 置顶，不改变收集顺序。

校验标记跟随存档及回退快照，原地答错题时保留，`enterNode` 清除。旧档缺少标记时，仍握住虚线的存档在松开时补记已校验。已松开的旧档无法推断本幕是否用墨，按未校验处理。

线索本以 `IntersectionObserver` 观察 R1–R8 正文首段和 `lunar_folder` 中的「月女士」。称谓完整可见才会解锁 `moon_lady`，原有时间戳沿用。提示独立于月相消息，称谓提示优先展示 4.2 秒。满月或赤月下，部分成就附言显示银字，成就页可免费对照原文，不影响本局暗墨或规则。

## 跨章衔接与谜题

[夜巡器物](../art/scenes/instruments.md)随 `desk_monitor`、`lion_quiz` 和 `office_door` 分别显示观片匣、计数盘和字轮锁。观片匣与 END 03 使用不同图片。P3 清点时只显示计数器，答对后再显示四狮。P1 插画固定展示初始位置，玩家在题面拨轮或输入数字，两种操作共用 `puzzleInput` 和原判题逻辑。

字轮数字由 [WheelMark](../app/game/WheelMark.tsx) 的自绘 SVG 路径显示，覆盖 0 至 9。透明的原生数字输入区域保留光标、键盘操作、粘贴和读屏语义。空位显示零，首次拨动会补齐未输入的位数，单轮可在 0 和 9 之间循环。

[兔园](../lib/story/ch2-rabbit.ts) P2 成功后，经 `rabbit_exit` 进入[大象区](../lib/story/ch3-elephant.ts)。饮品亭的拿票选项通过 `if.anyEnding` 检查图鉴，同时发放 `aquarium_ticket` 和设置 `mirror_route`。守卫亭按是否持票显示不同出口，最后都从 `guard_exit` 进入[白狮子园](../lib/story/ch4-office.ts)。

游戏页的 `quiz` 和 `input` 用 `puzzleInput` 保存单选键或密码字符串，保留密码前导零。`spot-diff` 与 `assemble` 用 `puzzleSelected` 保存选择顺序。找茬判题排序后比较，残片拼合严格按点选顺序比较。玩家可再次点击移除残片或重排，提交前须填满全部槽位。输入过程不写入存档。

第 4 章沿途设置 `lions_safe`、`office_lit` 和 `portable_lamp`。借灯柜可另行设置 `eclipse_route`，不覆盖 `mirror_route`。保留东侧楼梯 `office_exit` 的 ID，原有存档可直接进入[海洋馆](../lib/story/ch5-aquarium.ts)。

第 5 章按路线分别检查下楼和上楼条件。两条路线可同时开启，`routeOf` 统一生成状态栏标签。直接上楼取得 `eclipse_switch` 且未约定锁阀时显示月蚀线，留在池边进入 END 08 时显示水镜线。旧票与开线标记始终保留，不能单凭两条路线标记判定双人合闸。

| 进度 | 写入点 | 供后续章节读取的含义 |
| --- | --- | --- |
| `valve_ready` | `mirror_pact` | 已与阿沉约好三点锁阀，实际锁死需等合闸 |
| `curtain_unlocked` | P5 成功效果 | 安全锁已解除。是否持有 R8 另查 `r8_fourth_rule` |
| `curtain_calibrated` | `dome_calibrate` | 幕轨已对齐，幕布仍打开 |
| `aquarium_dark` | `dome_dark` | 馆内照明和便携强灯已熄灭。`portable_lamp` 表示持有，`office_lit` 表示园长室固定灯常亮 |

这些标记沿用 `GameState.flags`，无需迁移存档。02:59 的 `dome_exit` 保留原 ID，通过 `next` 进入[人工月蚀](../lib/story/ch6-eclipse.ts)的 `eclipse_zenith`。

### 第 6 章合闸与交班

- `03:00–03:03` 由节点的 `time` 推进。进入悬顶节点后，合闸选项检查月蚀线、四狮、安全锁、幕轨和熄灯状态。两路都写入 `eclipse_active`，仅持有 `mirror_route` 与 `valve_ready` 时同步写入 `valve_locked`。游戏页据此显示窗口和阀门状态。回退到合闸前会恢复原快照。
- `eclipse_roster` 按 R8 分流。没有 R8 时进交班场景，终点为 END 10。持有 R8 时进入 P6。`spot-diff` 的 `selectCount: 1` 使用单选交互，点选新项会替换上一项，未选择时禁用提交。P2 仍为多选。
- P6 正确写入 `solved_p6`，随后点名撕表写入 `roster_torn`。两项都完成后由实际锁阀状态决定 END 11 或 END 12。答错扣除的理智和锁阀状态随快照保存，未提交的选项不会保留。

## 扩展与验证

- **新增章节**时，在 `lib/story/` 定义节点并合入 `STORY`，接通上一章出口。检查 ID 是否重复、目标是否存在、线索是否按章节发放。
- **新增谜题**时，同时核对类型、引擎判题、游戏页输入控件和实际剧情入口。各题接入情况见[工作进度](04-progress.md)。
- **修改剧情或规则**时，同步故事圣经和规则矩阵。新增章节或谜题时扩充 [story-integrity.test.ts](../tests/story-integrity.test.ts)，覆盖有条件的实际路径。仅遍历节点连线无法证明玩家满足解锁条件。

在 WSL 的 `zooclipse/` 目录运行以下命令。开发服务使用端口 3300，`verify` 依次执行类型检查、Vitest 和生产构建。

```bash
/root/.bun/bin/bun --bun run dev
# 在另一终端执行完整验证
/root/.bun/bin/bun --bun run verify
```

## GitHub Pages 部署

[发布工作流](../.github/workflows/pages.yml)在推送到 `main` 或手动触发时，用 Bun 按锁文件安装依赖，执行 `verify`。构建成功后，部署任务通过 GitHub Pages 发布 `out/`。仓库的 Settings → Pages → Source 选用 GitHub Actions。[游戏入口](https://belligerent.github.io/zooclipse/)位于仓库同名子路径。

本地开发默认使用根路径。Pages 构建设置 `NEXT_PUBLIC_BASE_PATH=/zooclipse`，供 Next.js 的 `basePath` 和场景、合影的图片地址共用。CSS 用相对路径引用美术文件，由构建器生成带哈希的资源路径。复现部署时可运行 `NEXT_PUBLIC_BASE_PATH=/zooclipse /root/.bun/bin/bun --bun run verify`，将 `out/` 挂载在静态服务器的 `/zooclipse/` 下检查。存档仍在浏览器本地，开发站点和线上站点使用各自的存储空间。
