export interface ImportPreviewData {
    row_number: number
    data: {
        nik: string
        nama_lengkap: string
        jenis_kelamin: string
        tempat_lahir: string
        tanggal_lahir: string
        agama: string
        status_pernikahan: string
        pekerjaan: string
        pendidikan: string
        status_dalam_keluarga: string
        status_warga: string
        no_kk: string
        no_telp: string
        email: string
        nama_kepala_keluarga: string
        nama_istri: string
        nama_anak: string
        alamat_lengkap: string
        rt: string
        rw: string
        kelurahan: string
        kecamatan: string
        kota: string
        provinsi: string
        kode_pos: string
        no_rumah: string
        blok_rumah: string
        status_rumah: string
        status_kk: string
        plat_kendaraan: string
    }
    errors: string[]
    warnings: string[]
    status: 'valid' | 'warning' | 'error'
}

export interface ImportPreviewResponse {
    success: boolean
    preview: ImportPreviewData[]
    summary: {
        total_rows: number
        empty_rows_skipped?: number
        valid_rows: number
        error_rows: number
        warning_rows: number
    }
    headers?: string[]
    header_mapping?: Record<string, string>
    errors?: string[]
    warnings?: string[]
    config?: {
        delimiter: string
        encoding: string
        has_header: boolean
        date_format: string
    }
    fileInfo?: {
        name: string
        size: number
        type: string
        lastModified: number
    }
}

export interface ImportFormProps {
    onImportSuccess?: () => void
    onStepChange?: (step: 'upload' | 'preview' | 'result') => void
    onPreviewUpdate?: (previewData: ImportPreviewResponse | null) => void
    onFileSelect?: (file: File | null) => void
    currentStep?: 'upload' | 'preview' | 'result'
    preview?: ImportPreviewResponse | null
    selectedFile?: File | null
}

export interface WargaImportPreviewProps {
    preview: ImportPreviewResponse | null
    selectedRows: number[]
    onSelectedRowsChange: (rows: number[]) => void
    onBackToUpload: () => void
    onImport: () => void
    isImporting?: boolean
}

export interface WargaImportResultProps {
    onReset: () => void
}
