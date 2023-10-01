import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { PageProps } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Plus } from 'lucide-react';

interface Props extends PageProps {
    enumOptions: {
        jenisKelamin: Record<string, string>;
        statusPernikahan: Record<string, string>;
        pendidikan: Record<string, string>;
        agama: Record<string, string>;
        statusDalamKeluargaForNewMember: Record<string, string>;
    };
}

export default function AddMember({ enumOptions }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        nik: '',
        nama_lengkap: '',
        tempat_lahir: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
        agama: '',
        status_pernikahan: '',
        pekerjaan: '',
        pendidikan: '',
        status_dalam_keluarga: '',
        no_telp: '',
        email: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('warga.keluarga.add-member'));
    };

    return (
        <AppLayout>
            <Head title="Tambah Anggota Keluarga" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Anggota Keluarga</h1>
                        <p className="text-muted-foreground">
                            Tambahkan anggota baru ke dalam kartu keluarga Anda.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Anggota Keluarga</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="nik">NIK *</Label>
                                <Input
                                    id="nik"
                                    value={data.nik}
                                    onChange={(e) => setData('nik', e.target.value)}
                                    maxLength={16}
                                />
                                {errors.nik && <p className="text-sm text-red-600">{errors.nik}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
                                    <Input
                                        id="nama_lengkap"
                                        value={data.nama_lengkap}
                                        onChange={(e) => setData('nama_lengkap', e.target.value)}
                                    />
                                    {errors.nama_lengkap && <p className="text-sm text-red-600">{errors.nama_lengkap}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="jenis_kelamin">Jenis Kelamin *</Label>
                                    <Select value={data.jenis_kelamin} onValueChange={(value) => setData('jenis_kelamin', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="L">Laki-laki</SelectItem>
                                            <SelectItem value="P">Perempuan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.jenis_kelamin && <p className="text-sm text-red-600">{errors.jenis_kelamin}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="tempat_lahir">Tempat Lahir *</Label>
                                    <Input
                                        id="tempat_lahir"
                                        value={data.tempat_lahir}
                                        onChange={(e) => setData('tempat_lahir', e.target.value)}
                                    />
                                    {errors.tempat_lahir && <p className="text-sm text-red-600">{errors.tempat_lahir}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
                                    <Input
                                        id="tanggal_lahir"
                                        type="date"
                                        value={data.tanggal_lahir}
                                        onChange={(e) => setData('tanggal_lahir', e.target.value)}
                                    />
                                    {errors.tanggal_lahir && <p className="text-sm text-red-600">{errors.tanggal_lahir}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="agama">Agama *</Label>
                                    <Select value={data.agama} onValueChange={(value) => setData('agama', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.agama).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.agama && <p className="text-sm text-red-600">{errors.agama}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="status_pernikahan">Status Pernikahan *</Label>
                                    <Select value={data.status_pernikahan} onValueChange={(value) => setData('status_pernikahan', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.statusPernikahan).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.status_pernikahan && <p className="text-sm text-red-600">{errors.status_pernikahan}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="pekerjaan">Pekerjaan *</Label>
                                    <Input
                                        id="pekerjaan"
                                        value={data.pekerjaan}
                                        onChange={(e) => setData('pekerjaan', e.target.value)}
                                    />
                                    {errors.pekerjaan && <p className="text-sm text-red-600">{errors.pekerjaan}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="pendidikan">Pendidikan *</Label>
                                    <Select value={data.pendidikan} onValueChange={(value) => setData('pendidikan', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(enumOptions.pendidikan).map(([value, label]) => (
                                                <SelectItem key={value} value={value}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.pendidikan && <p className="text-sm text-red-600">{errors.pendidikan}</p>}
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="status_dalam_keluarga">Status dalam Keluarga *</Label>
                                <Select value={data.status_dalam_keluarga} onValueChange={(value) => setData('status_dalam_keluarga', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(enumOptions.statusDalamKeluargaForNewMember).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.status_dalam_keluarga && <p className="text-sm text-red-600">{errors.status_dalam_keluarga}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="no_telp">No. Telepon</Label>
                                    <Input
                                        id="no_telp"
                                        value={data.no_telp}
                                        onChange={(e) => setData('no_telp', e.target.value)}
                                    />
                                    {errors.no_telp && <p className="text-sm text-red-600">{errors.no_telp}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                    />
                                    {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.history.back()}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menambahkan...' : (
                                <span className="flex items-center"><Plus className="h-4 w-4 mr-2" />Tambah Anggota</span>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}