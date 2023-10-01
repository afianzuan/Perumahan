import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Pengaduan } from '@/types/pengaduan';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import WargaPdfInfo from '@/components/warga/pengaduan/WargaPdfInfo';
import {
    ArrowLeft,
    MapPin,
    Calendar,
    AlertCircle,
    Clock,
    CheckCircle,
    XCircle,
    MessageSquare,
    Tag
} from 'lucide-react';

interface Props extends PageProps {
    pengaduan: Pengaduan;
}

export default function PengaduanShow({ pengaduan }: Props) {
    const handleCancelPengaduan = () => {
        if (confirm('Apakah Anda yakin ingin membatalkan pengaduan ini? Tindakan ini tidak dapat dibatalkan.')) {
            router.patch(route('warga.pengaduan.cancel', pengaduan.id), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    // Will be redirected to index page as per controller
                },
                onError: (errors) => {
                    console.error('Cancel failed:', errors);
                    alert('Gagal membatalkan pengaduan. Silakan coba lagi.');
                }
            });
        }
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            diajukan: { variant: 'secondary' as const, icon: Clock, text: 'Diajukan', color: 'text-blue-600' },
            diproses: { variant: 'default' as const, icon: AlertCircle, text: 'Diproses', color: 'text-yellow-600' },
            dalam_tindak_lanjut: { variant: 'outline' as const, icon: AlertCircle, text: 'Dalam Tindak Lanjut', color: 'text-orange-600' },
            selesai: { variant: 'default' as const, icon: CheckCircle, text: 'Selesai', color: 'text-green-600' },
            ditolak: { variant: 'destructive' as const, icon: XCircle, text: 'Ditolak', color: 'text-red-600' },
            dibatalkan: { variant: 'secondary' as const, icon: XCircle, text: 'Dibatalkan', color: 'text-gray-600' },
        } as const;

        const config = variants[status as keyof typeof variants] || variants.diajukan;
        const Icon = config.icon;

        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                {config.text}
            </Badge>
        );
    };

    const getPrioritasBadge = (prioritas: string) => {
        const variants = {
            rendah: { variant: 'outline' as const, color: 'bg-green-100 text-green-800' },
            sedang: { variant: 'secondary' as const, color: 'bg-yellow-100 text-yellow-800' },
            tinggi: { variant: 'default' as const, color: 'bg-orange-100 text-orange-800' },
            darurat: { variant: 'destructive' as const, color: 'bg-red-100 text-red-800' },
        } as const;

        const config = variants[prioritas as keyof typeof variants] || variants.rendah;

        return (
            <Badge variant={config.variant}>
                {prioritas.charAt(0).toUpperCase() + prioritas.slice(1)}
            </Badge>
        );
    };

    const getStatusInfo = (status: string) => {
        const info = {
            diajukan: {
                title: 'Pengaduan Berhasil Diajukan',
                description: 'Pengaduan Anda telah diterima dan akan segera diproses oleh tim admin perumahan.',
                color: 'border-blue-200 bg-blue-50 text-blue-800'
            },
            diproses: {
                title: 'Pengaduan Sedang Diproses',
                description: 'Tim kami sedang meninjau dan memproses pengaduan Anda. Mohon bersabar menunggu.',
                color: 'border-yellow-200 bg-yellow-50 text-yellow-800'
            },
            dalam_tindak_lanjut: {
                title: 'Dalam Tahap Tindak Lanjut',
                description: 'Pengaduan Anda sedang dalam tahap penanganan lebih lanjut. Tim teknis sudah melakukan tindakan.',
                color: 'border-orange-200 bg-orange-50 text-orange-800'
            },
            selesai: {
                title: 'Pengaduan Telah Selesai',
                description: 'Pengaduan Anda telah selesai ditangani. Terima kasih atas laporannya.',
                color: 'border-green-200 bg-green-50 text-green-800'
            },
            ditolak: {
                title: 'Pengaduan Ditolak',
                description: 'Mohon maaf, pengaduan Anda tidak dapat diproses. Silakan lihat catatan admin untuk penjelasan.',
                color: 'border-red-200 bg-red-50 text-red-800'
            },
            dibatalkan: {
                title: 'Pengaduan Dibatalkan',
                description: 'Pengaduan ini telah dibatalkan oleh Anda.',
                color: 'border-gray-200 bg-gray-50 text-gray-800'
            }
        };

        return info[status as keyof typeof info] || info.diajukan;
    };

    const statusInfo = getStatusInfo(pengaduan.status_penyelesaian);

    return (
        <AppLayout>
            <Head title={`Detail Pengaduan - ${pengaduan.kode_pengaduan}`} />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('warga.pengaduan.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Detail Pengaduan
                            </h1>
                            <p className="text-muted-foreground">
                                {pengaduan.kode_pengaduan}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Status Alert */}
                <Alert className={statusInfo.color}>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        <div>
                            <p className="font-medium">{statusInfo.title}</p>
                            <p className="text-sm mt-1">{statusInfo.description}</p>
                        </div>
                    </AlertDescription>
                </Alert>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Pengaduan Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    Detail Pengaduan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Judul Pengaduan
                                    </label>
                                    <p className="text-lg font-semibold">{pengaduan.judul}</p>
                                </div>

                                <Separator />

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Deskripsi
                                    </label>
                                    <p className="text-sm leading-relaxed mt-1 whitespace-pre-wrap">
                                        {pengaduan.deskripsi}
                                    </p>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                                            <MapPin className="h-4 w-4" />
                                            Lokasi
                                        </label>
                                        <p className="text-sm mt-1">{pengaduan.lokasi_pengaduan}</p>
                                    </div>

                                    {pengaduan.nama_fasilitas && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Fasilitas
                                            </label>
                                            <p className="text-sm mt-1">{pengaduan.nama_fasilitas}</p>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        Tanggal Kejadian
                                    </label>
                                    <p className="text-sm mt-1">
                                        {pengaduan.tanggal_kejadian ?
                                            new Date(pengaduan.tanggal_kejadian).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            }) : '-'
                                        }
                                    </p>
                                </div>

                                {pengaduan.catatan_admin && (
                                    <>
                                        <Separator />
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Catatan Admin
                                            </label>
                                            <div className="mt-2 p-3 bg-muted rounded-lg">
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                                    {pengaduan.catatan_admin}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* PDF Info */}
                        <WargaPdfInfo pengaduan={pengaduan} />
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status & Priority */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Tag className="h-5 w-5" />
                                    Status & Prioritas
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Status
                                    </label>
                                    <div className="mt-1">
                                        {getStatusBadge(pengaduan.status_penyelesaian)}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Prioritas
                                    </label>
                                    <div className="mt-1">
                                        {getPrioritasBadge(pengaduan.prioritas)}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Kategori
                                    </label>
                                    <p className="text-sm mt-1">
                                        {pengaduan.kategori_surat?.nama_kategori?.replace('Pengaduan Lingkungan - ', '')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Timeline
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                                        <div>
                                            <p className="font-medium text-sm">Pengaduan Dibuat</p>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(pengaduan.tgl_pengaduan).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>

                                    {pengaduan.status_penyelesaian !== 'diajukan' && (
                                        <div className="flex items-start gap-3">
                                            <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2"></div>
                                            <div>
                                                <p className="font-medium text-sm">Mulai Diproses</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(pengaduan.updated_at).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {pengaduan.tgl_selesai && (
                                        <div className="flex items-start gap-3">
                                            <div className="w-2 h-2 rounded-full bg-green-500 mt-2"></div>
                                            <div>
                                                <p className="font-medium text-sm">Selesai</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(pengaduan.tgl_selesai).toLocaleString('id-ID')}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm mt-1">
                                        {new Date(pengaduan.updated_at).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        {pengaduan.status_penyelesaian === 'diajukan' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Aksi</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground mb-3">
                                        Pengaduan masih bisa dibatalkan jika belum diproses.
                                    </p>
                                    <Button
                                        variant="outline"
                                        className="w-full text-red-600 hover:text-red-700"
                                        onClick={handleCancelPengaduan}
                                    >
                                        <XCircle className="h-4 w-4 mr-2" />
                                        Batalkan Pengaduan
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
