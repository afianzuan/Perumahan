export interface SistemConfig {
    id: number;
    config_key: string;
    config_value: string;
    config_type: 'string' | 'integer' | 'boolean' | 'json' | 'text' | 'file' | 'image';
    deskripsi?: string;
    is_public: boolean;
    created_at: string;
    updated_at: string;

    // Computed attribute
    value?: string | number | boolean | object;
}

export interface SistemConfigStats {
    total_configs: number;
    public_configs: number;
    by_type: Array<{
        config_type: string;
        count: number;
    }>;
    recent_changes: number;
}

export interface SistemConfigFilters {
    search?: string;
    config_type?: string;
    is_public?: string;
}

export interface ConfigGroup {
    [category: string]: SistemConfig[];
}
