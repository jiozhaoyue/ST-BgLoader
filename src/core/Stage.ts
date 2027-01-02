import type { LayerProvider, LayerSpec } from './LayerRegistry';
import { LayerRegistry } from './LayerRegistry';
import type { PresetCatalog } from './PresetCatalog';
import { defaultPresetCatalog } from './PresetCatalog';
import type { TransitionRegistry } from './TransitionRegistry';
import { defaultTransitionRegistry } from './TransitionRegistry';

export interface StageState {
    layers: Record<string, LayerSpec>;
    transition?: {
        id: string;
        durationMs?: number;
    };
    visible?: boolean;
    interactive?: boolean;
    audio?: {
        bgmUrl?: string;
        ambient?: { type: string; volume?: number; params?: Record<string, unknown> };
        volume?: number;
        muted?: boolean;
        muffled?: boolean;
    };
    visualizer?: {
        mode: string;
        color?: string;
        sensitivity?: number;
        params?: Record<string, unknown>;
    };
}

export interface StageHooks {
    onVisibilityChange?: (visible: boolean) => void;
    onInteractiveChange?: (interactive: boolean) => void;
    onTransitionChange?: (id: string, durationMs?: number) => void;
    onAudioState?: (audio: NonNullable<StageState['audio']>) => Promise<void> | void;
    onVisualizerState?: (visualizer: NonNullable<StageState['visualizer']>) => void;
}

export class Stage {
    private layers = new Map<string, LayerSpec>();
    private transition: { id: string; durationMs?: number } = { id: 'fade', durationMs: 400 };
    private visible = true;
    private interactive = false;
    private audioState: StageState['audio'];
    private visualizerState: StageState['visualizer'];

    constructor(
        public readonly layerRegistry: LayerRegistry = new LayerRegistry(),
        public readonly transitionRegistry: TransitionRegistry = defaultTransitionRegistry,
        public readonly presetCatalog: PresetCatalog = defaultPresetCatalog,
        private readonly hooks: StageHooks = {},
    ) {}

    public registerProvider(provider: LayerProvider): void {
        this.layerRegistry.register(provider);
    }

    public listProviders(): string[] {
        return this.layerRegistry.list();
    }

    public async mountLayer(id: string, spec: LayerSpec): Promise<void> {
        const normalized: LayerSpec = {
            zIndex: 0,
            visible: true,
            ...spec,
        };
        this.layers.set(id, normalized);
        const provider = this.layerRegistry.get(normalized.type);
        if (provider?.mount) {
            await provider.mount(id, normalized);
        }
    }

    public async updateLayer(id: string, patch: Partial<LayerSpec>): Promise<void> {
        const existing = this.layers.get(id);
        if (!existing) {
            if (patch.type) {
                await this.mountLayer(id, patch as LayerSpec);
            }
            return;
        }
        const merged: LayerSpec = {
            ...existing,
            ...patch,
            filters: patch.filters ? { ...existing.filters, ...patch.filters } : existing.filters,
            transform: patch.transform ? { ...existing.transform, ...patch.transform } : existing.transform,
            params: patch.params ? { ...existing.params, ...patch.params } : existing.params,
        };
        this.layers.set(id, merged);
        const provider = this.layerRegistry.get(merged.type);
        if (provider?.update) {
            await provider.update(id, merged);
        } else if (provider?.mount) {
            await provider.mount(id, merged);
        }
    }

    public async unmountLayer(id: string): Promise<boolean> {
        const existing = this.layers.get(id);
        if (!existing) return false;
        this.layers.delete(id);
        const provider = this.layerRegistry.get(existing.type);
        if (provider?.unmount) {
            await provider.unmount(id);
        }
        return true;
    }

    public listLayers(): Record<string, LayerSpec> {
        const out: Record<string, LayerSpec> = {};
        for (const [k, v] of this.layers.entries()) {
            out[k] = { ...v };
        }
        return out;
    }

    public setVisible(visible: boolean): void {
        this.visible = visible;
        this.hooks.onVisibilityChange?.(visible);
    }

    public setInteractive(interactive: boolean): void {
        this.interactive = interactive;
        this.hooks.onInteractiveChange?.(interactive);
    }

    public async applyState(state: Partial<StageState>): Promise<void> {
        if (state.transition?.id) {
            this.transition = { ...state.transition };
            this.hooks.onTransitionChange?.(state.transition.id, state.transition.durationMs);
        }
        if (typeof state.visible === 'boolean') {
            this.setVisible(state.visible);
        }
        if (typeof state.interactive === 'boolean') {
            this.setInteractive(state.interactive);
        }
        if (state.layers && typeof state.layers === 'object') {
            for (const [layerId, spec] of Object.entries(state.layers)) {
                if (this.layers.has(layerId)) {
                    await this.updateLayer(layerId, spec);
                } else {
                    await this.mountLayer(layerId, spec);
                }
            }
        }
        if (state.audio) {
            this.audioState = { ...this.audioState, ...state.audio };
            await this.hooks.onAudioState?.(this.audioState);
        }
        if (state.visualizer) {
            this.visualizerState = { ...state.visualizer };
            this.hooks.onVisualizerState?.(this.visualizerState);
        }
    }

    public exportState(): StageState {
        return {
            layers: this.listLayers(),
            transition: { ...this.transition },
            visible: this.visible,
            interactive: this.interactive,
            audio: this.audioState ? { ...this.audioState } : undefined,
            visualizer: this.visualizerState ? { ...this.visualizerState } : undefined,
        };
    }

    public async playEffect(
        effectIdOrSpec: string | Record<string, unknown>,
        params?: Record<string, unknown>,
    ): Promise<void> {
        const specObj = typeof effectIdOrSpec === 'string'
            ? { type: effectIdOrSpec, ...(this.presetCatalog.getEffectPreset(effectIdOrSpec)?.defaults ?? {}), ...(params ?? {}) }
            : { ...effectIdOrSpec, ...(params ?? {}) };
        await this.updateLayer('fx', {
            type: 'fx',
            zIndex: 2,
            visible: specObj.type !== 'off',
            params: specObj,
        });
    }
}
