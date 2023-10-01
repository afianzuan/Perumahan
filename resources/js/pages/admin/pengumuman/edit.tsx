import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarIcon, Save, ArrowLeft, Send } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import type { Pengumuman } from '@/types/pengumuman';

interface Props {
    pengumuman: Pengumuman;
}

interface PengumumanFormData {
    judul: string;
    konten: string;
    tipe_pengumuman: string;
    target_audience: string;
    is_published: boolean;
    publish_date: string | null;
    expire_date: string | null;
    foto_kegiatan: File | null;
    send_telegram: boolean;
    [key: string]: string | boolean | null | File;
}

export default function EditPengumuman({ pengumuman }: Props) {
    console.log('EditPengumuman component loaded with data:', pengumuman);

    const { data, setData, put, processing, errors } = useForm<PengumumanFormData>({
        judul: pengumuman.judul || '',
        konten: pengumuman.konten || '',
        tipe_pengumuman: pengumuman.tipe_pengumuman || '',
        target_audience: pengumuman.target_audience || '',
        is_published: !!pengumuman.is_published,
        publish_date: pengumuman.publish_date || null,
        expire_date: pengumuman.expire_date || null,
        foto_kegiatan: null,
        send_telegram: false, // Default false untuk edit, karena mungkin sudah dikirim
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Debug: log form data
        console.log('Current form data:', data);
        console.log('Original pengumuman data:', pengumuman);

        // Validate required fields on frontend
        if (!data.judul.trim()) {
            alert('Judul pengumuman wajib diisi');
            return;
        }
        if (!data.konten.trim()) {
            alert('Konten pengumuman wajib diisi');
            return;
        }
        if (!data.tipe_pengumuman) {
            alert('Tipe pengumuman wajib dipilih');
            return;
        }
        if (!data.target_audience) {
            alert('Target audience wajib dipilih');
            return;
        }

        // Check if we have a file to upload
        const hasFile = data.foto_kegiatan !== null;

        put(route('admin.pengumuman.update', pengumuman.id), {
            forceFormData: hasFile,
            onError: (errors) => {
                console.log('Validation errors received:', errors);
            },
            onSuccess: () => {
                console.log('Update successful');
            }
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('foto_kegiatan', file);
    };

    const isTelegramSent = !!pengumuman.telegram_sent_at;
    const isFormValid = data.judul.trim() && data.konten.trim() && data.tipe_pengumuman && data.target_audience;

    return (
        <AppLayout>
            <Head title={`Edit Pengumuman - ${pengumuman.judul}`} />

            <div className="space-y-6 ">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('admin.pengumuman.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Pengumuman</h1>
                            <p className="text-muted-foreground">
                                Edit pengumuman untuk warga perumahan
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {isTelegramSent && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <Send className="h-3 w-3 mr-1" />
                                Telegram Terkirim
                            </Badge>
                        )}
                        <Badge variant={pengumuman.is_published ? "default" : "secondary"}>
                            {pengumuman.is_published ? "Published" : "Draft"}
                        </Badge>
                    </div>
                </div>

                {/* Telegram Status Info */}
                {isTelegramSent && (
                    <Card className="border-green-200 bg-green-50">
                        <CardContent className="pt-4">
                            <div className="flex items-center gap-2 text-green-800">
                                <Send className="h-4 w-4" />
                                <span className="font-medium">Notifikasi Telegram telah dikirim</span>
                            </div>
                            <p className="text-sm text-green-700 mt-1">
                                Dikirim pada: {format(new Date(pengumuman.telegram_sent_at!), "PPP 'pukul' HH:mm", { locale: id })}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Informasi Pengumuman</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Validation Error Summary */}
                        {Object.keys(errors).length > 0 && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                                        <span className="text-white text-xs">!</span>
                                    </div>
                                    <h4 className="font-medium text-red-800">Terdapat kesalahan pada form:</h4>
                                </div>
                                <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                                    {Object.entries(errors).map(([field, message]) => (
                                        <li key={field}>
                                            <span className="font-medium">
                                                {field === 'judul' && 'Judul'}
                                                {field === 'konten' && 'Konten'}
                                                {field === 'tipe_pengumuman' && 'Tipe Pengumuman'}
                                                {field === 'target_audience' && 'Target Audience'}
                                                {field === 'publish_date' && 'Tanggal Publikasi'}
                                                {field === 'expire_date' && 'Tanggal Kadaluarsa'}
                                                {field === 'foto_kegiatan' && 'Foto Kegiatan'}
                                                {!['judul', 'konten', 'tipe_pengumuman', 'target_audience', 'publish_date', 'expire_date', 'foto_kegiatan'].includes(field) && field}
                                            </span>: {message}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid gap-6 md:grid-cols-2">
                                {/* Judul */}
                                <div className="md:col-span-2">
                                    <Label htmlFor="judul">Judul Pengumuman *</Label>
                                    <Input
                                        id="judul"
                                        value={data.judul}
                                        onChange={(e) => setData('judul', e.target.value)}
                                        className={errors.judul ? 'border-red-500' : ''}
                                        placeholder="Masukkan judul pengumuman"
                                        required
                                    />
                                    {errors.judul && (
                                        <p className="text-sm text-red-600 mt-1">{errors.judul}</p>
                                    )}
                                </div>

                                {/* Tipe Pengumuman */}
                                <div>
                                    <Label htmlFor="tipe_pengumuman">Tipe Pengumuman *</Label>
                                    <Select value={data.tipe_pengumuman} onValueChange={(value) => setData('tipe_pengumuman', value)}>
                                        <SelectTrigger className={errors.tipe_pengumuman ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih tipe pengumuman" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="informasi">📢 Informasi</SelectItem>
                                            <SelectItem value="urgent">🚨 Urgent</SelectItem>
                                            <SelectItem value="kegiatan">🎉 Kegiatan</SelectItem>
                                            <SelectItem value="keuangan">💰 Keuangan</SelectItem>
                                            <SelectItem value="umum">📢 Umum</SelectItem>
                                            <SelectItem value="rapat">📝 Rapat</SelectItem>
                                            <SelectItem value="keamanan">🔒 Keamanan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.tipe_pengumuman && (
                                        <p className="text-sm text-red-600 mt-1">{errors.tipe_pengumuman}</p>
                                    )}
                                </div>

                                {/* Target Audience */}
                                <div>
                                    <Label htmlFor="target_audience">Target Audience *</Label>
                                    <Select value={data.target_audience} onValueChange={(value) => setData('target_audience', value)}>
                                        <SelectTrigger className={errors.target_audience ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih target audience" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="semua">👥 Semua Warga</SelectItem>
                                            <SelectItem value="kepala_keluarga">👨‍👩‍👧‍👦 Kepala Keluarga</SelectItem>
                                            <SelectItem value="admin">⚙️ Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.target_audience && (
                                        <p className="text-sm text-red-600 mt-1">{errors.target_audience}</p>
                                    )}
                                </div>

                                {/* Tanggal Publish */}
                                <div>
                                    <Label htmlFor="publish_date">Tanggal Publish</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !data.publish_date && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {data.publish_date ? (
                                                    format(new Date(data.publish_date), "PPP", { locale: id })
                                                ) : (
                                                    <span>Pilih tanggal publish</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                selected={data.publish_date ? new Date(data.publish_date) : undefined}
                                                onSelect={(date) => setData('publish_date', date ? format(date, 'yyyy-MM-dd') : null)}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.publish_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.publish_date}</p>
                                    )}
                                </div>

                                {/* Tanggal Expire */}
                                <div>
                                    <Label htmlFor="expire_date">Tanggal Kadaluarsa</Label>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "w-full justify-start text-left font-normal",
                                                    !data.expire_date && "text-muted-foreground"
                                                )}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {data.expire_date ? (
                                                    format(new Date(data.expire_date), "PPP", { locale: id })
                                                ) : (
                                                    <span>Pilih tanggal kadaluarsa</span>
                                                )}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0">
                                            <Calendar
                                                mode="single"
                                                selected={data.expire_date ? new Date(data.expire_date) : undefined}
                                                onSelect={(date) => setData('expire_date', date ? format(date, 'yyyy-MM-dd') : null)}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {errors.expire_date && (
                                        <p className="text-sm text-red-600 mt-1">{errors.expire_date}</p>
                                    )}
                                </div>
                            </div>

                            {/* Konten */}
                            <div>
                                <Label htmlFor="konten">Konten Pengumuman *</Label>
                                <Textarea
                                    id="konten"
                                    value={data.konten}
                                    onChange={(e) => setData('konten', e.target.value)}
                                    className={errors.konten ? 'border-red-500' : ''}
                                    placeholder="Masukkan konten pengumuman"
                                    rows={6}
                                    required
                                />
                                {errors.konten && (
                                    <p className="text-sm text-red-600 mt-1">{errors.konten}</p>
                                )}
                            </div>

                            {/* Foto Kegiatan */}
                            <div>
                                <Label htmlFor="foto_kegiatan">Foto Kegiatan</Label>
                                {pengumuman.foto_kegiatan && (
                                    <div className="mb-2">
                                        <p className="text-sm text-muted-foreground">Foto saat ini:</p>
                                        <img
                                            src={`/storage/${pengumuman.foto_kegiatan}`}
                                            alt="Foto kegiatan"
                                            className="mt-1 h-20 w-20 object-cover rounded"
                                        />
                                    </div>
                                )}
                                <Input
                                    id="foto_kegiatan"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className={errors.foto_kegiatan ? 'border-red-500' : ''}
                                />
                                {errors.foto_kegiatan && (
                                    <p className="text-sm text-red-600 mt-1">{errors.foto_kegiatan}</p>
                                )}
                                <p className="text-sm text-muted-foreground mt-1">
                                    Format: JPEG, PNG, JPG, GIF. Maksimal 2MB. Kosongkan jika tidak ingin mengubah foto.
                                </p>
                            </div>

                            {/* Checkboxes */}
                            <div className="space-y-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_published"
                                        checked={data.is_published}
                                        onCheckedChange={(checked) => setData('is_published', !!checked)}
                                    />
                                    <Label htmlFor="is_published" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Publikasikan sekarang
                                    </Label>
                                </div>

                                {!isTelegramSent && (
                                    <div className="flex items-center space-x-2">
                                        <Checkbox
                                            id="send_telegram"
                                            checked={data.send_telegram}
                                            onCheckedChange={(checked) => setData('send_telegram', !!checked)}
                                        />
                                        <Label htmlFor="send_telegram" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                            📱 Kirim notifikasi ke Telegram
                                        </Label>
                                    </div>
                                )}

                                {data.send_telegram && !isTelegramSent && (
                                    <div className="ml-6 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                        <p className="text-sm text-blue-800">
                                            💬 Notifikasi akan dikirim ke semua warga yang telah menghubungkan akun Telegram mereka sesuai dengan target audience yang dipilih.
                                        </p>
                                    </div>
                                )}

                                {isTelegramSent && (
                                    <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                                        <p className="text-sm text-gray-600">
                                            ℹ️ Notifikasi Telegram sudah pernah dikirim untuk pengumuman ini. Untuk mengirim ulang, buat pengumuman baru.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end gap-4">
                                <Button variant="outline" type="button" asChild>
                                    <Link href={route('admin.pengumuman.index')}>
                                        Batal
                                    </Link>
                                </Button>
                                <Button type="submit" disabled={processing || !isFormValid}>
                                    <Save className="h-4 w-4 mr-2" />
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
