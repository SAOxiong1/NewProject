---
name: game-art-ui
description: 抖音小游戏（Cocos Creator 3.8.8 / 720x1280 竖屏 / 中世纪暗黑奇幻塔防题材）专属美术资产生成与 UI 质感构建规范。在生成新美术素材、构建或修改任何 UI 节点、弹窗、按钮、HUD 状态栏、战斗飘字与动效时必须自动触发并严格执行。
---

# 抖音小游戏美术与 UI 质感规范（Cocos Creator 3.8.8）

## 1. 核心视觉风格与色彩系统（中世纪暗黑奇幻风）
严格禁止使用高饱和纯色块或无边框简陋矩形，所有 UI 必须具备“深色金属/石材底板 + 暗金高光边框 + 投影层次”：
- 主底板色：深岩棕黑 `#1A1614`（透明度 225~240），次级卡片底板 `#26201D`。
- 主边框与装饰高光：暗金铜色 `#C89D54`（常规边框 2px~3px），高光亮金 `#F5D076`。
- 文字色阶：标题/核心资源数字用羊皮纸暖白 `#F7EFE2`（搭配 2px 深褐黑 `#120D0A` `LabelOutline` 外描边）；次级说明用暖灰 `#B8ACA0`。
- 功能语义色：友军/可用 `#38A169`，敌军/警告/暴击 `#C53030`，银锭 `#63B3ED`，金币/烈焰 `#ECC94B`。

## 2. 720×1280 竖屏安全区与抖音适配
- 顶部 `0px` ~ `95px` 避让抖音胶囊按钮与状态栏，顶部状态栏从 `top: 100px` 向下布局。
- 底部操作栏距屏幕底部至少 `35px` 安全边距。
- 可点击按钮宽高不小于 `84×84 px`，相邻间距至少 `14px`。

## 3. UI 控件与交互反馈
- 卡片/按钮尽量体现多层质感（投影、底板、高光描边）；若有 `assets/art/` 或 `assets/ui/` 切图则优先使用，避免单层纯色方块。
- 可点击按钮挂载 `cc.Button`，使用 `SCALE` 缩放反馈（`zoomScale: 0.92`、`duration: 0.08`）；资源不足时置灰并禁用点击。

## 4. 战斗视觉反馈
- 普通伤害与暴击/烈焰伤害区分字号与颜色，飘字向上缓动渐隐。
- 银锭获取提供飞向顶部资源栏与数字缩放脉冲反馈；重击/大招提供轻微屏幕震动。

## 5. AI 生图提示词锁定
- 通用前缀：`2D mobile game asset, stylized dark fantasy art style, Lord of the Rings inspired medieval aesthetic, rich hand-painted texture, crisp dark ink outlines, high contrast lighting`
- 角色/兵种/怪物后缀：`full body side-view facing right, battle stance, isolated on solid #00FF00 pure green screen background, no shadow on ground, no text, no UI frame`
- 图标后缀：`game icon design, centered composition, glowing magic rim light, dark vignette background inside square frame, no text, crisp vector-like polish`
