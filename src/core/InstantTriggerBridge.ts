import type { PublicAPI } from '../api/PublicAPI';
import type { StageState } from './Stage';

interface HostContextLike {
    eventSource?: {
        on?(event: string, listener: (...args: unknown[]) => void): void;
        off?(event: string, listener: (...args: unknown[]) => void): void;
    };
    event_types?: Record<string, string>;
    registerSlashCommand?(name: string, callback: (args: Record<string, string>, value: string) => unknown, aliases?: string[], help?: string): void;
    SlashCommandParser?: {
        addCommandObject?(cmd: Record<string, unknown>): void;
    };
}

function parseAttributes(attrText: string): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const re = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s/>]+))/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(attrText)) !== null) {
        const key = m[1];
        const raw = m[2] ?? m[3] ?? m[4] ?? '';
        if (raw === 'true') out[key] = true;
        else if (raw === 'false') out[key] = false;
        else if (raw !== '' && !Number.isNaN(Number(raw))) out[key] = Number(raw);
        else out[key] = raw;
    }
    return out;
}

/**
 * 三路零适配即时触发桥：
 * 1. 全局 JS 快捷入口（window.STBgLoader 与 window.stBgLoader 同体）
 * 2. SillyTavern Slash 命令（/bg-stage, /bg-fx, /bg-audio）
 * 3. CustomEvent('st-bgloader:trigger') 与宿主消息渲染标签（<bg-fx .../>, <bg-stage .../>, <bg-audio .../>）
 */
export class InstantTriggerBridge {
    private customEventHandler: ((ev: Event) => void) | null = null;
    private messageRenderedHandler: ((...args: unknown[]) => void) | null = null;
    private slashRegistered = false;

    constructor(private readonly api: PublicAPI) {}

    public start(): void {
        // 1. 统一全局直调入口
        const win = window as unknown as Record<string, unknown>;
        win.STBgLoader = this.api;

        // 2. CustomEvent 即时触发监听
        if (!this.customEventHandler) {
            this.customEventHandler = (ev: Event) => {
                const detail = (ev as CustomEvent<Record<string, unknown>>).detail;
                if (!detail || typeof detail !== 'object') return;
                void this.dispatchPayload(detail);
            };
            window.addEventListener('st-bgloader:trigger', this.customEventHandler);
        }

        // 3. 宿主 Slash 命令与消息标签即时触发（无宿主时静默降级）
        const ctx = this.getHostContext();
        if (ctx) {
            this.registerSlashCommands(ctx);
            this.bindMessageEvents(ctx);
        }
    }

    public stop(): void {
        if (this.customEventHandler) {
            window.removeEventListener('st-bgloader:trigger', this.customEventHandler);
            this.customEventHandler = null;
        }
        const ctx = this.getHostContext();
        const eventName = ctx?.event_types?.CHARACTER_MESSAGE_RENDERED ?? 'character_message_rendered';
        if (ctx?.eventSource?.off && this.messageRenderedHandler) {
            ctx.eventSource.off(eventName, this.messageRenderedHandler);
            this.messageRenderedHandler = null;
        }
    }

    public async dispatchPayload(payload: Record<string, unknown>): Promise<void> {
        if (payload.stage && typeof payload.stage === 'object') {
            await this.api.applyStageState(payload.stage as Partial<StageState>);
            return;
        }
        if (typeof payload.fx === 'string' || (payload.fx && typeof payload.fx === 'object')) {
            await this.api.playEffect(
                payload.fx as string | Record<string, unknown>,
                typeof payload.params === 'object' && payload.params ? (payload.params as Record<string, unknown>) : undefined,
            );
            return;
        }
        if (typeof payload.scene === 'string') {
            this.api.applyScene(payload.scene);
            return;
        }
        if (typeof payload.background === 'string') {
            await this.api.setBackground(payload.background);
        }
        if (typeof payload.bgm === 'string') {
            await this.api.playBGM(payload.bgm);
        }
        if (typeof payload.ambient === 'string') {
            this.api.setAmbientSound(
                payload.ambient,
                typeof payload.volume === 'number' ? payload.volume : undefined,
            );
        }
    }

    public processMessageMarkup(text: string): void {
        if (!text || !text.includes('<bg-')) return;

        const fxRe = /<bg-fx\b([^>]*)\/?>/gi;
        let m: RegExpExecArray | null;
        while ((m = fxRe.exec(text)) !== null) {
            const attrs = parseAttributes(m[1] || '');
            const type = String(attrs.type ?? attrs.preset ?? attrs.id ?? 'off');
            void this.api.playEffect(type, attrs);
        }

        const audioRe = /<bg-audio\b([^>]*)\/?>/gi;
        while ((m = audioRe.exec(text)) !== null) {
            const attrs = parseAttributes(m[1] || '');
            if (typeof attrs.bgm === 'string') void this.api.playBGM(attrs.bgm);
            if (typeof attrs.ambient === 'string') {
                this.api.setAmbientSound(
                    attrs.ambient,
                    typeof attrs.volume === 'number' ? attrs.volume : undefined,
                );
            }
            if (typeof attrs.visualizer === 'string') {
                this.api.setVisualizer(attrs.visualizer);
            }
        }

        const stageRe = /<bg-stage\b([^>]*)\/?>/gi;
        while ((m = stageRe.exec(text)) !== null) {
            const attrs = parseAttributes(m[1] || '');
            if (typeof attrs.scene === 'string') this.api.applyScene(attrs.scene);
            if (typeof attrs.bg === 'string') void this.api.setBackground(attrs.bg);
            if (typeof attrs.preset === 'string') this.api.applyPreset(attrs.preset);
            if (typeof attrs.fx === 'string') void this.api.playEffect(attrs.fx, attrs);
        }
    }

    private getHostContext(): HostContextLike | null {
        const st = (window as unknown as { SillyTavern?: { getContext?: () => HostContextLike } }).SillyTavern;
        try {
            return st?.getContext?.() ?? null;
        } catch {
            return null;
        }
    }

    private registerSlashCommands(ctx: HostContextLike): void {
        if (this.slashRegistered) return;
        const register = ctx.registerSlashCommand;
        if (typeof register !== 'function') return;

        register('bg-fx', (args, value) => {
            const fxType = (value || args.type || 'off').trim();
            void this.api.playEffect(fxType, args);
            return '';
        }, [], '触发或调整背景特效（预设名或参数）');

        register('bg-audio', (args, value) => {
            const target = (value || '').trim();
            if (args.ambient) {
                this.api.setAmbientSound(args.ambient, args.volume ? Number(args.volume) : undefined);
            } else if (target) {
                void this.api.playBGM(target);
            }
            return '';
        }, [], '控制背景音乐或环境音');

        register('bg-stage', (args, value) => {
            const raw = (value || '').trim();
            if (raw.startsWith('{')) {
                try {
                    const parsed = JSON.parse(raw) as Partial<StageState>;
                    void this.api.applyStageState(parsed);
                    return '';
                } catch {
                    // fall through to scene/bg
                }
            }
            if (args.scene || raw) {
                if (!this.api.applyScene(args.scene || raw) && raw) {
                    void this.api.setBackground(raw);
                }
            }
            return '';
        }, [], '应用舞台状态、场景或背景媒体');

        this.slashRegistered = true;
    }

    private bindMessageEvents(ctx: HostContextLike): void {
        if (!ctx.eventSource?.on || this.messageRenderedHandler) return;
        const eventName = ctx.event_types?.CHARACTER_MESSAGE_RENDERED ?? 'character_message_rendered';
        this.messageRenderedHandler = (mesId: unknown) => {
            const node = typeof mesId === 'number' || typeof mesId === 'string'
                ? document.querySelector(`.mes[mesid="${mesId}"] .mes_text`)
                : null;
            const raw = node?.innerHTML || node?.textContent || '';
            if (raw) this.processMessageMarkup(raw);
        };
        ctx.eventSource.on(eventName, this.messageRenderedHandler);
    }
}
