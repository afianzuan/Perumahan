import { toast } from 'sonner';

// Toast utilities using Sonner (same as app.tsx)
export const showToast = {
    success: (message: string, description?: string) => {
        toast.success(message, {
            description,
        });
    },

    error: (message: string, description?: string) => {
        toast.error(message, {
            description,
        });
    },

    warning: (message: string, description?: string) => {
        toast.warning(message, {
            description,
        });
    },

    info: (message: string, description?: string) => {
        toast.info(message, {
            description,
        });
    },

    default: (message: string, description?: string) => {
        toast(message, {
            description,
        });
    },
};

// Contoh penggunaan:
// showToast.success('Berhasil!', 'Data telah disimpan');
// showToast.error('Gagal!', 'Terjadi kesalahan saat menyimpan data');
// showToast.warning('Peringatan!', 'Mohon periksa kembali data Anda');
// showToast.info('Informasi', 'Fitur ini akan segera hadir');
// showToast.default('Notifikasi', 'Pesan umum');
