export interface KategoriSurat {
    id: number;
    nama_kategori: string;
    deskripsi?: string;
    template_surat?: string;
    is_active: boolean;
    pengaduan_count: number;
    created_at: string;
    updated_at: string;
    created_at_formatted: string;
    updated_at_formatted: string;
    status_label: string;
    status_color: string;

    // Template fields
    template_fields?: Record<string, unknown>;
    template_header?: string;
    template_body?: string;
    template_footer?: string;
    use_official_letterhead?: boolean;
    template_type?: string;
    template_variables?: Record<string, string>;
    paper_size?: string;
    orientation?: string;

    // Virtual attributes
    official_letterhead?: string;
    default_template?: string;
    available_template_variables?: Record<string, string>;
    default_template_structure?: {
        header: string;
        body: string;
        footer: string;
    };
}

export interface KategoriSuratFormData {
    nama_kategori: string;
    deskripsi: string;
    template_surat: string;
    is_active: boolean;

    // Template fields
    template_fields?: Record<string, unknown>;
    template_header?: string;
    template_body?: string;
    template_footer?: string;
    use_official_letterhead?: boolean;
    template_type?: string;
    template_variables?: Record<string, string>;
    paper_size?: string;
    orientation?: string;

    // Index signature for Inertia Form compatibility
    [key: string]: unknown;
}

export interface KategoriSuratFilters {
    search?: string;
    status?: 'active' | 'inactive' | 'all';
}

export interface KategoriSuratStatistics {
    total: number;
    active: number;
    inactive: number;
    with_pengaduan: number;
}

export interface KategoriSuratCollection {
    data: KategoriSurat[];
    meta: {
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
        from: number;
        to: number;
        has_next_page: boolean;
        has_prev_page: boolean;
    };
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

export interface KategoriSuratPageProps {
    kategoriSurat: KategoriSuratCollection;
    stats: KategoriSuratStatistics;
    filters: KategoriSuratFilters;
    sortBy: string;
    sortOrder: string;
}

export interface KategoriSuratDetailPageProps {
    kategoriSurat: KategoriSurat;
}

export interface KategoriSuratEditPageProps {
    kategoriSurat: KategoriSurat;
}
