import type { User } from './user';
import type { KartuKeluarga } from './kartu-keluarga';

export type JenisKelamin = "L" | "P";
export type StatusWarga = "pending" | "active" | "moved" | "deceased" | "inactive" | "rejected";

export interface WargaDisplay {
    id: number;
    nik: string;
    nama_lengkap: string;
    jenis_kelamin: JenisKelamin;
    tempat_lahir: string;
    tanggal_lahir: string;
    agama: string;
    status_pernikahan: string;
    pekerjaan?: string;
    pendidikan?: string;
    status_dalam_keluarga: string;
    status_warga: StatusWarga;
    no_kk?: string;
    no_telp?: string;
    email?: string;
    tgl_pindah?: string;
    tgl_meninggal?: string;
    umur?: number;
    verified_at?: string;
    verified_by?: number;
    verification_notes?: string;
    rejected_at?: string;
    rejected_by?: number;
    rejection_reason?: string;
    kartu_keluarga?: {
        rt: string;
        rw: string;
        alamat: string;
    };
    user?: {
        name: string;
        email: string;
    };
    verifier?: {
        name: string;
        email: string;
    };
    rejecter?: {
        name: string;
        email: string;
    };
}

export type Warga = {
    id: number;
    nik: string;
    no_kk: string | null;
    user_id: number;
    nama_lengkap: string;
    jenis_kelamin: JenisKelamin;
    tempat_lahir: string;
    tanggal_lahir: string;
    agama: string;
    status_pernikahan: string;
    pekerjaan: string;
    pendidikan: string;
    status_dalam_keluarga: string;
    status_warga: StatusWarga;
    tgl_pindah: string | null;
    tgl_meninggal: string | null;
    no_telp: string | null;
    email: string | null;
    foto_profil: string | null;
    verified_at: string | null;
    verified_by: number | null;
    verification_notes: string | null;
    rejected_at: string | null;
    rejected_by: number | null;
    rejection_reason: string | null;
    kartuKeluarga?: KartuKeluarga | null;
    user?: User | null;
};
