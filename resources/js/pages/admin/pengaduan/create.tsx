import * as React from "react"
import { Head, Link, useForm } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
    ArrowLeft,
    Save,
    User,
    FileText,
    MapPin,
    Calendar,
    AlertTriangle,
    Settings,
    CheckCircle,
    Clock
} from "lucide-react"
import { toast } from "sonner"

interface Props {
    users: Array<{
        id: number
        name: string
        warga_nama: string
        no_kk: string
        rt: string
        rw: string
    }>
    kategoriSurat: Array<{
        id: number
        nama_kategori: string
        deskripsi: string
    }>
}

export default function PengaduanCreate({ users, kategoriSurat }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        user_id: '',
        judul: '',
        deskripsi: '',
        kategori_surat_id: '',
        prioritas: 'sedang',
        lokasi_pengaduan: '',
        tanggal_kejadian: '',
        nama_fasilitas: '',
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        post(route('admin.pengaduan.store'), {
            onSuccess: () => {
                toast.success('Pengaduan berhasil dibuat')
            },
            onError: () => {
                toast.error('Gagal membuat pengaduan')
            }
        })
    }

    return (
        <AppLayout>
            <Head title="Tambah Pengaduan" />

            <div className="space-y-6 p-4 w-full max-w-none">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex items-center gap-2"
                    >
                        <Link href={route('admin.pengaduan.index')}>
                            <ArrowLeft className="h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Tambah Pengaduan Baru
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Buat pengaduan baru dari warga perumahan
                        </p>
                    </div>
                </div>

                {/* Info Card */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0">
                                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                    <Settings className="h-6 w-6 text-primary" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg mb-3">Admin Panel - Pengaduan Baru</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Pilih warga pengadu dengan tepat</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Tentukan kategori dan prioritas sesuai masalah</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Isi informasi lokasi dan tanggal kejadian</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                        <span className="text-sm">Deskripsikan masalah dengan detail</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Form */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Form Pengaduan</h2>
                                <p className="text-sm text-muted-foreground font-normal">Lengkapi informasi berikut untuk membuat pengaduan</p>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Section 1: Data Pengadu */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">1</div>
                                    <h3 className="text-lg font-medium">Data Pengadu</h3>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="user_id" className="text-sm font-medium flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        Warga Pengadu *
                                    </Label>
                                    <Select
                                        value={data.user_id}
                                        onValueChange={(value) => setData('user_id', value)}
                                    >
                                        <SelectTrigger className={cn(errors.user_id && "border-destructive")}>
                                            <SelectValue placeholder="Pilih warga yang mengajukan pengaduan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {users.map((user) => (
                                                <SelectItem key={user.id} value={user.id.toString()}>
                                                    <div className="flex flex-col items-start py-1">
                                                        <span className="font-medium">{user.name}</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {user.warga_nama} • KK: {user.no_kk} • RT{user.rt}/RW{user.rw}
                                                        </span>
                                                    </div>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.user_id && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.user_id}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 2: Kategori & Prioritas */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">2</div>
                                    <h3 className="text-lg font-medium">Kategori & Prioritas</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Kategori Surat */}
                                    <div className="space-y-2">
                                        <Label htmlFor="kategori_surat_id" className="text-sm font-medium flex items-center gap-2">
                                            <FileText className="h-4 w-4" />
                                            Kategori Surat *
                                        </Label>
                                        <Select
                                            value={data.kategori_surat_id}
                                            onValueChange={(value) => setData('kategori_surat_id', value)}
                                        >
                                            <SelectTrigger className={cn(errors.kategori_surat_id && "border-destructive")}>
                                                <SelectValue placeholder="Pilih kategori surat" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {kategoriSurat.map((kategori) => (
                                                    <SelectItem key={kategori.id} value={kategori.id.toString()}>
                                                        <div className="flex flex-col items-start py-1">
                                                            <span className="font-medium">{kategori.nama_kategori}</span>
                                                            {kategori.deskripsi && (
                                                                <span className="text-xs text-muted-foreground">{kategori.deskripsi}</span>
                                                            )}
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.kategori_surat_id && (
                                            <p className="text-sm text-destructive flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {errors.kategori_surat_id}
                                            </p>
                                        )}
                                    </div>

                                    {/* Prioritas */}
                                    <div className="space-y-2">
                                        <Label htmlFor="prioritas" className="text-sm font-medium flex items-center gap-2">
                                            <Clock className="h-4 w-4" />
                                            Tingkat Prioritas *
                                        </Label>
                                        <Select
                                            value={data.prioritas}
                                            onValueChange={(value) => setData('prioritas', value)}
                                        >
                                            <SelectTrigger className={cn(errors.prioritas && "border-destructive")}>
                                                <SelectValue placeholder="Pilih tingkat prioritas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="rendah">
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                                        <div>
                                                            <div className="font-medium">Rendah</div>
                                                            <div className="text-xs text-muted-foreground">Tidak mendesak</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="sedang">
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                                        <div>
                                                            <div className="font-medium">Sedang</div>
                                                            <div className="text-xs text-muted-foreground">Perlu perhatian</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="tinggi">
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                                                        <div>
                                                            <div className="font-medium">Tinggi</div>
                                                            <div className="text-xs text-muted-foreground">Perlu segera ditangani</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                                <SelectItem value="darurat">
                                                    <div className="flex items-center gap-3 py-1">
                                                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                                        <div>
                                                            <div className="font-medium">Darurat</div>
                                                            <div className="text-xs text-muted-foreground">Tindakan segera!</div>
                                                        </div>
                                                    </div>
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.prioritas && (
                                            <p className="text-sm text-destructive flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {errors.prioritas}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Detail Lokasi & Waktu */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">3</div>
                                    <h3 className="text-lg font-medium">Detail Lokasi & Waktu</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Lokasi Pengaduan */}
                                    <div className="space-y-2">
                                        <Label htmlFor="lokasi_pengaduan" className="text-sm font-medium flex items-center gap-2">
                                            <MapPin className="h-4 w-4" />
                                            Lokasi Pengaduan
                                        </Label>
                                        <Input
                                            id="lokasi_pengaduan"
                                            type="text"
                                            value={data.lokasi_pengaduan}
                                            onChange={(e) => setData('lokasi_pengaduan', e.target.value)}
                                            placeholder="Contoh: Jalan Villa Windaro Permai 5, depan rumah No. 25"
                                            className={cn(errors.lokasi_pengaduan && "border-destructive")}
                                        />
                                        {errors.lokasi_pengaduan && (
                                            <p className="text-sm text-destructive flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {errors.lokasi_pengaduan}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tanggal Kejadian */}
                                    <div className="space-y-2">
                                        <Label htmlFor="tanggal_kejadian" className="text-sm font-medium flex items-center gap-2">
                                            <Calendar className="h-4 w-4" />
                                            Tanggal Kejadian
                                        </Label>
                                        <Input
                                            id="tanggal_kejadian"
                                            type="date"
                                            value={data.tanggal_kejadian}
                                            onChange={(e) => setData('tanggal_kejadian', e.target.value)}
                                            className={cn(errors.tanggal_kejadian && "border-destructive")}
                                        />
                                        {errors.tanggal_kejadian && (
                                            <p className="text-sm text-destructive flex items-center gap-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                {errors.tanggal_kejadian}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Nama Fasilitas */}
                                <div className="space-y-2">
                                    <Label htmlFor="nama_fasilitas" className="text-sm font-medium">Nama Fasilitas (Opsional)</Label>
                                    <Input
                                        id="nama_fasilitas"
                                        type="text"
                                        value={data.nama_fasilitas}
                                        onChange={(e) => setData('nama_fasilitas', e.target.value)}
                                        placeholder="Contoh: Lampu jalan, Taman bermain, Gerbang utama"
                                        className={cn(errors.nama_fasilitas && "border-destructive")}
                                    />
                                    {errors.nama_fasilitas && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.nama_fasilitas}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 4: Detail Pengaduan */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 pb-2 border-b">
                                    <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium text-primary">4</div>
                                    <h3 className="text-lg font-medium">Detail Pengaduan</h3>
                                </div>

                                {/* Judul */}
                                <div className="space-y-2">
                                    <Label htmlFor="judul" className="text-sm font-medium">Judul Pengaduan *</Label>
                                    <Input
                                        id="judul"
                                        type="text"
                                        value={data.judul}
                                        onChange={(e) => setData('judul', e.target.value)}
                                        placeholder="Contoh: Lampu jalan mati di Jalan Villa Windaro Permai 5"
                                        className={cn(errors.judul && "border-destructive")}
                                    />
                                    {errors.judul && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.judul}
                                        </p>
                                    )}
                                </div>

                                {/* Deskripsi */}
                                <div className="space-y-2">
                                    <Label htmlFor="deskripsi" className="text-sm font-medium">Deskripsi Pengaduan *</Label>
                                    <Textarea
                                        id="deskripsi"
                                        value={data.deskripsi}
                                        onChange={(e) => setData('deskripsi', e.target.value)}
                                        placeholder="Jelaskan secara detail kondisi atau masalah yang dilaporkan..."
                                        className={cn(
                                            "min-h-[120px] resize-none",
                                            errors.deskripsi && "border-destructive"
                                        )}
                                    />
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs text-muted-foreground">
                                            Minimal 20 karakter
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {data.deskripsi.length}/1000
                                        </p>
                                    </div>
                                    {errors.deskripsi && (
                                        <p className="text-sm text-destructive flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4" />
                                            {errors.deskripsi}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1"
                                >
                                    {processing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                            Menyimpan Pengaduan...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4 mr-2" />
                                            Simpan Pengaduan
                                        </>
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    asChild
                                    disabled={processing}
                                    className="sm:w-auto w-full"
                                >
                                    <Link href={route('admin.pengaduan.index')}>
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
