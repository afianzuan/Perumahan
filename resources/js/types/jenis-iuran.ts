export interface JenisIuran {
    id: number;
    nama_iuran: string;
    deskripsi?: string;
    nominal_per_kk: number;
    periode: 'bulanan' | 'tahunan' | 'sekali';
    is_active: boolean;
    created_at: string;
    updated_at: string;
    status_label: string;
    status_color: string;
    nominal_formatted: string;
    periode_label: string;
}

export interface JenisIuranStats {
    total: number;
    active: number;
    inactive: number;
}

export interface JenisIuranFilters {
    search?: string;
    status?: string;
    periode?: string;
}

export interface JenisIuranFormData {
    nama_iuran: string;
    deskripsi?: string;
    nominal_per_kk: number;
    periode: string;
    is_active: boolean;
    [key: string]: string | number | boolean | undefined;
}
