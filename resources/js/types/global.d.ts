import type { route as routeFn } from 'ziggy-js';

declare global {
    const route: typeof routeFn;
}

export interface AppConfigs {
    app_name?: string;
    app_subtitle?: string;
    alamat?: string;
    kelurahan?: string;
    kecamatan?: string;
    kabupaten?: string;
    provinsi?: string;
    kode_pos?: string;
    app_logo?: string;
    logo_url?: string;
    icon_logo_url?: string;
    favicon_url?: string;
    app_settings?: {
        name?: string;
        subtitle?: string;
        logo?: string;
        icon_logo?: string;
        favicon?: string;
        [key: string]: string | number | boolean | undefined;
    };
    organization_info?: {
        name?: string;
        address?: string;
        phone?: string;
        email?: string;
        [key: string]: string | number | boolean | undefined;
    };
    [key: string]: string | number | boolean | object | undefined;
}
