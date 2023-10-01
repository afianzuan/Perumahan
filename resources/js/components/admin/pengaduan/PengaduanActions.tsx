import React, { useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    MoreHorizontal,
    ExternalLink
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { Pengaduan } from '@/types/pengaduan';

interface PengaduanActionsProps {
    pengaduan: Pengaduan;
    onVerify: (id: number) => void;
    onReject: (id: number) => void;
    onDelete: (id: number) => void;
    onChangeStatus: (id: number) => void;
    onAddSignature: (id: number) => void;
    onGeneratePdf: (id: number) => void;
    isLoading?: boolean;
}

export default function PengaduanActions({
    pengaduan,
    onVerify,
    onReject,
    onDelete,
    onChangeStatus,
    onAddSignature,
    onGeneratePdf,
    isLoading = false
}: PengaduanActionsProps) {
    // Memoize callback functions untuk optimasi memory
    const handleVerify = useCallback(() => onVerify(pengaduan.id), [onVerify, pengaduan.id]);
    const handleReject = useCallback(() => onReject(pengaduan.id), [onReject, pengaduan.id]);
    const handleDelete = useCallback(() => onDelete(pengaduan.id), [onDelete, pengaduan.id]);
    const handleChangeStatus = useCallback(() => onChangeStatus(pengaduan.id), [onChangeStatus, pengaduan.id]);
    const handleAddSignature = useCallback(() => onAddSignature(pengaduan.id), [onAddSignature, pengaduan.id]);
    const handleGeneratePdf = useCallback(() => onGeneratePdf(pengaduan.id), [onGeneratePdf, pengaduan.id]);

    // Memoize actions array untuk mencegah re-render yang tidak perlu
    const actions = useMemo(() => {
        const actionsList = [];
        const status = pengaduan.status_penyelesaian;

        // Always available actions
        actionsList.push(
            { key: 'view', label: 'Lihat Detail', href: route('admin.pengaduan.show', pengaduan.id) },
            { key: 'edit', label: 'Edit', href: route('admin.pengaduan.edit', pengaduan.id) }
        );

        // PDF actions
        if (pengaduan.pdf_path) {
            actionsList.push(
                { key: 'view-pdf', label: 'Lihat PDF', href: route('admin.pengaduan.view-pdf', pengaduan.id), external: true },
                { key: 'download-pdf', label: 'Download PDF', href: route('admin.pengaduan.download-pdf', pengaduan.id), color: 'text-green-600' },
                { key: 'regenerate-pdf', label: 'Generate Ulang PDF', action: handleGeneratePdf, color: 'text-orange-600' }
            );
        } else {
            actionsList.push(
                { key: 'generate-pdf', label: 'Generate PDF', action: handleGeneratePdf, color: 'text-blue-600' }
            );
        }

        // Status-specific actions
        if (status === 'diajukan') {
            actionsList.push(
                { key: 'verify', label: 'Verifikasi', action: handleVerify, color: 'text-green-600' },
                { key: 'reject', label: 'Tolak', action: handleReject, color: 'text-red-600' }
            );
        }

        // Change status (available for all except completed/rejected)
        if (!['selesai', 'ditolak'].includes(status)) {
            actionsList.push(
                { key: 'change-status', label: 'Ubah Status', action: handleChangeStatus, color: 'text-blue-600' }
            );
        }

        // Add signature (available for completed status)
        if (status === 'selesai') {
            actionsList.push(
                { key: 'add-signature', label: 'Tambah Tanda Tangan', action: handleAddSignature, color: 'text-indigo-600' }
            );
        }

        // Delete action (always last)
        actionsList.push(
            { key: 'delete', label: 'Hapus', action: handleDelete, color: 'text-red-600' }
        );

        return actionsList;
    }, [
        pengaduan.id,
        pengaduan.status_penyelesaian,
        pengaduan.pdf_path,
        handleVerify,
        handleReject,
        handleDelete,
        handleChangeStatus,
        handleAddSignature,
        handleGeneratePdf
    ]);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="h-8 w-8 p-0"
                    disabled={isLoading}
                >
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {actions.map((action, index) => {
                    const isFirstSeparator = index === 2; // After Edit
                    const isSecondSeparator = index === 4; // After Download PDF
                    const isBeforeDelete = action.key === 'delete';

                    return (
                        <React.Fragment key={action.key}>
                            {(isFirstSeparator || isSecondSeparator || isBeforeDelete) && (
                                <DropdownMenuSeparator />
                            )}

                            {action.href ? (
                                action.external ? (
                                    <DropdownMenuItem asChild>
                                        <a
                                            href={action.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center"
                                        >
                                            {action.label}
                                            <ExternalLink className="h-3 w-3 ml-auto" />
                                        </a>
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem asChild>
                                        <Link href={action.href} className="flex items-center">
                                            {action.label}
                                        </Link>
                                    </DropdownMenuItem>
                                )
                            ) : (
                                <DropdownMenuItem
                                    onClick={action.action}
                                    disabled={isLoading}
                                    className={action.color || ''}
                                >
                                    {action.label}
                                </DropdownMenuItem>
                            )}
                        </React.Fragment>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
