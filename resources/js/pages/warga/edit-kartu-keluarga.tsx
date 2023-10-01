import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { PageProps } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Plus, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

interface Warga {
    id: number;
    nik: string;
    nama_lengkap: string;
    jenis_kelamin: 'L' | 'P' | 'Laki-laki' | 'Perempuan';
    tempat_lahir: string;
    tanggal_lahir: string;
    agama: string;
    status_pernikahan: string;
    pekerjaan: string;
    pendidikan: string;
    status_dalam_keluarga: string;
    status_warga: string;
    no_telp?: string;
    email?: string;
    umur: number;
}

interface KartuKeluarga {
    id: number;
    no_kk: string;
    kepala_keluarga_nik?: string;
    nama_kepala_keluarga?: string;
    nama_istri?: string;
    nama_anak?: string;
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
    status_kk: 'active' | 'moved' | 'inactive';
    status_rumah?: 'milik_sendiri' | 'sewa' | 'kontrak' | 'menumpang' | 'lainnya';
    plat_kendaraan?: string[];
    tgl_pindah?: string;
}

interface Props extends PageProps {
    kartuKeluarga: KartuKeluarga;
    availableWarga: Warga[];
}

export default function EditKartuKeluargaPage({ kartuKeluarga, availableWarga }: Props) {
    const [platKendaraan, setPlatKendaraan] = useState<string[]>(
        kartuKeluarga.plat_kendaraan || []
    );
    const [newPlat, setNewPlat] = useState('');

    const { data, setData, put, processing, errors } = useForm({
        no_kk: kartuKeluarga.no_kk || '',
        kepala_keluarga_nik: kartuKeluarga.kepala_keluarga_nik || '',
        nama_kepala_keluarga: kartuKeluarga.nama_kepala_keluarga || '',
        nama_istri: kartuKeluarga.nama_istri || '',
        nama_anak: kartuKeluarga.nama_anak || '',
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
        status_kk: kartuKeluarga.status_kk || 'active',
        status_rumah: kartuKeluarga.status_rumah || '',
        plat_kendaraan: platKendaraan,
        tgl_pindah: kartuKeluarga.tgl_pindah || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('warga.keluarga.update', kartuKeluarga.id), {
            onSuccess: () => {
                toast.success('Data kartu keluarga berhasil diperbarui');
                router.visit(route('warga.keluarga'));
            },
            onError: () => {
                toast.error('Gagal memperbarui data kartu keluarga');
            }
        });
    };

    const addPlatKendaraan = () => {
        if (newPlat.trim() && !platKendaraan.includes(newPlat.trim())) {
            const updatedPlat = [...platKendaraan, newPlat.trim()];
            setPlatKendaraan(updatedPlat);
            setData('plat_kendaraan', updatedPlat);
            setNewPlat('');
        }
    };

    const removePlatKendaraan = (index: number) => {
        const updatedPlat = platKendaraan.filter((_, i) => i !== index);
        setPlatKendaraan(updatedPlat);
        setData('plat_kendaraan', updatedPlat);
    };

    const handleKepalaKeluargaChange = (nik: string) => {
        setData('kepala_keluarga_nik', nik);
        const warga = availableWarga.find(w => w.nik === nik);
        if (warga) {
            setData('nama_kepala_keluarga', warga.nama_lengkap);
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: route('warga.dashboard') },
                { title: 'Kartu Keluarga', href: route('warga.keluarga') },
                { title: 'Edit Kartu Keluarga', href: '#' }
            ]}
        >
            <Head title="Edit Kartu Keluarga" />

            <div className="space-y-6">
                <div className="flex items-center gap-4 mb-6">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.visit(route('warga.keluarga'))}
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Button>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Edit Kartu Keluarga
                    </h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Informasi Dasar Kartu Keluarga */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Dasar Kartu Keluarga</CardTitle>
                            <CardDescription>
                                Data dasar kartu keluarga dan kepala keluarga
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="no_kk">Nomor Kartu Keluarga</Label>
                                    <Input
                                        id="no_kk"
                                        type="text"
                                        value={data.no_kk}
                                        onChange={(e) => setData('no_kk', e.target.value)}
                                        className={errors.no_kk ? 'border-red-500' : ''}
                                        maxLength={16}
                                    />
                                    {errors.no_kk && (
                                        <p className="text-sm text-red-500 mt-1">{errors.no_kk}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="kepala_keluarga_nik">Kepala Keluarga</Label>
                                    <Select
                                        value={data.kepala_keluarga_nik}
                                        onValueChange={handleKepalaKeluargaChange}
                                    >
                                        <SelectTrigger className={errors.kepala_keluarga_nik ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih Kepala Keluarga" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableWarga.map((warga) => (
                                                <SelectItem key={warga.nik} value={warga.nik}>
                                                    {warga.nama_lengkap} ({warga.nik})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.kepala_keluarga_nik && (
                                        <p className="text-sm text-red-500 mt-1">{errors.kepala_keluarga_nik}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="status_kk">Status Kartu Keluarga</Label>
                                    <Select
                                        value={data.status_kk}
                                        onValueChange={(value) => setData('status_kk', value as 'active' | 'moved' | 'inactive')}
                                    >
                                        <SelectTrigger className={errors.status_kk ? 'border-red-500' : ''}>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Aktif</SelectItem>
                                            <SelectItem value="moved">Pindah</SelectItem>
                                            <SelectItem value="inactive">Tidak Aktif</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status_kk && (
                                        <p className="text-sm text-red-500 mt-1">{errors.status_kk}</p>
                                    )}
                                </div>

                                {data.status_kk === 'moved' && (
                                    <div>
                                        <Label htmlFor="tgl_pindah">Tanggal Pindah</Label>
                                        <Input
                                            id="tgl_pindah"
                                            type="date"
                                            value={data.tgl_pindah}
                                            onChange={(e) => setData('tgl_pindah', e.target.value)}
                                            className={errors.tgl_pindah ? 'border-red-500' : ''}
                                        />
                                        {errors.tgl_pindah && (
                                            <p className="text-sm text-red-500 mt-1">{errors.tgl_pindah}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Informasi Keluarga */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Keluarga</CardTitle>
                            <CardDescription>
                                Data nama anggota keluarga
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="nama_kepala_keluarga">Nama Kepala Keluarga</Label>
                                    <Input
                                        id="nama_kepala_keluarga"
                                        type="text"
                                        value={data.nama_kepala_keluarga}
                                        onChange={(e) => setData('nama_kepala_keluarga', e.target.value)}
                                        className={errors.nama_kepala_keluarga ? 'border-red-500' : ''}
                                    />
                                    {errors.nama_kepala_keluarga && (
                                        <p className="text-sm text-red-500 mt-1">{errors.nama_kepala_keluarga}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="nama_istri">Nama Istri</Label>
                                    <Input
                                        id="nama_istri"
                                        type="text"
                                        value={data.nama_istri}
                                        onChange={(e) => setData('nama_istri', e.target.value)}
                                        className={errors.nama_istri ? 'border-red-500' : ''}
                                    />
                                    {errors.nama_istri && (
                                        <p className="text-sm text-red-500 mt-1">{errors.nama_istri}</p>
                                    )}
                                </div>

                                <div className="md:col-span-2">
                                    <Label htmlFor="nama_anak">Nama Anak-anak</Label>
                                    <Textarea
                                        id="nama_anak"
                                        value={data.nama_anak}
                                        onChange={(e) => setData('nama_anak', e.target.value)}
                                        placeholder="Pisahkan dengan koma jika lebih dari satu"
                                        className={errors.nama_anak ? 'border-red-500' : ''}
                                        rows={3}
                                    />
                                    {errors.nama_anak && (
                                        <p className="text-sm text-red-500 mt-1">{errors.nama_anak}</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Alamat */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Alamat Lengkap</CardTitle>
                            <CardDescription>
                                Informasi alamat tempat tinggal
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="alamat">Alamat</Label>
                                <Textarea
                                    id="alamat"
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    className={errors.alamat ? 'border-red-500' : ''}
                                    rows={3}
                                />
                                {errors.alamat && (
                                    <p className="text-sm text-red-500 mt-1">{errors.alamat}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <Label htmlFor="rt">RT</Label>
                                    <Input
                                        id="rt"
                                        type="text"
                                        value={data.rt}
                                        onChange={(e) => setData('rt', e.target.value)}
                                        className={errors.rt ? 'border-red-500' : ''}
                                        maxLength={3}
                                    />
                                    {errors.rt && (
                                        <p className="text-sm text-red-500 mt-1">{errors.rt}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="rw">RW</Label>
                                    <Input
                                        id="rw"
                                        type="text"
                                        value={data.rw}
                                        onChange={(e) => setData('rw', e.target.value)}
                                        className={errors.rw ? 'border-red-500' : ''}
                                        maxLength={3}
                                    />
                                    {errors.rw && (
                                        <p className="text-sm text-red-500 mt-1">{errors.rw}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="no_rumah">No. Rumah</Label>
                                    <Input
                                        id="no_rumah"
                                        type="text"
                                        value={data.no_rumah}
                                        onChange={(e) => setData('no_rumah', e.target.value)}
                                        className={errors.no_rumah ? 'border-red-500' : ''}
                                    />
                                    {errors.no_rumah && (
                                        <p className="text-sm text-red-500 mt-1">{errors.no_rumah}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="blok_rumah">Blok Rumah</Label>
                                    <Input
                                        id="blok_rumah"
                                        type="text"
                                        value={data.blok_rumah}
                                        onChange={(e) => setData('blok_rumah', e.target.value)}
                                        className={errors.blok_rumah ? 'border-red-500' : ''}
                                    />
                                    {errors.blok_rumah && (
                                        <p className="text-sm text-red-500 mt-1">{errors.blok_rumah}</p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="kelurahan">Kelurahan</Label>
                                    <Input
                                        id="kelurahan"
                                        type="text"
                                        value={data.kelurahan}
                                        onChange={(e) => setData('kelurahan', e.target.value)}
                                        className={errors.kelurahan ? 'border-red-500' : ''}
                                    />
                                    {errors.kelurahan && (
                                        <p className="text-sm text-red-500 mt-1">{errors.kelurahan}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="kecamatan">Kecamatan</Label>
                                    <Input
                                        id="kecamatan"
                                        type="text"
                                        value={data.kecamatan}
                                        onChange={(e) => setData('kecamatan', e.target.value)}
                                        className={errors.kecamatan ? 'border-red-500' : ''}
                                    />
                                    {errors.kecamatan && (
                                        <p className="text-sm text-red-500 mt-1">{errors.kecamatan}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="kota">Kota</Label>
                                    <Input
                                        id="kota"
                                        type="text"
                                        value={data.kota}
                                        onChange={(e) => setData('kota', e.target.value)}
                                        className={errors.kota ? 'border-red-500' : ''}
                                    />
                                    {errors.kota && (
                                        <p className="text-sm text-red-500 mt-1">{errors.kota}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="provinsi">Provinsi</Label>
                                    <Input
                                        id="provinsi"
                                        type="text"
                                        value={data.provinsi}
                                        onChange={(e) => setData('provinsi', e.target.value)}
                                        className={errors.provinsi ? 'border-red-500' : ''}
                                    />
                                    {errors.provinsi && (
                                        <p className="text-sm text-red-500 mt-1">{errors.provinsi}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="kode_pos">Kode Pos</Label>
                                    <Input
                                        id="kode_pos"
                                        type="text"
                                        value={data.kode_pos}
                                        onChange={(e) => setData('kode_pos', e.target.value)}
                                        className={errors.kode_pos ? 'border-red-500' : ''}
                                    />
                                    {errors.kode_pos && (
                                        <p className="text-sm text-red-500 mt-1">{errors.kode_pos}</p>
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="status_rumah">Status Rumah</Label>
                                    <Select
                                        value={data.status_rumah}
                                        onValueChange={(value) => setData('status_rumah', value as 'milik_sendiri' | 'sewa' | 'kontrak' | 'menumpang' | 'lainnya')}
                                    >
                                        <SelectTrigger className={errors.status_rumah ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih Status Rumah" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="milik_sendiri">Milik Sendiri</SelectItem>
                                            <SelectItem value="sewa">Sewa</SelectItem>
                                            <SelectItem value="kontrak">Kontrak</SelectItem>
                                            <SelectItem value="menumpang">Menumpang</SelectItem>
                                            <SelectItem value="lainnya">Lainnya</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status_rumah && (
                                        <p className="text-sm text-red-500 mt-1">{errors.status_rumah}</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Plat Kendaraan */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Plat Kendaraan</CardTitle>
                            <CardDescription>
                                Daftar plat nomor kendaraan yang dimiliki keluarga
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-2">
                                <Input
                                    type="text"
                                    placeholder="Masukkan plat kendaraan"
                                    value={newPlat}
                                    onChange={(e) => setNewPlat(e.target.value.toUpperCase())}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addPlatKendaraan();
                                        }
                                    }}
                                />
                                <Button
                                    type="button"
                                    onClick={addPlatKendaraan}
                                    size="icon"
                                    variant="outline"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>

                            {platKendaraan.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {platKendaraan.map((plat, index) => (
                                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                            {plat}
                                            <button
                                                type="button"
                                                onClick={() => removePlatKendaraan(index)}
                                                className="ml-1 hover:bg-red-500 hover:text-white rounded-full p-0.5"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                            )}

                            {errors.plat_kendaraan && (
                                <p className="text-sm text-red-500">{errors.plat_kendaraan}</p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => router.visit(route('warga.keluarga'))}
                            disabled={processing}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
