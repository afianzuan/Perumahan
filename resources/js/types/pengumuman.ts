export interface Pengumuman {
    id: number;
    judul: string;
    konten: string;
    tipe_pengumuman: 'informasi' | 'urgent' | 'kegiatan' | 'keuangan' | 'umum' | 'rapat' | 'keamanan';
    target_audience: 'semua' | 'kepala_keluarga' | 'admin';
    is_published: boolean;
    publish_date: string | null;
    expire_date: string | null;
    foto_kegiatan: string | null;
    send_telegram: boolean;
    telegram_sent_at: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;

    // Relationships
    user?: {
        id: number;
        name: string;
        email: string;
    };

    // Accessors
    is_aktif: boolean;
    tipe_pengumuman_label: string;
    target_audience_label: string;
    status_label: string;
}

export interface PengumumanFormData {
    judul: string;
    konten: string;
    tipe_pengumuman: 'informasi' | 'urgent' | 'kegiatan' | 'keuangan' | 'umum' | 'rapat' | 'keamanan';
    target_audience: 'semua' | 'kepala_keluarga' | 'admin';
    is_published: boolean;
    publish_date: string | null;
    expire_date: string | null;
    foto_kegiatan?: File | null;
    send_telegram: boolean;
}

export interface PengumumanStats {
    total: number;
    aktif: number;
    draft: number;
    terjadwal: number;
    kadaluarsa: number;
}

export interface PengumumanFilters {
    search?: string;
    tipe?: string;
    status?: string;
    target_audience?: string;
}
