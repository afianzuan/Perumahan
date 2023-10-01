import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Plus, X } from 'lucide-react';
import { useState } from 'react';

interface Warga {
    id: number;
    nik: string;
    nama_lengkap: string;
    status_dalam_keluarga: string;
}

interface KartuKeluarga {
    id: number;
    no_kk: string;
    kepala_keluarga_nik?: string;
    nama_kepala_keluarga?: string;
    alamat: string;
    rt: string;
    rw: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
    no_rumah?: string;
    blok_rumah?: string;
    status_rumah?: string;
    plat_kendaraan?: string[];
}

interface Props extends PageProps {
    kartuKeluarga: KartuKeluarga;
    warga: Warga;
    enumOptions: {
        jenisKelamin: Record<string, string>;
        statusPernikahan: Record<string, string>;
        pendidikan: Record<string, string>;
        agama: Record<string, string>;
        statusRumah: Record<string, string>;
        statusDalamKeluarga: Record<string, string>;
        statusDalamKeluargaForNewMember: Record<string, string>;
        statusWarga: Record<string, string>;
        statusKK: Record<string, string>;
    };
}

export default function EditKeluarga({ kartuKeluarga, warga, enumOptions }: Props) {
    const [platKendaraan, setPlatKendaraan] = useState<string[]>(
        kartuKeluarga.plat_kendaraan || ['']
    );

    const { data, setData, put, processing, errors } = useForm({
        alamat: kartuKeluarga.alamat || '',
        rt: kartuKeluarga.rt || '',
        rw: kartuKeluarga.rw || '',
        kelurahan: kartuKeluarga.kelurahan || '',
        kecamatan: kartuKeluarga.kecamatan || '',
        kota: kartuKeluarga.kota || '',
        provinsi: kartuKeluarga.provinsi || '',
        kode_pos: kartuKeluarga.kode_pos || '',
        no_rumah: kartuKeluarga.no_rumah || '',
        blok_rumah: kartuKeluarga.blok_rumah || '',
        status_rumah: kartuKeluarga.status_rumah || '',
        plat_kendaraan: kartuKeluarga.plat_kendaraan || [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Filter out empty plat numbers
        const filteredPlat = platKendaraan.filter(plat => plat.trim() !== '');

        // Update form data with filtered plat
        setData('plat_kendaraan', filteredPlat);

        put(route('warga.keluarga.update', kartuKeluarga.id));
    };

    const addPlatField = () => {
        setPlatKendaraan([...platKendaraan, '']);
    };

    const removePlatField = (index: number) => {
        const newPlat = platKendaraan.filter((_, i) => i !== index);
        setPlatKendaraan(newPlat);
        setData('plat_kendaraan', newPlat);
    };

    const updatePlatField = (index: number, value: string) => {
        const newPlat = [...platKendaraan];
        newPlat[index] = value;
        setPlatKendaraan(newPlat);
        setData('plat_kendaraan', newPlat);
    };

    return (
        <AppLayout>
            <Head title="Edit Kartu Keluarga" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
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
                            <h1 className="text-3xl font-bold tracking-tight">Edit Kartu Keluarga</h1>
                            <p className="text-muted-foreground">
                                Edit data kartu keluarga nomor: {kartuKeluarga.no_kk}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Data Kartu Keluarga</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Basic Info */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <Label htmlFor="no_kk">Nomor Kartu Keluarga</Label>
                                    <Input
                                        id="no_kk"
                                        value={kartuKeluarga.no_kk}
                                        disabled
                                        className="bg-gray-50"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="kepala_keluarga">Kepala Keluarga</Label>
                                    <Input
                                        id="kepala_keluarga"
                                        value={kartuKeluarga.nama_kepala_keluarga || warga.nama_lengkap}
                                        disabled
                                        className="bg-gray-50"
                                    />
                                </div>
                            </div>

                            {/* Address */}
                            <div>
                                <Label htmlFor="alamat">Alamat Lengkap</Label>
                                <Input
                                    id="alamat"
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    placeholder="Masukkan alamat lengkap"
                                />
                                {errors.alamat && <p className="text-sm text-red-600 mt-1">{errors.alamat}</p>}
                            </div>

                            <div className="grid md:grid-cols-4 gap-4">
                                <div>
                                    <Label htmlFor="rt">RT</Label>
                                    <Input
                                        id="rt"
                                        value={data.rt}
                                        onChange={(e) => setData('rt', e.target.value)}
                                        placeholder="001"
                                        maxLength={3}
                                    />
                                    {errors.rt && <p className="text-sm text-red-600 mt-1">{errors.rt}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="rw">RW</Label>
                                    <Input
                                        id="rw"
                                        value={data.rw}
                                        onChange={(e) => setData('rw', e.target.value)}
                                        placeholder="001"
                                        maxLength={3}
                                    />
                                    {errors.rw && <p className="text-sm text-red-600 mt-1">{errors.rw}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="no_rumah">No. Rumah</Label>
                                    <Input
                                        id="no_rumah"
                                        value={data.no_rumah}
                                        onChange={(e) => setData('no_rumah', e.target.value)}
                                        placeholder="123"
                                    />
                                    {errors.no_rumah && <p className="text-sm text-red-600 mt-1">{errors.no_rumah}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="blok_rumah">Blok Rumah</Label>
                                    <Input
                                        id="blok_rumah"
                                        value={data.blok_rumah}
                                        onChange={(e) => setData('blok_rumah', e.target.value)}
                                        placeholder="A1"
                                    />
                                    {errors.blok_rumah && <p className="text-sm text-red-600 mt-1">{errors.blok_rumah}</p>}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="kelurahan">Kelurahan/Desa</Label>
                                    <Input
                                        id="kelurahan"
                                        value={data.kelurahan}
                                        onChange={(e) => setData('kelurahan', e.target.value)}
                                        placeholder="Kelurahan/Desa"
                                    />
                                    {errors.kelurahan && <p className="text-sm text-red-600 mt-1">{errors.kelurahan}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="kecamatan">Kecamatan</Label>
                                    <Input
                                        id="kecamatan"
                                        value={data.kecamatan}
                                        onChange={(e) => setData('kecamatan', e.target.value)}
                                        placeholder="Kecamatan"
                                    />
                                    {errors.kecamatan && <p className="text-sm text-red-600 mt-1">{errors.kecamatan}</p>}
                                </div>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                <div>
                                    <Label htmlFor="kota">Kota/Kabupaten</Label>
                                    <Input
                                        id="kota"
                                        value={data.kota}
                                        onChange={(e) => setData('kota', e.target.value)}
                                        placeholder="Kota/Kabupaten"
                                    />
                                    {errors.kota && <p className="text-sm text-red-600 mt-1">{errors.kota}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="provinsi">Provinsi</Label>
                                    <Input
                                        id="provinsi"
                                        value={data.provinsi}
                                        onChange={(e) => setData('provinsi', e.target.value)}
                                        placeholder="Provinsi"
                                    />
                                    {errors.provinsi && <p className="text-sm text-red-600 mt-1">{errors.provinsi}</p>}
                                </div>
                                <div>
                                    <Label htmlFor="kode_pos">Kode Pos</Label>
                                    <Input
                                        id="kode_pos"
                                        value={data.kode_pos}
                                        onChange={(e) => setData('kode_pos', e.target.value)}
                                        placeholder="12345"
                                        maxLength={10}
                                    />
                                    {errors.kode_pos && <p className="text-sm text-red-600 mt-1">{errors.kode_pos}</p>}
                                </div>
                            </div>

                            {/* Property Status */}
                            <div>
                                <Label htmlFor="status_rumah">Status Rumah</Label>
                                <Select value={data.status_rumah} onValueChange={(value) => setData('status_rumah', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih status rumah" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(enumOptions.statusRumah).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>{label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.status_rumah && <p className="text-sm text-red-600 mt-1">{errors.status_rumah}</p>}
                            </div>

                            {/* Vehicle Plates */}
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <Label>Plat Kendaraan</Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addPlatField}
                                    >
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah Plat
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {platKendaraan.map((plat, index) => (
                                        <div key={index} className="flex gap-2">
                                            <Input
                                                value={plat}
                                                onChange={(e) => updatePlatField(index, e.target.value)}
                                                placeholder="Masukkan nomor plat kendaraan"
                                                maxLength={15}
                                                className="flex-1"
                                            />
                                            {platKendaraan.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => removePlatField(index)}
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                                {errors.plat_kendaraan && <p className="text-sm text-red-600 mt-1">{errors.plat_kendaraan}</p>}
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end gap-4 pt-6">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    <Save className="h-4 w-4 mr-2" />
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}
