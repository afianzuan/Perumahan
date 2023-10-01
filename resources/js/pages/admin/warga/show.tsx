import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CreateUserDrawer } from "@/components/warga/create-user-drawer"
import { ResetPasswordDrawer } from "@/components/warga/reset-password-drawer"
import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Briefcase,
    GraduationCap,
    Users,
    Heart,
    Edit,
    ArrowLeft,
    Shield,
    CheckCircle,
    XCircle,
    Clock,
    UserCheck,
    UserX,
    UserMinus,
    MoreHorizontal,
    Undo2,
    UserPlus
} from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { BreadcrumbItem } from "@/types"
import type { WargaDisplay } from "@/types/warga"

interface Props {
    warga: WargaDisplay
}

const baseBreadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Manajemen Warga", href: route("admin.warga.index") },
    { title: "Detail Warga", href: "" },
]

export default function WargaShow({ warga }: Props) {
    // Extract actual data if wrapped in 'data' property (from JsonResource)
    const wargaData: WargaDisplay = (warga as { data?: WargaDisplay })?.data || warga;

    // State for create user drawer
    const [isCreateUserDrawerOpen, setIsCreateUserDrawerOpen] = React.useState(false)
    const [isResetPasswordDrawerOpen, setIsResetPasswordDrawerOpen] = React.useState(false)

    // Create breadcrumbs dynamically to ensure warga is available
    const updatedBreadcrumbs = React.useMemo(() => {
        if (!wargaData || !wargaData.id) {
            return baseBreadcrumbs;
        }

        return [
            ...baseBreadcrumbs.slice(0, -1),
            { title: wargaData.nama_lengkap || "Detail Warga", href: route("admin.warga.show", wargaData.id) },
        ];
    }, [wargaData]);

    // Early return if warga is not available
    if (!wargaData || !wargaData.id) {
        return (
            <AppLayout breadcrumbs={updatedBreadcrumbs}>
                <Head title="Detail Warga" />
                <div className="max-w-4xl mx-auto">
                    <div className="text-center">
                        <p>Data warga tidak ditemukan.</p>
                        <Button variant="outline" asChild className="mt-4">
                            <Link href={route("admin.warga.index")}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali ke Daftar Warga
                            </Link>
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    const getStatusBadge = (status: string) => {
        const variants = {
            pending: "secondary",
            active: "default",
            moved: "secondary",
            deceased: "destructive",
            inactive: "outline",
            rejected: "destructive",
        } as const

        const labels = {
            pending: "Menunggu Verifikasi",
            active: "Aktif",
            moved: "Pindah",
            deceased: "Meninggal",
            inactive: "Tidak Aktif",
            rejected: "Ditolak",
        }

        return (
            <Badge variant={variants[status as keyof typeof variants] || "outline"}>
                {labels[status as keyof typeof labels] || status}
            </Badge>
        )
    }

    const getGenderBadge = (gender: string) => {
        return (
            <Badge variant={gender === "L" ? "default" : "secondary"}>
                {gender === "L" ? "Laki-laki" : "Perempuan"}
            </Badge>
        )
    }

    const formatDate = (dateString: string) => {
        if (!dateString) return "-"
        try {
            return format(new Date(dateString), "dd MMMM yyyy", { locale: id })
        } catch {
            return dateString
        }
    }

    const calculateAge = (birthDate: string) => {
        if (!birthDate) return null
        const today = new Date()
        const birth = new Date(birthDate)
        const age = today.getFullYear() - birth.getFullYear()
        const monthDiff = today.getMonth() - birth.getMonth()

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            return age - 1
        }
        return age
    }

    const age = calculateAge(wargaData.tanggal_lahir)

    // Handler functions for verification actions
    const handleVerify = () => {
        if (confirm("Verifikasi dan aktifkan warga ini?")) {
            router.patch(route("admin.warga.verify", wargaData.id), {}, {
                onSuccess: () => {
                    // Refresh the page to show updated data
                    router.reload()
                },
                onError: () => {
                    // Error handling can be improved with proper toast notifications
                    alert("Gagal memverifikasi warga")
                },
            })
        }
    }

    const handleReject = () => {
        const notes = prompt("Alasan penolakan verifikasi (opsional):")
        if (notes !== null) { // User didn't cancel
            router.patch(route("admin.warga.reject", wargaData.id), { notes }, {
                onSuccess: () => {
                    router.reload()
                },
                onError: () => {
                    alert("Gagal menolak verifikasi warga")
                },
            })
        }
    }

    const handleUnverify = () => {
        if (confirm("Batalkan verifikasi warga ini? Status akan kembali ke pending.")) {
            router.patch(route("admin.warga.unverify", wargaData.id), {}, {
                onSuccess: () => {
                    router.reload()
                },
                onError: () => {
                    alert("Gagal membatalkan verifikasi warga")
                },
            })
        }
    }

    const handleChangeStatus = (status: string) => {
        if (status === 'moved' || status === 'deceased') {
            const datePrompt = status === 'moved' ? 'Tanggal pindah (YYYY-MM-DD):' : 'Tanggal meninggal (YYYY-MM-DD):'
            const date = prompt(datePrompt)
            if (date) {
                const data: { status: string; tgl_pindah?: string; tgl_meninggal?: string } = { status }
                if (status === 'moved') {
                    data.tgl_pindah = date
                } else {
                    data.tgl_meninggal = date
                }

                router.patch(route("admin.warga.update-status", wargaData.id), data, {
                    onSuccess: () => {
                        router.reload()
                    },
                    onError: () => {
                        alert(`Gagal mengubah status ke ${status}`)
                    },
                })
            }
        } else {
            router.patch(route("admin.warga.update-status", wargaData.id), { status }, {
                onSuccess: () => {
                    router.reload()
                },
                onError: () => {
                    alert(`Gagal mengubah status ke ${status}`)
                },
            })
        }
    }

    const handleResetPassword = () => {
        setIsResetPasswordDrawerOpen(true)
    }

    const handleCreateUser = () => {
        setIsCreateUserDrawerOpen(true)
    }

    return (
        <AppLayout breadcrumbs={updatedBreadcrumbs}>
            <Head title={`Detail ${wargaData.nama_lengkap}`} />

            <div className="max-w-full mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route("admin.warga.index")}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{wargaData.nama_lengkap}</h1>
                            <p className="text-muted-foreground">NIK: {wargaData.nik}</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        {getStatusBadge(wargaData.status_warga)}

                        {/* Verification Actions for pending warga */}
                        {wargaData.status_warga === 'pending' && (
                            <>
                                <Button onClick={handleVerify} size="sm" className="bg-green-600 hover:bg-green-700">
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Verifikasi & Aktifkan
                                </Button>
                                <Button onClick={handleReject} variant="destructive" size="sm">
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Tolak
                                </Button>
                            </>
                        )}

                        {/* Action Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[200px]">
                                <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                {/* Edit Action */}
                                <DropdownMenuItem asChild>
                                    <Link href={route("admin.warga.edit", wargaData.id)}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Data
                                    </Link>
                                </DropdownMenuItem>

                                {/* Unverify Action for verified warga */}
                                {wargaData.status_warga !== 'pending' && wargaData.verified_at && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={handleUnverify}>
                                            <Undo2 className="mr-2 h-4 w-4 text-orange-500" />
                                            Batalkan Verifikasi
                                        </DropdownMenuItem>
                                    </>
                                )}

                                {/* Status Change Actions */}
                                <DropdownMenuSeparator />
                                <DropdownMenuLabel>Ubah Status</DropdownMenuLabel>

                                {wargaData.status_warga !== 'pending' && wargaData.status_warga !== 'active' && (
                                    <DropdownMenuItem onClick={() => handleChangeStatus('active')}>
                                        <UserCheck className="mr-2 h-4 w-4 text-green-500" />
                                        Aktifkan
                                    </DropdownMenuItem>
                                )}

                                {wargaData.status_warga !== 'pending' && wargaData.status_warga !== 'inactive' && (
                                    <DropdownMenuItem onClick={() => handleChangeStatus('inactive')}>
                                        <UserX className="mr-2 h-4 w-4 text-yellow-500" />
                                        Non-aktifkan
                                    </DropdownMenuItem>
                                )}

                                {wargaData.status_warga !== 'pending' && wargaData.status_warga !== 'moved' && (
                                    <DropdownMenuItem onClick={() => handleChangeStatus('moved')}>
                                        <UserMinus className="mr-2 h-4 w-4 text-blue-500" />
                                        Tandai Pindah
                                    </DropdownMenuItem>
                                )}

                                {wargaData.status_warga !== 'pending' && wargaData.status_warga !== 'deceased' && (
                                    <DropdownMenuItem onClick={() => handleChangeStatus('deceased')}>
                                        <UserX className="mr-2 h-4 w-4 text-red-500" />
                                        Tandai Meninggal
                                    </DropdownMenuItem>
                                )}

                                {/* Reset Password Action */}
                                {wargaData.user ? (
                                    <DropdownMenuItem onClick={handleResetPassword}>
                                        <Shield className="mr-2 h-4 w-4" />
                                        Reset Password
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem onClick={handleCreateUser}>
                                        <UserPlus className="mr-2 h-4 w-4 text-blue-500" />
                                        Buat Akun User
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Data Pribadi */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <User className="mr-2 h-5 w-5" />
                                Data Pribadi
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">NIK</p>
                                    <p className="font-mono">{wargaData.nik}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Jenis Kelamin</p>
                                    <div className="mt-1">
                                        {getGenderBadge(wargaData.jenis_kelamin)}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Tempat Lahir</p>
                                    <p>{wargaData.tempat_lahir}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Tanggal Lahir</p>
                                    <div className="flex items-center">
                                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p>{formatDate(wargaData.tanggal_lahir)}</p>
                                            {age && <p className="text-sm text-muted-foreground">{age} tahun</p>}
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Agama</p>
                                    <p>{wargaData.agama}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Status Pernikahan</p>
                                    <div className="flex items-center">
                                        <Heart className="mr-2 h-4 w-4 text-muted-foreground" />
                                        <p>{wargaData.status_pernikahan}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Keluarga */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Users className="mr-2 h-5 w-5" />
                                Data Keluarga
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status dalam Keluarga</p>
                                <p className="font-medium">{wargaData.status_dalam_keluarga}</p>
                            </div>

                            {wargaData.no_kk && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Nomor Kartu Keluarga</p>
                                    <p className="font-mono">{wargaData.no_kk}</p>
                                </div>
                            )}

                            {wargaData.kartu_keluarga && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Alamat</p>
                                    <div className="flex items-start">
                                        <MapPin className="mr-2 h-4 w-4 text-muted-foreground mt-0.5" />
                                        <div>
                                            <p>{wargaData.kartu_keluarga.alamat}</p>
                                            <p className="text-sm text-muted-foreground">
                                                RT {wargaData.kartu_keluarga.rt} / RW {wargaData.kartu_keluarga.rw}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Data Pendidikan & Pekerjaan */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Briefcase className="mr-2 h-5 w-5" />
                                Pendidikan & Pekerjaan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pendidikan Terakhir</p>
                                <div className="flex items-center">
                                    <GraduationCap className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <p>{wargaData.pendidikan || "-"}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Pekerjaan</p>
                                <div className="flex items-center">
                                    <Briefcase className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <p>{wargaData.pekerjaan || "-"}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Kontak */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center">
                                <Phone className="mr-2 h-5 w-5" />
                                Informasi Kontak
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Nomor Telepon</p>
                                <div className="flex items-center">
                                    <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <p>{wargaData.no_telp || "-"}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Email</p>
                                <div className="flex items-center">
                                    <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <p>{wargaData.email || "-"}</p>
                                </div>
                            </div>

                            {wargaData.user && (
                                <>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Akun User</p>
                                        <div className="mt-2 space-y-1">
                                            <p className="font-medium">{wargaData.user.name}</p>
                                            <p className="text-sm text-muted-foreground">{wargaData.user.email}</p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Verification Information */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Shield className="mr-2 h-5 w-5" />
                            Informasi Verifikasi
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">Status Verifikasi</p>
                                <div className="mt-2 flex items-center">
                                    {wargaData.status_warga === 'pending' ? (
                                        <>
                                            <Clock className="mr-2 h-4 w-4 text-yellow-500" />
                                            <span className="text-yellow-600 font-medium">Menunggu Verifikasi</span>
                                        </>
                                    ) : wargaData.verified_at ? (
                                        <>
                                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                                            <span className="text-green-600 font-medium">Telah Diverifikasi</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="mr-2 h-4 w-4 text-red-500" />
                                            <span className="text-red-600 font-medium">Belum Diverifikasi</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {wargaData.verified_at && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Tanggal Verifikasi</p>
                                    <div className="mt-2 flex items-center">
                                        <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                                        <span>{formatDate(wargaData.verified_at)}</span>
                                    </div>
                                </div>
                            )}

                            {wargaData.verifier && (
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Diverifikasi Oleh</p>
                                    <div className="mt-2 flex items-center">
                                        <UserCheck className="mr-2 h-4 w-4 text-muted-foreground" />
                                        <div>
                                            <p className="font-medium">{wargaData.verifier.name}</p>
                                            <p className="text-sm text-muted-foreground">{wargaData.verifier.email}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {wargaData.verification_notes && (
                            <div className="mt-4 pt-4 border-t">
                                <p className="text-sm font-medium text-muted-foreground">Catatan Verifikasi</p>
                                <div className="mt-2 p-3 bg-muted rounded-lg">
                                    <p className="text-sm">{wargaData.verification_notes}</p>
                                </div>
                            </div>
                        )}

                        {wargaData.tgl_pindah && (
                            <div className="mt-4 pt-4 border-t">
                                <p className="text-sm font-medium text-muted-foreground">Tanggal Pindah</p>
                                <div className="mt-2 flex items-center">
                                    <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <span>{formatDate(wargaData.tgl_pindah)}</span>
                                </div>
                            </div>
                        )}

                        {wargaData.tgl_meninggal && (
                            <div className="mt-4 pt-4 border-t">
                                <p className="text-sm font-medium text-muted-foreground">Tanggal Meninggal</p>
                                <div className="mt-2 flex items-center">
                                    <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <span>{formatDate(wargaData.tgl_meninggal)}</span>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Create User Drawer */}
                <CreateUserDrawer
                    open={isCreateUserDrawerOpen}
                    onOpenChange={setIsCreateUserDrawerOpen}
                    wargaId={wargaData.id}
                    wargaName={wargaData.nama_lengkap}
                    onSuccess={() => router.reload()}
                />

                {/* Reset Password Drawer */}
                {wargaData.user && (
                    <ResetPasswordDrawer
                        open={isResetPasswordDrawerOpen}
                        onOpenChange={setIsResetPasswordDrawerOpen}
                        wargaId={wargaData.id}
                        wargaName={wargaData.nama_lengkap}
                        userEmail={wargaData.user.email}
                        onSuccess={() => router.reload()}
                    />
                )}
            </div>
        </AppLayout>
    )
}
