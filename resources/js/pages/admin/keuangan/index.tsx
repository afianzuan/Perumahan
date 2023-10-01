import React, { useState, useCallback } from 'react';
import { router } from '@inertiajs/react';
import { Link, Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DateRangePicker, DateRange } from '@/components/ui/date-range-picker';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import {
    Plus,
    Trash2,
    Edit,
    Eye,
    Filter,
    TrendingUp,
    TrendingDown,
    DollarSign,
    MoreHorizontal
} from 'lucide-react';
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
} from '@/components/ui/alert-dialog';

interface Keuangan {
    id: number;
    kode_transaksi: string;
    tipe_transaksi: 'pemasukan' | 'pengeluaran';
    nominal: number;
    tanggal: string;
    deskripsi: string;
    jenis_iuran?: {
        id: number;
        nama: string;
        nama_iuran: string;
    };
    user?: {
        name: string;
    };
    pembayaran_iuran?: {
        kode_pembayaran: string;
        user: {
            name: string;
        };
    };
    created_at: string;
}

interface Stats {
    total_pemasukan: number;
    total_pengeluaran: number;
    saldo_bersih: number;
    formatted_total_pemasukan: string;
    formatted_total_pengeluaran: string;
    formatted_saldo_bersih: string;
}

interface Props {
    keuangans: {
        data: Keuangan[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    stats: Stats;
    jenisIurans: Record<number, string>;
    filters: {
        tipe_transaksi?: string;
        jenis_iuran_id?: string;
        search?: string;
        start_date?: string;
        end_date?: string;
    };
}

export default function KeuanganIndex({ keuangans, stats, jenisIurans, filters }: Props) {
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false);
    const [deleteItemId, setDeleteItemId] = useState<number | null>(null);

    // Filter states
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [tipeFilter, setTipeFilter] = useState(filters.tipe_transaksi || 'all');
    const [jenisIuranFilter, setJenisIuranFilter] = useState(filters.jenis_iuran_id || 'all');
    const [dateRange, setDateRange] = useState<DateRange>({
        from: filters.start_date ? new Date(filters.start_date) : undefined,
        to: filters.end_date ? new Date(filters.end_date) : undefined,
    });

    const handleFilter = () => {
        router.get('/admin/keuangan', {
            search: searchTerm || undefined,
            tipe_transaksi: tipeFilter !== 'all' ? tipeFilter : undefined,
            jenis_iuran_id: jenisIuranFilter !== 'all' ? jenisIuranFilter : undefined,
            start_date: dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
            end_date: dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
        }, {
            preserveState: true,
        });
    };

    const handleSearch = useCallback((value: string) => {
        setSearchTerm(value);
        router.get('/admin/keuangan', {
            search: value || undefined,
            tipe_transaksi: tipeFilter !== 'all' ? tipeFilter : undefined,
            jenis_iuran_id: jenisIuranFilter !== 'all' ? jenisIuranFilter : undefined,
            start_date: dateRange.from ? format(dateRange.from, 'yyyy-MM-dd') : undefined,
            end_date: dateRange.to ? format(dateRange.to, 'yyyy-MM-dd') : undefined,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [tipeFilter, jenisIuranFilter, dateRange]);


    const handleBulkDelete = () => {
        router.delete('/admin/keuangan/bulk-delete', {
            data: { ids: selectedItems },
            onSuccess: () => {
                setSelectedItems([]);
                setShowBulkDeleteDialog(false);
            }
        });
    };

    const handleDelete = (id: number) => {
        router.delete(`/admin/keuangan/${id}`, {
            onSuccess: () => {
                setShowDeleteDialog(false);
                setDeleteItemId(null);
            }
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    // Helper function to parse values that might be arrays
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return Number(value[0]) || 0;
        }
        return Number(value) || 0;
    };

    // Pagination meta untuk DataTable
    const paginationMeta = React.useMemo(() => ({
        current_page: parseValue(keuangans?.current_page) || 1,
        total: parseValue(keuangans?.total) || 0,
        per_page: parseValue(keuangans?.per_page) || 10,
        last_page: parseValue(keuangans?.last_page) || 1,
        from: parseValue(keuangans?.from) || 0,
        to: parseValue(keuangans?.to) || 0,
        prev_page_url: keuangans?.prev_page_url || null,
        next_page_url: keuangans?.next_page_url || null
    }), [keuangans]);

    // Column definitions untuk DataTable
    const columns: ColumnDef<Keuangan>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "kode_transaksi",
            header: "Kode",
            cell: ({ row }) => (
                <div className="font-mono text-sm">
                    {row.getValue("kode_transaksi")}
                </div>
            )
        },
        {
            accessorKey: "tanggal",
            header: "Tanggal",
            cell: ({ row }) => (
                <div>
                    {formatDate(row.getValue("tanggal"))}
                </div>
            )
        },
        {
            accessorKey: "tipe_transaksi",
            header: "Tipe",
            cell: ({ row }) => {
                const tipe = row.getValue("tipe_transaksi") as string;
                return (
                    <Badge
                        className={
                            tipe === 'pemasukan'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                        }
                    >
                        {tipe === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}
                    </Badge>
                );
            }
        },
        {
            accessorKey: "jenis_iuran",
            header: "Kategori",
            cell: ({ row }) => (
                <div>
                    {row.original.jenis_iuran?.nama || row.original.jenis_iuran?.nama_iuran || '-'}
                </div>
            )
        },
        {
            accessorKey: "nominal",
            header: "Nominal",
            cell: ({ row }) => {
                const nominal = row.getValue("nominal") as number;
                const tipe = row.original.tipe_transaksi;
                return (
                    <div className={`font-semibold ${tipe === 'pemasukan' ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {formatCurrency(nominal)}
                    </div>
                );
            }
        },
        {
            accessorKey: "deskripsi",
            header: "Deskripsi",
            cell: ({ row }) => (
                <div className="max-w-[200px] truncate">
                    {row.getValue("deskripsi")}
                </div>
            )
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => {
                const keuangan = row.original;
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
                                <Link href={`/admin/keuangan/${keuangan.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/keuangan/${keuangan.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => {
                                    setDeleteItemId(keuangan.id);
                                    setShowDeleteDialog(true);
                                }}
                                className="text-red-600"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
            enableSorting: false,
            enableHiding: false,
        }
    ];

    return (
        <AppLayout>
            <Head title="Manajemen Keuangan" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Manajemen Keuangan</h1>
                        <p className="text-gray-600">Kelola transaksi keuangan pemasukan dan pengeluaran</p>
                    </div>
                    <div className="flex gap-2">
                        {selectedItems.length > 0 && (
                            <Button
                                variant="destructive"
                                onClick={() => setShowBulkDeleteDialog(true)}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Hapus ({selectedItems.length})
                            </Button>
                        )}
                        <Link href="/admin/keuangan/create">
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Tambah Transaksi
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {stats.formatted_total_pemasukan}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
                            <TrendingDown className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {stats.formatted_total_pengeluaran}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Saldo Bersih</CardTitle>
                            <DollarSign className={`h-4 w-4 ${stats.saldo_bersih >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${stats.saldo_bersih >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {stats.formatted_saldo_bersih}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filter & Pencarian
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <Select value={tipeFilter} onValueChange={setTipeFilter}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Tipe Transaksi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Tipe</SelectItem>
                                            <SelectItem value="pemasukan">Pemasukan</SelectItem>
                                            <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Select value={jenisIuranFilter} onValueChange={setJenisIuranFilter}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Jenis Iuran" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Jenis Iuran</SelectItem>
                                            {Object.entries(jenisIurans).map(([id, name]) => (
                                                <SelectItem key={id} value={id}>
                                                    {name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <DateRangePicker range={dateRange} onRangeChange={setDateRange} />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={handleFilter}>
                                    Terapkan Filter
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchTerm('');
                                        setTipeFilter('all');
                                        setJenisIuranFilter('all');
                                        setDateRange({ from: undefined, to: undefined });
                                        router.get('/admin/keuangan');
                                    }}
                                >
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Data Transaksi</CardTitle>
                        <CardDescription>
                            Daftar semua transaksi keuangan yang tercatat
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={keuangans.data}
                            searchValue={searchTerm}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari transaksi..."
                            pagination={paginationMeta}
                            onPageChange={(page) => {
                                router.get('/admin/keuangan', {
                                    ...filters,
                                    page: page,
                                }, {
                                    preserveState: true,
                                });
                            }}
                            onPerPageChange={(perPage) => {
                                router.get('/admin/keuangan', {
                                    ...filters,
                                    per_page: perPage,
                                    page: 1,
                                }, {
                                    preserveState: true,
                                });
                            }}
                            isServerSide={true}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Alert Dialogs */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Transaksi</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => deleteItemId && handleDelete(deleteItemId)}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Bulk Delete Dialog */}
            <AlertDialog open={showBulkDeleteDialog} onOpenChange={setShowBulkDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Transaksi Terpilih</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus {selectedItems.length} transaksi yang dipilih?
                            Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleBulkDelete}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Hapus Semua
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
