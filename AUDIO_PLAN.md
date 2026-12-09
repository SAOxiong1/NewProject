# 《我的圆桌军团》游戏音效优化与实施方案

> **适用项目**：Cocos Creator 3.8.8（Web + 抖音小游戏双端）  
> **美术与音频基调**：16-bit 像素奇幻（龙与火焰） / D 小调中世纪管弦 + 复古街机打击感  
> **现有音频资产**（保留不动）：`bgm_menu.mp3`、`bgm_battle.mp3`、`sfx_battle_start.mp3`、`sfx_victory.mp3`、`sfx_defeat.mp3`

## 一、三个核心问题的改造目标

- [x] **替换 WebAudio 合成，规避抖音小游戏真机静音风险**
  - 将战斗与交互音效从依赖浏览器 `AudioContext` 的 `RetroSound` 迁移至 Cocos `AudioSource.playOneShot` + 本地 `.mp3` 资源（通过 `assets/resources/sfx/` 自动加载）。
  - 保留 `RetroSound` 仅作为对应 `AudioClip` 尚未加载完成或缺失时的兜底回退。
- [x] **补齐核心动作的“哑巴”反馈与听感区分**
  - 为英雄打拳、烈焰大刀三连斩、我方 6 种兵种攻击、敌人受击/击杀、UI 按钮点击、银锭/金币飞入入账、Boss 来袭预警补齐独立音效。
  - 拆分原先共用 `playHeroVolley()` 的散弹枪、大刀斩波、精准箭雨、王者号角，提升战斗辨识度。
- [x] **给 3 屏宽混战加入防爆音节流与空间距离衰减**
  - 对同类高频音效设置最小触发冷却间隔（50–160ms），防止多单位同帧叠加导致手机外放糊音或爆音。
  - 按单位与当前镜头的横向距离线性衰减音量（屏幕外弱化或静音），但城门受袭与主动技能始终保持全音量警示。

## 二、14 个必补音效完整对照表（实际总包体约 79KB）

> **规格标准**：单声道（Mono）、44.1kHz、96kbps `.mp3`，单文件约 1.6–12KB，裁掉开头静音并峰值归一化至 `-1.5 dBFS`，存放于 `assets/resources/sfx/`。

| 进度 | 优先级 | 文件名 | 对应场景 | 听感方向（16-bit 奇幻 / D 小调体系） |
| :--- | :--- | :--- | :--- | :--- |
| `[x]` | P0 | `sfx_shotgun.mp3` | 散弹枪射击、散弹轰击 | 厚重低频火药轰鸣 + 轻微金属上膛感 |
| `[x]` | P0 | `sfx_punch.mp3` | 英雄近战出拳（兼重甲兵等近战闷击） | 干脆扎实的闷击肉感，短促有力 |
| `[x]` | P0 | `sfx_blade_slash.mp3` | 烈焰大刀三连斩 | 锋利金属破空声叠一点温暖火焰“呼”声 |
| `[x]` | P0 | `sfx_hit_flesh.mp3` | 敌人受击 / 骷髅击杀 | 清脆骨裂或街机受击声，高频触发不刺耳 |
| `[x]` | P0 | `sfx_gate_hit.mp3` | 圣盔谷城门受袭 | 沉重木石攻城撞击低音，配合红字告警 |
| `[x]` | P0 | `sfx_ui_click.mp3` | 菜单、营地、选关等 UI 按钮点击 | 清脆温和的木质/金属短促按键音 |
| `[x]` | P0 | `sfx_coin_collect.mp3` | 银锭/金币飞入入账、签到/任务领奖 | 明亮清脆的 16-bit 双音金属叮当声 |
| `[x]` | P0 | `sfx_summon.mp3` | 召唤我方兵种 | 利落的铠甲出阵声 + D 小调上行号令短音 |
| `[x]` | P0 | `sfx_upgrade.mp3` | 英雄升级、营地永久升级 | 上行明快英雄琶音（保留升级爽感） |
| `[x]` | P1 | `sfx_skill_arrow.mp3` | 精准箭雨（兼弓箭兵齐射） | 密集弓弦弹响 + 破空“嗖嗖”下扫风声 |
| `[x]` | P1 | `sfx_skill_ice.mp3` | 震荡冰环 | 清亮冰晶闪烁 + 冻结炸裂回响 |
| `[x]` | P1 | `sfx_skill_horn.mp3` | 王者号角 | 浑厚短促的中世纪铜号吹响（D 音） |
| `[x]` | P1 | `sfx_skill_fire.mp3` | 烈焰斩空波、业火焚城、升级冲击波 | 炽热火浪爆燃声 + 低频冲击与火星噼啪 |
| `[x]` | P1 | `sfx_boss_warn.mp3` | Boss 波来袭预警 | 低沉战鼓双连击 + 警报铜锣/低音号角 |

### 音效素材生成与导入进度

#### P0 核心音效（9 个）
- [x] `assets/resources/sfx/sfx_shotgun.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_punch.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_blade_slash.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_hit_flesh.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_gate_hit.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_ui_click.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_coin_collect.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_summon.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_upgrade.mp3` — 已生成并导入 `.meta`

#### P1 技能与预警音效（5 个）
- [x] `assets/resources/sfx/sfx_skill_arrow.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_skill_ice.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_skill_horn.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_skill_fire.mp3` — 已生成并导入 `.meta`
- [x] `assets/resources/sfx/sfx_boss_warn.mp3` — 已生成并导入 `.meta`

## 三、具体实施步骤

### 阶段 1：准备音效素材（方案 A：Python 脚本合成 16-bit MP3）
- [x] 在项目根目录创建 `tools/generate_sfx.py`（未放入 `assets/` 目录）。
- [x] 将 14 个 `.mp3` 音效输出/移动至 `assets/resources/sfx/`，并确认 `assets/audio/` 原有 5 个文件完好。
- [x] 14 个新文件总大小控制在 80KB 以内，Cocos Creator 已生成全部 `.meta`。
- [ ] 在游戏内实听微调不满意的个别音效参数（如有需要，修改 `tools/generate_sfx.py` 重跑覆盖即可）。

### 阶段 2：改造 `assets/ scripts/GamePrototype.ts` 音频系统
- [x] 通过 `resources.loadDir('sfx', AudioClip)` 实现免拖拽自动加载（不改 `assets/scene.scene`）。
- [x] 在 `onLoad()` 中新增独立 `sfxSource: AudioSource`（`loop = false`，`volume = 0.78`）及节流表 `sfxLastPlayedAt: Map<string, number>`。
- [x] 实现统一播放方法 `playSfx(name, { key, cooldown, volume, worldX, fallback })`：
  - [x] 接入同类音效节流冷却（普攻/受击 0.08–0.14s，金币入账 0.06s，UI 点击 0.05s）。
  - [x] 接入 3 屏宽战场距离衰减（距镜头中心 `<= 360px` 为 1.0，`360–900px` 线性衰减至 0.25，`> 900px` 跳过；城门受袭与主动技能不衰减）。
  - [x] 保留未加载完成时的 `RetroSound` 兜底回调。
- [x] 补全并统一替换全部 14 类音效触发点（UI 按钮、英雄拳击/散弹/大刀/斩波、我方兵种攻击、敌人受击与击杀、城门受袭、召唤、升级、金币/银锭入账、6 个主动技能、Boss 预警）。

### 阶段 3：进阶混音优化（可选）
- [x] （进阶）在 `SaveData` 与设置弹窗中将原 `soundEnabled` 拆分为独立的“音乐（BGM）”与“音效（SFX）”开关，兼容老存档迁移。
- [x] （进阶）为大招（业火焚城、王者号角）与 Boss 预警加入 BGM 轻量闪避压低（Ducking：临时从 `0.42` 压至 `0.22` 持续 1 秒后缓动恢复）。

### 阶段 4：双端验收与音量平衡
- [x] 代码静态与编译检查：完成阶段 3 存档迁移（`SAVE_VERSION = 4` / `SAVE_MIGRATIONS[3]`）、设置弹窗 BGM/SFX 独立开关、`duckBgm` 平滑压低与生命周期清理（切场景/重开/暂停/销毁无残留 Tween）、2x 倍速混战防叠加节流微调，以及 TypeScript 静态编译检查（0 错误）。
- [ ] 浏览器（`web-mobile`）实测：检查主界面点击、进战斗、召唤、升级、技能、掉钱、城门受袭、Boss 预警全链路触发正常。
- [ ] 抖音开发者工具及手机真机外放实测：重点测试 **2x 倍速 + 大波次混战** 场景下有无破音、延迟或静音问题。
- [ ] 按真机听感微调最终混音比例（当前基准：`bgmSource` `0.42` / Ducking `0.22`，`sfxSource` `0.78`，建议范围：`bgmSource` `0.35–0.42`，`sfxSource` `0.65–0.85`）。
