import { Head, router } from "@inertiajs/react"
import { Clock, XCircle, AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import type { WargaDisplay } from "@/types/warga"
import { useMobileNavigation } from "@/hooks/use-mobile-navigation"

interface Props {
    warga: WargaDisplay
}

export default function WaitingPage({ warga }: Props) {
    const cleanup = useMobileNavigation();

    const getStatusInfo = () => {
        switch (warga.status_warga) {
            case 'pending':
                return {
                    icon: Clock,
                    color: 'text-yellow-600',
                    bgColor: 'bg-yellow-50',
                    borderColor: 'border-yellow-200',
                    title: 'Menunggu Verifikasi',
                    description: 'Akun Anda sedang dalam proses verifikasi oleh admin.',
                    badge: { variant: 'secondary' as const, text: 'Pending' }
                }
            case 'inactive':
                return {
                    icon: XCircle,
                    color: 'text-red-600',
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    title: 'Akun Tidak Aktif',
                    description: 'Akun Anda telah dinonaktifkan oleh admin.',
                    badge: { variant: 'destructive' as const, text: 'Tidak Aktif' }
                }
            case 'rejected':
                return {
                    icon: XCircle,
                    color: 'text-red-600',
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    title: 'Akun Ditolak',
                    description: 'Maaf, akun Anda tidak dapat diaktifkan.',
                    badge: { variant: 'destructive' as const, text: 'Ditolak' }
                }
            case 'moved':
                return {
                    icon: AlertCircle,
                    color: 'text-blue-600',
                    bgColor: 'bg-blue-50',
                    borderColor: 'border-blue-200',
                    title: 'Status Pindah',
                    description: 'Akun Anda telah dipindahkan ke status pindah.',
                    badge: { variant: 'secondary' as const, text: 'Pindah' }
                }
            case 'deceased':
                return {
                    icon: XCircle,
                    color: 'text-gray-600',
                    bgColor: 'bg-gray-50',
                    borderColor: 'border-gray-200',
                    title: 'Status Meninggal',
                    description: 'Akun telah diperbarui dengan status meninggal.',
                    badge: { variant: 'outline' as const, text: 'Meninggal' }
                }
            default:
                return {
                    icon: AlertCircle,
                    color: 'text-gray-600',
                    bgColor: 'bg-gray-50',
                    borderColor: 'border-gray-200',
                    title: 'Status Tidak Diketahui',
                    description: 'Terjadi kesalahan dalam menentukan status akun.',
                    badge: { variant: 'outline' as const, text: 'Unknown' }
                }
        }
    }

    const statusInfo = getStatusInfo()
    const StatusIcon = statusInfo.icon

    const handleRefresh = () => {
        window.location.reload()
    }

    const handleLogout = () => {
        cleanup();
        router.post(route('logout'));
    }

    return (
        <>
            <Head title="Menunggu Verifikasi" />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
                <div className="w-full max-w-md">
                    <Card className={`${statusInfo.borderColor} border-2`}>
                        <CardHeader className="text-center pb-4">
                            <div className={`mx-auto w-16 h-16 ${statusInfo.bgColor} rounded-full flex items-center justify-center mb-4`}>
                                <StatusIcon className={`w-8 h-8 ${statusInfo.color}`} />
                            </div>
                            <CardTitle className="text-xl font-bold">
                                {statusInfo.title}
                            </CardTitle>
                            <CardDescription className="text-sm">
                                {statusInfo.description}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Status Badge */}
                            <div className="text-center">
                                <Badge variant={statusInfo.badge.variant} className="px-3 py-1">
                                    {statusInfo.badge.text}
                                </Badge>
                            </div>

                            {/* User Information */}
                            <div className="space-y-3">
                                <div className="text-center">
                                    <h3 className="font-semibold text-lg">{warga.nama_lengkap}</h3>
                                    <p className="text-sm text-muted-foreground">NIK: {warga.nik}</p>
                                </div>

                                {warga.no_kk && (
                                    <div className="text-center">
                                        <p className="text-sm text-muted-foreground">No. KK: {warga.no_kk}</p>
                                    </div>
                                )}
                            </div>

                            {/* Status Specific Content */}
                            {warga.status_warga === 'pending' && (
                                <Alert>
                                    <Clock className="h-4 w-4" />
                                    <AlertDescription>
                                        Kami sedang memverifikasi data Anda. Proses ini biasanya memakan waktu 1-2 hari kerja.
                                        Anda akan mendapat notifikasi setelah verifikasi selesai.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {warga.status_warga === 'inactive' && warga.verification_notes && (
                                <Alert variant="destructive">
                                    <XCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        <strong>Alasan:</strong> {warga.verification_notes}
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Verification Information */}
                            {warga.verified_at && (
                                <div className="text-center text-sm text-muted-foreground">
                                    <p>Diverifikasi pada: {new Date(warga.verified_at).toLocaleString('id-ID')}</p>
                                    {warga.verifier && (
                                        <p>Oleh: {warga.verifier.name}</p>
                                    )}
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-3">
                                <Button
                                    onClick={handleRefresh}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Refresh Status
                                </Button>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="w-full text-muted-foreground"
                                        >
                                            Keluar
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Konfirmasi Logout</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Apakah Anda yakin ingin keluar dari sistem? Anda harus login kembali untuk mengakses akun Anda.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Batal</AlertDialogCancel>
                                            <AlertDialogAction
                                                onClick={handleLogout}
                                                className="bg-red-600 hover:bg-red-700"
                                            >
                                                Ya, Keluar
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Information */}
                    <div className="mt-6 text-center text-sm text-muted-foreground">
                        <p>
                            Butuh bantuan? Hubungi admin perumahan atau{' '}
                            <a href="mailto:admin@perumahan.com" className="text-blue-600 hover:underline">
                                kirim email
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </>
    )
}
