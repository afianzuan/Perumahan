import React, { useCallback } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import { Upload, Eye, Clock, CheckCircle, XCircle, AlertTriangle, TrendingUp, Receipt } from 'lucide-react';
import type { ColumnDef } from '@tanstack/react-table';
import type { BreadcrumbItem } from '@/types';

interface PembayaranIuran {
    id: number;
    kode_pembayaran: string;
    jenis_iuran: {
        id: number;
        name: string;
        nama: string;
        nama_iuran?: string;
        nominal_default?: number;
    } | null;
    nominal: number;
    bulan: number;
    tahun: number;
    tgl_pembayaran: string | null;
    bukti_pembayaran?: string | null;
    bukti_pembayaran_url?: string | null;
    status_validasi: 'outstanding' | 'pending' | 'diterima' | 'ditolak';
    catatan_validasi?: string;
    periode_label?: string;
    formatted_nominal?: string;
    formatted_date?: string;
    batas_pembayaran?: string;
    jatuh_tempo?: string;
}

interface Props {
    [key: string]: unknown;
    payments: {
        data: PembayaranIuran[];
        current_page: number;
        total: number;
        per_page: number;
        last_page: number;
        from: number;
        to: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    stats: {
        total_paid: number;
        total_pending: number;
        total_amount: number;
        outstanding_count: number;
    };
    filters?: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("warga.dashboard") },
    { title: "Status Pembayaran", href: route("warga.keuangan.index") },
];

export default function Index() {
    const { payments, stats, filters } = usePage<Props>().props;

    // Handle search with debouncing
    const handleSearch = useCallback((search: string) => {
        router.get(route('warga.keuangan.index'),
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
        router.get(route('warga.keuangan.index'),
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
        router.get(route('warga.keuangan.index'),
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

    const paginationMeta = {
        current_page: payments?.current_page || 1,
        total: payments?.total || 0,
        per_page: payments?.per_page || 10,
        last_page: payments?.last_page || 1,
        from: payments?.from || 0,
        to: payments?.to || 0,
        prev_page_url: payments?.prev_page_url || null,
        next_page_url: payments?.next_page_url || null
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            outstanding: "secondary",
            pending: "default",
            diterima: "default",
            ditolak: "destructive",
        } as const;

        const labels = {
            outstanding: "Belum Dibayar",
            pending: "Menunggu Validasi",
            diterima: "Diterima",
            ditolak: "Ditolak",
        };

        const icons = {
            outstanding: AlertTriangle,
            pending: Clock,
            diterima: CheckCircle,
            ditolak: XCircle,
        };

        const IconComponent = icons[status as keyof typeof icons] || Clock;

        return (
            <Badge variant={variants[status as keyof typeof variants] || "secondary"} className="flex items-center gap-1">
                <IconComponent className="h-3 w-3" />
                {labels[status as keyof typeof labels] || status}
            </Badge>
        );
    };

    const columns: ColumnDef<PembayaranIuran>[] = [
        {
            accessorKey: 'kode_pembayaran',
            header: 'Kode Pembayaran',
            cell: ({ row }) => {
                const kodePembayaran = row.getValue('kode_pembayaran') as string;
                return kodePembayaran || '-';
            },
        },
        {
            accessorKey: 'jenis_iuran',
            header: 'Jenis Iuran',
            cell: ({ row }) => {
                const jenisIuran = row.getValue('jenis_iuran') as { nama_iuran?: string; name?: string; nama?: string };
                const displayName = jenisIuran?.nama_iuran || jenisIuran?.nama || jenisIuran?.name || 'Tidak ada kategori';
                return displayName;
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
            cell: ({ row }) => {
                const date = row.getValue('tgl_pembayaran') as string;
                if (!date || date === null || date === undefined) return '-';

                try {
                    const formattedDate = new Date(date).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    });
                    return formattedDate;
                } catch (error) {
                    console.error('Error formatting date:', error);
                    return '-';
                }
            },
        },
        {
            accessorKey: 'status_validasi',
            header: 'Status',
            cell: ({ row }) => {
                const status = row.getValue('status_validasi') as string;
                return getStatusBadge(status);
            },
        },
        {
            id: 'actions',
            header: 'Aksi',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex gap-2">
                        {payment.bukti_pembayaran && (
                            <Button variant="outline" size="sm" onClick={() => {
                                window.open(`/storage/${payment.bukti_pembayaran}`, '_blank');
                            }}>
                                <Eye className="h-4 w-4 mr-1" />
                                Lihat Bukti
                            </Button>
                        )}

                        {/* Show upload/re-upload button based on status */}
                        {!payment.bukti_pembayaran ? (
                            // No proof uploaded yet
                            <>
                                {payment.status_validasi === 'outstanding' ? (
                                    // For outstanding tagihan, use tagihan upload flow
                                    <Button variant="default" size="sm" asChild>
                                        <Link href={`${route('warga.keuangan.upload-bukti')}?tagihan_id=${payment.id}&upload_type=tagihan`}>
                                            <Upload className="h-4 w-4 mr-1" />
                                            Upload Bukti
                                        </Link>
                                    </Button>
                                ) : (
                                    // For regular payments
                                    <Button variant="default" size="sm" asChild>
                                        <Link href={route('warga.keuangan.upload-bukti', { id: payment.id })}>
                                            <Upload className="h-4 w-4 mr-1" />
                                            Upload Bukti
                                        </Link>
                                    </Button>
                                )}
                            </>
                        ) : (
                            // Proof uploaded - show actions based on status
                            <>
                                {payment.status_validasi === 'pending' && (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={route('warga.keuangan.upload-bukti', { id: payment.id, action: 'replace' })}>
                                            <Upload className="h-4 w-4 mr-1" />
                                            Ganti Bukti
                                        </Link>
                                    </Button>
                                )}
                                {payment.status_validasi === 'ditolak' && (
                                    <Button variant="destructive" size="sm" asChild>
                                        <Link href={route('warga.keuangan.upload-bukti', { id: payment.id, action: 'reupload' })}>
                                            <Upload className="h-4 w-4 mr-1" />
                                            Upload Ulang
                                        </Link>
                                    </Button>
                                )}
                                {payment.status_validasi === 'diterima' && (
                                    <Badge variant="default" className="text-xs">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Bukti Diterima
                                    </Badge>
                                )}
                            </>
                        )}

                        {/* Show rejection reason if rejected */}
                        {payment.status_validasi === 'ditolak' && payment.catatan_validasi && (
                            <Button variant="ghost" size="sm" onClick={() => {
                                alert(`Alasan penolakan: ${payment.catatan_validasi}`);
                            }}>
                                <AlertTriangle className="h-4 w-4 mr-1" />
                                Lihat Alasan
                            </Button>
                        )}
                    </div>
                );
            },
        },
    ];

    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Status Pembayaran" />

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">Status Pembayaran Iuran</h1>
                <Button asChild>
                    <Link href={route('warga.keuangan.upload-bukti')}>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Bukti Pembayaran
                    </Link>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Menunggu Validasi</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total_pending}</div>
                        <p className="text-xs text-muted-foreground">pembayaran pending</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Diterima</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total_paid}</div>
                        <p className="text-xs text-muted-foreground">pembayaran diterima</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tunggakan</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.outstanding_count}</div>
                        <p className="text-xs text-muted-foreground">belum dibayar</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Dibayar</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats.total_amount)}</div>
                        <p className="text-xs text-muted-foreground">total nominal</p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Button variant="outline" asChild className="h-auto py-4">
                    <Link href={route('warga.keuangan.history')} className="flex flex-col items-center gap-2">
                        <Receipt className="h-6 w-6" />
                        <span className="font-medium">Riwayat Pembayaran</span>
                        <span className="text-xs text-muted-foreground">Lihat semua pembayaran</span>
                    </Link>
                </Button>

                <Button variant="outline" asChild className="h-auto py-4">
                    <Link href={route('warga.keuangan.tunggakan')} className="flex flex-col items-center gap-2">
                        <AlertTriangle className="h-6 w-6" />
                        <span className="font-medium">Tunggakan</span>
                        <span className="text-xs text-muted-foreground">Lihat iuran yang belum dibayar</span>
                    </Link>
                </Button>

            </div>

            <DataTable
                columns={columns}
                data={payments.data || []}
                pagination={paginationMeta}
                searchValue={filters?.search || ""}
                onSearchChange={handleSearch}
                onPageChange={handlePageChange}
                onPerPageChange={handlePerPageChange}
                searchPlaceholder="Cari kode pembayaran, jenis iuran..."
                isServerSide={true}
            />
        </AppLayout>
    );
}
