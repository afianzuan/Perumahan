import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { SEOWrapper } from '@/components/seo/seo-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Users,
    Home,
    DollarSign,
    FileText,
    AlertTriangle,
    TrendingUp,
    Calendar,
    MessageSquare,
    Eye,
    Send,
    CalendarDays
} from 'lucide-react';

import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';
import FotoKegiatanSwiper from '@/components/dashboard/foto-kegiatan-swiper';

interface DashboardStats {
    total_warga: number;
    total_kartu_keluarga: number;
    total_pengaduan: number;
    pengaduan_pending: number;
    total_pembayaran_bulan_ini: number;
    total_nominal_bulan_ini: number;
    pengumuman_aktif: number;
    pembayaran_pending: number;
    pembayaran_outstanding: number;
    telegram_connected: number;
    telegram_sent_today: number;
}

interface KeuanganStats {
    total_pemasukan: number;
    total_pengeluaran: number;
    saldo: number;
}

interface MonthlyData {
    month: string;
    pemasukan: number;
    pengeluaran: number;
}

interface FotoKegiatan {
    id: number;
    judul: string;
    foto_kegiatan: string;
    tanggal_kegiatan: string;
    kategori: string;
    kategori_label: string;
}

interface RecentActivity {
    pengaduan_terbaru: Array<{
        id: number;
        nama_warga: string;
        kategori_surat: string;
        status: string;
        created_at: string;
    }>;
    pembayaran_terbaru: Array<{
        id: number;
        nama_warga: string;
        jenis_iuran: string;
        jumlah_bayar: number;
        status: string;
        created_at: string;
    }>;
    pengumuman_terbaru: Array<{
        id: number;
        judul: string;
        tipe_pengumuman: string;
        created_at: string;
        is_aktif: boolean;
    }>;
}

interface Props {
    stats: DashboardStats;
    recent: RecentActivity;
    keuanganStats: KeuanganStats;
    monthlyData: MonthlyData[];
    fotoKegiatan: FotoKegiatan[];
}

export default function Dashboard({ stats, recent, keuanganStats, monthlyData, fotoKegiatan }: Props) {
    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'valid':
            case 'selesai':
                return 'default';
            case 'tidak_valid':
            case 'ditolak':
                return 'destructive';
            case 'pending':
            case 'proses':
                return 'secondary';
            default:
                return 'outline';
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: Record<string, string> = {
            'pending': 'Pending',
            'proses': 'Proses',
            'selesai': 'Selesai',
            'ditolak': 'Ditolak',
            'valid': 'Valid',
            'tidak_valid': 'Tidak Valid'
        };
        return labels[status] || status;
    };

    return (
        <>
            <SEOWrapper
                title="Dashboard Admin"
                description="Panel administrasi sistem manajemen perumahan untuk monitoring data warga, keuangan, dan aktivitas perumahan"
                keywords="dashboard admin, administrasi perumahan, manajemen warga, panel kontrol"
                noindex={true}
                nofollow={true}
            />
            <AppLayout>
                <Head title="Dashboard Admin" />

                <div className="space-y-6">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
                        <p className="text-gray-600">Selamat datang di panel administrasi sistem perumahan</p>
                    </div>

                    {/* Slider Foto Kegiatan */}
                    {fotoKegiatan.length > 0 && (
                        <FotoKegiatanSwiper
                            items={fotoKegiatan.map((item) => ({
                                ...item,
                                href: route('admin.kegiatan.show', item.id),
                            }))}
                        />
                    )}

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Warga</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.total_warga}</div>
                                <p className="text-xs text-muted-foreground">
                                    Warga aktif
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Kartu Keluarga</CardTitle>
                                <Home className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.total_kartu_keluarga}</div>
                                <p className="text-xs text-muted-foreground">
                                    Rumah/keluarga
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pengaduan</CardTitle>
                                <FileText className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.total_pengaduan}</div>
                                <p className="text-xs text-muted-foreground">
                                    {stats.pengaduan_pending} Menunggu ditindaklanjuti
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pembayaran Bulan Ini</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.total_pembayaran_bulan_ini}</div>
                                <p className="text-xs text-muted-foreground">
                                    {formatRupiah(stats.total_nominal_bulan_ini)}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Secondary Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Pengumuman Aktif</CardTitle>
                                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.pengumuman_aktif}</div>
                                <p className="text-xs text-muted-foreground">
                                    Sedang dipublikasi
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Telegram Terhubung</CardTitle>
                                <Send className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.telegram_connected}</div>
                                <p className="text-xs text-muted-foreground">
                                    Akun terhubung
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Notifikasi Hari Ini</CardTitle>
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{stats.telegram_sent_today}</div>
                                <p className="text-xs text-muted-foreground">
                                    Pesan terkirim
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Payment Status Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Belum Dibayar</CardTitle>
                                <AlertTriangle className="h-4 w-4 text-gray-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-gray-600">{stats.pembayaran_outstanding}</div>
                                <p className="text-xs text-muted-foreground">
                                    Outstanding tagihan
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Menunggu Validasi</CardTitle>
                                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-yellow-600">{stats.pembayaran_pending}</div>
                                <p className="text-xs text-muted-foreground">
                                    Perlu dikonfirmasi
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Keuangan Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-green-600">
                                    {formatRupiah(keuanganStats.total_pemasukan)}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Dari semua sumber
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
                                <TrendingUp className="h-4 w-4 text-red-600" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-red-600">
                                    {formatRupiah(keuanganStats.total_pengeluaran)}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Semua kategori
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                                <DollarSign className={`h-4 w-4 ${keuanganStats.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold ${keuanganStats.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatRupiah(keuanganStats.saldo)}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Pemasukan - Pengeluaran
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Grafik Keuangan */}
                    <div className="w-full">
                        <Card>
                            <CardHeader>
                                <CardTitle>Grafik Keuangan (6 Bulan Terakhir)</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ChartContainer
                                    config={{
                                        pemasukan: {
                                            label: "Pemasukan",
                                            color: "hsl(var(--chart-1))",
                                        },
                                        pengeluaran: {
                                            label: "Pengeluaran",
                                            color: "hsl(var(--chart-2))",
                                        },
                                    }}
                                    className="h-[400px] w-full"
                                >
                                    <BarChart
                                        accessibilityLayer
                                        data={monthlyData}
                                        margin={{
                                            left: 12,
                                            right: 12,
                                        }}
                                    >
                                        <XAxis
                                            dataKey="month"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={(value) => value.slice(0, 3)}
                                        />
                                        <YAxis
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            tickFormatter={(value) => `${value / 1000000}M`}
                                        />
                                        <ChartTooltip
                                            cursor={false}
                                            content={<ChartTooltipContent indicator="dashed" />}
                                            formatter={(value, name) => [
                                                new Intl.NumberFormat('id-ID', {
                                                    style: 'currency',
                                                    currency: 'IDR',
                                                    minimumFractionDigits: 0
                                                }).format(value as number),
                                                name
                                            ]}
                                        />
                                        <Bar dataKey="pemasukan" fill="var(--color-pemasukan)" />
                                        <Bar dataKey="pengeluaran" fill="var(--color-pengeluaran)" />
                                    </BarChart>
                                </ChartContainer>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Alert Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {stats.pengaduan_pending > 0 && (
                            <Card className="border-orange-200 bg-orange-50">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-orange-800">
                                        <AlertTriangle className="h-5 w-5" />
                                        Pengaduan Pending
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-orange-700">
                                        Terdapat <strong>{stats.pengaduan_pending}</strong> pengaduan yang menunggu proses.
                                    </p>
                                    <Button variant="outline" className="mt-3" asChild>
                                        <Link href={route('admin.pengaduan.index', { status: 'diajukan' })}>
                                            Lihat Pengaduan
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {stats.pembayaran_pending > 0 && (
                            <Card className="border-blue-200 bg-blue-50">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-blue-800">
                                        <DollarSign className="h-5 w-5" />
                                        Pembayaran Pending
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-blue-700">
                                        Terdapat <strong>{stats.pembayaran_pending}</strong> pembayaran yang perlu dikonfirmasi.
                                    </p>
                                    <Button variant="outline" className="mt-3" asChild>
                                        <Link href={route('admin.pembayaran-iuran.index', { tipe_transaksi: 'pemasukan' })}>
                                            Lihat Transaksi Keuangan
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Recent Activities */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Recent Pengaduan */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Pengaduan Terbaru
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {recent.pengaduan_terbaru.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4">
                                            Belum ada pengaduan terbaru
                                        </p>
                                    ) : (
                                        recent.pengaduan_terbaru.map((pengaduan) => (
                                            <div key={pengaduan.id} className="flex items-center justify-between space-x-2">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {pengaduan.nama_warga}
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {pengaduan.kategori_surat}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {formatDate(pengaduan.created_at)}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <Badge variant={getStatusBadgeVariant(pengaduan.status)} className="text-xs">
                                                        {getStatusLabel(pengaduan.status)}
                                                    </Badge>
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={route('admin.pengaduan.show', pengaduan.id)}>
                                                            <Eye className="h-3 w-3" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {recent.pengaduan_terbaru.length > 0 && (
                                    <div className="pt-3 border-t">
                                        <Button variant="outline" size="sm" className="w-full" asChild>
                                            <Link href={route('admin.pengaduan.index')}>
                                                Lihat Semua
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Pembayaran */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <DollarSign className="h-5 w-5" />
                                    Pembayaran Terbaru
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {recent.pembayaran_terbaru.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4">
                                            Belum ada pembayaran terbaru
                                        </p>
                                    ) : (
                                        recent.pembayaran_terbaru.map((pembayaran) => (
                                            <div key={pembayaran.id} className="flex items-center justify-between space-x-2">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {pembayaran.nama_warga}
                                                    </p>
                                                    <p className="text-xs text-gray-500 truncate">
                                                        {pembayaran.jenis_iuran}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {formatDate(pembayaran.created_at)}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <div className="text-xs font-medium">
                                                        {formatRupiah(pembayaran.jumlah_bayar)}
                                                    </div>
                                                    <Badge variant={getStatusBadgeVariant(pembayaran.status)} className="text-xs">
                                                        {getStatusLabel(pembayaran.status)}
                                                    </Badge>
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={route('admin.pembayaran-iuran.show', pembayaran.id)}>
                                                            <Eye className="h-3 w-3" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {recent.pembayaran_terbaru.length > 0 && (
                                    <div className="pt-3 border-t">
                                        <Button variant="outline" size="sm" className="w-full" asChild>
                                            <Link href={route('admin.keuangan.index')}>
                                                Lihat Semua
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Pengumuman */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    Pengumuman Terbaru
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {recent.pengumuman_terbaru.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4">
                                            Belum ada pengumuman terbaru
                                        </p>
                                    ) : (
                                        recent.pengumuman_terbaru.map((pengumuman) => (
                                            <div key={pengumuman.id} className="flex items-center justify-between space-x-2">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {pengumuman.judul}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {formatDate(pengumuman.created_at)} • {pengumuman.tipe_pengumuman}
                                                    </p>
                                                </div>
                                                <div className="flex flex-col items-end gap-1">
                                                    <Badge variant={pengumuman.is_aktif ? 'default' : 'secondary'} className="text-xs">
                                                        {pengumuman.is_aktif ? 'Aktif' : 'Nonaktif'}
                                                    </Badge>
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={route('admin.pengumuman.show', pengumuman.id)}>
                                                            <Eye className="h-3 w-3" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                {recent.pengumuman_terbaru.length > 0 && (
                                    <div className="pt-3 border-t">
                                        <Button variant="outline" size="sm" className="w-full" asChild>
                                            <Link href={route('admin.pengumuman.index')}>
                                                Lihat Semua
                                            </Link>
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Quick Actions */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Aksi Cepat
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <Button variant="outline" className="h-20 flex-col" asChild>
                                    <Link href={route('admin.warga.create')}>
                                        <Users className="h-6 w-6 mb-2" />
                                        Tambah Warga
                                    </Link>
                                </Button>
                                <Button variant="outline" className="h-20 flex-col" asChild>
                                    <Link href={route('admin.keuangan.create')}>
                                        <DollarSign className="h-6 w-6 mb-2" />
                                        Catat Pengeluaran
                                    </Link>
                                </Button>
                                <Button variant="outline" className="h-20 flex-col" asChild>
                                    <Link href={route('admin.kegiatan.create')}>
                                        <Calendar className="h-6 w-6 mb-2" />
                                        Buat Kegiatan
                                    </Link>
                                </Button>
                                <Button variant="outline" className="h-20 flex-col" asChild>
                                    <Link href={route('admin.pengumuman.create')}>
                                        <MessageSquare className="h-6 w-6 mb-2" />
                                        Buat Pengumuman
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </AppLayout>
        </>
    );
}
