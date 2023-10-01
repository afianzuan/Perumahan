import React from 'react';
import { useForm, router } from '@inertiajs/react';
import { Link, usePage, Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Keuangan } from '@/types/keuangan';
import { PageProps } from '@/types';
import { ArrowLeft } from 'lucide-react';

interface Props extends PageProps {
    keuangan: Keuangan;
    jenisIurans: Record<string, string>;
}

export default function Edit() {
    const { keuangan, jenisIurans } = usePage<Props>().props;

    const { data, setData, processing, errors } = useForm({
        tipe_transaksi: keuangan.tipe_transaksi,
        jenis_iuran_id: keuangan.jenis_iuran_id || '',
        deskripsi: keuangan.deskripsi,
        nominal: keuangan.nominal,
        tanggal: keuangan.tanggal,
        sumber_dana: keuangan.sumber_dana || '',
        bukti_transaksi: null as File | null,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        // Untuk file upload dengan PUT method, kita perlu menggunakan post dengan _method
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('tipe_transaksi', data.tipe_transaksi);
        formData.append('jenis_iuran_id', data.jenis_iuran_id ? data.jenis_iuran_id.toString() : '');
        formData.append('deskripsi', data.deskripsi);
        formData.append('nominal', data.nominal.toString());
        formData.append('tanggal', data.tanggal);
        formData.append('sumber_dana', data.sumber_dana || '');

        if (data.bukti_transaksi) {
            formData.append('bukti_transaksi', data.bukti_transaksi);
        }

        router.post(route('admin.keuangan.update', keuangan.id), formData);
    }

    return (
        <AppLayout>
            <Head title="Edit Transaksi Keuangan" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('admin.keuangan.index')}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Transaksi Keuangan</h1>
                        <p className="text-muted-foreground">
                            Edit data transaksi keuangan yang telah ada
                        </p>
                    </div>
                </div>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Form Edit Transaksi</CardTitle>
                        <CardDescription>
                            Ubah data transaksi keuangan sesuai kebutuhan
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="tipe_transaksi">Tipe Transaksi</Label>
                                <Select
                                    value={data.tipe_transaksi}
                                    onValueChange={(value) => setData('tipe_transaksi', value as 'pemasukan' | 'pengeluaran')}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih tipe transaksi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pemasukan">Pemasukan</SelectItem>
                                        <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.tipe_transaksi && <div className="text-red-500 text-sm">{errors.tipe_transaksi}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="jenis_iuran_id">Jenis Iuran (Opsional)</Label>
                                <Select
                                    value={data.jenis_iuran_id ? data.jenis_iuran_id.toString() : 'none'}
                                    onValueChange={(value) => setData('jenis_iuran_id', value === 'none' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="-- Pilih Jenis Iuran --" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">-- Tidak Ada --</SelectItem>
                                        {Object.entries(jenisIurans).map(([id, name]) => (
                                            <SelectItem key={id} value={id}>{name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.jenis_iuran_id && <div className="text-red-500 text-sm">{errors.jenis_iuran_id}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nominal">Nominal</Label>
                                <Input
                                    id="nominal"
                                    type="number"
                                    value={data.nominal}
                                    onChange={e => setData('nominal', parseFloat(e.target.value) || 0)}
                                    placeholder="Masukkan nominal"
                                />
                                {errors.nominal && <div className="text-red-500 text-sm">{errors.nominal}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tanggal">Tanggal</Label>
                                <Input
                                    id="tanggal"
                                    type="date"
                                    value={data.tanggal}
                                    onChange={e => setData('tanggal', e.target.value)}
                                />
                                {errors.tanggal && <div className="text-red-500 text-sm">{errors.tanggal}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deskripsi">Deskripsi</Label>
                                <Textarea
                                    id="deskripsi"
                                    value={data.deskripsi}
                                    onChange={e => setData('deskripsi', e.target.value)}
                                    placeholder="Masukkan deskripsi transaksi"
                                    rows={3}
                                />
                                {errors.deskripsi && <div className="text-red-500 text-sm">{errors.deskripsi}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="sumber_dana">Sumber Dana (opsional)</Label>
                                <Input
                                    id="sumber_dana"
                                    type="text"
                                    value={data.sumber_dana}
                                    onChange={e => setData('sumber_dana', e.target.value)}
                                    placeholder="Masukkan sumber dana"
                                />
                                {errors.sumber_dana && <div className="text-red-500 text-sm">{errors.sumber_dana}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bukti_transaksi">Bukti Transaksi (opsional)</Label>
                                {keuangan.bukti_transaksi && (
                                    <div className="mb-2">
                                        <p className="text-sm text-muted-foreground mb-2">Bukti transaksi saat ini:</p>
                                        <img
                                            src={`/storage/${keuangan.bukti_transaksi}`}
                                            alt="Bukti Transaksi"
                                            className="max-w-xs max-h-32 object-contain rounded border"
                                        />
                                    </div>
                                )}
                                <Input
                                    id="bukti_transaksi"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        setData('bukti_transaksi', file);
                                    }}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Upload gambar bukti transaksi baru (JPG, PNG, dll.) - kosongkan jika tidak ingin mengubah
                                </p>
                                {errors.bukti_transaksi && <div className="text-red-500 text-sm">{errors.bukti_transaksi}</div>}
                            </div>

                            <div className="flex items-center space-x-4 pt-4">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('admin.keuangan.index')}>Batal</Link>
                                </Button>
                                <Button type="submit" disabled={processing}>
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
