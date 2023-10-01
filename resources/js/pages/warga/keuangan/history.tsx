import React, { useState, useCallback } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { ArrowLeft, Receipt, Calendar, DollarSign, Filter, Eye, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import type { BreadcrumbItem, PageProps } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

interface JenisIuran {
    id: number;
    nama_iuran?: string;
    name?: string;
    nama?: string;
    nominal_per_kk?: number;
    nominal?: number;
}

interface PembayaranIuran {
    id: number;
    jenis_iuran_id: number;
    jenis_iuran: JenisIuran;
    bulan: number;
    tahun: number;
    nominal?: number;
    formatted_nominal?: string;
    tgl_pembayaran: string;
    status_validasi: 'outstanding' | 'pending' | 'diterima' | 'ditolak';
    metode_pembayaran?: string;
    bukti_pembayaran?: string;
    bukti_pembayaran_url?: string;
    catatan_validasi?: string;
    catatan_admin?: string;
    batas_pembayaran?: string;
    jatuh_tempo?: string;
    created_at: string;
    updated_at: string;
}

interface PaginatedHistory {
    data: PembayaranIuran[];
    current_page: number;
    total: number;
    per_page: number;
    last_page: number;
    from: number;
    to: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface Props extends PageProps {
    history: PaginatedHistory;
    stats: {
        total_paid: number;
        total_pending: number;
        total_amount: number;
    };
    filters?: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("warga.dashboard") },
    { title: "Status Pembayaran", href: route("warga.keuangan.index") },
    { title: "Riwayat Pembayaran", href: route("warga.keuangan.history") },
];

const getStatusBadge = (status: string, payment?: PembayaranIuran) => {
    switch (status) {
        case 'diterima':
            return (
                <Badge variant="outline" className="text-green-600 border-green-600">
                    ✅ Disetujui
                </Badge>
            );
        case 'ditolak':
            return (
                <div className="space-y-1">
                    <Badge variant="outline" className="text-red-600 border-red-600">
                        ❌ Ditolak
                    </Badge>
                    {payment?.catatan_validasi && (
                        <div className="text-xs text-red-600 max-w-32 truncate" title={payment.catatan_validasi}>
                            {payment.catatan_validasi}
                        </div>
                    )}
                </div>
            );
        case 'pending':
            return (
                <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                    ⏳ Menunggu Validasi
                </Badge>
            );
        case 'outstanding':
            return (
                <Badge variant="outline" className="text-gray-600 border-gray-600">
                    📋 Belum Bayar
                </Badge>
            );
        default:
            return (
                <Badge variant="outline" className="text-gray-600 border-gray-600">
                    ❓ Status Tidak Diketahui
                </Badge>
            );
    }
};

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
};

export default function History() {
    const { history, stats, filters } = usePage<Props>().props;

    // Parse value function to handle array values
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return value.length > 0 ? Number(value[0]) || 0 : 0;
        }
        return Number(value) || 0;
    };

    // Filter states
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [yearFilter, setYearFilter] = useState<string>('all');

    // Handle search with debouncing
    const handleSearch = useCallback((search: string) => {
        router.get(route('warga.keuangan.history'),
            {
                search: search || undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                year: yearFilter !== 'all' ? yearFilter : undefined,
                page: search !== (filters?.search || '') ? 1 : undefined // Reset to page 1 when search changes
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    }, [filters?.search, statusFilter, yearFilter]);

    // Handle pagination
    const handlePageChange = (page: number) => {
        router.get(route('warga.keuangan.history'),
            {
                ...filters,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                year: yearFilter !== 'all' ? yearFilter : undefined,
                page
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handlePerPageChange = (perPage: number) => {
        router.get(route('warga.keuangan.history'),
            {
                ...filters,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                year: yearFilter !== 'all' ? yearFilter : undefined,
                per_page: perPage,
                page: 1
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    // Filter data based on selected filters (client-side for better UX with existing server data)
    const filteredData = history.data.filter(payment => {
        const statusMatch = statusFilter === 'all' || payment.status_validasi === statusFilter;
        const yearMatch = yearFilter === 'all' || payment.tahun.toString() === yearFilter;
        return statusMatch && yearMatch;
    });    // Get unique years for filter dropdown
    const availableYears = Array.from(new Set(history.data.map(payment => payment.tahun)))
        .sort((a, b) => b - a);

    // Clear all filters
    const clearFilters = () => {
        setStatusFilter('all');
        setYearFilter('all');
    }; const columns: ColumnDef<PembayaranIuran>[] = [
        {
            accessorKey: 'jenis_iuran.nama_iuran',
            header: 'Jenis Iuran',
            cell: ({ row }) => {
                const jenisIuran = row.original.jenis_iuran;
                return (
                    <div className="font-medium">
                        {jenisIuran?.nama_iuran || jenisIuran?.name || jenisIuran?.nama || 'Tidak ada kategori'}
                    </div>
                );
            },
        },
        {
            accessorKey: 'periode_label',
            header: 'Periode & Jatuh Tempo',
            cell: ({ row }) => {
                const bulan = row.original.bulan;
                const tahun = row.original.tahun;
                const jatuhTempo = row.original.batas_pembayaran || row.original.jatuh_tempo;
                const bulanNames = [
                    '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
                ];

                const periode = `${bulanNames[bulan]} ${tahun}`;
                const jatuhTempoFormatted = jatuhTempo ? new Date(jatuhTempo).toLocaleDateString('id-ID') : '';

                return (
                    <div className="space-y-1">
                        <div className="font-medium">{periode}</div>
                        {jatuhTempoFormatted && (
                            <div className="text-xs text-muted-foreground">
                                Jatuh tempo: {jatuhTempoFormatted}
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'nominal',
            header: 'Nominal',
            cell: ({ row }) => {
                const payment = row.original;
                // Gunakan formatted_nominal jika ada, jika tidak format manual
                if (payment.formatted_nominal) {
                    return payment.formatted_nominal;
                }
                const amount = parseFloat(row.getValue('nominal')) || 0;
                return new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                }).format(amount);
            },
        },
        {
            accessorKey: 'tgl_pembayaran',
            header: 'Tanggal Bayar',
            cell: ({ row }) => (
                <div>
                    {new Date(row.original.tgl_pembayaran).toLocaleDateString('id-ID')}
                </div>
            ),
        },
        {
            accessorKey: 'metode_pembayaran',
            header: 'Metode',
            cell: ({ row }) => (
                <div className="capitalize">
                    {row.original.metode_pembayaran}
                </div>
            ),
        },
        {
            accessorKey: 'status_validasi',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.getValue('status_validasi') as string;
                const payment = row.original;
                return getStatusBadge(status, payment);
            },
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => {
                const payment = row.original;

                const handleViewReceipt = () => {
                    if (!payment.bukti_pembayaran && !payment.bukti_pembayaran_url) {
                        alert('Bukti pembayaran tidak tersedia');
                        return;
                    }

                    const url = payment.bukti_pembayaran_url || `/storage/${payment.bukti_pembayaran}`;

                    // Check if file exists before opening
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';

                    // Add error handling for file not found
                    const img = new Image();
                    img.onload = () => {
                        window.open(url, '_blank');
                    };
                    img.onerror = () => {
                        alert('File bukti pembayaran tidak ditemukan atau telah dihapus');
                    };
                    img.src = url;
                };

                return (
                    <div className="flex items-center gap-2">
                        {/* Detail Modal Button */}
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    title="Lihat Detail Pembayaran"
                                >
                                    <Eye className="h-4 w-4 mr-1" />
                                    Detail
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Detail Pembayaran</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Jenis Iuran</label>
                                        <p className="font-medium">
                                            {payment.jenis_iuran?.nama_iuran || payment.jenis_iuran?.name || payment.jenis_iuran?.nama || 'Tidak ada kategori'}
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Periode</label>
                                            <p>
                                                {(() => {
                                                    const bulanNames = [
                                                        '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
                                                        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
                                                    ];
                                                    return `${bulanNames[payment.bulan]} ${payment.tahun}`;
                                                })()}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Nominal</label>
                                            <p className="font-semibold">
                                                {payment.formatted_nominal || formatCurrency(payment.nominal || 0)}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Tanggal Pembayaran</label>
                                        <p>{new Date(payment.tgl_pembayaran).toLocaleDateString('id-ID')}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Metode Pembayaran</label>
                                        <p className="capitalize">{payment.metode_pembayaran || 'Tidak diketahui'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Status</label>
                                        <div className="mt-1">
                                            {getStatusBadge(payment.status_validasi, payment)}
                                        </div>
                                    </div>
                                    {payment.catatan_validasi && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Catatan Admin</label>
                                            <p className="text-sm bg-gray-50 p-2 rounded">{payment.catatan_validasi}</p>
                                        </div>
                                    )}
                                    {(payment.batas_pembayaran || payment.jatuh_tempo) && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Jatuh Tempo</label>
                                            <p>{new Date(payment.batas_pembayaran || payment.jatuh_tempo!).toLocaleDateString('id-ID')}</p>
                                        </div>
                                    )}
                                    {(payment.bukti_pembayaran || payment.bukti_pembayaran_url) && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">Bukti Pembayaran</label>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="mt-1 w-full"
                                                onClick={handleViewReceipt}
                                            >
                                                <Receipt className="h-4 w-4 mr-2" />
                                                Lihat Bukti Pembayaran
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>

                        {/* Legacy Actions */}
                        {(payment.bukti_pembayaran || payment.bukti_pembayaran_url) ? (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleViewReceipt}
                                title="Lihat Bukti Pembayaran"
                            >
                                <Receipt className="h-4 w-4" />
                            </Button>
                        ) : (
                            <span className="text-xs text-muted-foreground italic">
                                Tidak ada bukti
                            </span>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Riwayat Pembayaran" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Riwayat Pembayaran</h1>
                        <p className="text-muted-foreground">
                            Lihat semua riwayat pembayaran iuran Anda
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" asChild>
                            <Link href={route('warga.keuangan.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pembayaran</CardTitle>
                            <Receipt className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_paid}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran yang telah disetujui
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu Validasi</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_pending}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran menunggu konfirmasi
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Nominal</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(stats.total_amount)}</div>
                            <p className="text-xs text-muted-foreground">
                                Total yang telah dibayar
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* History Table */}
                <Card>
                    <CardHeader>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <CardTitle>Riwayat Pembayaran</CardTitle>

                            {/* Filters */}
                            <div className="flex flex-wrap items-center gap-2">
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Filter Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="diterima">✅ Disetujui</SelectItem>
                                        <SelectItem value="pending">⏳ Menunggu Validasi</SelectItem>
                                        <SelectItem value="ditolak">❌ Ditolak</SelectItem>
                                        <SelectItem value="outstanding">📋 Belum Bayar</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={yearFilter} onValueChange={setYearFilter}>
                                    <SelectTrigger className="w-[120px]">
                                        <SelectValue placeholder="Tahun" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tahun</SelectItem>
                                        {availableYears.map(year => (
                                            <SelectItem key={year} value={year.toString()}>
                                                {year}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {(statusFilter !== 'all' || yearFilter !== 'all') && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={clearFilters}
                                        className="h-9"
                                    >
                                        <X className="h-4 w-4 mr-1" />
                                        Reset
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Filter Summary */}
                        {(statusFilter !== 'all' || yearFilter !== 'all') && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Filter className="h-4 w-4" />
                                <span>
                                    Menampilkan {filteredData.length} dari {history.data.length} pembayaran
                                    {statusFilter !== 'all' && ` • Status: ${statusFilter}`}
                                    {yearFilter !== 'all' && ` • Tahun: ${yearFilter}`}
                                </span>
                            </div>
                        )}
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={filteredData}
                            pagination={{
                                current_page: parseValue(history.current_page),
                                total: parseValue(history.total),
                                per_page: parseValue(history.per_page),
                                last_page: parseValue(history.last_page),
                                from: parseValue(history.from),
                                to: parseValue(history.to),
                                prev_page_url: history.prev_page_url,
                                next_page_url: history.next_page_url,
                            }}
                            searchValue={filters?.search || ""}
                            onSearchChange={handleSearch}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                            searchPlaceholder="Cari jenis iuran, periode..."
                            isServerSide={false}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
