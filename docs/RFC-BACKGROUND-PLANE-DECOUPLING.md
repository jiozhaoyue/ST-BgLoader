# RFC：ST-BgLoader 硬编码全量清理与背景平面合成器通用化

状态：待敲定实施细节（2027-01-02）

## 1. 全量硬编码盘点（基于源码行号实查）

| # | 文件与行号 | 硬编码对象 | 耦合问题 |
|---|------------|------------|----------|
| 1 | `src/types/index.ts:27-58` | `BUILTIN_PRESETS`（6 组滤镜预设） | 视觉预设写死在类型层，新增样式须改 TS 源码 |
| 2 | `src/types/index.ts:94-109` | `WEATHER_TYPES` / `WEATHER_LABELS`（6 种粒子词表） | 把通用视觉特效写死为「天气」业务枚举，并穿透至 `PublicAPI`、`AgentBridge` 与顶栏 UI |
| 3 | `src/types/index.ts:110`、`src/visualizer/AudioVisualizer.ts` | `VisualizerMode = 'off' \| 'pulse' \| 'spectrum'` | 可视化模式封闭联合类型，直接耦合音频分析器 |
| 4 | `src/types/index.ts:111` | `TransitionType`（5 种转场联合类型） | 转场算法封闭，外部扩展无法注册自定义转场 |
| 5 | `src/types/index.ts:127-142`、`src/triggers/TriggerManager.ts` | `TriggerRule` / `TriggerAction`（`character`/`chat`/`regex`） | 与 `JS-Slash-Runner`（酒馆助手）及宿主正则职能重叠 |
| 6 | `src/types/index.ts:237-242`、`src/audio/AmbientSoundGenerator.ts` | `AmbientSoundType = 'off' \| 'rain' \| 'fire' \| 'wind'` | 环境白噪音写死在特效分组，与背景渲染平面无关 |
| 7 | `src/audio/AudioEngine.ts`、`src/api/EndpointRegistry.ts:43-54,84-87` | BGM / 播放列表 / 闷音（14 个端点） | 音频引擎深度耦合背景插件核心与 `PlaybackState` |
| 8 | `src/types/index.ts:212-217`、`src/api/EndpointRegistry.ts:69-70` | `frostedChat`（`setFrostedChat`/`getFrostedChat`） | 越界修改宿主聊天容器 CSS，超出背景平面作用域 |
| 9 | `src/types/index.ts:244-258,289-334`、`src/api/PublicAPI.ts:74-100` | `SceneSnapshot`、`BUILTIN_SCENES`（4 个硬编码场景）、`sanitizeImportedScene` | 扁平固定字段，新增任意图层或特效会被白名单清洗静默丢弃 |
| 10 | `src/backend/AgentBridge.ts:2,98-102` | `WEATHER_TYPES` 工具枚举 | Agent 工具 schema 写死枚举，与运行时能力脱离 |

## 2. 通用化架构：背景平面合成器（`Stage` + `LayerRegistry`）

核心作用域严格收敛为**背景视口合成器（Background Plane Compositor）**，零入侵聊天区 DOM，与 `JS-Slash-Runner` 零功能重叠。

### 2.1 可插拔注册表
- `LayerRegistry.register(type, factory)`：
  - 内置基础 Provider：`media`（image/video/iframe/svg）、`fx`（通用 Canvas/WebGL/CSS 特效，原 `rain`/`snow`/`sakura`/`cyber_motes`/`scanlines` 降级为内置 `fx` 预设）、`shader`（自定义片段着色器）。
- `TransitionRegistry.register(id, handler)`：原 5 种转场迁移为内置注册项。
- `PresetStore`：纯 JSON 数据驱动滤镜与场景组合，移除 TS 源码硬编码主题场景。

### 2.2 统一中枢 API（`media.background@2` / 8 个正交原语）
- `stage.mountLayer(id, spec, transition?)`
- `stage.updateLayer(id, patch, transition?)`
- `stage.unmountLayer(id, transition?)`
- `stage.applyState(stageState)` / `stage.exportState()`
- `stage.setVisible(bool)` / `stage.setInteractive(bool)`
- `stage.listLayers()` / `stage.listProviders()`

### 2.3 跨仓冻结契约（`StageState v2`）
```ts
export interface LayerSpec {
  type: string; // e.g. 'media' | 'fx' | 'shader'
  zIndex: number;
  visible?: boolean;
  source?: string;
  filters?: Record<string, number | string>;
  transform?: Record<string, number | string>;
  params?: Record<string, unknown>;
}

export interface StageStateV2 {
  version: 2;
  layers: Record<string, LayerSpec>;
  transition?: { id: string; durationMs?: number };
}
```

### 2.4 剥离清单
- 移除 `src/triggers/`（`TriggerManager.ts`）与 `addTriggerRule`/`removeTriggerRule`/`getTriggerRules`：触发事件由 `JS-Slash-Runner` 或角色卡前端调用 `stage.*` API。
- 移除 `frostedChat` 聊天区样式注入。
- 隔离 `src/audio/`（`AudioEngine.ts`、`AmbientSoundGenerator.ts`）与 `src/visualizer/`，退出核心构建包。
