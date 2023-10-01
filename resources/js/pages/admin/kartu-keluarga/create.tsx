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
import { ArrowLeft, Save, AlertCircle, Plus, Minus } from "lucide-react"
import { Link } from "@inertiajs/react"
import type { BreadcrumbItem } from "@/types"

interface CreateKartuKeluargaProps {
    wargaOptions?: Array<{ value: string; label: string }>;
    enumOptions?: {
        statusRumah?: { [key: string]: string };
        statusKK?: { [key: string]: string };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        [key: string]: any;
    };
}

export default function CreateKartuKeluarga({ enumOptions = {} }: CreateKartuKeluargaProps) {
    const [platKendaraan, setPlatKendaraan] = React.useState<string[]>(['']);

    const { data, setData, post, processing, errors } = useForm({
        no_kk: '',
        kepala_keluarga_nik: '',
        nama_kepala_keluarga: '',
        nama_istri: '',
        nama_anak: '',
        alamat: '',
        rt: '',
        rw: '',
        kelurahan: '',
        kecamatan: '',
        kota: '',
        provinsi: '',
        kode_pos: '',
        no_rumah: '',
        status_kk: 'active',
        tgl_pindah: '',
        blok_rumah: '',
        status_rumah: '',
        plat_kendaraan: [] as string[],
        keterangan: '',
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
        { title: "Tambah Kartu Keluarga", href: "" },
    ]

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        post(route('admin.kartu-keluarga.store'), {
            onSuccess: () => {
                // Redirect akan otomatis terjadi
            }
        })
    }

    return (
        <AppLayout breadcrumbs={breadcrumb}>
            <Head title="Tambah Kartu Keluarga" />

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Link
                        href={route('admin.kartu-keluarga.index')}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali
                    </Link>
                    <h1 className="text-3xl font-bold tracking-tight">Tambah Kartu Keluarga</h1>
                </div>

                <div className="max-w-4xl mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Save className="h-5 w-5" />
                                Informasi Kartu Keluarga
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Nomor KK dan NIK Kepala Keluarga */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                                    <div className="space-y-2">
                                        <Label htmlFor="kepala_keluarga_nik">NIK Kepala Keluarga *</Label>
                                        <Input
                                            id="kepala_keluarga_nik"
                                            type="text"
                                            value={data.kepala_keluarga_nik}
                                            onChange={(e) => setData('kepala_keluarga_nik', e.target.value)}
                                            placeholder="Masukkan NIK kepala keluarga"
                                            className={errors.kepala_keluarga_nik ? 'border-red-500' : ''}
                                            maxLength={16}
                                        />
                                        {errors.kepala_keluarga_nik && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>{errors.kepala_keluarga_nik}</AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                </div>

                                {/* Nama Kepala Keluarga dan Istri */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="kepala_keluarga">Nama Kepala Keluarga *</Label>
                                        <Input
                                            id="kepala_keluarga"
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
                                </div>

                                {/* Nama Anak */}
                                <div className="space-y-2">
                                    <Label htmlFor="nama_anak">Nama Anak</Label>
                                    <Textarea
                                        id="nama_anak"
                                        value={data.nama_anak}
                                        onChange={(e) => setData('nama_anak', e.target.value)}
                                        placeholder="Masukkan nama anak-anak (pisahkan dengan koma jika lebih dari satu)"
                                        className={errors.nama_anak ? 'border-red-500' : ''}
                                        rows={2}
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
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="rt">RT *</Label>
                                        <Input
                                            id="rt"
                                            type="text"
                                            value={data.rt}
                                            onChange={(e) => setData('rt', e.target.value)}
                                            placeholder="Masukkan nomor RT"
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
                                            placeholder="Masukkan nomor RW"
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

                                {/* Kode Pos */}
                                <div className="space-y-2">
                                    <Label htmlFor="kode_pos">Kode Pos *</Label>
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

                                {/* Nomor Rumah */}
                                <div className="space-y-2">
                                    <Label htmlFor="no_rumah">Nomor Rumah</Label>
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

                                {/* Wilayah */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                                {/* Blok Rumah */}
                                <div className="space-y-2">
                                    <Label htmlFor="blok_rumah">Blok Rumah</Label>
                                    <Input
                                        id="blok_rumah"
                                        type="text"
                                        value={data.blok_rumah}
                                        onChange={(e) => setData('blok_rumah', e.target.value)}
                                        placeholder="Masukkan blok rumah (contoh: A1, B2, C3)"
                                        className={errors.blok_rumah ? 'border-red-500' : ''}
                                    />
                                    {errors.blok_rumah && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.blok_rumah}</AlertDescription>
                                        </Alert>
                                    )}
                                </div>

                                {/* Status Rumah */}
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

                                {/* Status KK */}
                                <div className="space-y-2">
                                    <Label htmlFor="status_kk">Status Kartu Keluarga *</Label>
                                    <Select
                                        value={data.status_kk}
                                        onValueChange={(value) => setData('status_kk', value)}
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

                                {/* Tanggal Pindah */}
                                {data.status_kk === 'moved' && (
                                    <div className="space-y-2">
                                        <Label htmlFor="tgl_pindah">Tanggal Pindah</Label>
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

                                {/* Keterangan */}
                                <div className="space-y-2">
                                    <Label htmlFor="keterangan">Keterangan</Label>
                                    <Textarea
                                        id="keterangan"
                                        value={data.keterangan}
                                        onChange={(e) => setData('keterangan', e.target.value)}
                                        placeholder="Masukkan keterangan (opsional)"
                                        rows={3}
                                    />
                                    {errors.keterangan && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription>{errors.keterangan}</AlertDescription>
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
                                                Simpan
                                            </>
                                        )}
                                    </Button>
                                    <Link
                                        href={route('admin.kartu-keluarga.index')}
                                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                                    >
                                        Batal
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    )
}
