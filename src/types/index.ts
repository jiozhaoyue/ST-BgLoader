export type MediaType = 'video' | 'audio' | 'html' | 'svg' | 'image';
export type MediaSource = 'url' | 'server';
export type PlaybackMode = 'loop' | 'single' | 'shuffle';

/**
 * How much of the host's own background picker the extension takes over.
 * - `off`       — enhance only: type badges, no interception.
 * - `non-image` — intercept only what the native grid cannot preview anyway.
 * - `all`       — intercept every selection, images included.
 */
export type TakeoverLevel = 'off' | 'non-image' | 'all';

export interface VisualFilters {
    blur: number;         // 0 to 20 px
    brightness: number;   // 0 to 200 %
    opacity: number;      // 0 to 100 %
    saturate: number;     // 0 to 200 %
}

export interface FilterPreset {
    id: string;
    name: string;
    isCustom?: boolean;
    filters: VisualFilters;
}

export interface MediaItem {
    id: string;
    name: string;
    type: MediaType;
    source: MediaSource;
    url: string;                  // Original URL or Object/Blob URL
    cacheKey: string;             // CacheStorage key
    size: number;                 // in bytes
    mimeType: string;
    addedTimestamp: number;
    lastUsedTimestamp: number;
    thumbnailUrl?: string;
    hasAudio?: boolean;
}

export interface PreloadOptions {
    concurrency?: number;
    onProgress?: (loadedCount: number, totalCount: number, currentUrl: string) => void;
}

export interface PreloadResult {
    url: string;
    success: boolean;
    cached: boolean;
    size: number;
    error?: string;
}

export type EffectType = string;
export type VisualizerMode = string;
export type TransitionId = string;
export type AmbientSoundId = string;

export interface EffectOptions {
    type: EffectType;
    density: 'low' | 'medium' | 'high';
    speed: number;       // 0.1 to 4.0
    opacity: number;     // 0.0 to 1.0
    wind: number;        // -4 to 4
    color?: string;
    size?: number;
    params?: Record<string, unknown>;
}

export interface VisualizerOptions {
    mode: VisualizerMode;
    color: string;
    sensitivity: number; // 0.5 to 2.0
    params?: Record<string, unknown>;
}

export interface AmbientSoundOptions {
    type: AmbientSoundId;
    volume: number; // 0.0 to 1.0
    params?: Record<string, unknown>;
}

export interface PlaybackState {
    isPlaying: boolean;
    currentTrack: MediaItem | null;
    volume: number;
    muted: boolean;
    playbackMode: PlaybackMode;
    activeMediaId: string | null;
    activePresetId: string;
    filters: VisualFilters;
    isInteractive: boolean;
    effect: EffectType;
    visualizerMode: VisualizerMode;
    parallaxEnabled: boolean;
    transitionEffect: TransitionId;
    isMuffled: boolean;
}

export interface BgLoaderSettings {
    /** Master toggle: when false, the plugin releases takeover and restores native host behavior */
    enabled: boolean;
    activeMediaId: string | null;
    volume: number;               // 0.0 to 1.0
    muted: boolean;
    pauseOnBlur: boolean;
    filters: VisualFilters;
    activePresetId: string;
    userPresets: Record<string, VisualFilters>;
    interactiveBackground: boolean;
    backgroundVisible: boolean;
    showMiniPlayer: boolean;
    capsuleOnPlayOnly: boolean;
    playbackMode: PlaybackMode;
    bgmAutoAdvance: {
        enabled: boolean;
        intervalSec: number; // 30–3600
        fadeMs: number;      // 0–2000，0 = 硬切
    };
    cacheQuotaMB: number;
    lruAutoClean: boolean;
    nativeTakeover: TakeoverLevel;

    // Audiovisual Stage Subsystems
    effect: EffectOptions;
    visualizer: VisualizerOptions;
    parallax: {
        enabled: boolean;
        intensity: number; // 0.0 to 1.0
    };
    transitionEffect: TransitionId;
    transitionDurationMs: number;
    muffleBGM: boolean;
    ambientSound: AmbientSoundOptions;

    // Stage Scenes
    scenes: Record<string, StageScene>;
    activeSceneId?: string;

    // Authority backend (opt-in): register stage tools into the Agent Runtime
    agentToolsEnabled: boolean;

    libraryView: {
        sortOrder: 'name' | 'time' | 'size';
        typeFilter: string;
    };
}

export interface StageScene {
    id: string;
    name: string;
    mediaId?: string;
    mediaUrl?: string;
    bgmUrl?: string;
    presetId?: string;
    filters?: VisualFilters;
    effect?: EffectOptions;
    visualizer?: VisualizerOptions;
    parallax?: { enabled: boolean; intensity: number };
    ambientSound?: AmbientSoundOptions;
    isBuiltin?: boolean;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mergeSettings(stored: unknown): BgLoaderSettings {
    const merged: BgLoaderSettings = { ...DEFAULT_SETTINGS };
    if (!isPlainObject(stored)) return merged;
    const source = stored as Record<string, unknown>;
    const defaults = DEFAULT_SETTINGS as unknown as Record<string, unknown>;
    const target = merged as unknown as Record<string, unknown>;
    for (const key of Object.keys(defaults)) {
        const incoming = source[key];
        if (incoming === undefined) continue;
        const def = defaults[key];
        target[key] = isPlainObject(def) && isPlainObject(incoming)
            ? { ...def, ...incoming }
            : incoming;
    }
    return merged;
}

export const DEFAULT_SETTINGS: BgLoaderSettings = {
    enabled: true,
    activeMediaId: null,
    volume: 0.8,
    muted: false,
    pauseOnBlur: true,
    filters: {
        blur: 0,
        brightness: 100,
        opacity: 100,
        saturate: 100,
    },
    activePresetId: 'default',
    activeSceneId: undefined as unknown as string,
    userPresets: {},
    interactiveBackground: false,
    backgroundVisible: true,
    showMiniPlayer: true,
    capsuleOnPlayOnly: true,
    playbackMode: 'loop',
    bgmAutoAdvance: { enabled: false, intervalSec: 300, fadeMs: 800 },
    cacheQuotaMB: 1024,
    lruAutoClean: true,
    nativeTakeover: 'all',

    effect: {
        type: 'off',
        density: 'medium',
        speed: 1.0,
        opacity: 0.75,
        wind: 0.5,
    },
    visualizer: {
        mode: 'off',
        color: '#4fa3d1',
        sensitivity: 1.0,
    },
    parallax: {
        enabled: false,
        intensity: 0.3,
    },
    transitionEffect: 'fade',
    transitionDurationMs: 400,
    muffleBGM: false,

    ambientSound: {
        type: 'off',
        volume: 0.5,
    },
    scenes: {},
    agentToolsEnabled: false,
    libraryView: {
        sortOrder: 'name',
        typeFilter: 'all',
    },
};
