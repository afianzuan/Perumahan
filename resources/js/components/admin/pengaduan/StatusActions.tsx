import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { router } from '@inertiajs/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle,
    MoreHorizontal,
    Shield,
    Settings
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface StatusActionsProps {
    pengaduan: Pengaduan;
    variant?: 'button' | 'dropdown' | 'badge';
    size?: 'sm' | 'default' | 'lg';
    className?: string;
    onAction?: (action: string, pengaduanId: number) => void;
}

export default function StatusActions({
    pengaduan,
    variant = 'dropdown',
    size = 'sm',
    className = '',
    onAction
}: StatusActionsProps) {
    const status = pengaduan.status_penyelesaian;

    const handleVerify = () => {
        if (onAction) {
            onAction('verify', pengaduan.id);
        } else {
            if (confirm(`Apakah Anda yakin ingin memverifikasi pengaduan "${pengaduan.judul}"?`)) {
                router.post(route('admin.pengaduan.verify', pengaduan.id), {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        router.reload();
                    },
                    onError: (errors) => {
                        console.error('Verification failed:', errors);
                    }
                });
            }
        }
    };

    const handleReject = () => {
        if (onAction) {
            onAction('reject', pengaduan.id);
        } else {
            const reason = prompt(`Berikan alasan penolakan untuk pengaduan "${pengaduan.judul}":`, '');
            if (reason !== null && reason.trim() !== '') {
                router.post(route('admin.pengaduan.reject', pengaduan.id), {
                    reason: reason.trim()
                }, {
                    preserveScroll: true,
                    onSuccess: () => {
                        router.reload();
                    },
                    onError: (errors) => {
                        console.error('Rejection failed:', errors);
                    }
                });
            }
        }
    };

    const handleChangeStatus = (newStatus?: string) => {
        if (newStatus) {
            router.post(route('admin.pengaduan.change-status', pengaduan.id), {
                status: newStatus
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    router.reload();
                },
                onError: (errors) => {
                    console.error('Status change failed:', errors);
                }
            });
        } else {
            // This will trigger the modal in parent component
            if (onAction) {
                onAction('change-status', pengaduan.id);
            }
        }
    };

    const getStatusBadge = () => {
        const statusConfig = {
            diajukan: { variant: 'secondary', icon: Clock, text: 'Diajukan', color: 'text-yellow-600' },
            diproses: { variant: 'default', icon: AlertCircle, text: 'Diproses', color: 'text-blue-600' },
            dalam_tindak_lanjut: { variant: 'outline', icon: Settings, text: 'Dalam Tindak Lanjut', color: 'text-orange-600' },
            selesai: { variant: 'default', icon: CheckCircle, text: 'Selesai', color: 'text-green-600' },
            ditolak: { variant: 'destructive', icon: XCircle, text: 'Ditolak', color: 'text-red-600' },
        } as const;

        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.diajukan;
        const Icon = config.icon;

        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                {config.text}
            </Badge>
        );
    };

    if (variant === 'badge') {
        return getStatusBadge();
    }

    if (variant === 'button') {
        if (status === 'diajukan') {
            return (
                <div className={`flex gap-1 ${className}`}>
                    <Button
                        variant="outline"
                        size={size}
                        onClick={handleVerify}
                        className="text-green-600 hover:text-green-700"
                    >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verifikasi
                    </Button>
                    <Button
                        variant="outline"
                        size={size}
                        onClick={handleReject}
                        className="text-red-600 hover:text-red-700"
                    >
                        <XCircle className="h-3 w-3 mr-1" />
                        Tolak
                    </Button>
                </div>
            );
        }

        if (!['selesai', 'ditolak'].includes(status)) {
            return (
                <Button
                    variant="outline"
                    size={size}
                    onClick={() => handleChangeStatus()}
                    className={`text-blue-600 hover:text-blue-700 ${className}`}
                >
                    <Settings className="h-3 w-3 mr-1" />
                    Ubah Status
                </Button>
            );
        }

        return getStatusBadge();
    }

    // Default dropdown variant
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size={size} className={className}>
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Status Actions</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                {/* Current Status */}
                <DropdownMenuItem disabled>
                    <Shield className="h-4 w-4 mr-2" />
                    Status: {getStatusBadge()}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Status Actions */}
                {status === 'diajukan' && (
                    <>
                        <DropdownMenuItem onClick={handleVerify} className="text-green-600">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Verifikasi
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleReject} className="text-red-600">
                            <XCircle className="h-4 w-4 mr-2" />
                            Tolak
                        </DropdownMenuItem>
                    </>
                )}

                {status === 'diproses' && (
                    <>
                        <DropdownMenuItem onClick={() => handleChangeStatus('dalam_tindak_lanjut')}>
                            <Settings className="h-4 w-4 mr-2" />
                            Ke Tindak Lanjut
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleChangeStatus('selesai')} className="text-green-600">
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Selesaikan
                        </DropdownMenuItem>
                    </>
                )}

                {status === 'dalam_tindak_lanjut' && (
                    <DropdownMenuItem onClick={() => handleChangeStatus('selesai')} className="text-green-600">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Selesaikan
                    </DropdownMenuItem>
                )}

                {!['selesai', 'ditolak'].includes(status) && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleChangeStatus()}>
                            <Settings className="h-4 w-4 mr-2" />
                            Ubah Status...
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
