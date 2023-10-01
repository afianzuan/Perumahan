import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    ArrowLeft,
    Users,
    MapPin,
    Home,
    Hash,
    User,
    Car,
    Building,
    FileText,
    BarChart3,
    TrendingUp,
    Calendar,
    Phone,
    Mail,
    Shield,
    GraduationCap,
    Briefcase,
    UserCheck,
    AlertCircle,
    CheckCircle,
    XCircle,
    Eye,
    Edit,
    Trash2,
    UserPlus,
    MoreHorizontal,
    Plus,
} from "lucide-react"
import { useState } from "react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { BreadcrumbItem } from "@/types"
import type { KartuKeluarga } from "@/types/kartu-keluarga"
import type { Warga } from "@/types/warga"
import { KartuKeluargaActions } from "@/components/kartu-keluarga/kartu-keluarga-actions"

interface FamilyStats {
    total_anggota: number
    laki_laki: number
    perempuan: number
    active: number
    inactive: number
    moved: number
    deceased: number
    verified: number
    with_account: number
    age_groups: {
        balita: number
        anak: number
        dewasa: number
        lansia: number
    }
    education_levels: Record<string, number>
    religions: Record<string, number>
    occupations: Record<string, number>
}

interface FinancialData {
    total_pembayaran: number
    total_lunas: number
    total_tunggakan: number
    pembayaran_terakhir: string | null
}

interface ShowKartuKeluargaProps {
    kartuKeluarga: KartuKeluarga & {
        kepala_keluarga?: {
            nik: string
            nama_lengkap: string
            jenis_kelamin: string
            tempat_lahir: string
            tanggal_lahir: string
            agama: string
            status_pernikahan: string
            pekerjaan: string
            no_telp: string
            email: string
        }
    }
    anggotaKeluarga: (Warga & {
        jenis_kelamin_label: string
        tanggal_lahir_formatted: string
        tempat_lahir: string
        umur: number
        pekerjaan: string
        pendidikan: string
        no_telp: string | null
        email: string | null
        user_account?: {
            id: number
            email: string
            email_verified_at: string | null
            is_active: boolean
            last_login_at: string | null
        } | null
        verified_at: string | null
        is_verified: boolean
        status_kependudukan: string
        keterangan_pindah: string | null
        no_rumah: string
        created_at: string
        updated_at: string
    })[]
    familyStats: FamilyStats
    financialData: FinancialData
    enumOptions: {
        statusRumah: Record<string, string>
        statusKK: Record<string, string>
        statusWarga: Record<string, string>
        [key: string]: Record<string, string>
    }
}

export default function ShowKartuKeluarga({
    kartuKeluarga,
    anggotaKeluarga,
    familyStats,
    financialData
}: ShowKartuKeluargaProps) {
    const [deletingMemberId, setDeletingMemberId] = useState<number | null>(null)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)

    const breadcrumb: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('admin.dashboard') },
        { title: 'Kartu Keluarga', href: route('admin.kartu-keluarga.index') },
        { title: `KK ${kartuKeluarga.no_kk}`, href: '#' },
    ]

    const handleDeleteMember = (memberId: number) => {
        // Prevent deletion if only one member left
        if (anggotaKeluarga.length <= 1) {
            // Show modal/alert dialog instead of toast for this validation
            alert('Tidak dapat menghapus anggota keluarga!\n\nKartu keluarga harus memiliki minimal 1 anggota. Untuk menghapus anggota terakhir, hapus seluruh kartu keluarga.')
            return
        }

        setDeletingMemberId(memberId)
        setShowDeleteDialog(true)
    }

    const confirmDeleteMember = async () => {
        if (deletingMemberId) {
            router.delete(route('admin.warga.destroy', deletingMemberId), {
                onSuccess: () => {
                    setShowDeleteDialog(false)
                    setDeletingMemberId(null)
                    // Flash message will be handled globally, no need for manual toast
                    window.location.reload()
                },
                onError: () => {
                    setShowDeleteDialog(false)
                    setDeletingMemberId(null)
                    // Flash message will be handled globally, no need for manual toast
                }
            })
        }
    }

    // Helper function to get status badge color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800 border-green-200'
            case 'inactive':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200'
            case 'moved':
                return 'bg-blue-100 text-blue-800 border-blue-200'
            case 'deceased':
                return 'bg-gray-100 text-gray-800 border-gray-200'
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200'
        }
    }

    return (
        <AppLayout breadcrumbs={breadcrumb}>
            <Head title={`Detail Kartu Keluarga ${kartuKeluarga.no_kk}`} />

            <div className="container mx-auto py-6 space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href={route('admin.kartu-keluarga.index')}
                            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold">Detail Kartu Keluarga</h1>
                            <p className="text-muted-foreground">No. KK: {kartuKeluarga.no_kk}</p>
                        </div>
                    </div>

                    <KartuKeluargaActions
                        kartuKeluarga={kartuKeluarga}
                        variant="dropdown"
                        showView={false}
                        showEdit={true}
                        showDelete={true}
                        showStatusActions={true}
                        showCopyAddress={true}
                        showMemberActions={true}
                        showMapLink={true}
                        onSuccess={() => window.location.reload()}
                    />
                </div>

                {/* Enhanced Detail Layout with Tabs */}
                <Tabs defaultValue="overview" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="members">Anggota Keluarga</TabsTrigger>
                        <TabsTrigger value="financial">Data Keuangan</TabsTrigger>
                    </TabsList>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Informasi Kartu Keluarga */}
                            <div className="lg:col-span-2 space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <FileText className="h-5 w-5" />
                                            Informasi Kartu Keluarga
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Hash className="h-4 w-4" />
                                                    Nomor KK
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.no_kk}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <User className="h-4 w-4" />
                                                    Kepala Keluarga
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.nama_kepala_keluarga}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <MapPin className="h-4 w-4" />
                                                    Alamat
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.alamat}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Home className="h-4 w-4" />
                                                    RT/RW
                                                </div>
                                                <p className="font-medium">RT {kartuKeluarga.rt} / RW {kartuKeluarga.rw}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Building className="h-4 w-4" />
                                                    Kelurahan
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.kelurahan}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Building className="h-4 w-4" />
                                                    Kecamatan
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.kecamatan}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Building className="h-4 w-4" />
                                                    Kota
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.kota}</p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                    <Building className="h-4 w-4" />
                                                    Provinsi
                                                </div>
                                                <p className="font-medium">{kartuKeluarga.provinsi}</p>
                                            </div>

                                            {kartuKeluarga.kode_pos && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                        <Hash className="h-4 w-4" />
                                                        Kode Pos
                                                    </div>
                                                    <p className="font-medium">{kartuKeluarga.kode_pos}</p>
                                                </div>
                                            )}

                                            {kartuKeluarga.no_rumah && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                        <Home className="h-4 w-4" />
                                                        Nomor Rumah
                                                    </div>
                                                    <p className="font-medium">{kartuKeluarga.no_rumah}</p>
                                                </div>
                                            )}

                                            {kartuKeluarga.blok_rumah && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                        <Building className="h-4 w-4" />
                                                        Blok Rumah
                                                    </div>
                                                    <p className="font-medium">{kartuKeluarga.blok_rumah}</p>
                                                </div>
                                            )}

                                            {kartuKeluarga.status_rumah && (
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                                                        <Home className="h-4 w-4" />
                                                        Status Rumah
                                                    </div>
                                                    <Badge variant="outline" className="capitalize">
                                                        {kartuKeluarga.status_rumah.replace('_', ' ')}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>

                                        {kartuKeluarga.plat_kendaraan && kartuKeluarga.plat_kendaraan.length > 0 && (
                                            <div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                                                    <Car className="h-4 w-4" />
                                                    Plat Kendaraan
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {kartuKeluarga.plat_kendaraan.map((plat, index) => (
                                                        <Badge key={index} variant="secondary">
                                                            {plat}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        <Separator />

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Status KK</span>
                                                <Badge
                                                    className={getStatusColor(kartuKeluarga.status_kk || 'active')}
                                                >
                                                    {kartuKeluarga.status_kk || 'active'}
                                                </Badge>
                                            </div>

                                            {kartuKeluarga.tgl_pindah && (
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm text-muted-foreground">Tanggal Pindah</span>
                                                    <span className="font-medium">
                                                        {new Date(kartuKeluarga.tgl_pindah).toLocaleDateString('id-ID')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-6">
                                {/* Status Summary */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Shield className="h-5 w-5" />
                                            Informasi Tambahan
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">RT</span>
                                            <Badge variant="outline">RT {kartuKeluarga.rt}</Badge>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">RW</span>
                                            <Badge variant="outline">RW {kartuKeluarga.rw}</Badge>
                                        </div>

                                        {kartuKeluarga.kode_pos && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-muted-foreground">Kode Pos</span>
                                                <Badge variant="secondary">{kartuKeluarga.kode_pos}</Badge>
                                            </div>
                                        )}

                                        <Separator />

                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Verified</span>
                                            <Badge variant="outline" className="text-emerald-600">
                                                {familyStats.verified} orang
                                            </Badge>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-muted-foreground">Punya Akun</span>
                                            <Badge variant="outline" className="text-blue-600">
                                                {familyStats.with_account} orang
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Members Tab */}
                    <TabsContent value="members" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="h-5 w-5" />
                                        Daftar Anggota Keluarga ({anggotaKeluarga.length} orang)
                                    </CardTitle>
                                    <Button asChild>
                                        <Link href={route('admin.warga.create', { no_kk: kartuKeluarga.no_kk })}>
                                            <UserPlus className="mr-2 h-4 w-4" />
                                            Tambah Anggota
                                        </Link>
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {anggotaKeluarga.length <= 1 && (
                                    <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                        <div className="flex items-center gap-2 text-amber-800">
                                            <AlertCircle className="h-4 w-4" />
                                            <span className="text-sm font-medium">
                                                Anggota terakhir tidak dapat dihapus. Kartu keluarga harus memiliki minimal 1 anggota.
                                            </span>
                                        </div>
                                    </div>
                                )}
                                <div className="overflow-x-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>NIK</TableHead>
                                                <TableHead>Nama Lengkap</TableHead>
                                                <TableHead>L/P</TableHead>
                                                <TableHead>Tempat/Tgl Lahir</TableHead>
                                                <TableHead>Umur</TableHead>
                                                <TableHead>Agama</TableHead>
                                                <TableHead>Pendidikan</TableHead>
                                                <TableHead>Pekerjaan</TableHead>
                                                <TableHead>Status Keluarga</TableHead>
                                                <TableHead>Status Warga</TableHead>
                                                <TableHead>Kontak</TableHead>
                                                <TableHead>Akun</TableHead>
                                                <TableHead>Aksi</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {anggotaKeluarga.map((member) => (
                                                <TableRow key={member.id}>
                                                    <TableCell className="font-mono text-xs">
                                                        {member.nik}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            <div className="font-medium">{member.nama_lengkap}</div>
                                                            {member.is_verified && (
                                                                <Badge variant="outline" className="text-xs text-green-600">
                                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                                    Verified
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={
                                                            member.jenis_kelamin === 'L' ? 'text-blue-600' : 'text-pink-600'
                                                        }>
                                                            {member.jenis_kelamin_label}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">
                                                            <div>{member.tempat_lahir}</div>
                                                            <div className="text-muted-foreground">
                                                                {member.tanggal_lahir_formatted}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="secondary">
                                                            {member.umur} tahun
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>{member.agama}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <GraduationCap className="h-4 w-4 text-muted-foreground" />
                                                            <span className="text-sm">{member.pendidikan}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                                                            <span className="text-sm">{member.pekerjaan}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {member.status_dalam_keluarga}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={getStatusColor(member.status_warga)}>
                                                            {member.status_warga}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1 text-xs">
                                                            {member.no_telp && (
                                                                <div className="flex items-center gap-1">
                                                                    <Phone className="h-3 w-3" />
                                                                    {member.no_telp}
                                                                </div>
                                                            )}
                                                            {member.email && (
                                                                <div className="flex items-center gap-1">
                                                                    <Mail className="h-3 w-3" />
                                                                    {member.email}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {member.user_account ? (
                                                            <div className="space-y-1">
                                                                <Badge variant="outline" className="text-green-600">
                                                                    <UserCheck className="h-3 w-3 mr-1" />
                                                                    Ada Akun
                                                                </Badge>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {member.user_account.is_active ? (
                                                                        <span className="text-green-600">Aktif</span>
                                                                    ) : (
                                                                        <span className="text-red-600">Non-aktif</span>
                                                                    )}
                                                                </div>
                                                                {member.user_account.last_login_at && (
                                                                    <div className="text-xs text-muted-foreground">
                                                                        Login: {member.user_account.last_login_at}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <Badge variant="outline" className="text-gray-500">
                                                                <XCircle className="h-3 w-3 mr-1" />
                                                                Belum Ada
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                                    <span className="sr-only">Open menu</span>
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-[160px]">
                                                                <DropdownMenuItem asChild>
                                                                    <Link href={route('admin.warga.show', member.id)}>
                                                                        <Eye className="mr-2 h-4 w-4" />
                                                                        Lihat Detail
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem asChild>
                                                                    <Link href={route('admin.warga.edit', member.id)}>
                                                                        <Edit className="mr-2 h-4 w-4" />
                                                                        Edit Data
                                                                    </Link>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className={anggotaKeluarga.length <= 1
                                                                        ? "text-gray-400 cursor-not-allowed"
                                                                        : "text-red-600 focus:text-red-600"
                                                                    }
                                                                    onClick={() => handleDeleteMember(member.id)}
                                                                    disabled={anggotaKeluarga.length <= 1}
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    {anggotaKeluarga.length <= 1
                                                                        ? "Tidak dapat dihapus"
                                                                        : "Hapus Anggota"
                                                                    }
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Financial Tab */}
                    <TabsContent value="financial" className="space-y-6">
                        {financialData && Object.keys(financialData).length > 0 ? (
                            <div className="space-y-6">
                                {/* Summary Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Pembayaran</CardTitle>
                                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{financialData.total_pembayaran}</div>
                                            <p className="text-xs text-muted-foreground">transaksi</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Lunas</CardTitle>
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-green-600">
                                                Rp {financialData.total_lunas.toLocaleString('id-ID')}
                                            </div>
                                            <p className="text-xs text-muted-foreground">sudah dibayar</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Tunggakan</CardTitle>
                                            <AlertCircle className="h-4 w-4 text-red-600" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold text-red-600">
                                                Rp {financialData.total_tunggakan.toLocaleString('id-ID')}
                                            </div>
                                            <p className="text-xs text-muted-foreground">belum dibayar</p>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Pembayaran Terakhir</CardTitle>
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-lg font-bold">
                                                {financialData.pembayaran_terakhir || 'Belum ada'}
                                            </div>
                                            <p className="text-xs text-muted-foreground">tanggal terakhir</p>
                                        </CardContent>
                                    </Card>
                                </div>

            

                            </div>
                        ) : (
                            <Card>
                                <CardContent className="flex items-center justify-center py-12">
                                    <div className="text-center">
                                        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <h3 className="text-lg font-medium mb-2">Tidak Ada Data Keuangan</h3>
                                        <p className="text-muted-foreground mb-4">
                                            Belum ada data pembayaran iuran untuk keluarga ini.
                                        </p>
                                        <Button variant="outline" className="flex items-center gap-2 mx-auto">
                                            <Plus className="h-4 w-4" />
                                            Tambah Data Pembayaran
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Delete Member Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Anggota Keluarga</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus anggota keluarga ini?
                            Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDeleteMember}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
