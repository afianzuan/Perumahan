import type { Warga } from './warga';

export type User = {
    id: number;
    name: string;
    username?: string | null;
    email: string;
    email_verified_at?: string | null;
    password?: string;
    phone?: string | null;
    photo?: string | null;
    telegram_chat_id?: string | null;
    telegram_username?: string | null;
    role: 'admin' | 'warga';
    role_label?: string;
    is_active: boolean;
    status_label?: string;
    address?: string;
    last_login_at?: string | null;
    avatar?: string;
    warga?: Warga | null;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    created_formatted?: string;
    updated_formatted?: string;
    [key: string]: unknown;
};

export interface UserStats {
    total: number;
    admin: number;
    warga: number;
    active: number;
    inactive: number;
}

export interface UserFilters {
    search?: string;
    role?: string;
    status?: string;
    sort_by?: string;
    sort_order?: string;
}

export interface UserIndexProps {
    users: PaginatedData<User>;
    stats: UserStats;
    filters: UserFilters;
}

export interface UserFormData {
    name: string;
    email: string;
    phone: string;
    password: string;
    password_confirmation: string;
    role: string;
    address: string;
    is_active: boolean;
    [key: string]: unknown;
}

export interface UserEditProps {
    user: User;
}

export interface UserShowProps {
    user: User;
}

export interface PaginatedData<T> {
    data: T[];
    links: Array<{
        url?: string;
        label: string;
        active: boolean;
    }>;
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
}

export type AuthProps = {
    user: User;
};

export type SharedData = {
    auth: AuthProps;
};
