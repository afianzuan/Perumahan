import React, { FormEvent } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import { JenisIuran, JenisIuranFormData } from '@/types/jenis-iuran';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Save, Receipt } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface Props extends PageProps {
    jenisIuran: JenisIuran;
}

export default function JenisIuranEdit({ jenisIuran }: Props) {
    const { data, setData, put, processing, errors } = useForm<JenisIuranFormData>({
        nama_iuran: jenisIuran.nama_iuran,
        deskripsi: jenisIuran.deskripsi || '',
        nominal_per_kk: jenisIuran.nominal_per_kk,
        periode: jenisIuran.periode,
        is_active: jenisIuran.is_active,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(route('admin.jenis-iuran.update', jenisIuran.id));
    };

    return (
        <AppLayout>
            <Head title={`Edit Jenis Iuran - ${jenisIuran.nama_iuran}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('admin.jenis-iuran.index')}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Jenis Iuran</h1>
                        <p className="text-muted-foreground">
                            {jenisIuran.nama_iuran}
                        </p>
                    </div>
                </div>

                {/* Form */}
                <div className="max-w-2xl">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Receipt className="h-5 w-5" />
                                Informasi Jenis Iuran
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="nama_iuran">
                                        Nama Iuran <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="nama_iuran"
                                        type="text"
                                        value={data.nama_iuran}
                                        onChange={(e) => setData('nama_iuran', e.target.value)}
                                        placeholder="Contoh: Iuran Keamanan, Iuran Kebersihan"
                                        required
                                    />
                                    {errors.nama_iuran && (
                                        <p className="text-sm text-red-600">{errors.nama_iuran}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="deskripsi">Deskripsi</Label>
                                    <Textarea
                                        id="deskripsi"
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        placeholder="Deskripsi singkat tentang jenis iuran ini..."
                                        rows={3}
                                    />
                                    {errors.deskripsi && (
                                        <p className="text-sm text-red-600">{errors.deskripsi}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="nominal_per_kk">
                                            Nominal per KK <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="nominal_per_kk"
                                            type="number"
                                            min="0"
                                            step="1000"
                                            value={data.nominal_per_kk}
                                            onChange={(e) => setData('nominal_per_kk', Number(e.target.value))}
                                            placeholder="0"
                                            required
                                        />
                                        {data.nominal_per_kk > 0 && (
                                            <p className="text-sm text-muted-foreground">
                                                {formatCurrency(data.nominal_per_kk)}
                                            </p>
                                        )}
                                        {errors.nominal_per_kk && (
                                            <p className="text-sm text-red-600">{errors.nominal_per_kk}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="periode">
                                            Periode Pembayaran <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={data.periode}
                                            onValueChange={(value) => setData('periode', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="bulanan">Bulanan</SelectItem>
                                                <SelectItem value="tahunan">Tahunan</SelectItem>
                                                <SelectItem value="sekali">Sekali Bayar</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.periode && (
                                            <p className="text-sm text-red-600">{errors.periode}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="is_active"
                                        checked={data.is_active}
                                        onCheckedChange={(checked) => setData('is_active', checked as boolean)}
                                    />
                                    <Label htmlFor="is_active" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Aktifkan jenis iuran ini
                                    </Label>
                                </div>

                                <div className="flex gap-2 pt-4">
                                    <Button type="submit" disabled={processing}>
                                        <Save className="h-4 w-4 mr-2" />
                                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                    </Button>
                                    <Button type="button" variant="outline" asChild>
                                        <Link href={route('admin.jenis-iuran.index')}>
                                            Batal
                                        </Link>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Info Card */}
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle className="text-sm">Informasi Tambahan</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-muted-foreground">
                            <p>
                                <span className="font-medium">Dibuat:</span> {' '}
                                {new Date(jenisIuran.created_at).toLocaleString('id-ID')}
                            </p>
                            <p>
                                <span className="font-medium">Terakhir Diupdate:</span> {' '}
                                {new Date(jenisIuran.updated_at).toLocaleString('id-ID')}
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
