export interface Kegiatan {
    id: number;
    judul: string;
    deskripsi: string;
    kategori: string;
    kategori_label: string;
    tanggal_kegiatan: string;
    tanggal_formatted?: string;
    waktu_mulai?: string;
    waktu_selesai?: string;
    lokasi?: string;
    foto_kegiatan?: string;
    foto_galeri?: string[];
    status: string;
    status_label: string;
    status_color: string;
    is_published: boolean;
    max_peserta?: number;
    catatan?: string;
    is_upcoming: boolean;
    created_by: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

export interface KegiatanStats {
    total: number;
    terjadwal: number;
    berlangsung: number;
    selesai: number;
    upcoming: number;
}

export interface KegiatanFilters {
    search?: string;
    kategori?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
}

export interface KegiatanCollection {
    data: Kegiatan[];
    links: Array<{
        url?: string;
        label: string;
        active: boolean;
    }>;
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
}

export interface KegiatanDashboard {
    upcoming: Kegiatan[];
    recent: Kegiatan[];
}

export interface KegiatanIndexProps {
    kegiatan: KegiatanCollection;
    stats: KegiatanStats;
    filters: KegiatanFilters;
    sortBy: string;
    sortOrder: string;
}

export interface KegiatanFormData {
    judul: string;
    deskripsi: string;
    kategori: string;
    tanggal_kegiatan: string;
    waktu_mulai: string;
    waktu_selesai: string;
    lokasi: string;
    foto_kegiatan: File | null;
    status: string;
    is_published: boolean;
    max_peserta: string;
    catatan: string;
}

export interface KegiatanEditProps {
    kegiatan: Kegiatan;
}
