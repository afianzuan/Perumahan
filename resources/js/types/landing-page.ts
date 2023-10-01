// Landing Page Content Types
export interface LandingPageContent {
    id: number;
    key: string;
    type: 'text' | 'number' | 'json' | 'image' | 'boolean';
    value: string | number | boolean | object | null;
    description?: string;
    is_active: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
}

export interface LandingPageContentFormData {
    key: string;
    type: 'text' | 'number' | 'json' | 'image' | 'boolean';
    value: string;
    description: string;
    sort_order: number;
    is_active: boolean;
    [key: string]: string | number | boolean; // Add index signature for Inertia form compatibility
}

// Pagination Types
export interface PaginationLink {
    url?: string;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    path: string;
    per_page: number;
    to: number;
    total: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    links: PaginationLink[];
    meta: PaginationMeta;
}

// Landing Page Data Types
export interface LandingData {
    hero: {
        title: string;
        subtitle: string;
        cta_text: string;
    };
    statistics: Array<{
        label: string;
        value: number;
    }>;
    about: {
        title: string;
        description: string;
    };
    vision_mission: {
        visi: string;
        misi: string;
    };
    features: Array<{
        title: string;
        description: string;
        icon: string;
    }>;
    services: {
        admin: string[];
        warga: string[];
    };
    contact: {
        title: string;
        description: string;
        info: Array<{
            type: string;
            label: string;
            value: string;
            icon: string;
        }>;
    };
}
