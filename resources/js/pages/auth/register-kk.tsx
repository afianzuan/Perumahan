import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, Home } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import ConfirmationModal from '@/components/confirmation-modal';
import StepProgress from '@/components/step-progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AuthLayout from '@/layouts/auth-wide-layout';
import { usePage } from '@inertiajs/react';

type KKForm = {
    no_kk: string;
    nama_kepala_keluarga: string;
    kepala_keluarga_nik: string;
    alamat: string;
    rt: string;
    rw: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    provinsi: string;
    kode_pos: string;
};

type Props = {
    no_kk?: string;
    nama_kepala_keluarga?: string;
    kepala_keluarga_nik?: string;
};

const steps = [
    { id: 1, title: 'Akun', description: 'Buat akun pengguna' },
    { id: 2, title: 'Data Warga', description: 'Lengkapi data pribadi' },
    { id: 3, title: 'Kartu Keluarga', description: 'Data keluarga' },
];

export default function RegisterKK() {
    const { no_kk: prefilledNoKK, nama_kepala_keluarga: prefilledNamaKK, kepala_keluarga_nik: prefilledNikKK } = usePage<Props>().props;

    const [showConfirmModal, setShowConfirmModal] = useState(false);

    const { data, setData, post, processing, errors } = useForm<KKForm>({
        no_kk: prefilledNoKK || '',
        nama_kepala_keluarga: prefilledNamaKK || '',
        kepala_keluarga_nik: prefilledNikKK || '',
        alamat: '',
        rt: '',
        rw: '',
        kelurahan: '',
        kecamatan: '',
        kota: '',
        provinsi: '',
        kode_pos: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        setShowConfirmModal(true);
    };

    const handleConfirm = () => {
        post(route('kk.store'));
        setShowConfirmModal(false);
    };

    return (
        <AuthLayout title="Data Kartu Keluarga" description="Langkah 3: Lengkapi data Kartu Keluarga">
            <Head title="Register - Kartu Keluarga" />

            <div className="space-y-6">
                <StepProgress steps={steps} currentStep={3} />

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Home className="h-5 w-5" />
                            Data Kartu Keluarga
                        </CardTitle>
                        <CardDescription>
                            Masukkan data Kartu Keluarga sesuai dengan dokumen resmi
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-6" onSubmit={submit}>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="no_kk">No. Kartu Keluarga</Label>
                                    <Input
                                        id="no_kk"
                                        type="text"
                                        maxLength={16}
                                        value={data.no_kk}
                                        onChange={(e) => setData('no_kk', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="16 digit No. KK"
                                    />
                                    <InputError message={errors.no_kk} />
                                    {prefilledNoKK && (
                                        <p className="text-xs text-blue-600">
                                            Nomor KK ini akan didaftarkan untuk digunakan anggota keluarga lain
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="nama_kepala_keluarga">Kepala Keluarga</Label>
                                    <Input
                                        id="nama_kepala_keluarga"
                                        type="text"
                                        value={data.nama_kepala_keluarga}
                                        onChange={(e) => setData('nama_kepala_keluarga', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama kepala keluarga"
                                    />
                                    <InputError message={errors.nama_kepala_keluarga} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="kepala_keluarga_nik">Nik Kepala Keluarga</Label>
                                    <Input
                                        id="kepala_keluarga_nik"
                                        type="text"
                                        maxLength={16}
                                        value={data.kepala_keluarga_nik}
                                        onChange={(e) => setData('kepala_keluarga_nik', e.target.value)}
                                        disabled={processing}
                                        placeholder="16 digit NIK Kepala Keluarga"
                                    />
                                    <InputError message={errors.kepala_keluarga_nik} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="alamat">Alamat Lengkap</Label>
                                <Textarea
                                    id="alamat"
                                    value={data.alamat}
                                    onChange={(e) => setData('alamat', e.target.value)}
                                    disabled={processing}
                                    placeholder="Alamat lengkap sesuai KK"
                                    rows={3}
                                />
                                <InputError message={errors.alamat} />
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="rt">RT</Label>
                                    <Input
                                        id="rt"
                                        type="text"
                                        maxLength={3}
                                        value={data.rt}
                                        onChange={(e) => setData('rt', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="001"
                                    />
                                    <InputError message={errors.rt} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="rw">RW</Label>
                                    <Input
                                        id="rw"
                                        type="text"
                                        maxLength={3}
                                        value={data.rw}
                                        onChange={(e) => setData('rw', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="001"
                                    />
                                    <InputError message={errors.rw} />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="kode_pos">Kode Pos</Label>
                                    <Input
                                        id="kode_pos"
                                        type="text"
                                        maxLength={5}
                                        value={data.kode_pos}
                                        onChange={(e) => setData('kode_pos', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="12345"
                                    />
                                    <InputError message={errors.kode_pos} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="kelurahan">Kelurahan/Desa</Label>
                                    <Input
                                        id="kelurahan"
                                        type="text"
                                        value={data.kelurahan}
                                        onChange={(e) => setData('kelurahan', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama kelurahan/desa"
                                    />
                                    <InputError message={errors.kelurahan} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="kecamatan">Kecamatan</Label>
                                    <Input
                                        id="kecamatan"
                                        type="text"
                                        value={data.kecamatan}
                                        onChange={(e) => setData('kecamatan', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama kecamatan"
                                    />
                                    <InputError message={errors.kecamatan} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="kota">Kabupaten/Kota</Label>
                                    <Input
                                        id="kota"
                                        type="text"
                                        value={data.kota}
                                        onChange={(e) => setData('kota', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama kabupaten/kota"
                                    />
                                    <InputError message={errors.kota} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="provinsi">Provinsi</Label>
                                    <Input
                                        id="provinsi"
                                        type="text"
                                        value={data.provinsi}
                                        onChange={(e) => setData('provinsi', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama provinsi"
                                    />
                                    <InputError message={errors.provinsi} />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" className="" disabled={processing}>
                                    {processing && <LoaderCircle className="h-4 w-4 animate-spin mr-2" />}
                                    Selesaikan Registrasi
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <ConfirmationModal
                open={showConfirmModal}
                onOpenChange={setShowConfirmModal}
                title="Konfirmasi Data Kartu Keluarga"
                description="Pastikan semua data Kartu Keluarga yang Anda masukkan sudah benar. Setelah ini registrasi akan selesai dan Anda dapat mengakses sistem."
                confirmText="Ya, Selesaikan Registrasi"
                cancelText="Periksa Kembali"
                onConfirm={handleConfirm}
            >
                <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                        <span className="font-medium">No. KK:</span>
                        <span>{data.no_kk}</span>
                        <span className="font-medium">Kepala Keluarga:</span>
                        <span>{data.nama_kepala_keluarga}</span>
                        <span className="font-medium">Alamat:</span>
                        <span className="col-span-1">{data.alamat}</span>
                        <span className="font-medium">RT/RW:</span>
                        <span>{data.rt}/{data.rw}</span>
                        <span className="font-medium">Kelurahan:</span>
                        <span>{data.kelurahan}</span>
                        <span className="font-medium">Kecamatan:</span>
                        <span>{data.kecamatan}</span>
                        <span className="font-medium">Kab/Kota:</span>
                        <span>{data.kota}</span>
                        <span className="font-medium">Provinsi:</span>
                        <span>{data.provinsi}</span>
                        <span className="font-medium">Kode Pos:</span>
                        <span>{data.kode_pos}</span>
                    </div>
                </div>
            </ConfirmationModal>
        </AuthLayout>
    );
}
