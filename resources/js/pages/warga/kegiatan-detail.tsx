import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarDays, MapPin, Clock, Users, ArrowLeft, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import type { BreadcrumbItem } from '@/types';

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
    catatan?: string;
    created_at: string;
    created_by: {
        name: string;
    };
}

interface Props {
    kegiatan: Kegiatan;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("warga.dashboard") },
    { title: "Detail Kegiatan", href: "#" },
];

// Helper function to format time from HH:mm:ss to HH:mm
const formatTime = (time: string): string => {
    if (!time) return '';
    // Remove seconds if present (HH:mm:ss -> HH:mm)
    return time.substring(0, 5);
};

export default function KegiatanDetail({ kegiatan }: Props) {
    const getStatusBadgeColor = (status: string) => {
        const colors: Record<string, string> = {
            terjadwal: 'bg-blue-100 text-blue-800',
            berlangsung: 'bg-green-100 text-green-800',
            selesai: 'bg-gray-100 text-gray-800',
            dibatalkan: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getKategoriBadgeColor = (kategori: string) => {
        const colors: Record<string, string> = {
            sosial: 'bg-blue-100 text-blue-800',
            kerja_bakti: 'bg-green-100 text-green-800',
            rapat: 'bg-purple-100 text-purple-800',
            keamanan: 'bg-red-100 text-red-800',
            olahraga: 'bg-orange-100 text-orange-800',
            keagamaan: 'bg-teal-100 text-teal-800',
            lainnya: 'bg-gray-100 text-gray-800',
        };
        return colors[kategori] || 'bg-gray-100 text-gray-800';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Detail Kegiatan - ${kegiatan.judul}`} />

            <div className="space-y-6">
                {/* Header dengan Back Button */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Detail Kegiatan</h1>
                        <p className="text-muted-foreground mt-1">
                            Informasi lengkap tentang kegiatan perumahan
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={route('warga.dashboard')}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali ke Dashboard
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Foto Kegiatan */}
                        {kegiatan.foto_kegiatan && (
                            <Card className="overflow-hidden">
                                <div className="relative h-64 md:h-80">
                                    <img
                                        src={`/storage/${kegiatan.foto_kegiatan}`}
                                        alt={kegiatan.judul}
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                </div>
                            </Card>
                        )}

                        {/* Detail Kegiatan */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-2xl">{kegiatan.judul}</CardTitle>
                                        <CardDescription className="mt-2">
                                            Oleh: {kegiatan.created_by.name} • Dibuat {format(new Date(kegiatan.created_at), 'dd MMMM yyyy', { locale: id })}
                                        </CardDescription>
                                    </div>
                                    <div className="flex gap-2">
                                        <Badge className={getStatusBadgeColor(kegiatan.status)}>
                                            {kegiatan.status_label}
                                        </Badge>
                                        <Badge className={getKategoriBadgeColor(kegiatan.kategori)}>
                                            {kegiatan.kategori_label}
                                        </Badge>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        Deskripsi
                                    </h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        {kegiatan.deskripsi}
                                    </p>
                                </div>

                                {kegiatan.catatan && (
                                    <div>
                                        <h3 className="font-semibold mb-2">Catatan Tambahan</h3>
                                        <p className="text-muted-foreground leading-relaxed">
                                            {kegiatan.catatan}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Informasi Kegiatan */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Informasi Kegiatan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm font-medium">Tanggal</p>
                                            <p className="text-sm text-muted-foreground">
                                                {format(new Date(kegiatan.tanggal_kegiatan), 'EEEE, dd MMMM yyyy', { locale: id })}
                                            </p>
                                        </div>
                                    </div>

                                    {(kegiatan.waktu_mulai || kegiatan.waktu_selesai) && (
                                        <div className="flex items-center gap-3">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">Waktu</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {kegiatan.waktu_mulai && kegiatan.waktu_selesai
                                                        ? `${formatTime(kegiatan.waktu_mulai)} - ${formatTime(kegiatan.waktu_selesai)} WIB`
                                                        : `${formatTime(kegiatan.waktu_mulai || kegiatan.waktu_selesai || '')} WIB`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {kegiatan.lokasi && (
                                        <div className="flex items-center gap-3">
                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">Lokasi</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {kegiatan.lokasi}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {kegiatan.max_peserta && (
                                        <div className="flex items-center gap-3">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">Maksimal Peserta</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {kegiatan.max_peserta} orang
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Status & Kategori */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Status & Kategori</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="text-sm font-medium mb-1">Status Kegiatan</p>
                                    <Badge className={getStatusBadgeColor(kegiatan.status)} variant="secondary">
                                        {kegiatan.status_label}
                                    </Badge>
                                </div>
                                <div>
                                    <p className="text-sm font-medium mb-1">Kategori</p>
                                    <Badge className={getKategoriBadgeColor(kegiatan.kategori)} variant="secondary">
                                        {kegiatan.kategori_label}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Aksi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href={route('warga.dashboard')}>
                                        Kembali ke Dashboard
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
