import type { FilterPreset, StageScene, VisualFilters } from '../types';

export interface EffectPreset {
    id: string;
    label: string;
    kind: 'particles' | 'overlay' | 'custom';
    defaults: {
        density?: 'low' | 'medium' | 'high';
        speed?: number;
        opacity?: number;
        wind?: number;
        color?: string;
        size?: number;
        params?: Record<string, unknown>;
    };
}

export interface AmbientPreset {
    id: string;
    label: string;
    defaults?: Record<string, unknown>;
}

export interface VisualizerPreset {
    id: string;
    label: string;
    defaults?: {
        color?: string;
        sensitivity?: number;
        params?: Record<string, unknown>;
    };
}

export interface TransitionPreset {
    id: string;
    label: string;
    defaultDurationMs: number;
    enterClass?: string;
    exitClass?: string;
}

const DEFAULT_FILTER_PRESETS: Record<string, FilterPreset> = {
    default: {
        id: 'default',
        name: '默认',
        filters: { blur: 0, brightness: 100, opacity: 100, saturate: 100 },
    },
    cinema_dark: {
        id: 'cinema_dark',
        name: '影院',
        filters: { blur: 3, brightness: 75, opacity: 90, saturate: 95 },
    },
    cyberpunk: {
        id: 'cyberpunk',
        name: '赛博',
        filters: { blur: 0, brightness: 110, opacity: 100, saturate: 160 },
    },
    vintage_sepia: {
        id: 'vintage_sepia',
        name: '复古',
        filters: { blur: 1, brightness: 90, opacity: 90, saturate: 70 },
    },
    dreamy_bloom: {
        id: 'dreamy_bloom',
        name: '梦幻',
        filters: { blur: 6, brightness: 125, opacity: 95, saturate: 115 },
    },
    monochrome: {
        id: 'monochrome',
        name: '黑白',
        filters: { blur: 0, brightness: 100, opacity: 100, saturate: 0 },
    },
};

const DEFAULT_EFFECT_PRESETS: EffectPreset[] = [
    { id: 'off', label: '关闭', kind: 'particles', defaults: {} },
    { id: 'rain', label: '雨水', kind: 'particles', defaults: { density: 'medium', speed: 1.2, opacity: 0.75, wind: 0.5 } },
    { id: 'snow', label: '飘雪', kind: 'particles', defaults: { density: 'medium', speed: 1.0, opacity: 0.85, wind: 0.3 } },
    { id: 'sakura', label: '落樱', kind: 'particles', defaults: { density: 'medium', speed: 1.0, opacity: 0.8, wind: 0.6 } },
    { id: 'cyber_motes', label: '微粒', kind: 'particles', defaults: { density: 'low', speed: 0.8, opacity: 0.7, wind: 0.2 } },
    { id: 'scanlines', label: '扫描线', kind: 'overlay', defaults: { speed: 1.0, opacity: 0.35 } },
];

const DEFAULT_AMBIENT_PRESETS: AmbientPreset[] = [
    { id: 'off', label: '关闭' },
    { id: 'rain', label: '雨声' },
    { id: 'fire', label: '壁炉' },
    { id: 'wind', label: '风声' },
];

const DEFAULT_VISUALIZER_PRESETS: VisualizerPreset[] = [
    { id: 'off', label: '关闭' },
    { id: 'pulse', label: '脉冲', defaults: { color: '#4fa3d1', sensitivity: 1.0 } },
    { id: 'spectrum', label: '频谱', defaults: { color: '#4fa3d1', sensitivity: 1.0 } },
];

const DEFAULT_STAGE_PRESETS: Record<string, StageScene> = {
    cyber_rain: {
        id: 'cyber_rain',
        name: '雨夜',
        presetId: 'cyberpunk',
        effect: { type: 'rain', density: 'high', speed: 1.3, opacity: 0.85, wind: 0.8 },
        visualizer: { mode: 'pulse', color: '#00f0ff', sensitivity: 1.2 },
        parallax: { enabled: true, intensity: 0.4 },
        ambientSound: { type: 'rain', volume: 0.5 },
        isBuiltin: true,
    },
    cozy_fireplace: {
        id: 'cozy_fireplace',
        name: '壁炉',
        presetId: 'vintage_sepia',
        effect: { type: 'cyber_motes', density: 'low', speed: 0.8, opacity: 0.6, wind: 0.2 },
        visualizer: { mode: 'off', color: '#ffaa44', sensitivity: 1.0 },
        parallax: { enabled: false, intensity: 0.2 },
        ambientSound: { type: 'fire', volume: 0.6 },
        isBuiltin: true,
    },
    sakura_shrine: {
        id: 'sakura_shrine',
        name: '落樱',
        presetId: 'dreamy_bloom',
        effect: { type: 'sakura', density: 'high', speed: 1.0, opacity: 0.8, wind: 0.6 },
        visualizer: { mode: 'off', color: '#ffb7c5', sensitivity: 1.0 },
        parallax: { enabled: true, intensity: 0.3 },
        ambientSound: { type: 'wind', volume: 0.4 },
        isBuiltin: true,
    },
    winter_cabin: {
        id: 'winter_cabin',
        name: '木屋',
        presetId: 'cinema_dark',
        effect: { type: 'snow', density: 'high', speed: 1.1, opacity: 0.85, wind: 0.4 },
        visualizer: { mode: 'off', color: '#ffffff', sensitivity: 1.0 },
        parallax: { enabled: true, intensity: 0.3 },
        ambientSound: { type: 'wind', volume: 0.5 },
        isBuiltin: true,
    },
};

export class PresetCatalog {
    private filters = new Map<string, FilterPreset>(Object.entries(DEFAULT_FILTER_PRESETS));
    private effects = new Map<string, EffectPreset>(DEFAULT_EFFECT_PRESETS.map(p => [p.id, p]));
    private ambients = new Map<string, AmbientPreset>(DEFAULT_AMBIENT_PRESETS.map(p => [p.id, p]));
    private visualizers = new Map<string, VisualizerPreset>(DEFAULT_VISUALIZER_PRESETS.map(p => [p.id, p]));
    private scenes = new Map<string, StageScene>(Object.entries(DEFAULT_STAGE_PRESETS));

    public registerFilterPreset(preset: FilterPreset): void {
        this.filters.set(preset.id, { ...preset, filters: { ...preset.filters } });
    }

    public getFilterPreset(id: string): FilterPreset | undefined {
        const hit = this.filters.get(id);
        return hit ? { ...hit, filters: { ...hit.filters } } : undefined;
    }

    public listFilterPresets(): FilterPreset[] {
        return Array.from(this.filters.values()).map(p => ({ ...p, filters: { ...p.filters } }));
    }

    public getDefaultFilters(): VisualFilters {
        return { ...(this.filters.get('default')?.filters ?? { blur: 0, brightness: 100, opacity: 100, saturate: 100 }) };
    }

    public registerEffectPreset(preset: EffectPreset): void {
        this.effects.set(preset.id, { ...preset, defaults: { ...preset.defaults } });
    }

    public getEffectPreset(id: string): EffectPreset | undefined {
        return this.effects.get(id);
    }

    public listEffectPresets(): EffectPreset[] {
        return Array.from(this.effects.values());
    }

    public listEffectIds(): string[] {
        return Array.from(this.effects.keys());
    }

    public registerAmbientPreset(preset: AmbientPreset): void {
        this.ambients.set(preset.id, { ...preset });
    }

    public listAmbientPresets(): AmbientPreset[] {
        return Array.from(this.ambients.values());
    }

    public registerVisualizerPreset(preset: VisualizerPreset): void {
        this.visualizers.set(preset.id, { ...preset });
    }

    public listVisualizerPresets(): VisualizerPreset[] {
        return Array.from(this.visualizers.values());
    }

    public registerStagePreset(scene: StageScene): void {
        this.scenes.set(scene.id, { ...scene });
    }

    public getStagePreset(id: string): StageScene | undefined {
        return this.scenes.get(id);
    }

    public hasBuiltinScene(id: string): boolean {
        return this.scenes.get(id)?.isBuiltin === true;
    }

    public listStagePresets(): Record<string, StageScene> {
        const out: Record<string, StageScene> = {};
        for (const [k, v] of this.scenes.entries()) {
            out[k] = { ...v };
        }
        return out;
    }
}

export const defaultPresetCatalog = new PresetCatalog();
