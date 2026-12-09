# Copilot Workspace Instructions

## 游戏音频与音效 Skill 自动路由规则

当用户的请求涉及游戏音效（SFX）、BGM、程序化合成音效、响度标准化、音频裁剪/降噪/格式转换、小游戏音频包体压缩或战斗音效混音逻辑时，必须先自动阅读并遵循以下对应 `SKILL.md` 规范后再动手：

- **音效设计与触发混音逻辑** → `.agents/skills/game-audio/SKILL.md`
- **音频优化、响度统一与 MP3 压缩** → `.agents/skills/ffmpeg-audio-processing/SKILL.md`
- **免费程序化 16-bit 音效合成** → `.agents/skills/procedural-sfx/SKILL.md`

## 本项目音频工程约束

- 所有音效与配乐统一输出为 `.mp3` 格式，存放在 `assets/audio/` 目录下。
- 代码中统一通过 `@property(AudioClip)` 绑定音频资源，**禁止**使用 `resources.load` 加载 `assets/audio/`。
- **严禁**直接修改 `assets/scene.scene`。
