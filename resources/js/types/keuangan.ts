export interface Keuangan {
    id: number;
    kode_transaksi: string;
    tipe_transaksi: 'pemasukan' | 'pengeluaran';
    jenis_iuran_id?: number;
    deskripsi: string;
    nominal: number;
    tanggal: string;
    bukti_transaksi?: string;
    sumber_dana?: string;
    pembayaran_iuran_id?: number;
    created_by: number;
    created_at: string;
    updated_at: string;
    jenisIuran?: JenisIuran;
}

export interface JenisIuran {
    id: number;
    nama_iuran: string;
    nominal_per_kk: number;
    deskripsi?: string;
    created_at: string;
    updated_at: string;
}

export interface KeuanganFilters {
    tipe_transaksi?: string;
}

export interface PaginatedKeuangan {
    data: Keuangan[];
    links: Record<string, string>;
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface KeuanganFormData {
    tipe_transaksi: 'pemasukan' | 'pengeluaran';
    kategori_id: string | number;
    deskripsi: string;
    nominal: string | number;
    tanggal: string;
    bukti_transaksi?: File;
    sumber_dana?: string;
}
