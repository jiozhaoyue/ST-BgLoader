# 并行子代理交接单 — Subagent A（`ST-BgLoader`）

- **独占工作区**：`/home/jiozhaoyue/Repo/Github-repo/jiozhaoyue-own/ST-BgLoader`（分支 `master`）
- **写边界**：仅允许修改本仓库内文件；严禁触碰其他兄弟仓与 `cross-ops-repo`。
- **上游契约**：`docs/RFC-BACKGROUND-PLANE-DECOUPLING.md` 中的 `StageStateV2` 与 `LayerSpec`。

## 执行清单
1. 新建 `src/core/Stage.ts`、`src/core/LayerRegistry.ts`、`src/core/TransitionRegistry.ts`，实现 8 个正交原语（`mountLayer`/`updateLayer`/`unmountLayer`/`applyState`/`exportState`/`setVisible`/`setInteractive`/`listLayers`/`listProviders`）。
2. 将 `src/renderers/*` 注册为 `media` Provider；将 `src/fx/AtmosphereFX.ts` 拆解为通用 `fx` Provider 与内置预设数据表；将 `TransitionType` 迁入 `TransitionRegistry`。
3. 清理 `src/types/index.ts` 中的 `WEATHER_TYPES`、`WEATHER_LABELS`、`BUILTIN_SCENES`、`AmbientSoundType`、`TriggerRule`、`frostedChat`；以 `StageStateV2` 替代扁平 `SceneSnapshot`。
4. 移除 `src/triggers/TriggerManager.ts` 及对应 `EndpointRegistry` / `PublicAPI` 端点；隔离 `src/audio/` 与 `src/visualizer/`（按主控敲定策略决定彻底删除或独立可选插件包）。
5. 改造 `src/backend/AgentBridge.ts` 为从 `LayerRegistry` / `TransitionRegistry` 动态生成 tool schema。
6. 更新 `CapabilityBus` 注册与 `PostMessageBridge` 白名单。

## 验收门禁
- `npm test` 与 `npm run build` 全绿。
- `rg "WEATHER_TYPES|BUILTIN_SCENES|TriggerManager|setFrostedChat" src/` 返回 0 命中。
- 提交对齐走 `gh api` Git Data API，保持 `DIRTY=0`。
