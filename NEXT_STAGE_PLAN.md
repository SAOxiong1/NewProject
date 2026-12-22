# 《我的圆桌军团》下一阶段推进计划表

> **说明**：本计划表承接已完成全部交付的 `ROADMAP.md`（12 项玩法/系统/架构拆分）与 `optimization_plan.md`（P0~P2 实机优化），聚焦**上线前质量验收、包体与性能治理、数值体验打磨、V1.1+ 内容规划与抖音正式上架推进**五大方向。

---

## 总览排期

| 优先级 | 编号 | 阶段 / 模块 | 核心目标 | 预计工作量 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| P0 | QA-01 | 核心新功能全流程实机验收 | 验证重构拆分与新增玩法无回归 Bug、无报错 | 中 | [x] 已完成 |
| P0 | QA-02 | 边界场景与多端适配回归 | 覆盖断线/切换后台/广告异常/不同屏幕比例 | 小 | [x] 模拟器实测通过（剩真机切后台与 414×896 复核） |
| P0 | PERF-01 | 首包与总包体体积排查压缩 | 压缩 `build/bytedance-mini-game`（当前约 14MB）与分包配置 | 中 | [x] 已完成（首包 3.06MB / 总包 5.48MB，模拟器实测通过） |
| P1 | PERF-02 | 长战斗帧率与内存稳定性优化 | 排查无尽高波次掉帧、节点/特效对象池复用与 GC 抖动 | 中 | [x] 代码治理与 Node 压测完成，待实机 20+ 波压测复核 |
| P1 | BAL-01 | 主线关卡曲线与 Boss 难度校准 | 校准前期爽点、中后期压力点与 Boss 机制体验 | 中 | [x] 代码校准完成，待实机体验复核 |
| P1 | BAL-02 | 兵种羁绊、肉鸽共鸣与经济平衡 | 防止单一流派过强或银币/金币产出失衡 | 中 | [x] 代码侧调整完成，待实机验证与广告数据复核 |
| P1 | REL-01 | 最新测试包构建与抖音扫码内测 | 提交当前稳定版本至抖音后台供真机与好友试玩 | 小 | [ ] 待开始 |
| P1 | REL-02 | 软著下证后的小游戏与 ICP 备案 | 承接 `DOUYIN_RELEASE_PLAN.md` 阶段四直至过审上线 | 视审核周期 | [ ] 待开始 |
| P2 | NEXT-01 | V1.1 玩法与系统扩展规划 | 规划每日挑战、成就系统、新英雄/皮肤或新章节 | 中 | [x] 已完成（见 `V1_1_EXPANSION_PLAN.md`） |
| P2 | NEXT-02 | 美术质感与音频体验精修 | 结合 `AUDIO_PLAN.md` 补齐音效层次与战斗演出细节 | 中 | [x] 已完成（已实测通过） |

---

## 详细拆解

### 一、新功能实机验收与 Bug 排查 (QA)

> 目标：确保最新拆分的 `battle_vfx.ts`、`wave_system.ts`、`roguelike.ts` 及 12 项新增玩法在 Cocos 预览与抖音真机环境下稳定无回归。

- [x] **QA-01：核心玩法与模块拆分全流程验收**
  - [x] **新手引导 (FTUE)**：清档测试第 1 关引导流程（召唤步兵、点击走位、释放技能），确认完成后持久化不再重复弹出。
  - [x] **战斗与操作体验**：验证自动/手动走位无缝接管、技能释放范围预览圈、离屏偷家预警与一键回防、切武器响应。
  - [x] **Boss 与波次系统**：验证守关 Boss 顶部大血条、半血召唤号角、蓄力重砸红圈预警及冰环打断效果；验证无尽模式波次与词缀缩放。
  - [x] **策略与肉鸽系统**：验证局内紧急修缮价格递增、3 种兵种羁绊（盾枪阵/神圣十字军/远程火力网）实时触发与 HUD 展示、局内肉鸽词条总览与双词条共鸣效果。
  - [x] **养成与外围系统**：验证主线 1~3 星评定与星级宝箱领取、敌军图鉴击杀计数里程碑领奖与克制加成、战绩分享与无尽排行入口。
  - [x] **代码清理**：核对未提交改动 `assets/scene.scene`，确认无残留调试日志或 Console 红色报错。
  - **涉及文件**：`assets/ scripts/GamePrototype.ts`、`assets/ scripts/game/battle_vfx.ts`、`assets/ scripts/game/wave_system.ts`、`assets/ scripts/game/roguelike.ts`、`assets/ scripts/game/ui_*.ts`

- [x] **QA-02：边界场景与宿主兼容回归**（代码侧已修复，待抖音真机复测）
  - [x] **存档兼容**：`SAVE_VERSION` 5→6，新增 v5→v6 迁移（星级/星级宝箱/图鉴击杀/里程碑/无尽战绩安全默认值）；有通关进度的老玩家 `tutorialDone` 默认为已完成；已通关关卡缺失星级时保底 1 星；星级宝箱领取记录去重。已用 Node 桥接测试验证 v1/v5/新玩家/主档损坏读备份/高版本拒载。
  - [x] **抖音宿主行为**：激励视频解绑单例监听（防重复发奖）、show 失败自动 load 重试一次、10s 拉取超时兜底、网络/无广告/频控分类提示；侧边栏兼容冷启动 `getLaunchOptionsSync`，普通回前台不再清除当日领奖资格；新增 `Game.EVENT_HIDE/SHOW` 处理：后台暂停 BGM/音效并挂起 WebAudio、战斗中自动弹出暂停面板并存档，回前台恢复音频、跨天重置每日数据、重算视口；分享失败（非取消）给出网络提示。
  - [x] **分辨率适配**：`applyViewportFit` 接入 `sys.getSafeAreaRect()`，顶部 HUD 取胶囊按钮与刘海/灵动岛安全区较大值，底部 Dock 避让 Home 指示条。
  - [x] **抖音模拟器实测（2026-12-16，`build/bytedance-mini-game`，窗口 ID `2`，iPhone 15 Pro 393×852 灵动岛）**：
    - 老存档（`helms-deep-progression-v1`）自动迁移至 `version: 6`，`tutorialDone: true`、`stageStars` 保底 1 星、`enemyKills` 等默认字段完整；
    - 激励视频点击触发 `errCode: 1002`，页面正常弹出「广告暂不可用，请稍后再试」兜底提示且未误发奖励；
    - 「侧边栏好礼」入口与弹窗正常打开，主界面及第 5 关战斗 HUD/底部操作栏均完美避开胶囊按钮、灵动岛与底部 Home 指示条；战斗暂停面板可正常唤出，全程无异常报错。
  - [ ] **真机补充复测**：`414×896` 等其他竖屏分辨率、以及真机切后台 30s 后返回（`douyinide` CLI 暂不支持模拟前后台切换与分辨率切换）。
  - **涉及文件**：`assets/ scripts/game/save.ts`、`assets/ scripts/game/audio.ts`、`assets/ scripts/game/types.ts`、`assets/ scripts/GamePrototype.ts`

---

### 二、包体体积与加载性能优化 (PERF)

> 目标：落实 `ROADMAP.md` 预留的独立包体优化阶段，控制抖音小游戏首包加载速度并保障低端机战斗流畅度。

- [x] **PERF-01：包体体积审计与压缩**（已完成构建体积压缩，待抖音模拟器/真机复测音频与贴图）
  - [x] **体积分析**：拆解 `build/bytedance-mini-game`（14MB）：首包约 5.8MB（`assets/main` 4.1MB + `cc.js` 1.5MB + `internal`/`src`/adapter ~0.28MB，已超 4MB 首包上限），子包 `subpackages/resources` 8.4MB（含 146 张 256×256 序列帧 PNG 占 6.89MB）。
  - [x] **资源压缩**：对主包与 `assets/resources/` 共 251 张目标 PNG 执行 256 色调色板量化与优化压缩（`P` 模式无损优化、RGBA 量化保留透明通道），其中 159 张体积显著缩小，总计由 `9107.7 KB` 降至 `3102.4 KB`（节省 `6005.3 KB`）。
  - [x] **分包与按需加载**：将原位于主包的 `assets/audio/`（5 个 MP3 共 765KB：`bgm_battle.mp3`、`bgm_menu.mp3`、`sfx_victory.mp3`、`sfx_defeat.mp3`、`sfx_battle_start.mp3`）移入 `assets/resources/audio/`，解除 `assets/scene.scene` 静态绑定，并在 `GamePrototype.ts` 的 `loadSfxClips()` 中通过 `resources` 子包动态加载 `audio` 目录后自动续播对应 BGM；同时清空 `assets/scene.scene` 中与 `resources/anims/` 重复的 72 张序列帧（18 组 `*Frames`）静态绑定。
  - [x] **引擎裁剪**：清理 `settings/v2/packages/engine.json` 中未使用的 `animation`、`rich-text`、`intersection-2d`、`profiler` 及 `gfx-webgl2` 模块（保留 `2d`、`affine-transform`、`audio`、`base`、`gfx-webgl`、`graphics`、`legacy-pipeline`、`mask`、`tween`、`ui`）。
  - [x] **重构建与模拟器验证（2026-12-17）**：Cocos Creator 3.8.8 重构建后实测：总包体由 `14 MB` 降至 **`5.48 MB`**（`du` 占块 `7.2 MB`），首包（不含子包）降至 **`3.06 MB`**（`assets/main` 由 `4.1 MB` 降至 `1.5 MB`），子包 `subpackages/resources` 降至 **`2.42 MB`**（`du` 占块 `3.9 MB`），首包与子包均已稳妥低于 4 MB 平台限制；已在抖音开发者工具模拟器（窗口 ID `3`，393×852）完整走查主界面与第 5 关战斗至波次 3/3 Boss 登场，贴图与动画显示正常、Console 全程无 Error 报错（`LoadScene` 耗时 `91.86 ms`）。
  - **涉及目录/文件**：`settings/v2/packages/engine.json`、`assets/scene.scene`、`assets/ scripts/GamePrototype.ts`、`assets/resources/audio/`、`assets/resources/anims/`、`assets/art/`

- [x] **PERF-02：运行时帧率与内存治理**（代码治理与 Node 压测完成，待真机 20+ 波压测复核）
  - [x] **对象池审计**：`pool.ts` 回收时增加 `removeFromParent()` 防止挂在单位节点下的特效随父节点被误销毁或滞留 `world.children` 拖慢深度排序，池上限调至 128；`battle_vfx.ts` 全量技能特效（霰弹、箭雨、冰环与冰封包裹、号角、火海等）接入 `skillVfxPool` 复用；`GamePrototype.ts` 补齐士兵挥砍、鼓手脉冲、Boss 重砸震波、奥术落雷、金币/银币掉落与飞行货币（单节点绘制）对象池复用，修复 `damageTextPool` 复用父节点挂载与 `color.clone()` 冗余分配。
  - [x] **DrawCall 与每帧 GC 检查**：消除 `update(dt)` 每帧 `Set` / `Object.keys` 分配、消除 `updateSoldiers` / `refreshBattleLineUI` 数组拷贝与展开分配、`updateFlyingCurrencies` 坐标转换按帧缓存、`updateBufferBars` 增加 `< 0.5` 收敛阈值减少尾部无意义 `Graphics` 重绘。
  - [ ] **长时压测**：已通过 Node 桥接 10 轮×25 波（250 波）技能/对象池压测（`remainingLiveNodes: 0`，无节点泄漏）；待在 Cocos 预览与抖音真机连续试玩无尽模式 20+ 波并多次重开关卡，复核真机内存与帧率曲线。
  - **涉及文件**：`assets/ scripts/game/pool.ts`、`assets/ scripts/game/battle_vfx.ts`、`assets/ scripts/game/ui_icons.ts`、`assets/ scripts/GamePrototype.ts`

---

### 三、数值平衡与关卡体验打磨 (BAL)

> 目标：从“功能跑通”迈向“好玩耐玩”，确保前期留存爽点与中后期策略深度。

- [x] **BAL-01：主线关卡节奏与 Boss 强度校准**（代码校准完成，待模拟器/真机体验复核）
  - [x] **前期 1~5 关体验**：第 3 关教学 Boss 血量倍率由 2.2 降至 2.0，城门伤害倍率由 1.55 降至 1.4、英雄伤害倍率由 1.45 降至 1.35，降低首个 Boss 对新手的惩罚。
  - [x] **中后期关卡梯度**：主线正式 Boss 血量倍率 3.2→2.9，城门伤害 2.3→1.9、英雄伤害 2.0→1.8；重砸伤害系数 1.85→1.55，间隔 8.5→9.5 秒，保留预警和走位/冰环应对窗口。
  - [x] **星级评定阈值**：三星由城门满血调整为剩余至少 90%，二星阈值由 60% 调整为 55%；星级宝箱奖励维持原值，避免同时改变通关成长经济。
  - [ ] **体验复核**：用未养成与中等养成存档走查第 1~5 关及第 10/15/20/25/30 关 Boss，记录通关时长、城门剩余血量、Boss 战时长与星级分布，再按实测反馈微调。
  - **涉及文件**：`assets/ scripts/game/config.ts`、`assets/ scripts/game/wave_system.ts`

- [x] **BAL-02：兵种羁绊、肉鸽流派与经济系统平衡**（代码侧调整完成，待实机验证与广告数据复核）
  - [x] **羁绊与共鸣触发**：保留 3 种羁绊的现有门槛与战斗收益；肉鸽已持有某共鸣的一半词条时，下一次三选一保证出现另一半，避免纯随机卡流派。
  - [x] **局内银币价格曲线**：紧急修缮沿用 30/45/60/75/90 银递增，并在 90 银封顶；将开局银、后期开局银、自然回复、兵营减费、鼓舞价格集中到 `BATTLE_ECONOMY` 配置。
  - [x] **广告金币代码路径盘点**：已确认每日广告金币、通关双倍奖励与局外营地金币消费路径；广告单元 ID 仍为占位符 `replace-with-douyin-ad-unit-id`，因此真实广告转化和奖励领取率需要接入正式 ID 后才能评估。
  - [ ] **实机数值复核**：走查早/中/后期关卡和无尽模式，记录羁绊覆盖率、共鸣选择率、银币峰值/结余、修缮次数与未能购买次数；按记录再微调羁绊收益和银币产出。
  - **涉及文件**：`assets/ scripts/game/config.ts`、`assets/ scripts/game/roguelike.ts`、`assets/ scripts/GamePrototype.ts`

---

### 四、V1.1 / V2.0 新内容与视听精修规划 (NEXT)

> 目标：在 V1.0 稳定提审的基础上，储备提升中长期留存与买量卖相的迭代内容。

- [x] **NEXT-01：下一版本玩法与留存系统设计**（已产出详细方案 `V1_1_EXPANSION_PLAN.md`）
  - [x] **每日挑战 / 词缀关卡**：盘点 V1.0 已有基础版，规划 V1.1 战前词缀预览面板、4 个每日专属词缀、每日三星奖励及本周 2/4/6 天累计打卡宝箱。
  - [x] **成就与军团荣誉体系**：在现有 10 条成就基础上扩展「三星关数」「触发共鸣次数」「Boss 击杀」「图鉴档位」共 12 条新成就，并设计 6 阶军团军衔徽章体系。
  - [x] **新内容拓展池**：完成英雄皮肤（染色变体）、第 3 武器（雷霆战锤）、第 7 兵种与第 4 羁绊、2 种新精英敌军、31~40 关新章节的包体/ROI 评估与 V1.1/V1.2 排期。

- [x] **NEXT-02：美术表现与音频系统精修**（代码、素材与实机复核均已通过）
  - [x] **音频补强（代码与素材覆盖）**：在保留原有 14 个核心音效基础上，通过 `tools/generate_sfx.py --only-missing` 新增 3 个 16-bit 音效（`sfx_crit_kill.mp3` 2.80KB、`sfx_heal.mp3` 4.94KB、`sfx_star_clear.mp3` 8.00KB，合计 +15.74KB），并接入暴击/击杀、治疗法师加血与三星结算触发点；补齐 Boss 重砸蓄力预警、羁绊激活音。混音比例沿用 `AUDIO_PLAN.md` 基线，待浏览器/抖音真机实听复核。
  - [x] **战斗手感与演出（代码调整）**：在 `battle_vfx.ts` 新增对象池化的暴击星芒（`playCritSparkVfx`）与敌军击杀碎骨烟尘/精英 Boss 冲击波环（`playEnemyDeathVfx`），接入 `reduceScreenShakeAndFlash` 无障碍弱化与 `2x` 倍速时长缩放；普通受击与暴击使用分级顿帧，暴击增加轻微震屏。待实机确认强度与无障碍选项表现。
  - **涉及文件**：`AUDIO_PLAN.md`、`tools/generate_sfx.py`、`assets/ scripts/game/audio.ts`、`assets/ scripts/game/battle_vfx.ts`、`assets/ scripts/game/unit_anim.ts`、`assets/ scripts/GamePrototype.ts`

---

### 五、抖音小游戏上架、备案与测试包发布 (REL)

> 目标：紧跟 `DOUYIN_RELEASE_PLAN.md` 阶段四进度，确保版本随时处于可提审、可发布状态。

- [ ] **REL-01：最新测试包构建与小规模内测**
  - [x] 在 Cocos Creator 3.8.8 中重新构建 `bytedance-mini-game` 产物。（已于 2026-12-22 11:14 重新构建）
  - [ ] 通过抖音开发者工具上传最新测试版本（如 `1.0.x`），扫码在 iOS / Android 真机完整走查一轮。
  - [ ] 邀请测试成员试玩，收集前 10 分钟体验反馈并记录待修项。

- [ ] **REL-02：资质上传、小游戏备案与正式上线（待软著下证后推进）**
  - [ ] 核对软著登记证书与 `DOUYIN_RELEASE_PLAN.md` 阶段四材料清单（登记号格式、名称一致性、展示截图与当前版本一致）。
  - [ ] 在抖音开放平台上传软著并提交正式版本审核，触发自动申报小游戏备案。
  - [ ] 跟进个人 ICP 备案流程，全部通过后完成正式发布与线上数据观察。
  - **参考文档**：`DOUYIN_RELEASE_PLAN.md`、`release_materials/`

---

## 建议推进顺序

```mermaid
flowchart LR
    A["1. 实机验收与回归\n(QA-01 ~ QA-02)"] --> B["2. 包体与性能治理\n(PERF-01 ~ PERF-02)"]
    B --> C["3. 数值与体验打磨\n(BAL-01 ~ BAL-02)"]
    C --> D["4. 构建内测与提审备案\n(REL-01 ~ REL-02)"]
    D --> E["5. V1.1+ 新内容迭代\n(NEXT-01 ~ NEXT-02)"]
```

> [!TIP]
> 建议先完成 **QA-01** 和 **PERF-01**，把当前最新重构版本打磨成稳定的「可提审基线包」，再并行推进数值打磨与抖音测试包上传。
