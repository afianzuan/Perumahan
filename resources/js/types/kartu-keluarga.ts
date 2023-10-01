export interface KartuKeluarga {
    id: number;
    no_kk: string;
    kepala_keluarga_nik: string;
    nama_kepala_keluarga?: string;
    nama_istri?: string;
    nama_anak?: string;
    alamat: string;
    rt: string;
    rw: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos?: string;
    no_rumah?: string;
    blok_rumah?: string;
    status_rumah?: 'milik_sendiri' | 'sewa' | 'kontrak' | 'menumpang' | 'lainnya';
    plat_kendaraan?: string[];
    status_kk: 'active' | 'moved' | 'inactive';
    status_label?: string; // Computed field
    tgl_pindah?: string;
    jumlah_anggota?: number; // Computed field
    created_at: string;
    updated_at: string;
    kepala_keluarga?: {
        nik: string;
        nama_lengkap: string;
        jenis_kelamin: 'L' | 'P';
        tempat_lahir: string;
        tanggal_lahir: string;
        agama: string;
        status_pernikahan: string;
        pekerjaan?: string;
        no_telp?: string;
        email?: string;
    };
    anggota_keluarga?: Array<{
        id: number;
        nik: string;
        nama_lengkap: string;
        jenis_kelamin: 'L' | 'P';
        tempat_lahir: string;
        tanggal_lahir: string;
        umur: number;
        agama: string;
        status_pernikahan: string;
        pekerjaan?: string;
        pendidikan?: string;
        status_dalam_keluarga: string;
        status_warga: string;
        no_telp?: string;
        email?: string;
    }>;
}

// Simple form interfaces for create/edit
export interface KartuKeluargaSimple {
    id: number;
    no_kk: string;
    kepala_keluarga: string;
    alamat: string;
    rt: string;
    rw: string;
    kode_pos: string;
    keterangan?: string;
    created_at: string;
    updated_at: string;
}

export interface KartuKeluargaFormData {
    no_kk: string;
    kepala_keluarga: string;
    alamat: string;
    rt: string;
    rw: string;
    kode_pos?: string;
    keterangan?: string;
}

export interface KartuKeluargaFilters {
    search?: string;
    status?: string;
    rt?: string;
    rw?: string;
    kelurahan?: string;
}

export interface KartuKeluargaStats {
    total: number;
    active: number;
    moved: number;
    inactive: number;
    total_anggota: number;
}

export interface WargaOption {
    nik: string;
    nama_lengkap: string;
    jenis_kelamin: 'L' | 'P';
    label: string;
}

export interface RtRwOption {
    rt: string;
    rw: string;
    rw_list?: string[];
}

// Simple Warga interface for show page
export interface Warga {
    id: number;
    nik: string;
    nama_lengkap: string;
    jenis_kelamin: 'L' | 'P';
    hubungan_keluarga?: string;
    status_warga: string;
    status_dalam_keluarga?: string;
}

// Legacy type for backward compatibility
export type KartuKeluargaLegacy = {
    no_kk: string;
    kepala_keluarga_nik: string;
    alamat: string;
    rt: string;
    rw: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
    no_rumah: string;
    status_kk: string;
    tgl_pindah: string | null;
    warga?: Warga[];
    kepalaKeluarga?: Warga | null;
};

// Centralized interface for KartuKeluarga options in forms
export interface KartuKeluargaOption {
    value: string;
    label: string;
    rt?: string;
    rw?: string;
    alamat?: string;
}
