import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, MapPin, Clock, Users, Eye, Camera, Info, Activity, CreditCard, DollarSign, AlertTriangle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import * as React from 'react';
import FotoKegiatanSwiper, { FotoKegiatanItem } from '@/components/dashboard/foto-kegiatan-swiper';

interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface Warga {
    id: number;
    nama_lengkap: string;
    nik: string;
    no_kk: string;
    jenis_kelamin: string;
    status_warga: string;
}

interface Pengumuman {
    id: number;
    judul: string;
    konten: string;
    tipe_pengumuman: string;
    foto_kegiatan?: string;
    publish_date: string;
    created_by: {
        name: string;
    };
}

interface Kegiatan {
    id: number;
    judul: string;
    deskripsi: string;
    kategori: string;
    kategori_label: string;
    tanggal_kegiatan: string;
    waktu_mulai?: string;
    waktu_selesai?: string;
    lokasi?: string;
    foto_kegiatan?: string;
    status: string;
    status_label: string;
    status_color: string;
    max_peserta?: number;
    is_upcoming: boolean;
}


interface Payment {
    id: number;
    kode_pembayaran: string;
    jenis_iuran: string;
    nominal: number;
    formatted_nominal: string;
    bulan: number;
    tahun: number;
    periode_label: string;
    status_validasi: string;
    status_label: string;
    tgl_pembayaran?: string;
    created_at: string;
}

interface Props {
    auth: {
        user: User;
    };
    warga: Warga;
    pengumuman: {
        data: Pengumuman[];
    };
    kegiatan: {
        upcoming: Kegiatan[];
        recent: Kegiatan[];
    };
    payments: {
        recent: Payment[];
    };
    stats: {
        total_pengumuman: number;
        upcoming_kegiatan: number;
        completed_kegiatan: number;
        my_payments_this_year: number;
        my_pending_payments: number;
        my_total_paid_this_year: number;
        total_pengaduan?: number;
        pengaduan_diproses?: number;
        pengaduan_selesai?: number;
        pengaduan_diajukan?: number;
    };
    fotoKegiatan: FotoKegiatanItem[];
}

export default function Dashboard({ warga, pengumuman, kegiatan, payments, stats, fotoKegiatan }: Props) {
    // Default values to prevent undefined errors
    const safeStats = {
        total_pengumuman: stats?.total_pengumuman || 0,
        upcoming_kegiatan: stats?.upcoming_kegiatan || 0,
        completed_kegiatan: stats?.completed_kegiatan || 0,
        my_payments_this_year: stats?.my_payments_this_year || 0,
        my_pending_payments: stats?.my_pending_payments || 0,
        my_total_paid_this_year: stats?.my_total_paid_this_year || 0,
        total_pengaduan: stats?.total_pengaduan || 0,
        pengaduan_diproses: stats?.pengaduan_diproses || 0,
        pengaduan_selesai: stats?.pengaduan_selesai || 0,
        pengaduan_diajukan: stats?.pengaduan_diajukan || 0,
    };

    const safePengumuman = React.useMemo(() => pengumuman?.data || [], [pengumuman]);
    const safeUpcomingKegiatan = React.useMemo(() => kegiatan?.upcoming || [], [kegiatan]);
    const safeRecentPayments = React.useMemo(() => payments?.recent || [], [payments]);

    // Siapkan data foto kegiatan untuk slider
    const sliderItems = React.useMemo(
        () =>
            fotoKegiatan.map(item => ({
                id: item.id,
                judul: item.judul,
                foto_kegiatan: item.foto_kegiatan!,
                tanggal_kegiatan: item.tanggal_kegiatan,
                kategori_label: item.kategori_label,
                deskripsi: item.deskripsi,
                lokasi: item.lokasi,
                href: route('warga.kegiatan.detail', item.id),
            })),
        [fotoKegiatan]
    );

    const getStatusBadgeColor = (status: string) => {
        const colors: Record<string, string> = {
            terjadwal: 'bg-blue-100 text-blue-800',
            berlangsung: 'bg-green-100 text-green-800',
            selesai: 'bg-gray-100 text-gray-800',
            dibatalkan: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getTipeBadgeColor = (tipe: string) => {
        const colors: Record<string, string> = {
            informasi: 'bg-blue-100 text-blue-800',
            urgent: 'bg-red-100 text-red-800',
            kegiatan: 'bg-green-100 text-green-800',
            keuangan: 'bg-yellow-100 text-yellow-800',
            umum: 'bg-gray-100 text-gray-800',
        };
        return colors[tipe] || 'bg-gray-100 text-gray-800';
    };

    const getPaymentStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            outstanding: 'bg-gray-100 text-gray-800',
            pending: 'bg-yellow-100 text-yellow-800',
            diproses: 'bg-blue-100 text-blue-800',
            diterima: 'bg-green-100 text-green-800',
            ditolak: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AppLayout>
            <Head title="Dashboard Warga" />

            <div className="space-y-6">
                {/* Slider Foto Kegiatan */}
                {sliderItems.length > 0 && <FotoKegiatanSwiper items={sliderItems} />}

                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Selamat datang, {warga?.nama_lengkap || 'Warga'}
                    </h1>
                    <p className="text-muted-foreground">
                        Dashboard untuk melihat informasi terbaru dan kegiatan di perumahan
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Pengaduan
                            </CardTitle>
                            <Info className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.total_pengaduan}</div>
                            <p className="text-xs text-muted-foreground">
                                Pengaduan yang telah dibuat
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pengaduan Diproses
                            </CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.pengaduan_diproses}</div>
                            <p className="text-xs text-muted-foreground">
                                Sedang dalam proses
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pengaduan Diajukan
                            </CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.pengaduan_diajukan}</div>
                            <p className="text-xs text-muted-foreground">
                                Menunggu ditindaklanjuti
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pengaduan Selesai
                            </CardTitle>
                            <Camera className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.pengaduan_selesai}</div>
                            <p className="text-xs text-muted-foreground">
                                Telah diselesaikan
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Pengumuman Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pengumuman Aktif
                            </CardTitle>
                            <Info className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.total_pengumuman}</div>
                            <p className="text-xs text-muted-foreground">
                                Pengumuman yang sedang aktif
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Kegiatan Mendatang
                            </CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.upcoming_kegiatan}</div>
                            <p className="text-xs text-muted-foreground">
                                Kegiatan yang akan datang
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Kegiatan Selesai
                            </CardTitle>
                            <Camera className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{safeStats.completed_kegiatan}</div>
                            <p className="text-xs text-muted-foreground">
                                Kegiatan yang telah selesai
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Payment Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pembayaran Tahun Ini
                            </CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{safeStats.my_payments_this_year}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran yang sudah diterima
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Belum Dibayar
                            </CardTitle>
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{safeStats.my_pending_payments}</div>
                            <p className="text-xs text-muted-foreground">
                                Tagihan yang perlu dibayar
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Dibayar
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">
                                {new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                }).format(safeStats.my_total_paid_this_year)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Total pembayaran tahun ini
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Kegiatan Mendatang */}
                    <Card id="kegiatan-mendatang">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-5 w-5" />
                                Kegiatan Mendatang
                            </CardTitle>
                            <CardDescription>
                                Kegiatan yang akan segera berlangsung
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {safeUpcomingKegiatan.length > 0 ? (
                                safeUpcomingKegiatan.map((item) => (
                                    <Link key={item.id} href={route('warga.kegiatan.detail', item.id)}>
                                        <div className="border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow cursor-pointer">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-sm">{item.judul}</h4>
                                                    <p className="text-sm text-muted-foreground line-clamp-2">
                                                        {item.deskripsi}
                                                    </p>
                                                </div>
                                                {item.foto_kegiatan && (
                                                    <img
                                                        src={`/storage/${item.foto_kegiatan}`}
                                                        alt={item.judul}
                                                        className="w-16 h-16 rounded-lg object-cover ml-3"
                                                    />
                                                )}
                                            </div>

                                            <div className="flex flex-wrap gap-2 text-xs">
                                                <Badge className={getStatusBadgeColor(item.status)}>
                                                    {item.status_label}
                                                </Badge>
                                                <Badge variant="outline">
                                                    {item.kategori_label}
                                                </Badge>
                                            </div>

                                            <div className="space-y-1 text-xs text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <CalendarDays className="h-3 w-3" />
                                                    {format(new Date(item.tanggal_kegiatan), 'dd MMMM yyyy', { locale: id })}
                                                </div>
                                                {item.waktu_mulai && (
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="h-3 w-3" />
                                                        {item.waktu_mulai}
                                                        {item.waktu_selesai && ` - ${item.waktu_selesai}`}
                                                    </div>
                                                )}
                                                {item.lokasi && (
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        {item.lokasi}
                                                    </div>
                                                )}
                                                {item.max_peserta && (
                                                    <div className="flex items-center gap-1">
                                                        <Users className="h-3 w-3" />
                                                        Maks. {item.max_peserta} peserta
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground py-8">
                                    <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Belum ada kegiatan mendatang</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>


                    {/* Recent Payments */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard className="h-5 w-5" />
                                Tagihan Terbaru
                            </CardTitle>
                            <CardDescription>
                                5 tagihan iuran terbaru Anda
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {safeRecentPayments.length > 0 ? (
                                safeRecentPayments.map((payment) => (
                                    <div key={payment.id} className="border rounded-lg p-4 space-y-3">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-sm">{payment.jenis_iuran}</h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {payment.periode_label} • {payment.kode_pembayaran}
                                                </p>
                                            </div>
                                            <Badge className={getPaymentStatusColor(payment.status_validasi)}>
                                                {payment.status_label}
                                            </Badge>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-semibold text-blue-600">
                                                {payment.formatted_nominal}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {payment.tgl_pembayaran
                                                    ? format(new Date(payment.tgl_pembayaran), 'dd MMM yyyy', { locale: id })
                                                    : format(new Date(payment.created_at), 'dd MMM yyyy', { locale: id })
                                                }
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground py-8">
                                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Belum ada tagihan</p>
                                </div>
                            )}

                            {safeRecentPayments.length > 0 && (
                                <div className="pt-4 border-t">
                                    <Link href={route('warga.keuangan.tunggakan')} className="w-full">
                                        <Button variant="outline" className="w-full">
                                            Lihat Semua Tagihan
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-1">
                    {/* Pengumuman Terbaru */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Info className="h-5 w-5" />
                                Pengumuman Terbaru
                            </CardTitle>
                            <CardDescription>
                                Informasi terbaru dari admin perumahan
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {safePengumuman.length > 0 ? (
                                safePengumuman.map((item) => (
                                    <div key={item.id} className="border rounded-lg p-4 space-y-3">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-sm">{item.judul}</h4>
                                                <p className="text-sm text-muted-foreground line-clamp-3">
                                                    {item.konten}
                                                </p>
                                            </div>
                                            {item.foto_kegiatan && (
                                                <img
                                                    src={`/storage/${item.foto_kegiatan}`}
                                                    alt={item.judul}
                                                    className="w-16 h-16 rounded-lg object-cover ml-3"
                                                />
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <Badge className={getTipeBadgeColor(item.tipe_pengumuman)}>
                                                {item.tipe_pengumuman}
                                            </Badge>
                                            <div className="text-xs text-muted-foreground">
                                                {format(new Date(item.publish_date), 'dd MMM yyyy', { locale: id })}
                                            </div>
                                        </div>

                                        <div className="text-xs text-muted-foreground">
                                            Oleh: {item.created_by.name}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-muted-foreground py-8">
                                    <Info className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Belum ada pengumuman</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Aksi Cepat</CardTitle>
                        <CardDescription>
                            Shortcut ke fitur-fitur utama
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Button variant="outline" className="h-20 flex-col" asChild>
                                <Link href={route('warga.pengaduan.create')}>
                                    <Info className="h-6 w-6 mb-2" />
                                    <span className="text-sm">Surat Pengaduan</span>
                                </Link>
                            </Button>

                            <Button variant="outline" className="h-20 flex-col" asChild>
                                <Link href={route('warga.keuangan.upload-bukti')}>
                                    <Users className="h-6 w-6 mb-2" />
                                    <span className="text-sm">Upload Bukti</span>
                                </Link>
                            </Button>

                            <Button variant="outline" className="h-20 flex-col" asChild>
                                <Link href={route('warga.pengumuman')}>
                                    <Eye className="h-6 w-6 mb-2" />
                                    <span className="text-sm">Lihat Semua</span>
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
