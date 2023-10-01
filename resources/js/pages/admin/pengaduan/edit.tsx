import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Pengaduan, PengaduanFormData } from '@/types/pengaduan';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
    ArrowLeft,
    Save,
    FileText,
    MessageSquare,
    User,
    MapPin,
    Calendar,
    AlertTriangle,
    Settings,
    CheckCircle,
    Clock,
    Edit,
    ClipboardList,
    Briefcase
} from 'lucide-react';

interface Props extends PageProps {
    pengaduan: Pengaduan;
    kategoriSurat: Array<{
        id: number;
        nama_kategori: string;
        deskripsi: string;
    }>;
}

export default function PengaduanEdit({ pengaduan, kategoriSurat }: Props) {
    const { data, setData, put, processing, errors } = useForm<PengaduanFormData>({
        status_penyelesaian: pengaduan.status_penyelesaian,
        prioritas: pengaduan.prioritas,
        catatan_admin: pengaduan.catatan_admin || '',
        judul: pengaduan.judul || '',
        deskripsi: pengaduan.deskripsi || '',
        lokasi_pengaduan: pengaduan.lokasi_pengaduan || '',
        tanggal_kejadian: pengaduan.tanggal_kejadian || '',
        nama_fasilitas: pengaduan.nama_fasilitas || '',
        kategori_surat_id: pengaduan.kategori_surat_id?.toString() || '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(route('admin.pengaduan.update', pengaduan.id), {
            preserveScroll: true,
        });
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            diajukan: 'secondary',
            diproses: 'default',
            dalam_tindak_lanjut: 'outline',
            selesai: 'default',
            ditolak: 'destructive',
            dibatalkan: 'outline',
        } as const;

        return (
            <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
                {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </Badge>
        );
    };

    const getPrioritasBadge = (prioritas: string) => {
        const variants = {
            rendah: 'outline',
            sedang: 'secondary',
            tinggi: 'default',
            darurat: 'destructive',
        } as const;

        return (
            <Badge variant={variants[prioritas as keyof typeof variants] || 'secondary'}>
                {prioritas.charAt(0).toUpperCase() + prioritas.slice(1)}
            </Badge>
        );
    };

    return (
        <AppLayout>
            <Head title={`Edit Pengaduan - ${pengaduan.kode_pengaduan}`} />

            <div className="space-y-6 p-4 w-full max-w-none">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex items-center gap-2"
                    >
                        <Link href={route('admin.pengaduan.show', pengaduan.id)}>
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Edit Pengaduan
                        </h1>
                        <div className="flex items-center gap-3 mt-1">
                            <p className="text-muted-foreground">
                                {pengaduan.kode_pengaduan}
                            </p>
                            <div className="flex items-center gap-2">
                                {getStatusBadge(pengaduan.status_penyelesaian)}
                                {getPrioritasBadge(pengaduan.prioritas)}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                    <Settings className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg mb-3">Admin Panel - Edit Pengaduan</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Edit data pengaduan dengan akurat</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Update status dan prioritas sesuai kondisi</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Kelola PDF dan tanda tangan digital</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Berikan tanggapan admin yang tepat</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Pengaduan Info (Read Only) */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                                        <MessageSquare className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">Informasi Pengaduan</h2>
                                        <p className="text-sm text-muted-foreground font-normal">Data lengkap pengaduan dari warga</p>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                <User className="h-4 w-4" />
                                                Pemohon
                                            </Label>
                                            <div className="p-3 bg-muted/30 rounded-lg">
                                                <p className="font-medium">{pengaduan.user?.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    NIK: {pengaduan.user?.warga?.nik}
                                                </p>
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                <FileText className="h-4 w-4" />
                                                Kategori Surat
                                            </Label>
                                            <div className="p-3 bg-muted/30 rounded-lg">
                                                <p className="font-medium">
                                                    {pengaduan.kategori_surat?.nama_kategori || 'Tidak tersedia'}
                                                </p>
                                                {pengaduan.kategori_surat?.deskripsi && (
                                                    <p className="text-sm text-muted-foreground mt-1">
                                                        {pengaduan.kategori_surat.deskripsi}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                <MapPin className="h-4 w-4" />
                                                Lokasi & Waktu
                                            </Label>
                                            <div className="p-3 bg-muted/30 rounded-lg space-y-2">
                                                {pengaduan.lokasi_pengaduan && (
                                                    <p className="text-sm">
                                                        <span className="font-medium">Lokasi:</span> {pengaduan.lokasi_pengaduan}
                                                    </p>
                                                )}
                                                {pengaduan.tanggal_kejadian && (
                                                    <p className="text-sm">
                                                        <span className="font-medium">Tanggal:</span> {new Date(pengaduan.tanggal_kejadian).toLocaleDateString('id-ID')}
                                                    </p>
                                                )}
                                                {pengaduan.nama_fasilitas && (
                                                    <p className="text-sm">
                                                        <span className="font-medium">Fasilitas:</span> {pengaduan.nama_fasilitas}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                                <Calendar className="h-4 w-4" />
                                                Tanggal Pengajuan
                                            </Label>
                                            <div className="p-3 bg-muted/30 rounded-lg">
                                                <p className="text-sm">
                                                    {new Date(pengaduan.created_at).toLocaleDateString('id-ID', {
                                                        weekday: 'long',
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <Separator />

                                <div>
                                    <Label className="text-sm font-medium mb-2 block">Judul Pengaduan</Label>
                                    <p className="text-lg font-semibold">{pengaduan.judul}</p>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium mb-2 block">Deskripsi Pengaduan</Label>
                                    <div className="p-4 bg-muted/30 rounded-lg">
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                            {pengaduan.deskripsi}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Edit Pengaduan Data Form */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                                        <Edit className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">Edit Data Pengaduan</h2>
                                        <p className="text-sm text-muted-foreground font-normal">Perbarui informasi pengaduan sesuai kebutuhan</p>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Section 1: Kategori */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 pb-2 border-b">
                                            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">1</div>
                                            <h3 className="text-lg font-medium">Kategori Surat</h3>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="kategori_surat_id" className="text-sm font-medium flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                Kategori Surat *
                                            </Label>
                                            <Select
                                                value={data.kategori_surat_id}
                                                onValueChange={(value) => setData('kategori_surat_id', value)}
                                            >
                                                <SelectTrigger className={cn(errors.kategori_surat_id && "border-destructive")}>
                                                    <SelectValue placeholder="Pilih kategori surat" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {kategoriSurat.map((kategori) => (
                                                        <SelectItem key={kategori.id} value={kategori.id.toString()}>
                                                            <div className="flex flex-col items-start py-1">
                                                                <span className="font-medium">{kategori.nama_kategori}</span>
                                                                {kategori.deskripsi && (
                                                                    <span className="text-xs text-muted-foreground">{kategori.deskripsi}</span>
                                                                )}
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.kategori_surat_id && (
                                                <p className="text-sm text-destructive flex items-center gap-2">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    {errors.kategori_surat_id}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Section 2: Detail Pengaduan */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 pb-2 border-b">
                                            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">2</div>
                                            <h3 className="text-lg font-medium">Detail Pengaduan</h3>
                                        </div>

                                        <div className="space-y-4">
                                            {/* Judul */}
                                            <div className="space-y-2">
                                                <Label htmlFor="judul" className="text-sm font-medium">Judul Pengaduan *</Label>
                                                <Input
                                                    id="judul"
                                                    type="text"
                                                    value={data.judul}
                                                    onChange={(e) => setData('judul', e.target.value)}
                                                    placeholder="Masukkan judul pengaduan"
                                                    className={cn(errors.judul && "border-destructive")}
                                                />
                                                {errors.judul && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.judul}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Deskripsi */}
                                            <div className="space-y-2">
                                                <Label htmlFor="deskripsi" className="text-sm font-medium">Deskripsi Pengaduan *</Label>
                                                <Textarea
                                                    id="deskripsi"
                                                    value={data.deskripsi}
                                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                                    placeholder="Jelaskan detail pengaduan..."
                                                    className={cn(
                                                        "min-h-[100px] resize-none",
                                                        errors.deskripsi && "border-destructive"
                                                    )}
                                                />
                                                <div className="flex justify-between items-center">
                                                    <p className="text-xs text-muted-foreground">
                                                        Minimal 20 karakter
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {(data.deskripsi || '').length}/1000
                                                    </p>
                                                </div>
                                                {errors.deskripsi && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.deskripsi}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 3: Lokasi & Waktu */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 pb-2 border-b">
                                            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">3</div>
                                            <h3 className="text-lg font-medium">Lokasi & Waktu</h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Lokasi Pengaduan */}
                                            <div className="space-y-2">
                                                <Label htmlFor="lokasi_pengaduan" className="text-sm font-medium flex items-center gap-2">
                                                    <MapPin className="h-4 w-4" />
                                                    Lokasi Pengaduan
                                                </Label>
                                                <Input
                                                    id="lokasi_pengaduan"
                                                    type="text"
                                                    value={data.lokasi_pengaduan}
                                                    onChange={(e) => setData('lokasi_pengaduan', e.target.value)}
                                                    placeholder="Masukkan lokasi pengaduan"
                                                    className={cn(errors.lokasi_pengaduan && "border-destructive")}
                                                />
                                                {errors.lokasi_pengaduan && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.lokasi_pengaduan}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Tanggal Kejadian */}
                                            <div className="space-y-2">
                                                <Label htmlFor="tanggal_kejadian" className="text-sm font-medium flex items-center gap-2">
                                                    <Calendar className="h-4 w-4" />
                                                    Tanggal Kejadian
                                                </Label>
                                                <Input
                                                    id="tanggal_kejadian"
                                                    type="date"
                                                    value={data.tanggal_kejadian}
                                                    onChange={(e) => setData('tanggal_kejadian', e.target.value)}
                                                    className={cn(errors.tanggal_kejadian && "border-destructive")}
                                                />
                                                {errors.tanggal_kejadian && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.tanggal_kejadian}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Nama Fasilitas */}
                                        <div className="space-y-2">
                                            <Label htmlFor="nama_fasilitas" className="text-sm font-medium">Nama Fasilitas (Opsional)</Label>
                                            <Input
                                                id="nama_fasilitas"
                                                type="text"
                                                value={data.nama_fasilitas}
                                                onChange={(e) => setData('nama_fasilitas', e.target.value)}
                                                placeholder="Nama fasilitas yang terkait (jika ada)"
                                                className={cn(errors.nama_fasilitas && "border-destructive")}
                                            />
                                            {errors.nama_fasilitas && (
                                                <p className="text-sm text-destructive flex items-center gap-2">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    {errors.nama_fasilitas}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4 border-t">
                                        <Button type="submit" disabled={processing}>
                                            {processing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                    Menyimpan...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="h-4 w-4 mr-2" />
                                                    Simpan Data Pengaduan
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        {/* Admin Response Form */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                                        <Briefcase className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold">Update Status & Tanggapan</h2>
                                        <p className="text-sm text-muted-foreground font-normal">Kelola status pengaduan dan berikan tanggapan admin</p>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Status & Prioritas */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 pb-2 border-b">
                                            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">1</div>
                                            <h3 className="text-lg font-medium">Status & Prioritas</h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="status" className="text-sm font-medium flex items-center gap-2">
                                                    <ClipboardList className="h-4 w-4" />
                                                    Status Pengaduan *
                                                </Label>
                                                <Select
                                                    value={data.status_penyelesaian}
                                                    onValueChange={(value) => setData('status_penyelesaian', value)}
                                                >
                                                    <SelectTrigger className={cn(errors.status_penyelesaian && "border-destructive")}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="diajukan">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Diajukan</div>
                                                                    <div className="text-xs text-muted-foreground">Menunggu proses</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="diproses">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Diproses</div>
                                                                    <div className="text-xs text-muted-foreground">Sedang ditangani</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="dalam_tindak_lanjut">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Dalam Tindak Lanjut</div>
                                                                    <div className="text-xs text-muted-foreground">Sedang ditindaklanjuti</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="selesai">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Selesai</div>
                                                                    <div className="text-xs text-muted-foreground">Telah diselesaikan</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="ditolak">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Ditolak</div>
                                                                    <div className="text-xs text-muted-foreground">Pengaduan ditolak</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="dibatalkan">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Dibatalkan</div>
                                                                    <div className="text-xs text-muted-foreground">Pengaduan dibatalkan</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                {errors.status_penyelesaian && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.status_penyelesaian}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="prioritas" className="text-sm font-medium flex items-center gap-2">
                                                    <Clock className="h-4 w-4" />
                                                    Tingkat Prioritas *
                                                </Label>
                                                <Select
                                                    value={data.prioritas}
                                                    onValueChange={(value) => setData('prioritas', value)}
                                                >
                                                    <SelectTrigger className={cn(errors.prioritas && "border-destructive")}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="rendah">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Rendah</div>
                                                                    <div className="text-xs text-muted-foreground">Tidak mendesak</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="sedang">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Sedang</div>
                                                                    <div className="text-xs text-muted-foreground">Perlu perhatian</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="tinggi">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Tinggi</div>
                                                                    <div className="text-xs text-muted-foreground">Perlu segera ditangani</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                        <SelectItem value="darurat">
                                                            <div className="flex items-center gap-3 py-1">
                                                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                                                <div>
                                                                    <div className="font-medium">Darurat</div>
                                                                    <div className="text-xs text-muted-foreground">Tindakan segera!</div>
                                                                </div>
                                                            </div>
                                                        </SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                {errors.prioritas && (
                                                    <p className="text-sm text-destructive flex items-center gap-2">
                                                        <AlertTriangle className="h-4 w-4" />
                                                        {errors.prioritas}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Catatan Admin */}
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 pb-2 border-b">
                                            <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">2</div>
                                            <h3 className="text-lg font-medium">Tanggapan Admin</h3>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="catatan_admin" className="text-sm font-medium">Catatan / Tanggapan Admin</Label>
                                            <Textarea
                                                id="catatan_admin"
                                                placeholder="Tambahkan catatan atau tanggapan untuk pengaduan ini..."
                                                rows={4}
                                                value={data.catatan_admin}
                                                onChange={(e) => setData('catatan_admin', e.target.value)}
                                                className={cn(
                                                    "resize-none",
                                                    errors.catatan_admin && "border-destructive"
                                                )}
                                            />
                                            <div className="flex justify-between items-center">
                                                <p className="text-xs text-muted-foreground">
                                                    Berikan tanggapan yang jelas dan informatif
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {(data.catatan_admin || '').length}/500
                                                </p>
                                            </div>
                                            {errors.catatan_admin && (
                                                <p className="text-sm text-destructive flex items-center gap-2">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    {errors.catatan_admin}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4 border-t">
                                        <Button type="submit" disabled={processing}>
                                            {processing ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                    Menyimpan...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="h-4 w-4 mr-2" />
                                                    Simpan Perubahan
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Current Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Status Saat Ini</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <div className="mt-1">
                                        {getStatusBadge(pengaduan.status_penyelesaian)}
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Prioritas</Label>
                                    <div className="mt-1">
                                        {getPrioritasBadge(pengaduan.prioritas)}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Kategori Surat */}
                        {pengaduan.kategori_surat && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Kategori Surat</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div>
                                        <Label className="text-sm font-medium">Nama Kategori</Label>
                                        <p className="text-sm mt-1">{pengaduan.kategori_surat.nama_kategori}</p>
                                    </div>
                                    {pengaduan.kategori_surat.deskripsi && (
                                        <div className="mt-3">
                                            <Label className="text-sm font-medium">Deskripsi</Label>
                                            <p className="text-sm mt-1">{pengaduan.kategori_surat.deskripsi}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
