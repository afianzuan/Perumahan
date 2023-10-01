import { PembayaranIuran } from './pembayaran-iuran'
import { PaginatedData } from './admin'

export interface PembayaranIuranStats {
    total_pembayaran: number
    pending_validasi: number
    diterima: number
    ditolak: number
    total_nominal_diterima: number
    total_nominal_pending: number
}

export interface PembayaranIuranFilters {
    search?: string
    jenis_iuran_id?: string
    status_validasi?: string
    bulan?: string
    tahun?: string
    metode_pembayaran?: string
    tanggal_dari?: string
    tanggal_sampai?: string
}

export interface PembayaranIuranIndexProps {
    pembayaran_iuran: PaginatedData<PembayaranIuran>
    stats: PembayaranIuranStats
    filters: PembayaranIuranFilters
    jenis_iuran_options: Array<{ value: string; label: string }>
    sortBy: string
    sortOrder: string
}
