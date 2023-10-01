import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, Download, CheckCircle, X, Eye, FileText, TrendingUp, MoreHorizontal } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface PembayaranIuran {
    id: number;
    kode_pembayaran: string;
    no_kk: string;
    user: {
        name: string;
        email: string;
    };
    jenis_iuran: {
        name: string;
        nominal_default: number;
    };
    nominal: number;
    bulan: number;
    tahun: number;
    tgl_pembayaran: string;
    bukti_pembayaran: string | null;
    bukti_pembayaran_url?: string | null;
    metode_pembayaran: string;
    status_validasi: 'outstanding' | 'pending' | 'diproses' | 'diterima' | 'ditolak';
    catatan_validasi?: string;
    validated_by?: { name: string };
    validated_at?: string;
    created_at: string;
    formatted_nominal: string;
    formatted_date: string;
}

interface Stats {
    total_pending: number;
    total_approved: number;
    total_rejected: number;
    total_amount_this_month: number;
    formatted_amount_this_month: string;
}

interface Props {
    pembayaran: {
        data: PembayaranIuran[];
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
    filters: {
        search?: string;
        status?: string;
        bulan?: string;
        tahun?: string;
    };
}

const STATUS_COLORS = {
    outstanding: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    diproses: 'bg-blue-100 text-blue-800',
    diterima: 'bg-green-100 text-green-800',
    ditolak: 'bg-red-100 text-red-800',
};

const STATUS_LABELS = {
    outstanding: 'Belum Dibayar',
    pending: 'Menunggu Validasi',
    diproses: 'Diproses',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
};

const BULAN_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function PembayaranIuranIndex({ pembayaran, stats, filters }: Props) {
    const [search, setSearch] = React.useState(filters.search || '');
    const [status, setStatus] = React.useState(filters.status || '');
    const [bulan, setBulan] = React.useState(filters.bulan || '');
    const [tahun, setTahun] = React.useState(filters.tahun || '');
    const [showBuktiModal, setShowBuktiModal] = React.useState(false);
    const [selectedBukti, setSelectedBukti] = React.useState<string | null>(null);
    const [showConfirmModal, setShowConfirmModal] = React.useState(false);
    const [confirmAction, setConfirmAction] = React.useState<{
        id: number;
        action: 'diterima' | 'ditolak';
        pembayaran: PembayaranIuran;
    } | null>(null);
    const [catatan, setCatatan] = React.useState('');

    const handleFilter = () => {
        router.get(route('admin.pembayaran-iuran.index'), {
            search: search || undefined,
            status: status || undefined,
            bulan: bulan || undefined,
            tahun: tahun || undefined,
        }, {
            preserveState: true,
        });
    };

    const handleStatusUpdate = (id: number, newStatus: string) => {
        router.patch(route('admin.pembayaran-iuran.validate', id), {
            status_validasi: newStatus,
            catatan_validasi: catatan.trim(),
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleConfirmAction = (id: number, action: 'diterima' | 'ditolak', pembayaran: PembayaranIuran) => {
        setConfirmAction({ id, action, pembayaran });
        setCatatan(''); // Reset notes when opening modal
        setShowConfirmModal(true);
    };

    const handleConfirmedAction = () => {
        if (confirmAction) {
            handleStatusUpdate(confirmAction.id, confirmAction.action);
            setShowConfirmModal(false);
            setConfirmAction(null);
            setCatatan('');
        }
    };

    const handleCloseConfirmModal = () => {
        setShowConfirmModal(false);
        setConfirmAction(null);
        setCatatan('');
    };

    const handleShowBukti = (buktiUrl: string, buktiUrlFull?: string | null) => {
        // Gunakan bukti_pembayaran_url jika tersedia, jika tidak gunakan buktiUrl dengan prefix storage
        const fullUrl = buktiUrlFull ||
            (buktiUrl?.startsWith('http') ? buktiUrl : `/storage/${buktiUrl}`);
        setSelectedBukti(fullUrl);
        setShowBuktiModal(true);
    };

    const handleSearch = React.useCallback((value: string) => {
        setSearch(value);
        router.get(route('admin.pembayaran-iuran.index'),
            {
                search: value || undefined,
                status: status || undefined,
                bulan: bulan || undefined,
                tahun: tahun || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    }, [status, bulan, tahun]);

    const handleExport = () => {
        const params = new URLSearchParams({
            search: search || '',
            status: status || '',
            bulan: bulan || '',
            tahun: tahun || '',
        }).toString();
        window.open(route('admin.pembayaran-iuran.export') + '?' + params);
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
        current_page: parseValue(pembayaran?.current_page) || 1,
        total: parseValue(pembayaran?.total) || 0,
        per_page: parseValue(pembayaran?.per_page) || 10,
        last_page: parseValue(pembayaran?.last_page) || 1,
        from: parseValue(pembayaran?.from) || 0,
        to: parseValue(pembayaran?.to) || 0,
        prev_page_url: pembayaran?.prev_page_url || null,
        next_page_url: pembayaran?.next_page_url || null
    }), [pembayaran]);

    // Column definitions untuk DataTable
    const columns: ColumnDef<PembayaranIuran>[] = [
        {
            accessorKey: "kode_pembayaran",
            header: "Kode",
            cell: ({ row }) => (
                <div className="font-mono text-sm">
                    {row.getValue("kode_pembayaran")}
                </div>
            )
        },
        {
            accessorKey: "user",
            header: "Warga",
            cell: ({ row }) => {
                const user = row.original.user;
                return (
                    <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-gray-500">KK: {row.original.no_kk}</div>
                    </div>
                );
            }
        },
        {
            accessorKey: "jenis_iuran",
            header: "Kategori",
            cell: ({ row }) => (
                <div>
                    {row.original.jenis_iuran.name}
                </div>
            )
        },
        {
            accessorKey: "periode",
            header: "Periode",
            cell: ({ row }) => (
                <div>
                    {BULAN_NAMES[row.original.bulan - 1]} {row.original.tahun}
                </div>
            )
        },
        {
            accessorKey: "nominal",
            header: "Nominal",
            cell: ({ row }) => (
                <div className="font-semibold">
                    {row.original.formatted_nominal}
                </div>
            )
        },
        {
            accessorKey: "metode_pembayaran",
            header: "Metode",
            cell: ({ row }) => (
                <div className="capitalize">
                    {row.getValue("metode_pembayaran")}
                </div>
            )
        },
        {
            accessorKey: "status_validasi",
            header: "Status",
            cell: ({ row }) => {
                const status = row.getValue("status_validasi") as keyof typeof STATUS_COLORS;
                return (
                    <Badge className={STATUS_COLORS[status]}>
                        {STATUS_LABELS[status]}
                    </Badge>
                );
            }
        },
        {
            accessorKey: "tgl_pembayaran",
            header: "Tanggal",
            cell: ({ row }) => (
                <div>
                    {row.original.formatted_date}
                </div>
            )
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => {
                const pembayaran = row.original;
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
                                <Link href={route('admin.pembayaran-iuran.show', pembayaran.id)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            {pembayaran.bukti_pembayaran && (
                                <DropdownMenuItem
                                    onClick={() => handleShowBukti(pembayaran.bukti_pembayaran!, pembayaran.bukti_pembayaran_url)}
                                >
                                    <FileText className="mr-2 h-4 w-4" />
                                    Lihat Bukti
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {pembayaran.status_validasi === 'pending' && (
                                <>
                                    <DropdownMenuItem
                                        onClick={() => handleConfirmAction(pembayaran.id, 'diterima', pembayaran)}
                                        className="text-green-600"
                                    >
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Terima
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => handleConfirmAction(pembayaran.id, 'ditolak', pembayaran)}
                                        className="text-red-600"
                                    >
                                        <X className="mr-2 h-4 w-4" />
                                        Tolak
                                    </DropdownMenuItem>
                                </>
                            )}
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
            <Head title="Pembayaran Iuran" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Pembayaran Iuran</h1>
                        <p className="text-gray-600">Kelola dan validasi pembayaran iuran warga</p>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={handleExport} variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </Button>
                        <Link href={route('admin.pembayaran-iuran.create')}>
                            <Button>
                                <Plus className="h-4 w-4 mr-2" />
                                Buat Tagihan
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu Validasi</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_pending}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran pending
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Disetujui</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_approved}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran diterima
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Ditolak</CardTitle>
                            <X className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_rejected}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran ditolak
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Bulan Ini</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.formatted_amount_this_month}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran diterima
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Data Pembayaran</CardTitle>
                        <CardDescription>
                            Daftar pembayaran iuran warga yang perlu divalidasi
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Filter Controls */}
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <Select value={status || "all"} onValueChange={(value) => setStatus(value === "all" ? "" : value)}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="outstanding">Belum Dibayar</SelectItem>
                                    <SelectItem value="pending">Menunggu Validasi</SelectItem>
                                    <SelectItem value="diproses">Diproses</SelectItem>
                                    <SelectItem value="diterima">Diterima</SelectItem>
                                    <SelectItem value="ditolak">Ditolak</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={bulan || "all"} onValueChange={(value) => setBulan(value === "all" ? "" : value)}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Bulan" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Bulan</SelectItem>
                                    {BULAN_NAMES.map((nama, index) => (
                                        <SelectItem key={index + 1} value={(index + 1).toString()}>
                                            {nama}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={tahun || "all"} onValueChange={(value) => setTahun(value === "all" ? "" : value)}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Tahun</SelectItem>
                                    <SelectItem value="2024">2024</SelectItem>
                                    <SelectItem value="2025">2025</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Button onClick={handleFilter} className="flex-1 md:flex-none">
                                    Cari
                                </Button>
                                <Button variant="outline" onClick={() => {
                                    setSearch('');
                                    setStatus('');
                                    setBulan('');
                                    setTahun('');
                                    handleFilter();
                                }}>
                                    Reset
                                </Button>
                            </div>
                        </div>

                        <DataTable
                            columns={columns}
                            data={pembayaran.data}
                            pagination={paginationMeta}
                            searchValue={search}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari data..."
                            onPageChange={(page) => {
                                router.get(route('admin.pembayaran-iuran.index'), {
                                    search: search || undefined,
                                    status: status || undefined,
                                    bulan: bulan || undefined,
                                    tahun: tahun || undefined,
                                    page: page,
                                }, {
                                    preserveState: true,
                                });
                            }}
                            onPerPageChange={(perPage) => {
                                router.get(route('admin.pembayaran-iuran.index'), {
                                    search: search || undefined,
                                    status: status || undefined,
                                    bulan: bulan || undefined,
                                    tahun: tahun || undefined,
                                    per_page: perPage,
                                    page: 1,
                                }, {
                                    preserveState: true,
                                });
                            }}
                        />
                    </CardContent>
                </Card>

                {/* Modal Bukti Pembayaran */}
                <Dialog open={showBuktiModal} onOpenChange={setShowBuktiModal}>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                            <DialogTitle>Bukti Pembayaran</DialogTitle>
                            <DialogDescription>
                                Lihat bukti pembayaran yang diupload oleh warga
                            </DialogDescription>
                        </DialogHeader>
                        <div className="mt-4">
                            {selectedBukti && (
                                <div className="flex justify-center">
                                    {selectedBukti.toLowerCase().includes('.pdf') ? (
                                        <div className="w-full">
                                            <iframe
                                                src={selectedBukti}
                                                className="w-full h-96 border rounded-lg"
                                                title="Bukti Pembayaran PDF"
                                            />
                                            <div className="mt-2 text-center">
                                                <Button asChild variant="outline">
                                                    <a href={selectedBukti} target="_blank" rel="noopener noreferrer">
                                                        <FileText className="h-4 w-4 mr-2" />
                                                        Buka PDF di Tab Baru
                                                    </a>
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <img
                                            src={selectedBukti}
                                            alt="Bukti Pembayaran"
                                            className="max-w-full h-auto rounded-lg border"
                                            style={{ maxHeight: '70vh' }}
                                            onError={(e) => {
                                                console.error('Error loading image:', selectedBukti);
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                            }}
                                        />
                                    )}
                                    <div className="hidden text-center p-8 border rounded-lg bg-gray-50">
                                        <FileText className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                                        <p className="text-gray-600">Tidak dapat memuat bukti pembayaran</p>
                                        <Button asChild variant="outline" className="mt-2">
                                            <a href={selectedBukti} target="_blank" rel="noopener noreferrer">
                                                Buka di Tab Baru
                                            </a>
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Modal Konfirmasi Validasi */}
                <Dialog open={showConfirmModal} onOpenChange={(open) => {
                    if (!open) handleCloseConfirmModal();
                }}>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>
                                {confirmAction?.action === 'diterima' ? 'Konfirmasi Penerimaan' : 'Konfirmasi Penolakan'}
                            </DialogTitle>
                            <DialogDescription>
                                {confirmAction?.action === 'diterima'
                                    ? 'Apakah Anda yakin ingin menerima pembayaran ini?'
                                    : 'Apakah Anda yakin ingin menolak pembayaran ini?'
                                }
                            </DialogDescription>
                        </DialogHeader>

                        {confirmAction && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                                <div className="space-y-2 text-sm">
                                    <div><strong>Kode:</strong> {confirmAction.pembayaran.kode_pembayaran}</div>
                                    <div><strong>Warga:</strong> {confirmAction.pembayaran.user.name}</div>
                                    <div><strong>Kategori:</strong> {confirmAction.pembayaran.jenis_iuran.name}</div>
                                    <div><strong>Nominal:</strong> {confirmAction.pembayaran.formatted_nominal}</div>
                                    <div><strong>Periode:</strong> {BULAN_NAMES[confirmAction.pembayaran.bulan - 1]} {confirmAction.pembayaran.tahun}</div>
                                </div>
                            </div>
                        )}

                        <div className="mt-4">
                            <label className="text-sm font-medium">Catatan (Opsional)</label>
                            <Textarea
                                value={catatan}
                                onChange={(e) => setCatatan(e.target.value)}
                                placeholder="Tambahkan catatan untuk pembayaran ini..."
                                className="mt-2"
                                rows={3}
                            />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                variant="outline"
                                onClick={handleCloseConfirmModal}
                            >
                                Batal
                            </Button>
                            <Button
                                onClick={handleConfirmedAction}
                                variant={confirmAction?.action === 'diterima' ? 'default' : 'destructive'}
                            >
                                {confirmAction?.action === 'diterima' ? (
                                    <>
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Ya, Terima
                                    </>
                                ) : (
                                    <>
                                        <X className="h-4 w-4 mr-2" />
                                        Ya, Tolak
                                    </>
                                )}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>

            </div>
        </AppLayout>
    );
}
