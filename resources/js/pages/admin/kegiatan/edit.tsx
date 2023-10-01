import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Save, Calendar, Clock, MapPin, Users, Image } from 'lucide-react';
import { FormEventHandler } from 'react';
import { Kegiatan } from '@/types/kegiatan';

interface KegiatanFormData {
    judul: string;
    deskripsi: string;
    kategori: string;
    tanggal_kegiatan: string;
    waktu_mulai: string;
    waktu_selesai: string;
    lokasi: string;
    foto_kegiatan: File | null;
    status: string;
    is_published: boolean;
    max_peserta: string;
    catatan: string;
    [key: string]: string | boolean | File | null;
}

interface Props {
    kegiatan: Kegiatan;
}

const KATEGORI_OPTIONS = [
    { value: 'sosial', label: 'Sosial' },
    { value: 'kerja_bakti', label: 'Kerja Bakti' },
    { value: 'rapat', label: 'Rapat' },
    { value: 'keamanan', label: 'Keamanan' },
    { value: 'olahraga', label: 'Olahraga' },
    { value: 'keagamaan', label: 'Keagamaan' },
    { value: 'lainnya', label: 'Lainnya' },
];

const STATUS_OPTIONS = [
    { value: 'terjadwal', label: 'Terjadwal' },
    { value: 'berlangsung', label: 'Berlangsung' },
    { value: 'selesai', label: 'Selesai' },
    { value: 'dibatalkan', label: 'Dibatalkan' },
];

export default function Edit({ kegiatan }: Props) {
    const { data, setData, post, processing, errors } = useForm<KegiatanFormData>({
        judul: kegiatan.judul || '',
        deskripsi: kegiatan.deskripsi || '',
        kategori: kegiatan.kategori || '',
        tanggal_kegiatan: kegiatan.tanggal_kegiatan || '',
        waktu_mulai: kegiatan.waktu_mulai || '',
        waktu_selesai: kegiatan.waktu_selesai || '',
        lokasi: kegiatan.lokasi || '',
        foto_kegiatan: null,
        status: kegiatan.status || 'terjadwal',
        is_published: kegiatan.is_published || false,
        max_peserta: kegiatan.max_peserta?.toString() || '',
        catatan: kegiatan.catatan || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        // Add _method field for Laravel method spoofing
        setData('_method', 'PUT');

        post(route('admin.kegiatan.update.post', kegiatan.id), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData('foto_kegiatan', file);
        }
    };

    return (
        <AppLayout>
            <Head title={`Edit Kegiatan - ${kegiatan.judul}`} />

            <div className="mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" asChild>
                        <Link href="/admin/kegiatan">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Edit Kegiatan</h1>
                        <p className="text-muted-foreground">
                            Edit informasi kegiatan: {kegiatan.judul}
                        </p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <input type="hidden" name="_method" value="PUT" />
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Informasi Dasar */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Calendar className="h-5 w-5" />
                                        Informasi Dasar
                                    </CardTitle>
                                    <CardDescription>
                                        Informasi utama tentang kegiatan
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <Label htmlFor="judul">Judul Kegiatan *</Label>
                                            <Input
                                                id="judul"
                                                type="text"
                                                value={data.judul}
                                                onChange={(e) => setData('judul', e.target.value)}
                                                className={errors.judul ? 'border-red-500' : ''}
                                                placeholder="Masukkan judul kegiatan"
                                            />
                                            {errors.judul && (
                                                <p className="text-sm text-red-500 mt-1">{errors.judul}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="kategori">Kategori *</Label>
                                            <Select
                                                value={data.kategori}
                                                onValueChange={(value) => setData('kategori', value)}
                                            >
                                                <SelectTrigger className={errors.kategori ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih kategori" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {KATEGORI_OPTIONS.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.kategori && (
                                                <p className="text-sm text-red-500 mt-1">{errors.kategori}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="status">Status *</Label>
                                            <Select
                                                value={data.status}
                                                onValueChange={(value) => setData('status', value)}
                                            >
                                                <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {STATUS_OPTIONS.map((option) => (
                                                        <SelectItem key={option.value} value={option.value}>
                                                            {option.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.status && (
                                                <p className="text-sm text-red-500 mt-1">{errors.status}</p>
                                            )}
                                        </div>

                                        <div className="sm:col-span-2">
                                            <Label htmlFor="deskripsi">Deskripsi *</Label>
                                            <Textarea
                                                id="deskripsi"
                                                value={data.deskripsi}
                                                onChange={(e) => setData('deskripsi', e.target.value)}
                                                className={errors.deskripsi ? 'border-red-500' : ''}
                                                placeholder="Masukkan deskripsi kegiatan"
                                                rows={4}
                                            />
                                            {errors.deskripsi && (
                                                <p className="text-sm text-red-500 mt-1">{errors.deskripsi}</p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Jadwal & Lokasi */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="h-5 w-5" />
                                        Jadwal & Lokasi
                                    </CardTitle>
                                    <CardDescription>
                                        Tentukan waktu dan tempat kegiatan
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 sm:grid-cols-3">
                                        <div>
                                            <Label htmlFor="tanggal_kegiatan">Tanggal Kegiatan *</Label>
                                            <Input
                                                id="tanggal_kegiatan"
                                                type="date"
                                                value={data.tanggal_kegiatan}
                                                onChange={(e) => setData('tanggal_kegiatan', e.target.value)}
                                                className={errors.tanggal_kegiatan ? 'border-red-500' : ''}
                                            />
                                            {errors.tanggal_kegiatan && (
                                                <p className="text-sm text-red-500 mt-1">{errors.tanggal_kegiatan}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="waktu_mulai">Waktu Mulai</Label>
                                            <Input
                                                id="waktu_mulai"
                                                type="time"
                                                value={data.waktu_mulai}
                                                onChange={(e) => setData('waktu_mulai', e.target.value)}
                                                className={errors.waktu_mulai ? 'border-red-500' : ''}
                                            />
                                            {errors.waktu_mulai && (
                                                <p className="text-sm text-red-500 mt-1">{errors.waktu_mulai}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="waktu_selesai">Waktu Selesai</Label>
                                            <Input
                                                id="waktu_selesai"
                                                type="time"
                                                value={data.waktu_selesai}
                                                onChange={(e) => setData('waktu_selesai', e.target.value)}
                                                className={errors.waktu_selesai ? 'border-red-500' : ''}
                                            />
                                            {errors.waktu_selesai && (
                                                <p className="text-sm text-red-500 mt-1">{errors.waktu_selesai}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="lokasi" className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Lokasi
                                        </Label>
                                        <Input
                                            id="lokasi"
                                            type="text"
                                            value={data.lokasi}
                                            onChange={(e) => setData('lokasi', e.target.value)}
                                            className={errors.lokasi ? 'border-red-500' : ''}
                                            placeholder="Masukkan lokasi kegiatan"
                                        />
                                        {errors.lokasi && (
                                            <p className="text-sm text-red-500 mt-1">{errors.lokasi}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Foto Kegiatan */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Image className="h-5 w-5" />
                                        Foto Kegiatan
                                    </CardTitle>
                                    <CardDescription>
                                        Upload foto untuk kegiatan (opsional)
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {kegiatan.foto_kegiatan && (
                                        <div>
                                            <Label>Foto Saat Ini</Label>
                                            <div className="mt-2">
                                                <img
                                                    src={`/storage/${kegiatan.foto_kegiatan}`}
                                                    alt="Foto kegiatan"
                                                    className="w-32 h-24 object-cover rounded-lg border"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <Label htmlFor="foto_kegiatan">
                                            {kegiatan.foto_kegiatan ? 'Ganti Foto' : 'Upload Foto'}
                                        </Label>
                                        <Input
                                            id="foto_kegiatan"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className={errors.foto_kegiatan ? 'border-red-500' : ''}
                                        />
                                        {errors.foto_kegiatan && (
                                            <p className="text-sm text-red-500 mt-1">{errors.foto_kegiatan}</p>
                                        )}
                                        <p className="text-sm text-muted-foreground mt-1">
                                            Format: JPG, PNG, GIF. Maksimal 2MB.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Pengaturan */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Pengaturan</CardTitle>
                                    <CardDescription>
                                        Konfigurasi tambahan untuk kegiatan
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="is_published"
                                            checked={data.is_published}
                                            onCheckedChange={(checked) => setData('is_published', !!checked)}
                                        />
                                        <Label
                                            htmlFor="is_published"
                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                        >
                                            Publikasikan kegiatan
                                        </Label>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Kegiatan yang dipublikasikan akan terlihat oleh warga
                                    </p>

                                    <div>
                                        <Label htmlFor="max_peserta" className="flex items-center gap-2">
                                            <Users className="h-4 w-4" />
                                            Maksimal Peserta
                                        </Label>
                                        <Input
                                            id="max_peserta"
                                            type="number"
                                            min="1"
                                            value={data.max_peserta}
                                            onChange={(e) => setData('max_peserta', e.target.value)}
                                            className={errors.max_peserta ? 'border-red-500' : ''}
                                            placeholder="Tidak terbatas"
                                        />
                                        {errors.max_peserta && (
                                            <p className="text-sm text-red-500 mt-1">{errors.max_peserta}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="catatan">Catatan</Label>
                                        <Textarea
                                            id="catatan"
                                            value={data.catatan}
                                            onChange={(e) => setData('catatan', e.target.value)}
                                            className={errors.catatan ? 'border-red-500' : ''}
                                            placeholder="Catatan tambahan"
                                            rows={3}
                                        />
                                        {errors.catatan && (
                                            <p className="text-sm text-red-500 mt-1">{errors.catatan}</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex flex-col gap-3">
                                        <Button type="submit" disabled={processing} className="w-full">
                                            <Save className="h-4 w-4 mr-2" />
                                            {processing ? 'Menyimpan...' : 'Update Kegiatan'}
                                        </Button>
                                        <Button type="button" variant="outline" asChild className="w-full">
                                            <Link href="/admin/kegiatan">
                                                Batal
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
