# 更新日志 (ST-BgLoader)

## [Unreleased]

### 新增
- 接入 `tavern-bridge-spec` 基础设施能力总线，注册 `media.background@1` 能力契约，供其他插件零耦合调用背景媒体钩子。
- 新增中英双语更新日志结构（`docs/CHANGELOG.md` 与 `docs/CHANGELOG.en.md`），对齐通用更新公告底座。

## [1.0.0] - 2026-11-22

### 新增
- 支持视频、音频、HTML5、SVG 动画背景渲染与硬件解码缓存。
- 提供智能触发器、场景自动化、音频可视化与公开 API。
