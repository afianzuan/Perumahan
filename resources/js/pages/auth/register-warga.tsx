import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle, User } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import ConfirmationModal from '@/components/confirmation-modal';
import StepProgress from '@/components/step-progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AuthLayout from '@/layouts/auth-wide-layout';
import { usePage } from '@inertiajs/react';
import { AuthProps } from '@/types/user';
import { DatePicker } from '@/components/datepicker';

type WargaForm = {
    nik: string;
    nama_lengkap: string;
    tempat_lahir: string;
    tanggal_lahir: string;
    jenis_kelamin: string;
    agama: string;
    pendidikan: string;
    pekerjaan: string;
    status_pernikahan: string;
    status_dalam_keluarga: string;
    no_kk: string;
    no_telp: string;
};

const steps = [
    { id: 1, title: 'Akun', description: 'Buat akun pengguna' },
    { id: 2, title: 'Data Warga', description: 'Lengkapi data pribadi' },
    { id: 3, title: 'Kartu Keluarga', description: 'Data keluarga' },
];

const agamaOptions = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu'];
const pendidikanOptions = [
    'Tidak/Belum Sekolah', 'Belum Tamat SD/Sederajat', 'Tamat SD/Sederajat',
    'SLTP/Sederajat', 'SLTA/Sederajat', 'Diploma I/II', 'Akademi/Diploma III/S.Muda',
    'Diploma IV/Strata I', 'Strata II', 'Strata III'
];
const statusPernikahanOptions = ['Belum Menikah', 'Menikah', 'Cerai Hidup', 'Cerai Mati'];
const statusKeluargaOptions = [
    'Kepala Keluarga', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua',
    'Mertua', 'Famili Lain', 'Pembantu', 'Lainnya'
];

export default function RegisterWarga() {
    const { auth } = usePage<{ auth: AuthProps }>().props;
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const { data, setData, post, processing, errors } = useForm<WargaForm>({
        nik: '',
        nama_lengkap: auth?.user?.name || '',
        tempat_lahir: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
        agama: '',
        pendidikan: '',
        pekerjaan: '',
        status_pernikahan: '',
        status_dalam_keluarga: '',
        no_kk: '',
        no_telp: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        setShowConfirmModal(true);
    };

    const handleConfirm = () => {
        post(route('register.warga.store'));
        setShowConfirmModal(false);
    };

    return (
        <AuthLayout title="Data Warga" description="Langkah 2: Lengkapi data pribadi Anda">
            <Head title="Register - Data Warga" />

            <div className="space-y-6">
                <StepProgress steps={steps} currentStep={2} />

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Data Pribadi
                        </CardTitle>
                        <CardDescription>
                            Masukkan data pribadi sesuai dengan KTP Anda
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-6" onSubmit={submit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="nik">NIK</Label>
                                    <Input
                                        id="nik"
                                        type="text"
                                        required
                                        maxLength={16}
                                        value={data.nik}
                                        onChange={(e) => setData('nik', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="16 digit NIK"
                                    />
                                    <InputError message={errors.nik} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="nama_lengkap">Nama Lengkap</Label>
                                    <Input
                                        id="nama_lengkap"
                                        type="text"
                                        required
                                        value={data.nama_lengkap}
                                        onChange={(e) => setData('nama_lengkap', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nama lengkap sesuai KTP"
                                    />
                                    <InputError message={errors.nama_lengkap} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="tempat_lahir">Tempat Lahir</Label>
                                    <Input
                                        id="tempat_lahir"
                                        type="text"
                                        required
                                        value={data.tempat_lahir}
                                        onChange={(e) => setData('tempat_lahir', e.target.value)}
                                        disabled={processing}
                                        placeholder="Kota tempat lahir"
                                    />
                                    <InputError message={errors.tempat_lahir} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="tanggal_lahir">Tanggal Lahir</Label>
                                    <DatePicker
                                        id="tanggal_lahir"
                                        value={data.tanggal_lahir}
                                        onChange={(value: string) =>
                                            setData('tanggal_lahir', value)
                                        }
                                        disabled={processing}
                                        placeholder="Pilih tanggal lahir"
                                    />
                                    <InputError message={errors.tanggal_lahir} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
                                    <Select
                                        value={data.jenis_kelamin}
                                        onValueChange={(value) => setData('jenis_kelamin', value)}
                                        disabled={processing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih jenis kelamin" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="L">Laki-laki</SelectItem>
                                            <SelectItem value="P">Perempuan</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.jenis_kelamin} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="agama">Agama</Label>
                                    <Select
                                        value={data.agama}
                                        onValueChange={(value) => setData('agama', value)}
                                        disabled={processing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih agama" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {agamaOptions.map((agama) => (
                                                <SelectItem key={agama} value={agama}>
                                                    {agama}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.agama} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="pendidikan">Pendidikan</Label>
                                    <Select
                                        value={data.pendidikan}
                                        onValueChange={(value) => setData('pendidikan', value)}
                                        disabled={processing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih pendidikan terakhir" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {pendidikanOptions.map((pendidikan) => (
                                                <SelectItem key={pendidikan} value={pendidikan}>
                                                    {pendidikan}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.pendidikan} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="pekerjaan">Pekerjaan</Label>
                                    <Input
                                        id="pekerjaan"
                                        type="text"
                                        value={data.pekerjaan}
                                        onChange={(e) => setData('pekerjaan', e.target.value)}
                                        disabled={processing}
                                        placeholder="Pekerjaan saat ini"
                                    />
                                    <InputError message={errors.pekerjaan} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="status_pernikahan">Status Pernikahan</Label>
                                    <Select
                                        value={data.status_pernikahan}
                                        onValueChange={(value) => setData('status_pernikahan', value)}
                                        disabled={processing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih status pernikahan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusPernikahanOptions.map((status) => (
                                                <SelectItem key={status} value={status}>
                                                    {status}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.status_pernikahan} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status_dalam_keluarga">Status dalam Keluarga</Label>
                                    <Select
                                        value={data.status_dalam_keluarga}
                                        onValueChange={(value) => setData('status_dalam_keluarga', value)}
                                        disabled={processing}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih status dalam keluarga" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statusKeluargaOptions.map((status) => (
                                                <SelectItem key={status} value={status}>
                                                    {status}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.status_dalam_keluarga} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="no_kk">No. Kartu Keluarga</Label>
                                    <Input
                                        id="no_kk"
                                        type="text"
                                        maxLength={16}
                                        value={data.no_kk}
                                        onChange={(e) => setData('no_kk', e.target.value.replace(/\D/g, ''))}
                                        disabled={processing}
                                        placeholder="16 digit No. KK (opsional)"
                                    />
                                    <InputError message={errors.no_kk} />
                                    <p className="text-xs text-muted-foreground">
                                        Isi jika sudah memiliki nomor KK. Jika KK belum terdaftar di sistem, Anda akan diarahkan untuk mendaftarkan KK tersebut
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="no_telp">No. Telepon</Label>
                                    <Input
                                        id="no_telp"
                                        type="text"
                                        value={data.no_telp}
                                        onChange={(e) => setData('no_telp', e.target.value)}
                                        disabled={processing}
                                        placeholder="Nomor telepon aktif"
                                    />
                                    <InputError message={errors.no_telp} />
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" className="" disabled={processing}>
                                    {processing && <LoaderCircle className="h-4 w-4 animate-spin mr-2" />}
                                    Simpan Data Warga
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <ConfirmationModal
                open={showConfirmModal}
                onOpenChange={setShowConfirmModal}
                title="Konfirmasi Data Warga"
                description="Pastikan semua data yang Anda masukkan sudah benar. Data ini akan digunakan untuk keperluan administrasi perumahan."
                confirmText="Ya, Simpan Data"
                cancelText="Periksa Kembali"
                onConfirm={handleConfirm}
            >
                <div className="space-y-2 text-sm">
                    <div className="grid grid-cols-2 gap-2">
                        <span className="font-medium">NIK:</span>
                        <span>{data.nik}</span>
                        <span className="font-medium">Nama:</span>
                        <span>{data.nama_lengkap}</span>
                        <span className="font-medium">Tempat, Tanggal Lahir:</span>
                        <span>{data.tempat_lahir}, {data.tanggal_lahir}</span>
                        <span className="font-medium">Jenis Kelamin:</span>
                        <span>{data.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                        <span className="font-medium">Agama:</span>
                        <span>{data.agama}</span>
                        <span className="font-medium">Pendidikan:</span>
                        <span>{data.pendidikan}</span>
                        <span className="font-medium">Pekerjaan:</span>
                        <span>{data.pekerjaan}</span>
                        <span className="font-medium">Status Pernikahan:</span>
                        <span>{data.status_pernikahan}</span>
                        <span className="font-medium">Status dalam Keluarga:</span>
                        <span>{data.status_dalam_keluarga}</span>
                        <span className="font-medium">No. Kartu Keluarga:</span>
                        <span>{data.no_kk || 'Tidak diisi'}</span>
                        <span className="font-medium">No. Telepon:</span>
                        <span>{data.no_telp || 'Tidak diisi'}</span>
                    </div>
                </div>
            </ConfirmationModal>
        </AuthLayout>
    );
}
