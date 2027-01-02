export interface LayerSpec {
    type: string;
    zIndex?: number;
    visible?: boolean;
    source?: string;
    filters?: Record<string, number | string>;
    transform?: Record<string, number | string>;
    params?: Record<string, unknown>;
}

export interface LayerProvider {
    id: string;
    label: string;
    mount?(layerId: string, spec: LayerSpec): Promise<void> | void;
    update?(layerId: string, patch: Partial<LayerSpec>): Promise<void> | void;
    unmount?(layerId: string): Promise<void> | void;
}

export class LayerRegistry {
    private providers = new Map<string, LayerProvider>();

    public register(provider: LayerProvider): void {
        this.providers.set(provider.id, provider);
    }

    public unregister(id: string): boolean {
        return this.providers.delete(id);
    }

    public get(id: string): LayerProvider | undefined {
        return this.providers.get(id);
    }

    public has(id: string): boolean {
        return this.providers.has(id);
    }

    public list(): string[] {
        return Array.from(this.providers.keys());
    }

    public listProviders(): LayerProvider[] {
        return Array.from(this.providers.values());
    }
}
