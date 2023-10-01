import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import {
    CalendarIcon,
    ArrowLeft,
    AlertTriangle,
    MapPin,
    FileText,
    Clock,
    Send,
    CheckCircle,
    Upload
} from 'lucide-react';

interface KategoriSurat {
    id: number;
    nama_kategori: string;
    deskripsi: string;
}

interface Props {
    kategoriSurat: KategoriSurat[];
}

export default function PengaduanCreate({ kategoriSurat }: Props) {
    const [calendarOpen, setCalendarOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        judul: '',
        deskripsi: '',
        lokasi_pengaduan: '',
        tanggal_kejadian: undefined as Date | undefined,
        prioritas: 'sedang',
        nama_fasilitas: '',
        kategori_surat_id: '',
        file_pendukung: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Update tanggal_kejadian before submission
        if (data.tanggal_kejadian) {
            setData('tanggal_kejadian', data.tanggal_kejadian);
        }

        post(route('warga.pengaduan.store'), {
            forceFormData: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <AppLayout>
            <Head title="Buat Pengaduan Baru" />

            <div className="space-y-6 p-4 w-full max-w-none">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.history.back()}
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Buat Pengaduan Baru
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Sampaikan keluhan atau laporan Anda kepada admin perumahan
                        </p>
                    </div>
                </div>

                {/* Info Card */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                                    <AlertTriangle className="h-6 w-6" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg mb-3">Petunjuk Pengisian</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Isi semua informasi dengan lengkap dan jelas</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Pilih prioritas sesuai tingkat urgensi masalah</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Sertakan lokasi yang spesifik untuk mempermudah penanganan</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Pengaduan diproses maksimal 3x24 jam</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Form Pengaduan</h2>
                                <p className="text-sm text-muted-foreground font-normal">Lengkapi informasi berikut untuk membuat pengaduan</p>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Section 1: Informasi Dasar */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">1</div>
                                    <h3 className="text-lg font-medium">Informasi Dasar</h3>
                                </div>

                                {/* Kategori Surat */}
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
                                            <SelectValue placeholder="Pilih kategori surat yang sesuai dengan pengaduan Anda" />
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

                                {/* Judul Pengaduan */}
                                <div className="space-y-2">
                                    <Label htmlFor="judul" className="text-sm font-medium">Judul Pengaduan *</Label>
                                    <Input
                                        id="judul"
                                        value={data.judul}
                                        onChange={(e) => setData('judul', e.target.value)}
                                        placeholder="Contoh: Lampu jalan mati di Jalan Windaro Permai 5"
                                        className={cn(errors.judul && "border-destructive")}
                                    />
                                    {errors.judul && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.judul}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 2: Detail Lokasi */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">2</div>
                                    <h3 className="text-lg font-medium">Detail Lokasi & Fasilitas</h3>
                                </div>

                                {/* Lokasi */}
                                <div className="space-y-2">
                                    <Label htmlFor="lokasi" className="text-sm font-medium flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Lokasi Pengaduan *
                                    </Label>
                                    <Input
                                        id="lokasi"
                                        value={data.lokasi_pengaduan}
                                        onChange={(e) => setData('lokasi_pengaduan', e.target.value)}
                                        placeholder="Contoh: Jalan Windaro Permai 5, depan rumah nomor 25"
                                        className={cn(errors.lokasi_pengaduan && "border-destructive")}
                                    />
                                    {errors.lokasi_pengaduan && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.lokasi_pengaduan}
                                        </p>
                                    )}
                                </div>

                                {/* Nama Fasilitas */}
                                <div className="space-y-2">
                                    <Label htmlFor="fasilitas" className="text-sm font-medium">Nama Fasilitas (Opsional)</Label>
                                    <Input
                                        id="fasilitas"
                                        value={data.nama_fasilitas}
                                        onChange={(e) => setData('nama_fasilitas', e.target.value)}
                                        placeholder="Contoh: Lampu jalan, Taman bermain, Gerbang utama"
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

                            {/* Section 3: Waktu & Prioritas */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">3</div>
                                    <h3 className="text-lg font-medium">Waktu & Prioritas</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Tanggal Kejadian */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            Tanggal Kejadian *
                                        </Label>
                                        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                                            <PopoverTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full justify-start text-left font-normal",
                                                        !data.tanggal_kejadian && "text-muted-foreground",
                                                        errors.tanggal_kejadian && "border-destructive"
                                                    )}
                                                >
                                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                                    {data.tanggal_kejadian ? (
                                                        format(data.tanggal_kejadian, "PPP", { locale: id })
                                                    ) : (
                                                        <span>Pilih tanggal kejadian</span>
                                                    )}
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                                <Calendar
                                                    mode="single"
                                                    selected={data.tanggal_kejadian}
                                                    onSelect={(date) => {
                                                        setData('tanggal_kejadian', date);
                                                        setCalendarOpen(false);
                                                    }}
                                                    disabled={(date) =>
                                                        date > new Date() || date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        {errors.tanggal_kejadian && (
                                            <p className="text-sm text-destructive flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {errors.tanggal_kejadian}
                                            </p>
                                        )}
                                    </div>

                                    {/* Prioritas */}
                                    <div className="space-y-2">
                                        <Label htmlFor="prioritas" className="text-sm font-medium">Tingkat Prioritas *</Label>
                                        <Select
                                            value={data.prioritas}
                                            onValueChange={(value) => setData('prioritas', value)}
                                        >
                                            <SelectTrigger className={cn(errors.prioritas && "border-destructive")}>
                                                <SelectValue placeholder="Pilih tingkat prioritas" />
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

                            {/* Section 4: Detail & Lampiran */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">4</div>
                                    <h3 className="text-lg font-medium">Detail & Lampiran</h3>
                                </div>

                                {/* File Pendukung */}
                                <div className="space-y-2">
                                    <Label htmlFor="file_pendukung" className="text-sm font-medium flex items-center gap-2">
                                        <Upload className="h-4 w-4" />
                                        File Pendukung (Opsional)
                                    </Label>
                                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                                        <Input
                                            id="file_pendukung"
                                            type="file"
                                            accept="image/*,.pdf"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                setData('file_pendukung', file || null);
                                            }}
                                            className={cn(errors.file_pendukung && "border-destructive")}
                                        />
                                        <div className="mt-2">
                                            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                                            <p className="text-sm">
                                                Upload foto atau dokumen pendukung
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                Maksimal 5MB. Format: JPG, PNG, PDF
                                            </p>
                                        </div>
                                    </div>
                                    {errors.file_pendukung && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.file_pendukung}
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
                                        placeholder="Jelaskan secara detail kondisi atau masalah yang Anda laporkan..."
                                        className={cn(
                                            "min-h-[120px] resize-none",
                                            errors.deskripsi && "border-destructive"
                                        )}
                                    />
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs text-muted-foreground">
                                            Minimal 20 karakter
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {data.deskripsi.length}/500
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

                            {/* Submit Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                    disabled={processing}
                                    className="sm:w-auto w-full"
                                >
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1"
                                >
                                    {processing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                            Mengirim Pengaduan...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-4 w-4 mr-2" />
                                            Kirim Pengaduan
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
