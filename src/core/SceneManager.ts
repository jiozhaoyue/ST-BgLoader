import type { StageScene } from '../types';
import { defaultPresetCatalog, PresetCatalog } from './PresetCatalog';

export class SceneManager {
    private userScenes: Record<string, StageScene> = {};
    private onApplySceneCallback?: (scene: StageScene) => void;
    private catalog: PresetCatalog;

    constructor(
        userScenes: Record<string, StageScene> = {},
        onApply?: (scene: StageScene) => void,
        catalog: PresetCatalog = defaultPresetCatalog,
    ) {
        this.userScenes = { ...userScenes };
        this.onApplySceneCallback = onApply;
        this.catalog = catalog;
    }

    public setUserScenes(scenes: Record<string, StageScene>): void {
        this.userScenes = { ...scenes };
    }

    public getAllScenes(): Record<string, StageScene> {
        return {
            ...this.catalog.listStagePresets(),
            ...this.userScenes,
        };
    }

    public getUserScenes(): Record<string, StageScene> {
        return { ...this.userScenes };
    }

    public getScene(id: string): StageScene | undefined {
        return this.getAllScenes()[id];
    }

    public saveScene(scene: StageScene): void {
        this.userScenes[scene.id] = { ...scene, isBuiltin: false };
    }

    public deleteScene(id: string): boolean {
        if (this.catalog.hasBuiltinScene(id)) {
            console.warn(`[ST-BgLoader SceneManager] Cannot delete builtin scene "${id}"`);
            return false;
        }
        if (this.userScenes[id]) {
            delete this.userScenes[id];
            return true;
        }
        return false;
    }

    public applyScene(id: string): boolean {
        const scene = this.getScene(id);
        if (!scene) {
            console.warn(`[ST-BgLoader SceneManager] Scene "${id}" not found.`);
            return false;
        }

        console.log(`[ST-BgLoader SceneManager] Applying scene: "${scene.name}"`);
        Promise.resolve(this.onApplySceneCallback?.(scene)).catch((err) => {
            console.error(`[ST-BgLoader SceneManager] Failed to apply scene "${scene.name}":`, err);
        });
        return true;
    }
}
