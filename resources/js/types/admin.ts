export interface PaginatedData<T> {
    data: T[]
    links: Array<{
        url: string | null
        label: string
        active: boolean
    }>
    meta: {
        current_page: number
        total: number
        per_page: number
        last_page: number
        from: number
        to: number
        prev_page_url: string | null
        next_page_url: string | null
    }
}

// Laravel Pagination Structure (direct properties)
export interface LaravelPaginatedData<T> {
    data: T[]
    current_page: number
    first_page_url: string
    from: number | null
    last_page: number
    last_page_url: string
    links: Array<{
        url: string | null
        label: string
        active: boolean
    }>
    next_page_url: string | null
    path: string
    per_page: number
    prev_page_url: string | null
    to: number | null
    total: number
}

export interface WargaStats {
    total: number
    pending: number
    active: number
    moved: number
    deceased: number
    inactive: number
    rejected: number
    laki_laki: number
    perempuan: number
}

export interface WargaFilters {
    search?: string
    status?: string
    jenis_kelamin?: string
    rt?: string
    rw?: string
}

export interface RTRWOption {
    value: string
    label: string
    rt: string
    rw: string
}

export interface KegiatanFilters {
    search?: string
    kategori?: string
    status?: string
    sort_by?: string
    sort_order?: string
}
