export interface BackupLog {
    id: number
    filename: string
    path: string
    size: number
    type: string
    status: 'success' | 'failed' | 'in_progress'
    started_at: string
    completed_at: string | null
    error_message: string | null
    created_at: string
    updated_at: string
}

export interface BackupStats {
    total_backups: number
    successful_backups: number
    failed_backups: number
    total_size: number
    last_backup: string | null
}
