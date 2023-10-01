import * as React from "react"
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { DataTableToolbar, commonFilters } from '@/components/ui/data-table-toolbar';
import { ColumnDef, Row } from '@tanstack/react-table';
import { Eye, Edit, Trash2, Power, FileText } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import type { KategoriSuratPageProps, KategoriSurat } from '@/types/kategori-surat';
import { BreadcrumbItem } from '@/types';
import { MoreHorizontal } from 'lucide-react';

// Helper function to parse values that might be arrays
const parseValue = (value: unknown): unknown => {
    if (Array.isArray(value) && value.length > 0) {
        return value[0];
    }
    return value;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Administrasi", href: "" },
    { title: "Kategori Surat", href: route("admin.kategori-surat.index") },
]

export default function Index({
    kategoriSurat,
    stats,
    filters,
    sortBy,
    sortOrder,
}: KategoriSuratPageProps) {
    // Remap data ke format DataTable yang konsisten dengan parseValue untuk menangani array
    const paginationMeta = React.useMemo(() => ({
        current_page: Number(parseValue(kategoriSurat?.meta?.current_page)) || 1,
        total: Number(parseValue(kategoriSurat?.meta?.total)) || 0,
        per_page: Number(parseValue(kategoriSurat?.meta?.per_page)) || 10,
        last_page: Number(parseValue(kategoriSurat?.meta?.last_page)) || 1,
        from: Number(parseValue(kategoriSurat?.meta?.from)) || 0,
        to: Number(parseValue(kategoriSurat?.meta?.to)) || 0,
        prev_page_url: String(parseValue(kategoriSurat?.links?.prev) || '') || null,
        next_page_url: String(parseValue(kategoriSurat?.links?.next) || '') || null
    }), [kategoriSurat?.meta, kategoriSurat?.links]);

    const getStatusBadge = (kategori: KategoriSurat) => (
        <Badge variant={kategori.is_active ? 'default' : 'secondary'}>
            {kategori.status_label}
        </Badge>
    );

    const handleSearch = (value: string) => {
        router.get(route('admin.kategori-surat.index'), {
            ...filters,
            search: value
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleFilterChange = (key: string) => (value: string) => {
        router.get(route('admin.kategori-surat.index'), {
            ...filters,
            [key]: value || undefined
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSortChange = (sortBy: string, sortOrder: string) => {
        router.get(route('admin.kategori-surat.index'), {
            ...filters,
            sort_by: sortBy,
            sort_order: sortOrder
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handlePageChange = (page: number) => {
        const validPage = Math.max(1, Math.min(Number(page) || 1, paginationMeta.last_page));

        router.get(route('admin.kategori-surat.index'), {
            ...filters,
            page: validPage
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handlePerPageChange = (perPage: number) => {
        router.get(route('admin.kategori-surat.index'), {
            ...filters,
            per_page: perPage,
            page: 1
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleDelete = (id: number) => {
        router.delete(route('admin.kategori-surat.destroy', id), {
            onSuccess: () => {
                toast.success('Kategori surat berhasil dihapus');
            },
            onError: () => {
                toast.error('Gagal menghapus kategori surat');
            },
        });
    };

    const handleToggleStatus = (kategori: KategoriSurat) => {
        router.patch(route('admin.kategori-surat.toggle-status', kategori.id), {}, {
            onSuccess: () => {
                const statusText = kategori.is_active ? 'dinonaktifkan' : 'diaktifkan';
                toast.success(`Kategori surat berhasil ${statusText}`);
            },
            onError: () => {
                toast.error('Gagal mengubah status kategori surat');
            },
        });
    };

    const columns: ColumnDef<KategoriSurat>[] = [
        {
            accessorKey: "nama_kategori",
            header: "Nama Kategori",
            cell: ({ row }: { row: Row<KategoriSurat> }) => (
                <div className="font-medium">
                    {row.getValue("nama_kategori")}
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "deskripsi",
            header: "Deskripsi",
            cell: ({ row }: { row: Row<KategoriSurat> }) => (
                <div className="max-w-[200px] truncate text-sm">
                    {row.getValue("deskripsi") || "-"}
                </div>
            ),
            enableSorting: false,
        },
        {
            accessorKey: "is_active",
            header: "Status",
            cell: ({ row }: { row: Row<KategoriSurat> }) => getStatusBadge(row.original),
            enableSorting: true,
        },
        {
            accessorKey: "pengaduan_count",
            header: "Pengaduan",
            cell: ({ row }: { row: Row<KategoriSurat> }) => (
                <div className="text-center">
                    <Badge variant="outline">
                        {row.getValue("pengaduan_count")}
                    </Badge>
                </div>
            ),
            enableSorting: false,
        },
        {
            accessorKey: "created_at_formatted",
            header: "Dibuat",
            cell: ({ row }: { row: Row<KategoriSurat> }) => (
                <div className="text-sm">
                    {row.getValue("created_at_formatted")}
                </div>
            ),
            enableSorting: true,
        },
        {
            id: "actions",
            enableHiding: false,
            enableSorting: false,
            header: "Aksi",
            cell: ({ row }: { row: Row<KategoriSurat> }) => {
                const kategori = row.original;

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={route("admin.kategori-surat.show", kategori.id)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={route("admin.kategori-surat.edit", kategori.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleToggleStatus(kategori)}
                            >
                                <Power className="mr-2 h-4 w-4" />
                                {kategori.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Hapus
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Hapus Kategori Surat</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus kategori surat "{kategori.nama_kategori}"?
                                            Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(kategori.id)}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Hapus
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    const toolbarActions = [
        {
            key: "create",
            label: "Tambah Kategori",
            variant: "default" as const,
            onClick: () => router.visit(route('admin.kategori-surat.create')),
        },
    ];

    const toolbarFilters = [
        commonFilters.status(
            [
                { value: "active", label: "Aktif" },
                { value: "inactive", label: "Tidak Aktif" },
            ],
            filters.status,
            handleFilterChange("status")
        ),
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kategori Surat" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Kategori Surat</h1>
                        <p className="text-muted-foreground">
                            Kelola kategori surat untuk sistem administrasi
                        </p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Kategori</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Aktif</CardTitle>
                            <div className="h-4 w-4 rounded-full bg-green-500"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.active}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tidak Aktif</CardTitle>
                            <div className="h-4 w-4 rounded-full bg-gray-500"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.inactive}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Dengan Pengaduan</CardTitle>
                            <div className="h-4 w-4 rounded-full bg-blue-500"></div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.with_pengaduan}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Data Kategori Surat</CardTitle>
                        <CardDescription>
                            Daftar semua kategori surat yang tersedia di sistem
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Toolbar */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex-1 w-full sm:w-auto">
                                    <DataTableToolbar
                                        filters={toolbarFilters}
                                        actions={toolbarActions}
                                        className="py-2"
                                    />
                                </div>
                            </div>
                        </div>

                        <DataTable
                            columns={columns}
                            data={kategoriSurat.data}
                            searchValue={filters.search || ""}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari nama kategori atau deskripsi..."
                            pagination={paginationMeta}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSortChange={handleSortChange}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                            isServerSide={true}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
