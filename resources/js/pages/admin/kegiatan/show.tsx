import * as React from "react"
import { Head, Link } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Calendar, Clock, MapPin, Users, Eye, EyeOff } from "lucide-react"
import { Kegiatan } from "@/types/kegiatan"

interface Props {
    kegiatan: Kegiatan
}

export default function Show({ kegiatan }: Props) {
    const getStatusBadgeColor = (status: string) => {
        const colors: Record<string, string> = {
            terjadwal: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
            berlangsung: 'bg-green-100 text-green-800 hover:bg-green-200',
            selesai: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
            dibatalkan: 'bg-red-100 text-red-800 hover:bg-red-200',
        };
        return colors[status] || 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    };

    return (
        <AppLayout>
            <Head title={`Detail Kegiatan - ${kegiatan.judul}`} />

            <div className="mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/admin/kegiatan">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold tracking-tight">Detail Kegiatan</h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap kegiatan
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={`/admin/kegiatan/${kegiatan.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Kegiatan
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Informasi Utama */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl">{kegiatan.judul}</CardTitle>
                                        <CardDescription className="mt-2">
                                            {kegiatan.deskripsi}
                                        </CardDescription>
                                    </div>
                                    {kegiatan.foto_kegiatan && (
                                        <img
                                            src={`/storage/${kegiatan.foto_kegiatan}`}
                                            alt={kegiatan.judul}
                                            className="w-24 h-24 rounded-lg object-cover ml-4"
                                        />
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex flex-wrap gap-2">
                                    <Badge className={getStatusBadgeColor(kegiatan.status)}>
                                        {kegiatan.status_label}
                                    </Badge>
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                        {kegiatan.kategori_label}
                                    </Badge>
                                    <Badge variant={kegiatan.is_published ? "default" : "secondary"}>
                                        {kegiatan.is_published ? (
                                            <>
                                                <Eye className="mr-1 h-3 w-3" />
                                                Dipublikasi
                                            </>
                                        ) : (
                                            <>
                                                <EyeOff className="mr-1 h-3 w-3" />
                                                Draft
                                            </>
                                        )}
                                    </Badge>
                                </div>

                                {/* Detail Jadwal & Lokasi */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-medium">Tanggal:</span>
                                            <span>{kegiatan.tanggal_formatted}</span>
                                        </div>
                                        {(kegiatan.waktu_mulai || kegiatan.waktu_selesai) && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">Waktu:</span>
                                                <span>
                                                    {kegiatan.waktu_mulai}
                                                    {kegiatan.waktu_selesai && ` - ${kegiatan.waktu_selesai}`}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        {kegiatan.lokasi && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">Lokasi:</span>
                                                <span>{kegiatan.lokasi}</span>
                                            </div>
                                        )}
                                        {kegiatan.max_peserta && (
                                            <div className="flex items-center gap-2 text-sm">
                                                <Users className="h-4 w-4 text-muted-foreground" />
                                                <span className="font-medium">Maks. Peserta:</span>
                                                <span>{kegiatan.max_peserta} orang</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Catatan */}
                                {kegiatan.catatan && (
                                    <div className="space-y-2">
                                        <h4 className="font-medium">Catatan:</h4>
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {kegiatan.catatan}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Foto Galeri */}
                        {kegiatan.foto_galeri && kegiatan.foto_galeri.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Galeri Foto</CardTitle>
                                    <CardDescription>
                                        Foto-foto kegiatan
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        {kegiatan.foto_galeri.map((foto, index) => (
                                            <img
                                                key={index}
                                                src={`/storage/${foto}`}
                                                alt={`Foto ${index + 1}`}
                                                className="w-full h-32 rounded-lg object-cover"
                                            />
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Informasi Tambahan */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="text-sm font-medium">Dibuat oleh:</div>
                                    <div className="text-sm text-muted-foreground">
                                        {kegiatan.created_by.name}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm font-medium">Dibuat pada:</div>
                                    <div className="text-sm text-muted-foreground">
                                        {new Date(kegiatan.created_at).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-sm font-medium">Terakhir diubah:</div>
                                    <div className="text-sm text-muted-foreground">
                                        {new Date(kegiatan.updated_at).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Aksi Cepat</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button asChild className="w-full">
                                    <Link href={route('admin.kegiatan.edit', kegiatan.id)}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Kegiatan
                                    </Link>
                                </Button>
                                <Button variant="outline" asChild className="w-full">
                                    <Link href={route('admin.kegiatan.index')}>
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        Kembali ke Daftar
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    )
}
