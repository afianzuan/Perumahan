import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Link, usePage, Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

interface Props {
    [key: string]: unknown;
    jenisIurans: Record<string, string>;
    errors?: Record<string, string>;
}

interface FormData {
    tipe_transaksi: 'pemasukan' | 'pengeluaran';
    jenis_iuran_id: string;
    deskripsi: string;
    nominal: string;
    tanggal: string;
    sumber_dana: string;
    bukti_transaksi: File | null;
}

export default function Create() {
    const { jenisIurans, errors } = usePage<Props>().props;
    const [form, setForm] = useState<FormData>({
        tipe_transaksi: 'pemasukan',
        jenis_iuran_id: '',
        deskripsi: '',
        nominal: '',
        tanggal: '',
        sumber_dana: '',
        bukti_transaksi: null,
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const formData = new FormData();
        formData.append('tipe_transaksi', form.tipe_transaksi);
        formData.append('jenis_iuran_id', form.jenis_iuran_id === 'none' ? '' : form.jenis_iuran_id);
        formData.append('deskripsi', form.deskripsi);
        formData.append('nominal', form.nominal);
        formData.append('tanggal', form.tanggal);
        formData.append('sumber_dana', form.sumber_dana);

        if (form.bukti_transaksi) {
            formData.append('bukti_transaksi', form.bukti_transaksi);
        }

        router.post(route('admin.keuangan.store'), formData);
    }

    return (
        <AppLayout>
            <Head title="Tambah Transaksi Keuangan" />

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
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Transaksi Keuangan</h1>
                        <p className="text-muted-foreground">
                            Tambahkan transaksi keuangan baru untuk mencatat pemasukan atau pengeluaran
                        </p>
                    </div>
                </div>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle>Form Transaksi Keuangan</CardTitle>
                        <CardDescription>
                            Lengkapi form di bawah ini untuk menambah transaksi keuangan baru
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="tipe_transaksi">Tipe Transaksi</Label>
                                <Select
                                    value={form.tipe_transaksi}
                                    onValueChange={(value) => setForm({ ...form, tipe_transaksi: value as 'pemasukan' | 'pengeluaran' })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih tipe transaksi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pemasukan">Pemasukan</SelectItem>
                                        <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors?.tipe_transaksi && <div className="text-red-500 text-sm">{errors.tipe_transaksi}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="jenis_iuran_id">Jenis Iuran (Opsional)</Label>
                                <Select
                                    value={form.jenis_iuran_id || 'none'}
                                    onValueChange={(value) => setForm({ ...form, jenis_iuran_id: value === 'none' ? '' : value })}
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
                                {errors?.jenis_iuran_id && <div className="text-red-500 text-sm">{errors.jenis_iuran_id}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nominal">Nominal</Label>
                                <Input
                                    id="nominal"
                                    name="nominal"
                                    type="number"
                                    value={form.nominal}
                                    onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                                    placeholder="Masukkan nominal"
                                />
                                {errors?.nominal && <div className="text-red-500 text-sm">{errors.nominal}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tanggal">Tanggal</Label>
                                <Input
                                    id="tanggal"
                                    name="tanggal"
                                    type="date"
                                    value={form.tanggal}
                                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                                />
                                {errors?.tanggal && <div className="text-red-500 text-sm">{errors.tanggal}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deskripsi">Deskripsi</Label>
                                <Textarea
                                    id="deskripsi"
                                    name="deskripsi"
                                    value={form.deskripsi}
                                    onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                                    placeholder="Masukkan deskripsi transaksi"
                                    rows={3}
                                />
                                {errors?.deskripsi && <div className="text-red-500 text-sm">{errors.deskripsi}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="sumber_dana">Sumber Dana (opsional)</Label>
                                <Input
                                    id="sumber_dana"
                                    name="sumber_dana"
                                    type="text"
                                    value={form.sumber_dana}
                                    onChange={(e) => setForm({ ...form, sumber_dana: e.target.value })}
                                    placeholder="Masukkan sumber dana"
                                />
                                {errors?.sumber_dana && <div className="text-red-500 text-sm">{errors.sumber_dana}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bukti_transaksi">Bukti Transaksi (opsional)</Label>
                                <Input
                                    id="bukti_transaksi"
                                    name="bukti_transaksi"
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        setForm({ ...form, bukti_transaksi: file });
                                    }}
                                />
                                {errors?.bukti_transaksi && <div className="text-red-500 text-sm">{errors.bukti_transaksi}</div>}
                                <p className="text-sm text-muted-foreground">
                                    Upload gambar bukti transaksi (JPG, PNG, dll.)
                                </p>
                            </div>

                            <div className="flex items-center space-x-4 pt-4">
                                <Button type="button" variant="outline" asChild>
                                    <Link href={route('admin.keuangan.index')}>Batal</Link>
                                </Button>
                                <Button type="submit">Simpan Transaksi</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
