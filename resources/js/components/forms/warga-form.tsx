import * as React from "react"
import { useForm } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { cn } from "@/lib/utils"
import type { WargaDisplay, StatusWarga } from "@/types/warga"
import { KartuKeluargaOption } from "@/types/kartu-keluarga"

interface WargaFormProps {
    warga?: WargaDisplay
    kartuKeluarga: KartuKeluargaOption[]
    mode: "create" | "edit"
    className?: string
}

const agamaOptions = [
    { value: "Islam", label: "Islam" },
    { value: "Kristen", label: "Kristen" },
    { value: "Katolik", label: "Katolik" },
    { value: "Hindu", label: "Hindu" },
    { value: "Buddha", label: "Buddha" },
    { value: "Khonghucu", label: "Khonghucu" },
]

const statusPernikahanOptions = [
    { value: "Belum Menikah", label: "Belum Menikah" },
    { value: "Menikah", label: "Menikah" },
    { value: "Cerai Hidup", label: "Cerai Hidup" },
    { value: "Cerai Mati", label: "Cerai Mati" },
]

const statusKeluargaOptions = [
    { value: "Kepala Keluarga", label: "Kepala Keluarga" },
    { value: "Istri", label: "Istri" },
    { value: "Anak", label: "Anak" },
    { value: "Menantu", label: "Menantu" },
    { value: "Cucu", label: "Cucu" },
    { value: "Orang Tua", label: "Orang Tua" },
    { value: "Mertua", label: "Mertua" },
    { value: "Famili Lain", label: "Famili Lain" },
    { value: "Pembantu", label: "Pembantu" },
    { value: "Lainnya", label: "Lainnya" },
]

const statusWargaOptions = [
    { value: "active", label: "Aktif" },
    { value: "moved", label: "Pindah" },
    { value: "deceased", label: "Meninggal" },
    { value: "inactive", label: "Tidak Aktif" },
]

export function WargaForm({ warga, kartuKeluarga, mode, className }: WargaFormProps) {
    const [calendarOpen, setCalendarOpen] = React.useState(false)
    const [pindahCalendarOpen, setPindahCalendarOpen] = React.useState(false)
    const [meninggalCalendarOpen, setMeninggalCalendarOpen] = React.useState(false)

    const { data, setData, post, put, processing, errors } = useForm({
        nik: warga?.nik || "",
        nama_lengkap: warga?.nama_lengkap || "",
        jenis_kelamin: warga?.jenis_kelamin || "",
        tempat_lahir: warga?.tempat_lahir || "",
        tanggal_lahir: warga?.tanggal_lahir || "",
        agama: warga?.agama || "",
        status_pernikahan: warga?.status_pernikahan || "",
        pekerjaan: warga?.pekerjaan || "",
        pendidikan: warga?.pendidikan || "",
        status_dalam_keluarga: warga?.status_dalam_keluarga || "",
        status_warga: warga?.status_warga || "active",
        no_kk: warga?.no_kk || "",
        no_telp: warga?.no_telp || "",
        email: warga?.email || "",
        tgl_pindah: warga?.tgl_pindah || "",
        tgl_meninggal: warga?.tgl_meninggal || "",
    })

    // Clear tanggal fields when status_warga changes
    React.useEffect(() => {
        if (data.status_warga !== "moved") {
            setData("tgl_pindah", "")
        }
        if (data.status_warga !== "deceased") {
            setData("tgl_meninggal", "")
        }
    }, [data.status_warga, setData])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        if (mode === "create") {
            post(route("admin.warga.store"))
        } else if (warga) {
            put(route("admin.warga.update", warga.id))
        }
    }

    const selectedDate = data.tanggal_lahir ? new Date(data.tanggal_lahir) : undefined

    return (
        <form onSubmit={handleSubmit} className={cn("space-y-6", className)}>
            {/* Data Pribadi */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Pribadi</CardTitle>
                    <CardDescription>
                        Informasi dasar identitas warga
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="nik">NIK *</Label>
                            <Input
                                id="nik"
                                type="text"
                                value={data.nik}
                                onChange={(e) => setData("nik", e.target.value)}
                                maxLength={16}
                                placeholder="Masukkan NIK 16 digit"
                                className={errors.nik ? "border-red-500" : ""}
                            />
                            {errors.nik && <p className="text-sm text-red-500">{errors.nik}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
                            <Input
                                id="nama_lengkap"
                                type="text"
                                value={data.nama_lengkap}
                                onChange={(e) => setData("nama_lengkap", e.target.value)}
                                placeholder="Masukkan nama lengkap"
                                className={errors.nama_lengkap ? "border-red-500" : ""}
                            />
                            {errors.nama_lengkap && <p className="text-sm text-red-500">{errors.nama_lengkap}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="jenis_kelamin">Jenis Kelamin *</Label>
                            <Select
                                value={data.jenis_kelamin}
                                onValueChange={(value) => setData("jenis_kelamin", value)}
                            >
                                <SelectTrigger className={errors.jenis_kelamin ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih jenis kelamin" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="L">Laki-laki</SelectItem>
                                    <SelectItem value="P">Perempuan</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.jenis_kelamin && <p className="text-sm text-red-500">{errors.jenis_kelamin}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="tempat_lahir">Tempat Lahir *</Label>
                            <Input
                                id="tempat_lahir"
                                type="text"
                                value={data.tempat_lahir}
                                onChange={(e) => setData("tempat_lahir", e.target.value)}
                                placeholder="Masukkan tempat lahir"
                                className={errors.tempat_lahir ? "border-red-500" : ""}
                            />
                            {errors.tempat_lahir && <p className="text-sm text-red-500">{errors.tempat_lahir}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
                            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "w-full justify-start text-left font-normal",
                                            !selectedDate && "text-muted-foreground",
                                            errors.tanggal_lahir && "border-red-500"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {selectedDate ? (
                                            format(selectedDate, "dd MMMM yyyy", { locale: id })
                                        ) : (
                                            "Pilih tanggal lahir"
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={selectedDate}
                                        onSelect={(date) => {
                                            if (date) {
                                                setData("tanggal_lahir", format(date, "yyyy-MM-dd"))
                                                setCalendarOpen(false)
                                            }
                                        }}
                                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                        initialFocus
                                        locale={id}
                                    />
                                </PopoverContent>
                            </Popover>
                            {errors.tanggal_lahir && <p className="text-sm text-red-500">{errors.tanggal_lahir}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="agama">Agama *</Label>
                            <Select
                                value={data.agama}
                                onValueChange={(value) => setData("agama", value)}
                            >
                                <SelectTrigger className={errors.agama ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih agama" />
                                </SelectTrigger>
                                <SelectContent>
                                    {agamaOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.agama && <p className="text-sm text-red-500">{errors.agama}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Data Sosial */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Sosial</CardTitle>
                    <CardDescription>
                        Informasi sosial dan pekerjaan
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="status_pernikahan">Status Pernikahan *</Label>
                            <Select
                                value={data.status_pernikahan}
                                onValueChange={(value) => setData("status_pernikahan", value)}
                            >
                                <SelectTrigger className={errors.status_pernikahan ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih status pernikahan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusPernikahanOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.status_pernikahan && <p className="text-sm text-red-500">{errors.status_pernikahan}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="pekerjaan">Pekerjaan</Label>
                            <Input
                                id="pekerjaan"
                                type="text"
                                value={data.pekerjaan}
                                onChange={(e) => setData("pekerjaan", e.target.value)}
                                placeholder="Masukkan pekerjaan"
                                className={errors.pekerjaan ? "border-red-500" : ""}
                            />
                            {errors.pekerjaan && <p className="text-sm text-red-500">{errors.pekerjaan}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="pendidikan">Pendidikan</Label>
                            <Input
                                id="pendidikan"
                                type="text"
                                value={data.pendidikan}
                                onChange={(e) => setData("pendidikan", e.target.value)}
                                placeholder="Masukkan pendidikan terakhir"
                                className={errors.pendidikan ? "border-red-500" : ""}
                            />
                            {errors.pendidikan && <p className="text-sm text-red-500">{errors.pendidikan}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status_dalam_keluarga">Status dalam Keluarga *</Label>
                            <Select
                                value={data.status_dalam_keluarga}
                                onValueChange={(value) => setData("status_dalam_keluarga", value)}
                            >
                                <SelectTrigger className={errors.status_dalam_keluarga ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih status dalam keluarga" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusKeluargaOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.status_dalam_keluarga && <p className="text-sm text-red-500">{errors.status_dalam_keluarga}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Data Keluarga & Kontak */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Keluarga & Kontak</CardTitle>
                    <CardDescription>
                        Informasi kartu keluarga dan kontak
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="no_kk">Nomor Kartu Keluarga</Label>
                            <Select
                                value={data.no_kk || "none"}
                                onValueChange={(value) => setData("no_kk", value === "none" ? "" : value)}
                            >
                                <SelectTrigger className={errors.no_kk ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih Kartu Keluarga" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Tidak Ada KK</SelectItem>
                                    {kartuKeluarga.map((kk) => (
                                        <SelectItem key={kk.value} value={kk.value}>
                                            {kk.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.no_kk && <p className="text-sm text-red-500">{errors.no_kk}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status_warga">Status Warga *</Label>
                            <Select
                                value={data.status_warga}
                                onValueChange={(value) => setData("status_warga", value as StatusWarga)}
                            >
                                <SelectTrigger className={errors.status_warga ? "border-red-500" : ""}>
                                    <SelectValue placeholder="Pilih status warga" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusWargaOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.status_warga && <p className="text-sm text-red-500">{errors.status_warga}</p>}
                        </div>

                        {/* Tanggal Pindah - hanya muncul jika status = pindah */}
                        {data.status_warga === "moved" && (
                            <div className="space-y-2">
                                <Label htmlFor="tgl_pindah">Tanggal Pindah *</Label>
                                <Popover open={pindahCalendarOpen} onOpenChange={setPindahCalendarOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !data.tgl_pindah && "text-muted-foreground",
                                                errors.tgl_pindah && "border-red-500"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {data.tgl_pindah ? (
                                                format(new Date(data.tgl_pindah), "dd MMMM yyyy", { locale: id })
                                            ) : (
                                                "Pilih tanggal pindah"
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={data.tgl_pindah ? new Date(data.tgl_pindah) : undefined}
                                            onSelect={(date) => {
                                                if (date) {
                                                    setData("tgl_pindah", format(date, "yyyy-MM-dd"))
                                                    setPindahCalendarOpen(false)
                                                }
                                            }}
                                            disabled={(date) => date > new Date()}
                                            initialFocus
                                            locale={id}
                                        />
                                    </PopoverContent>
                                </Popover>
                                {errors.tgl_pindah && <p className="text-sm text-red-500">{errors.tgl_pindah}</p>}
                            </div>
                        )}

                        {/* Tanggal Meninggal - hanya muncul jika status = meninggal */}
                        {data.status_warga === "deceased" && (
                            <div className="space-y-2">
                                <Label htmlFor="tgl_meninggal">Tanggal Meninggal *</Label>
                                <Popover open={meninggalCalendarOpen} onOpenChange={setMeninggalCalendarOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className={cn(
                                                "w-full justify-start text-left font-normal",
                                                !data.tgl_meninggal && "text-muted-foreground",
                                                errors.tgl_meninggal && "border-red-500"
                                            )}
                                        >
                                            <CalendarIcon className="mr-2 h-4 w-4" />
                                            {data.tgl_meninggal ? (
                                                format(new Date(data.tgl_meninggal), "dd MMMM yyyy", { locale: id })
                                            ) : (
                                                "Pilih tanggal meninggal"
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={data.tgl_meninggal ? new Date(data.tgl_meninggal) : undefined}
                                            onSelect={(date) => {
                                                if (date) {
                                                    setData("tgl_meninggal", format(date, "yyyy-MM-dd"))
                                                    setMeninggalCalendarOpen(false)
                                                }
                                            }}
                                            disabled={(date) => date > new Date()}
                                            initialFocus
                                            locale={id}
                                        />
                                    </PopoverContent>
                                </Popover>
                                {errors.tgl_meninggal && <p className="text-sm text-red-500">{errors.tgl_meninggal}</p>}
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="no_telp">Nomor Telepon</Label>
                            <Input
                                id="no_telp"
                                type="tel"
                                value={data.no_telp}
                                onChange={(e) => setData("no_telp", e.target.value)}
                                placeholder="Masukkan nomor telepon"
                                className={errors.no_telp ? "border-red-500" : ""}
                            />
                            {errors.no_telp && <p className="text-sm text-red-500">{errors.no_telp}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData("email", e.target.value)}
                                placeholder="Masukkan alamat email"
                                className={errors.email ? "border-red-500" : ""}
                            />
                            {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end space-x-4">
                <Button type="button" variant="outline" onClick={() => window.history.back()}>
                    Batal
                </Button>
                <Button type="submit" disabled={processing}>
                    {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {mode === "create" ? "Simpan" : "Perbarui"}
                </Button>
            </div>
        </form>
    )
}
