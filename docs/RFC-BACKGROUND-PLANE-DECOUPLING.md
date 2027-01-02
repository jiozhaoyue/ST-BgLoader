# RFC：背景平面作用域收敛与特效/音频解耦重构

状态：草案（2027-01-02）

## 核心问题（基于现态代码核查）

当前 `src/api/EndpointRegistry.ts`、`src/api/PublicAPI.ts`、`src/backend/AgentBridge.ts` 与 `src/types/index.ts` 把三类不同职责耦合在同一个单体扩展契约中：

1. **背景平面**（本仓真正职责）：`setBackground`、`clearBackground`、`setBackgroundVisible`、`isBackgroundVisible`、`setFilters`、`setParallax`、`setTransition`、`setFrostedChat`、`showTopbarDrawer`。
2. **硬编码天气特效**：`WEATHER_TYPES = ['off', 'rain', 'snow', 'sakura', 'cyber_motes', 'scanlines']` 直接写死在类型层、API 层（`setWeather` / `getWeather` / `cycleWeather`）、Agent 工具 schema 与顶栏 UI 中。天气本质是通用叠层视觉特效（FX Layer）的预设，硬编码业务词会限制通用性与扩展性。
3. **音频/BGM 耦合**：`playBGM`、`stopBGM`、`togglePlay`、`nextTrack`、`prevTrack`、`setVolume`、`setMuted`、`setMuffled`、`setBgmAutoAdvance`、`setAmbientSound`、`getPlaylist`、`setPlaybackMode`、`jumpToTrack` 占据大量端点。

## 重构目标与边界

- **唯一作用域**：`ST-BgLoader` 专注控制**背景平面（Background Plane）**及其通用中枢 API，包括背景媒体加载、滤镜、视差、转场、毛玻璃与插槽级通用 FX 图层挂载。
- **零功能重叠原则**：与 `JS-Slash-Runner`（酒馆助手）保持职责边界清晰：脚本生命周期、对话宏、消息监听、正则触发交由宿主或 `JS-Slash-Runner` 承担，本仓仅暴露稳定的背景平面控制 API（`PostMessageBridge` / `CapabilityBus` `media.background@1`）。
- **特效层通用化（移除硬编码 weather 词表）**：
  - 将 `AtmosphereFX` 抽象为通用 `FxLayer` 注册表：`registerEffect(id, renderer)`、`setEffect(layerId, effectId, params)`、`clearEffect(layerId)`、`listEffects()`。
  - 既有 `rain`、`snow`、`sakura`、`cyber_motes`、`scanlines` 降级为可插拔预设特效模块，与核心类型层与 API 契约解耦。
- **音频子系统解耦**：
  - 将 `src/audio/` 拆出为可选独立模块/适配器接口，仅在用户显式启用时挂载；核心背景平面构建与 API 发现不强依赖 BGM 状态。

## 分阶段推进（由易到难）

1. **P0（最易 · 零破坏）**：在 `EndpointRegistry.ts` 中按职责将现有端点清晰标注为 `plane-core`、`fx-layer`、`audio-optional` 三组，文档化核心中枢 API 边界。
2. **P1（中）**：新增通用 FX 图层接口（`setEffect` / `clearEffect` / `listEffects`），把现有粒子渲染器注册为内置特效预设，保留 `setWeather` 仅作受控过渡或待迁移入口并在下个主版本清理。
3. **P2（中）**：清理 `AgentBridge.ts` 中硬编码的 `WEATHER_TYPES` 枚举，改为动态从 FX 注册表生成 tool schema。
4. **P3（高）**：把 `src/audio/` 彻底隔离为可选插件包/独立开关模块，完成无音频模式下背景平面的独立构建与测试验收。
