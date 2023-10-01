import React from 'react';
import { Badge } from '@/components/ui/badge';
import {
    Clock,
    Play,
    Settings,
    CheckCircle,
    XCircle,
    AlertCircle
} from 'lucide-react';

interface StatusBadgeProps {
    status: string;
    className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'diajukan':
                return {
                    label: 'Diajukan',
                    variant: 'secondary' as const,
                    icon: AlertCircle,
                    className: 'bg-blue-100 text-blue-800 border-blue-200'
                };
            case 'diproses':
                return {
                    label: 'Diproses',
                    variant: 'secondary' as const,
                    icon: Play,
                    className: 'bg-yellow-100 text-yellow-800 border-yellow-200'
                };
            case 'dalam_tindak_lanjut':
                return {
                    label: 'Dalam Tindak Lanjut',
                    variant: 'secondary' as const,
                    icon: Settings,
                    className: 'bg-orange-100 text-orange-800 border-orange-200'
                };
            case 'selesai':
                return {
                    label: 'Selesai',
                    variant: 'secondary' as const,
                    icon: CheckCircle,
                    className: 'bg-green-100 text-green-800 border-green-200'
                };
            case 'ditolak':
                return {
                    label: 'Ditolak',
                    variant: 'secondary' as const,
                    icon: XCircle,
                    className: 'bg-red-100 text-red-800 border-red-200'
                };
            default:
                return {
                    label: 'Tidak Diketahui',
                    variant: 'secondary' as const,
                    icon: Clock,
                    className: 'bg-gray-100 text-gray-800 border-gray-200'
                };
        }
    };

    const config = getStatusConfig(status);
    const Icon = config.icon;

    return (
        <Badge
            variant={config.variant}
            className={`${config.className} ${className} flex items-center gap-1`}
        >
            <Icon className="h-3 w-3" />
            {config.label}
        </Badge>
    );
}

// Helper function untuk mendapatkan hierarchy status
export const getStatusHierarchy = (status: string): number => {
    const hierarchy = {
        'diajukan': 1,
        'diproses': 2,
        'dalam_tindak_lanjut': 3,
        'selesai': 4,
        'ditolak': 0 // Status terminal, bisa dari status manapun
    };
    return hierarchy[status as keyof typeof hierarchy] || 0;
};

// Helper function untuk mendapatkan status yang bisa diubah
export const getAvailableNextStatuses = (currentStatus: string): Array<{ value: string, label: string }> => {
    const currentHierarchy = getStatusHierarchy(currentStatus);

    const allStatuses = [
        { value: 'diproses', label: 'Diproses', hierarchy: 2 },
        { value: 'dalam_tindak_lanjut', label: 'Dalam Tindak Lanjut', hierarchy: 3 },
        { value: 'selesai', label: 'Selesai', hierarchy: 4 },
        { value: 'ditolak', label: 'Ditolak', hierarchy: 0 }
    ];

    // Filter status yang bisa diakses berdasarkan hierarchy
    return allStatuses.filter(statusObj => {
        // Jika current status adalah ditolak, tidak bisa ubah ke status lain
        if (currentStatus === 'ditolak') return false;

        // Jika current status adalah selesai, hanya bisa ke ditolak
        if (currentStatus === 'selesai') return statusObj.value === 'ditolak';

        // Status ditolak selalu tersedia (kecuali jika sudah ditolak)
        if (statusObj.value === 'ditolak') return true;

        // Status lain hanya bisa maju ke depan atau ke status yang sama
        return statusObj.hierarchy >= currentHierarchy;
    });
};
