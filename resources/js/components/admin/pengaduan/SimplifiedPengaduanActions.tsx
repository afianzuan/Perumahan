import React from 'react';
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
    ExternalLink,
    Trash2,
    Settings
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { Pengaduan } from '@/types/pengaduan';

interface SimplifiedPengaduanActionsProps {
    pengaduan: Pengaduan;
    onDelete: (id: number) => void;
    onChangeStatus?: (id: number) => void;
    isLoading?: boolean;
}

export default function SimplifiedPengaduanActions({
    pengaduan,
    onDelete,
    onChangeStatus,
    isLoading = false
}: SimplifiedPengaduanActionsProps) {
    const handleDelete = () => onDelete(pengaduan.id);
    const handleChangeStatus = () => onChangeStatus?.(pengaduan.id);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    disabled={isLoading}
                >
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Open menu</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {/* View Details */}
                <DropdownMenuItem asChild>
                    <Link
                        href={route('admin.pengaduan.show', pengaduan.id)}
                        className="flex items-center w-full"
                    >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Lihat Detail
                    </Link>
                </DropdownMenuItem>

                {/* Edit */}
                <DropdownMenuItem asChild>
                    <Link
                        href={route('admin.pengaduan.edit', pengaduan.id)}
                        className="flex items-center w-full"
                    >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Edit Pengaduan
                    </Link>
                </DropdownMenuItem>

                {/* Change Status */}
                {onChangeStatus && (
                    <DropdownMenuItem
                        onClick={handleChangeStatus}
                        className="flex items-center w-full"
                        disabled={isLoading}
                    >
                        <Settings className="mr-2 h-4 w-4" />
                        Ubah Status
                    </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />

                {/* Delete */}
                <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-red-600 focus:text-red-600 focus:bg-red-50"
                    disabled={isLoading}
                >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Hapus
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
