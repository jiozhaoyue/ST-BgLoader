export type EndpointCategory =
    | 'discovery'
    | 'stage'
    | 'background'
    | 'audio'
    | 'effects'
    | 'scenes'
    | 'media'
    | 'playlist'
    | 'settings'
    | 'cache'
    | 'visualizer'
    | 'state';

export interface EndpointMeta {
    method: string;
    category: EndpointCategory;
    async: boolean;
}

export const ENDPOINTS: readonly EndpointMeta[] = [
    // --- discovery ---
    { method: 'getCapabilities', category: 'discovery', async: false },
    { method: 'listMethods', category: 'discovery', async: false },
    { method: 'listPresets', category: 'discovery', async: false },
    // --- stage ---
    { method: 'mountLayer', category: 'stage', async: true },
    { method: 'updateLayer', category: 'stage', async: true },
    { method: 'unmountLayer', category: 'stage', async: true },
    { method: 'listLayers', category: 'stage', async: false },
    { method: 'listProviders', category: 'stage', async: false },
    { method: 'applyStageState', category: 'stage', async: true },
    { method: 'exportStageState', category: 'stage', async: false },
    { method: 'playEffect', category: 'stage', async: true },
    { method: 'registerEffectPreset', category: 'stage', async: false },
    { method: 'registerFilterPreset', category: 'stage', async: false },
    { method: 'registerTransition', category: 'stage', async: false },
    // --- background ---
    { method: 'setBackground', category: 'background', async: true },
    { method: 'clearBackground', category: 'background', async: false },
    { method: 'setBackgroundVisible', category: 'background', async: false },
    { method: 'isBackgroundVisible', category: 'background', async: false },
    { method: 'showTopbarDrawer', category: 'background', async: false },
    // --- audio ---
    { method: 'playBGM', category: 'audio', async: true },
    { method: 'stopBGM', category: 'audio', async: false },
    { method: 'togglePlay', category: 'audio', async: false },
    { method: 'nextTrack', category: 'audio', async: false },
    { method: 'prevTrack', category: 'audio', async: false },
    { method: 'setVolume', category: 'audio', async: false },
    { method: 'setMuted', category: 'audio', async: false },
    { method: 'setMuffled', category: 'audio', async: false },
    { method: 'getMuffled', category: 'audio', async: false },
    { method: 'setBgmAutoAdvance', category: 'audio', async: false },
    { method: 'getBgmAutoAdvance', category: 'audio', async: false },
    // --- effects ---
    { method: 'setFilters', category: 'effects', async: false },
    { method: 'applyPreset', category: 'effects', async: false },
    { method: 'setInteractive', category: 'effects', async: false },
    { method: 'setEffect', category: 'effects', async: false },
    { method: 'getEffect', category: 'effects', async: false },
    { method: 'cycleEffect', category: 'effects', async: false },
    { method: 'setVisualizer', category: 'effects', async: false },
    { method: 'getVisualizer', category: 'effects', async: false },
    { method: 'setParallax', category: 'effects', async: false },
    { method: 'setTransition', category: 'effects', async: false },
    { method: 'setAmbientSound', category: 'effects', async: false },
    { method: 'getAmbientSound', category: 'effects', async: false },
    // --- scenes ---
    { method: 'applyScene', category: 'scenes', async: false },
    { method: 'saveCurrentScene', category: 'scenes', async: false },
    { method: 'getScenes', category: 'scenes', async: false },
    { method: 'deleteScene', category: 'scenes', async: false },
    { method: 'exportScenes', category: 'scenes', async: false },
    { method: 'importScenes', category: 'scenes', async: false },
    // --- media ---
    { method: 'getMediaList', category: 'media', async: true },
    { method: 'uploadMedia', category: 'media', async: true },
    { method: 'deleteMedia', category: 'media', async: true },
    { method: 'getMediaInfo', category: 'media', async: true },
    { method: 'getMediaUrl', category: 'media', async: true },
    { method: 'getActiveMedia', category: 'media', async: true },
    { method: 'preloadMedia', category: 'media', async: true },
    // --- playlist ---
    { method: 'getPlaylist', category: 'playlist', async: false },
    { method: 'setPlaybackMode', category: 'playlist', async: false },
    { method: 'jumpToTrack', category: 'playlist', async: true },
    // --- settings ---
    { method: 'getSettings', category: 'settings', async: false },
    { method: 'updateSettings', category: 'settings', async: false },
    { method: 'exportSettings', category: 'settings', async: false },
    { method: 'importSettings', category: 'settings', async: false },
    { method: 'setMasterEnabled', category: 'settings', async: false },
    { method: 'isEnabled', category: 'settings', async: false },
    // --- cache ---
    { method: 'getCacheStats', category: 'cache', async: true },
    { method: 'clearCache', category: 'cache', async: true },
    // --- visualizer ---
    { method: 'getVisualizerData', category: 'visualizer', async: false },
    // --- state ---
    { method: 'getPlaybackState', category: 'state', async: false },
] as const;

const ENDPOINT_SET: ReadonlySet<string> = new Set(ENDPOINTS.map(e => e.method));

export const ENDPOINT_METHODS: readonly string[] = ENDPOINTS.map(e => e.method);

export function isWhitelisted(method: unknown): method is string {
    return typeof method === 'string' && ENDPOINT_SET.has(method);
}

export function getEndpointCategories(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const e of ENDPOINTS) {
        (out[e.category] ??= []).push(e.method);
    }
    return out;
}
