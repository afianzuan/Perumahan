import React, { useCallback } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import { ArrowLeft, AlertTriangle, Calendar, Upload, DollarSign } from 'lucide-react';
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

interface Tunggakan {
    id: number;
    jenis_iuran_id: number;
    jenis_iuran: JenisIuran;
    bulan: number;
    tahun: number;
    nominal?: number;
    formatted_nominal?: string;
    status_validasi: 'outstanding' | 'ditolak';
    bukti_pembayaran?: string;
    bukti_pembayaran_url?: string;
    batas_pembayaran?: string;
    jatuh_tempo?: string;
    due_date?: string;
    is_overdue?: boolean;
    months_overdue?: number;
}

interface PaginatedTunggakan {
    data: Tunggakan[];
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
    tunggakan: PaginatedTunggakan;
    stats: {
        total_outstanding: number;
        total_overdue: number;
        total_amount: number;
        oldest_debt_months: number;
    };
    filters?: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("warga.dashboard") },
    { title: "Status Pembayaran", href: route("warga.keuangan.index") },
    { title: "Tunggakan", href: route("warga.keuangan.tunggakan") },
];

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
};

const getOverdueBadge = (isOverdue: boolean, monthsOverdue: number) => {
    if (!isOverdue) {
        return <Badge variant="outline" className="text-blue-600 border-blue-600">Belum Jatuh Tempo</Badge>;
    }

    if (monthsOverdue >= 3) {
        return <Badge variant="destructive">Terlambat {monthsOverdue} bulan</Badge>;
    } else if (monthsOverdue >= 1) {
        return <Badge variant="outline" className="text-orange-600 border-orange-600">Terlambat {monthsOverdue} bulan</Badge>;
    }

    return <Badge variant="outline" className="text-yellow-600 border-yellow-600">Jatuh Tempo</Badge>;
};

export default function Tunggakan() {
    const { tunggakan, stats, filters } = usePage<Props>().props;

    // Find the best bill to pre-select for "Bayar Sekarang"
    const getFirstBillToPay = () => {
        if (tunggakan.data.length === 0) return null;

        // First, try to find the oldest overdue bill
        const overdueBills = tunggakan.data.filter(bill => bill.is_overdue);
        if (overdueBills.length > 0) {
            // Sort by year and month to get the oldest
            const sorted = overdueBills.sort((a, b) => {
                if (a.tahun !== b.tahun) return a.tahun - b.tahun;
                return a.bulan - b.bulan;
            });
            return sorted[0];
        }

        // If no overdue bills, return the first bill
        return tunggakan.data[0];
    };

    const firstBillToPay = getFirstBillToPay();

    // Get short description for the selected bill
    const getBillDescription = (bill: Tunggakan | null) => {
        if (!bill) return '';
        const bulanNames = [
            '', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
            'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
        ];
        const jenisIuran = bill.jenis_iuran?.nama_iuran || bill.jenis_iuran?.name || bill.jenis_iuran?.nama || 'Iuran';
        return `${jenisIuran} ${bulanNames[bill.bulan]} ${bill.tahun}`;
    };

    // Handle search with debouncing
    const handleSearch = useCallback((search: string) => {
        router.get(route('warga.keuangan.tunggakan'),
            {
                search: search || undefined,
                page: search !== (filters?.search || '') ? 1 : undefined // Reset to page 1 when search changes
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    }, [filters?.search]);

    // Handle pagination
    const handlePageChange = (page: number) => {
        router.get(route('warga.keuangan.tunggakan'),
            {
                ...filters,
                page
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handlePerPageChange = (perPage: number) => {
        router.get(route('warga.keuangan.tunggakan'),
            {
                ...filters,
                per_page: perPage,
                page: 1
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const columns: ColumnDef<Tunggakan>[] = [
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
                const jatuhTempo = row.original.batas_pembayaran || row.original.jatuh_tempo || row.original.due_date;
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
            accessorKey: 'is_overdue',
            header: 'Status',
            cell: ({ row }) => {
                const isOverdue = row.original.is_overdue || false;
                const monthsOverdue = row.original.months_overdue || 0;
                return getOverdueBadge(isOverdue, monthsOverdue);
            },
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex gap-2">
                        {!payment.bukti_pembayaran ? (
                            // For outstanding tagihan, use tagihan upload flow
                            <Button variant="default" size="sm" asChild>
                                <Link href={`${route('warga.keuangan.upload-bukti')}?tagihan_id=${payment.id}&upload_type=tagihan`}>
                                    <Upload className="h-4 w-4 mr-1" />
                                    Upload Bukti
                                </Link>
                            </Button>
                        ) : (
                            <Button variant="outline" size="sm" onClick={() => {
                                const url = payment.bukti_pembayaran_url || `/storage/${payment.bukti_pembayaran}`;
                                window.open(url, '_blank');
                            }}>
                                Lihat Bukti
                            </Button>
                        )}
                    </div>
                );
            },
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tunggakan Pembayaran" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Tunggakan Pembayaran</h1>
                        <p className="text-muted-foreground">
                            Daftar iuran yang belum dibayar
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

                {/* Alert for overdue payments */}
                {stats.total_overdue > 0 && (
                    <Card className="border-orange-200 bg-orange-50">
                        <CardContent className="pt-6">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                                    <div>
                                        <p className="font-medium text-orange-800">
                                            Anda memiliki {stats.total_overdue} pembayaran yang sudah terlambat
                                        </p>
                                        <p className="text-sm text-orange-700">
                                            Tunggakan terlama: {stats.oldest_debt_months} bulan. Segera lakukan pembayaran untuk menghindari denda.
                                        </p>
                                    </div>
                                </div>
                                {firstBillToPay && (
                                    <Button size="sm" variant="default" asChild>
                                        <Link href={`${route('warga.keuangan.upload-bukti')}?tagihan_id=${firstBillToPay.id}&upload_type=tagihan`}>
                                            <Upload className="h-4 w-4 mr-2" />
                                            Bayar {getBillDescription(firstBillToPay)}
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tunggakan</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_outstanding}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran yang belum diselesaikan
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Terlambat</CardTitle>
                            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{stats.total_overdue}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran yang sudah jatuh tempo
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
                                Total yang harus dibayar
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tunggakan Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Daftar Tunggakan</CardTitle>
                            {stats.total_outstanding > 0 && firstBillToPay && (
                                <Button asChild>
                                    <Link href={`${route('warga.keuangan.upload-bukti')}?tagihan_id=${firstBillToPay.id}&upload_type=tagihan`}>
                                        <Upload className="h-4 w-4 mr-2" />
                                        Bayar Sekarang
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {tunggakan.data.length > 0 ? (
                            <DataTable
                                columns={columns}
                                data={tunggakan.data}
                                pagination={{
                                    current_page: tunggakan.current_page,
                                    total: tunggakan.total,
                                    per_page: tunggakan.per_page,
                                    last_page: tunggakan.last_page,
                                    from: tunggakan.from || 0,
                                    to: tunggakan.to || 0,
                                    prev_page_url: tunggakan.prev_page_url,
                                    next_page_url: tunggakan.next_page_url,
                                }}
                                searchValue={filters?.search || ""}
                                onSearchChange={handleSearch}
                                onPageChange={handlePageChange}
                                onPerPageChange={handlePerPageChange}
                                searchPlaceholder="Cari jenis iuran, periode..."
                                isServerSide={true}
                            />
                        ) : (
                            <div className="text-center py-8">
                                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-semibold">Tidak ada tunggakan</h3>
                                <p className="text-muted-foreground">
                                    Selamat! Anda tidak memiliki tunggakan pembayaran.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
