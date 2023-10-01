export interface Pengaduan {
    id: number;
    kode_pengaduan: string;
    user_id: number; // Fixed from warga_id to user_id (sesuai schema)
    kategori_surat_id: number;
    judul: string; // Fixed from judul_pengaduan
    deskripsi: string; // Fixed from deskripsi_pengaduan
    lokasi_pengaduan?: string;
    tanggal_kejadian?: string;
    nama_fasilitas?: string;
    file_pendukung?: string;
    file_surat_pdf?: string;
    pdf_path?: string;
    pdf_checksum?: string;
    pdf_generated_at?: string;
    digital_signature?: object; // Updated to object type (sesuai schema json)
    signed_at?: string;
    signed_by?: number;
    signature_checksum?: string;
    signature_metadata?: object; // Updated to object type (sesuai schema json)
    status_penyelesaian: 'diajukan' | 'diproses' | 'dalam_tindak_lanjut' | 'selesai' | 'ditolak';
    catatan_admin?: string;
    tgl_pengaduan: string;
    tgl_selesai?: string;
    prioritas: 'rendah' | 'sedang' | 'tinggi' | 'darurat';
    verified_at?: string; // Added fields sesuai schema
    verified_by?: number;
    rejected_at?: string;
    rejected_by?: number;
    created_at: string;
    updated_at: string;
    user?: {
        id: number;
        name: string;
        email: string;
        warga?: {
            id: number;
            nama_lengkap: string;
            nik: string;
            no_hp?: string;
            no_ktp?: string;
        };
    };
    warga?: {
        id: number;
        nama_lengkap: string;
        nik: string;
        no_hp?: string;
        no_ktp?: string;
    };
    kategori_surat?: {
        id: number;
        nama_kategori: string;
        deskripsi?: string;
    };
    status_label: string;
    prioritas_label: string;
    durasi_penanganan?: string;
}

export interface PengaduanStats {
    total: number;
    diajukan: number;
    diproses: number;
    selesai: number;
    ditolak: number;
}

export interface PengaduanFilters {
    search?: string;
    status?: string;
    kategori_surat_id?: string;
    prioritas?: string;
}

export interface PengaduanFormData {
    status_penyelesaian: string;
    prioritas: string;
    catatan_admin?: string;
    judul?: string;
    deskripsi?: string;
    lokasi_pengaduan?: string;
    tanggal_kejadian?: string;
    nama_fasilitas?: string;
    kategori_surat_id?: string;
    [key: string]: string | undefined;
}

export interface SignatureData {
    signature_type: 'digital' | 'upload';
    signature_file?: File;
    signature_position?: string;
}

// Component action handler types
export interface ComponentActionData {
    signature_file?: File;
    signature_type?: 'digital' | 'upload';
    signature_position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    status?: string;
    catatan_admin?: string;
}

export type ComponentActionHandler = (
    action: string,
    pengaduanId: number,
    additionalData?: ComponentActionData
) => void;
