import * as React from "react"
import { Head, useForm } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Save, AlertCircle, Plus, Minus, Users, Trash2, UserPlus } from "lucide-react"
import { Link, router } from "@inertiajs/react"
import { route } from "ziggy-js"
import { toast } from "sonner"
import type { BreadcrumbItem } from "@/types"
import type { KartuKeluarga } from "@/types/kartu-keluarga"

import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ConfirmationModal } from '@/components/ui/confirmation-modal'

interface EditKartuKeluargaProps {
    kartuKeluarga: KartuKeluarga
    familyMembers?: Array<{
        id: number
        nik: string
        nama_lengkap: string
        jenis_kelamin: 'Laki-laki' | 'Perempuan'
        tempat_lahir: string
        tanggal_lahir: string
        agama: string
        status_pernikahan: string
        pekerjaan: string
        pendidikan: string
        status_dalam_keluarga: string
        status_warga: string
        no_telp?: string
        email?: string
        umur: number
    }>
    wargaOptions?: Array<{ value: string; label: string }>;
    rtRwOptions?: Array<{ value: string; label: string }>;
    enumOptions?: {
        statusRumah?: { [key: string]: string };
        statusKK?: { [key: string]: string };
        statusDalamKeluarga?: { [key: string]: string };
        jenisKelamin?: { [key: string]: string };
        agama?: { [key: string]: string };
        statusPernikahan?: { [key: string]: string };
        statusDalamKeluargaForNewMember?: { [key: string]: string };
        pendidikan?: { [key: string]: string };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [key: string]: any;
    };
}

export default function EditKartuKeluarga({ kartuKeluarga, familyMembers = [], enumOptions = {} }: EditKartuKeluargaProps) {
    const [platKendaraan, setPlatKendaraan] = React.useState<string[]>(
        kartuKeluarga.plat_kendaraan || ['']
    );

    const [isRemoveMemberDialogOpen, setIsRemoveMemberDialogOpen] = React.useState(false);
    const [memberToRemove, setMemberToRemove] = React.useState<{ id: number, name: string } | null>(null);

    const { data, setData, put, processing, errors } = useForm({
        no_kk: kartuKeluarga.no_kk,
        kepala_keluarga_nik: kartuKeluarga.kepala_keluarga_nik || '',
        nama_kepala_keluarga: kartuKeluarga.nama_kepala_keluarga || '',
        nama_istri: kartuKeluarga.nama_istri || '',
        nama_anak: kartuKeluarga.nama_anak || '',
        alamat: kartuKeluarga.alamat,
        rt: kartuKeluarga.rt,
        rw: kartuKeluarga.rw,
        kelurahan: kartuKeluarga.kelurahan || '',
        kecamatan: kartuKeluarga.kecamatan || '',
        kota: kartuKeluarga.kota || '',
        provinsi: kartuKeluarga.provinsi || '',
        kode_pos: kartuKeluarga.kode_pos || '',
        no_rumah: kartuKeluarga.no_rumah || '',
        status_kk: kartuKeluarga.status_kk || 'active',
        tgl_pindah: kartuKeluarga.tgl_pindah || '',
        blok_rumah: kartuKeluarga.blok_rumah || '',
        status_rumah: kartuKeluarga.status_rumah || '',
        plat_kendaraan: kartuKeluarga.plat_kendaraan || [] as string[],
    })



    // Update plat kendaraan di form data saat state berubah
    React.useEffect(() => {
        setData('plat_kendaraan', platKendaraan.filter(plat => plat.trim() !== ''));
    }, [platKendaraan, setData]);

    const addPlatKendaraan = () => {
        setPlatKendaraan([...platKendaraan, '']);
    };

    const removePlatKendaraan = (index: number) => {
        if (platKendaraan.length > 1) {
            const newPlat = platKendaraan.filter((_, i) => i !== index);
            setPlatKendaraan(newPlat);
        }
    };

    const updatePlatKendaraan = (index: number, value: string) => {
        const newPlat = [...platKendaraan];
        newPlat[index] = value.toUpperCase();
        setPlatKendaraan(newPlat);
    };

    const breadcrumb: BreadcrumbItem[] = [
        { title: "Dashboard", href: "/admin" },
        { title: "Kartu Keluarga", href: "/admin/kartu-keluarga" },
        { title: `Edit ${kartuKeluarga.no_kk}`, href: "" },
    ]

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        put(route('admin.kartu-keluarga.update', { kartuKeluarga: kartuKeluarga.id }), {
            onSuccess: () => {
                toast.success('Kartu keluarga berhasil diperbarui');
            }
        })
    }



    const handleRemoveMember = (wargaId: number, memberName: string) => {
        setMemberToRemove({ id: wargaId, name: memberName });
        setIsRemoveMemberDialogOpen(true);
    }

    const confirmRemoveMember = () => {
        if (!memberToRemove) return;

        router.delete(route('admin.kartu-keluarga.remove-member', {
            kartuKeluarga: kartuKeluarga.id,
            warga: memberToRemove.id
        }), {
            onSuccess: () => {
                toast.success(`${memberToRemove.name} berhasil dihapus dari kartu keluarga`);
                setIsRemoveMemberDialogOpen(false);
                setMemberToRemove(null);
            },
            onError: () => {
                toast.error('Gagal menghapus anggota keluarga');
            }
        });
    }

    const getPositionBadgeVariant = (position: string) => {
        switch (position) {
            case 'Kepala Keluarga': return 'default'
            case 'Istri':
            case 'Suami': return 'secondary'
            case 'Anak': return 'outline'
            default: return 'outline'
        }
    }

    const getGenderIcon = (gender: string) => {
        return gender === 'Laki-laki' ? '♂️' : '♀️'
    }

    return (
        <AppLayout breadcrumbs={breadcrumb}>
            <Head title={`Edit Kartu Keluarga ${kartuKeluarga.no_kk}`} />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Link
                        href={route('admin.kartu-keluarga.index')}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight">Edit Kartu Keluarga {kartuKeluarga.no_kk}</h1>
                </div>

                <div className="space-y-6">
                    {/* Main Form */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Save className="h-5 w-5" />
                                Edit Informasi Kartu Keluarga
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Nomor KK */}
                                <div className="space-y-2">
                                    <Label htmlFor="no_kk">Nomor Kartu Keluarga *</Label>
                                    <Input
                                        id="no_kk"
                                        type="text"
                                        value={data.no_kk}
                                        onChange={(e) => setData('no_kk', e.target.value)}
                                        placeholder="Masukkan nomor kartu keluarga"
                                        className={errors.no_kk ? 'border-red-500' : ''}
                                    />
                                    {errors.no_kk && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.no_kk}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Nama Kepala Keluarga */}
                                <div className="space-y-2">
                                    <Label htmlFor="nama_kepala_keluarga">Nama Kepala Keluarga *</Label>
                                    <Input
                                        id="nama_kepala_keluarga"
                                        type="text"
                                        value={data.nama_kepala_keluarga}
                                        onChange={(e) => setData('nama_kepala_keluarga', e.target.value)}
                                        placeholder="Masukkan nama kepala keluarga"
                                        className={errors.nama_kepala_keluarga ? 'border-red-500' : ''}
                                    />
                                    {errors.nama_kepala_keluarga && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.nama_kepala_keluarga}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* NIK Kepala Keluarga */}
                                <div className="space-y-2">
                                    <Label htmlFor="kepala_keluarga_nik">NIK Kepala Keluarga *</Label>
                                    <Input
                                        id="kepala_keluarga_nik"
                                        type="text"
                                        value={data.kepala_keluarga_nik}
                                        onChange={(e) => setData('kepala_keluarga_nik', e.target.value)}
                                        placeholder="Masukkan NIK Kepala Keluarga"
                                        className={errors.kepala_keluarga_nik ? 'border-red-500' : ''}
                                    />
                                    {errors.kepala_keluarga_nik && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.kepala_keluarga_nik}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Nama Istri */}
                                <div className="space-y-2">
                                    <Label htmlFor="nama_istri">Nama Istri</Label>
                                    <Input
                                        id="nama_istri"
                                        type="text"
                                        value={data.nama_istri}
                                        onChange={(e) => setData('nama_istri', e.target.value)}
                                        placeholder="Masukkan nama istri"
                                        className={errors.nama_istri ? 'border-red-500' : ''}
                                    />
                                    {errors.nama_istri && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.nama_istri}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Nama Anak */}
                                <div className="space-y-2">
                                    <Label htmlFor="nama_anak">Nama Anak</Label>
                                    <Textarea
                                        id="nama_anak"
                                        value={data.nama_anak}
                                        onChange={(e) => setData('nama_anak', e.target.value)}
                                        placeholder="Masukkan nama anak (pisahkan dengan baris baru jika lebih dari satu)"
                                        className={errors.nama_anak ? 'border-red-500' : ''}
                                        rows={3}
                                    />
                                    {errors.nama_anak && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.nama_anak}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Alamat */}
                                <div className="space-y-2">
                                    <Label htmlFor="alamat">Alamat *</Label>
                                    <Textarea
                                        id="alamat"
                                        value={data.alamat}
                                        onChange={(e) => setData('alamat', e.target.value)}
                                        placeholder="Masukkan alamat lengkap"
                                        className={errors.alamat ? 'border-red-500' : ''}
                                        rows={3}
                                    />
                                    {errors.alamat && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.alamat}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* RT dan RW */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="rt">RT *</Label>
                                        <Input
                                            id="rt"
                                            type="text"
                                            value={data.rt}
                                            onChange={(e) => setData('rt', e.target.value)}
                                            placeholder="Masukkan RT"
                                            className={errors.rt ? 'border-red-500' : ''}
                                        />
                                        {errors.rt && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.rt}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="rw">RW *</Label>
                                        <Input
                                            id="rw"
                                            type="text"
                                            value={data.rw}
                                            onChange={(e) => setData('rw', e.target.value)}
                                            placeholder="Masukkan RW"
                                            className={errors.rw ? 'border-red-500' : ''}
                                        />
                                        {errors.rw && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.rw}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                {/* Kelurahan, Kecamatan, Kota, Provinsi */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="kelurahan">Kelurahan *</Label>
                                        <Input
                                            id="kelurahan"
                                            type="text"
                                            value={data.kelurahan}
                                            onChange={(e) => setData('kelurahan', e.target.value)}
                                            placeholder="Masukkan kelurahan"
                                            className={errors.kelurahan ? 'border-red-500' : ''}
                                        />
                                        {errors.kelurahan && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.kelurahan}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="kecamatan">Kecamatan *</Label>
                                        <Input
                                            id="kecamatan"
                                            type="text"
                                            value={data.kecamatan}
                                            onChange={(e) => setData('kecamatan', e.target.value)}
                                            placeholder="Masukkan kecamatan"
                                            className={errors.kecamatan ? 'border-red-500' : ''}
                                        />
                                        {errors.kecamatan && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.kecamatan}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="kota">Kota *</Label>
                                        <Input
                                            id="kota"
                                            type="text"
                                            value={data.kota}
                                            onChange={(e) => setData('kota', e.target.value)}
                                            placeholder="Masukkan kota"
                                            className={errors.kota ? 'border-red-500' : ''}
                                        />
                                        {errors.kota && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.kota}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="provinsi">Provinsi *</Label>
                                        <Input
                                            id="provinsi"
                                            type="text"
                                            value={data.provinsi}
                                            onChange={(e) => setData('provinsi', e.target.value)}
                                            placeholder="Masukkan provinsi"
                                            className={errors.provinsi ? 'border-red-500' : ''}
                                        />
                                        {errors.provinsi && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.provinsi}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                {/* Kode Pos dan No Rumah */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="kode_pos">Kode Pos</Label>
                                        <Input
                                            id="kode_pos"
                                            type="text"
                                            value={data.kode_pos}
                                            onChange={(e) => setData('kode_pos', e.target.value)}
                                            placeholder="Masukkan kode pos"
                                            className={errors.kode_pos ? 'border-red-500' : ''}
                                        />
                                        {errors.kode_pos && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.kode_pos}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="no_rumah">No Rumah</Label>
                                        <Input
                                            id="no_rumah"
                                            type="text"
                                            value={data.no_rumah}
                                            onChange={(e) => setData('no_rumah', e.target.value)}
                                            placeholder="Masukkan nomor rumah"
                                            className={errors.no_rumah ? 'border-red-500' : ''}
                                        />
                                        {errors.no_rumah && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.no_rumah}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                {/* Status KK dan Blok Rumah */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="status_kk">Status KK</Label>
                                        <Select
                                            value={data.status_kk}
                                            onValueChange={(value) => setData('status_kk', value as 'active' | 'inactive')}
                                        >
                                            <SelectTrigger className={errors.status_kk ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Pilih Status KK" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {enumOptions.statusKK && Object.entries(enumOptions.statusKK).map(([value, label]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.status_kk && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.status_kk}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="blok_rumah">Blok Rumah</Label>
                                        <Input
                                            id="blok_rumah"
                                            type="text"
                                            value={data.blok_rumah}
                                            onChange={(e) => setData('blok_rumah', e.target.value)}
                                            placeholder="Masukkan blok rumah"
                                            className={errors.blok_rumah ? 'border-red-500' : ''}
                                        />
                                        {errors.blok_rumah && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.blok_rumah}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                {/* Status Rumah dan Tanggal Pindah */}
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="status_rumah">Status Rumah</Label>
                                        <Select
                                            value={data.status_rumah}
                                            onValueChange={(value) => setData('status_rumah', value)}
                                        >
                                            <SelectTrigger className={errors.status_rumah ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Pilih Status Rumah" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {enumOptions.statusRumah && Object.entries(enumOptions.statusRumah).map(([value, label]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.status_rumah && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.status_rumah}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>

                                    {/* Tanggal Pindah - hanya tampil jika status KK = moved */}
                                    {data.status_kk === 'moved' && (
                                        <div className="space-y-2">
                                            <Label htmlFor="tgl_pindah">Tanggal Pindah *</Label>
                                            <Input
                                                id="tgl_pindah"
                                                type="date"
                                                value={data.tgl_pindah}
                                                onChange={(e) => setData('tgl_pindah', e.target.value)}
                                                className={errors.tgl_pindah ? 'border-red-500' : ''}
                                            />
                                            {errors.tgl_pindah && (
                                                <Alert variant="destructive">
                                                    <AlertCircle className="h-4 w-4" />
                                                    <AlertDescription>{errors.tgl_pindah}</AlertDescription>
                                                </Alert>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Plat Kendaraan */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label>Plat Kendaraan</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addPlatKendaraan}
                                            className="h-8 px-3"
                                        >
                                            <Plus className="h-4 w-4 mr-1" />
                                            Tambah
                                        </Button>
                                    </div>
                                    <div className="space-y-2">
                                        {platKendaraan.map((plat, index) => (
                                            <div key={index} className="flex gap-2">
                                                <Input
                                                    type="text"
                                                    value={plat}
                                                    onChange={(e) => updatePlatKendaraan(index, e.target.value)}
                                                    placeholder={`Masukkan plat kendaraan ${index + 1}`}
                                                    className={errors.plat_kendaraan ? 'border-red-500' : ''}
                                                />
                                                {platKendaraan.length > 1 && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => removePlatKendaraan(index)}
                                                        className="h-10 px-3 flex-shrink-0"
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    {errors.plat_kendaraan && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.plat_kendaraan}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <div className="flex items-center gap-4 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="min-w-[150px]"
                                    >
                                        {processing ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                                Menyimpan...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="h-4 w-4 mr-2" />
                                                Simpan Perubahan
                                            </>
                                        )}
                                    </Button>
                                    <Link
                                        href={route('admin.kartu-keluarga.show', { kartuKeluarga: kartuKeluarga.id })}
                                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                                    >
                                        Batal
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Family Members Management */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5" />
                                    Anggota Keluarga
                                </div>
                                <Link
                                    href={route('admin.warga.create')}
                                    className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3"
                                >
                                    <UserPlus className="h-4 w-4 mr-2" />
                                    Tambah Warga
                                </Link>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {familyMembers.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p>Belum ada anggota keluarga yang terdaftar</p>
                                    <p className="text-sm">Klik tombol "Tambah Warga" untuk menambahkan anggota keluarga</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {familyMembers.map((member) => (
                                        <div
                                            key={member.id}
                                            className="p-4 border rounded-lg hover:bg-gray-50/50 transition-colors"
                                        >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex items-start gap-3 flex-1">
                                                    <Avatar className="h-12 w-12 flex-shrink-0">
                                                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${member.nama_lengkap}`} />
                                                        <AvatarFallback>
                                                            {member.nama_lengkap.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                                            <h4 className="font-semibold text-gray-900">{member.nama_lengkap}</h4>
                                                            <span className="text-lg">{getGenderIcon(member.jenis_kelamin)}</span>
                                                            <Badge variant={getPositionBadgeVariant(member.status_dalam_keluarga)} className="text-xs">
                                                                {member.status_dalam_keluarga}
                                                            </Badge>
                                                        </div>
                                                        <div className="text-sm text-gray-600 space-y-1">
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                                                                <p><span className="font-medium">NIK:</span> {member.nik}</p>
                                                                <p><span className="font-medium">Umur:</span> {member.umur} tahun</p>
                                                                <p><span className="font-medium">Tempat Lahir:</span> {member.tempat_lahir}</p>
                                                                <p><span className="font-medium">Tanggal Lahir:</span> {new Date(member.tanggal_lahir).toLocaleDateString('id-ID')}</p>
                                                                <p><span className="font-medium">Pekerjaan:</span> {member.pekerjaan}</p>
                                                                <p><span className="font-medium">Pendidikan:</span> {member.pendidikan}</p>
                                                                <p><span className="font-medium">Agama:</span> {member.agama}</p>
                                                                <p><span className="font-medium">Status:</span> {member.status_pernikahan}</p>
                                                            </div>
                                                            {(member.no_telp || member.email) && (
                                                                <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-100">
                                                                    {member.no_telp && (
                                                                        <p className="text-blue-600">📞 {member.no_telp}</p>
                                                                    )}
                                                                    {member.email && (
                                                                        <p className="text-blue-600">✉️ {member.email}</p>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    {member.nik !== kartuKeluarga.kepala_keluarga_nik && (
                                                        <Button
                                                            variant="destructive"
                                                            size="sm"
                                                            onClick={() => handleRemoveMember(member.id, member.nama_lengkap)}
                                                            className="h-8 w-8 p-0"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Confirmation Modal for Removing Member */}
            <ConfirmationModal
                open={isRemoveMemberDialogOpen}
                onOpenChange={setIsRemoveMemberDialogOpen}
                title="Hapus Anggota Keluarga"
                description={`Apakah Anda yakin ingin menghapus ${memberToRemove?.name} dari kartu keluarga ini? Tindakan ini tidak dapat dibatalkan.`}
                confirmText="Ya, Hapus"
                cancelText="Batal"
                variant="destructive"
                onConfirm={confirmRemoveMember}
            />
        </AppLayout>
    )
}
