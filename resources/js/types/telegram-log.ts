export interface TelegramLog {
    id: number;
    user_id: number | null;
    chat_id: string;
    message_type: 'text' | 'photo' | 'document' | 'notification';
    message_content: string;
    telegram_message_id: string | null;
    status: 'sent' | 'failed' | 'delivered';
    error_message: string | null;
    pengumuman_id: number | null;
    created_at: string;
    updated_at: string;

    // Relationships
    user?: {
        id: number;
        name: string;
        email: string;
    };
    pengumuman?: {
        id: number;
        judul: string;
        tipe_pengumuman: string;
    };

    // Accessors
    message_type_label: string;
    status_label: string;
}

export interface TelegramLogStats {
    total: number;
    sent: number;
    failed: number;
    delivered: number;
}

export interface TelegramLogFilters {
    search?: string;
    message_type?: string;
    status?: string;
    pengumuman_id?: string;
}
