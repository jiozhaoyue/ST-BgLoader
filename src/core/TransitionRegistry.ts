import type { TransitionPreset } from './PresetCatalog';

const DEFAULT_TRANSITIONS: TransitionPreset[] = [
    { id: 'fade', label: '淡入淡出', defaultDurationMs: 400 },
    { id: 'zoom_fade', label: '缩放淡入', defaultDurationMs: 450 },
    { id: 'blur_fade', label: '模糊淡入', defaultDurationMs: 450 },
    { id: 'slide_left', label: '向左滑动', defaultDurationMs: 400 },
    { id: 'slide_right', label: '向右滑动', defaultDurationMs: 400 },
];

export class TransitionRegistry {
    private transitions = new Map<string, TransitionPreset>(
        DEFAULT_TRANSITIONS.map(t => [t.id, t]),
    );

    public register(preset: TransitionPreset): void {
        this.transitions.set(preset.id, { ...preset });
    }

    public get(id: string): TransitionPreset | undefined {
        return this.transitions.get(id);
    }

    public has(id: string): boolean {
        return this.transitions.has(id);
    }

    public list(): TransitionPreset[] {
        return Array.from(this.transitions.values());
    }

    public listIds(): string[] {
        return Array.from(this.transitions.keys());
    }
}

export const defaultTransitionRegistry = new TransitionRegistry();
