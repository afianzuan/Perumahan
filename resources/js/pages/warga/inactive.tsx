import { Head, router } from "@inertiajs/react"
import { XCircle, AlertCircle, Mail, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { WargaDisplay } from "@/types/warga"
import { useMobileNavigation } from "@/hooks/use-mobile-navigation"
interface Props {
    warga: WargaDisplay
}

export default function InactivePage({ warga }: Props) {
    const cleanup = useMobileNavigation();

    const getStatusInfo = () => {
        switch (warga.status_warga) {
            case 'inactive':
                return {
                    icon: XCircle,
                    color: 'text-red-600',
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    title: 'Akun Tidak Aktif',
                    description: 'Akun Anda saat ini dalam status tidak aktif.',
                    badge: { variant: 'destructive' as const, text: 'Tidak Aktif' }
                }
            case 'moved':
                return {
                    icon: AlertCircle,
                    color: 'text-blue-600',
                    bgColor: 'bg-blue-50',
                    borderColor: 'border-blue-200',
                    title: 'Status Pindah',
                    description: 'Akun Anda terdaftar sebagai pindah dari perumahan.',
                    badge: { variant: 'secondary' as const, text: 'Pindah' }
                }
            case 'deceased':
                return {
                    icon: XCircle,
                    color: 'text-gray-600',
                    bgColor: 'bg-gray-50',
                    borderColor: 'border-gray-200',
                    title: 'Status Meninggal',
                    description: 'Akun ini terdaftar dengan status meninggal dunia.',
                    badge: { variant: 'outline' as const, text: 'Meninggal' }
                }
            default:
                return {
                    icon: AlertCircle,
                    color: 'text-red-600',
                    bgColor: 'bg-red-50',
                    borderColor: 'border-red-200',
                    title: 'Ditolak',
                    description: 'Akun Anda tidak dapat diaktifkan. Pengurus perumahan telah menolak permohonan Anda. Silakan hubungi admin untuk informasi lebih lanjut.',
                    badge: { variant: 'destructive' as const, text: 'REJECTED' }
                }
        }
    }

    const statusInfo = getStatusInfo()
    const StatusIcon = statusInfo.icon

    const handleLogout = () => {
        cleanup();
        router.post(route('logout'));
    }

    const handleContactAdmin = () => {
        // You can customize this to your admin contact method
        window.location.href = 'mailto:admin@perumahan.com?subject=Pertanyaan Status Akun&body=Halo Admin, saya ingin menanyakan tentang status akun saya.'
    }

    return (
        <>
            <Head title="Akses Terbatas" />

            <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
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
                            {warga.status_warga === 'inactive' && (
                                <Alert variant="destructive">
                                    <XCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        Akun Anda telah dinonaktifkan. Silakan hubungi admin untuk informasi lebih lanjut
                                        tentang cara mengaktifkan kembali akun Anda.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {warga.status_warga === 'moved' && (
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        Akun Anda terdaftar sebagai pindah
                                        {warga.tgl_pindah && ` pada tanggal ${new Date(warga.tgl_pindah).toLocaleDateString('id-ID')}`}.
                                        Jika ini adalah kesalahan, silakan hubungi admin.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {warga.status_warga === 'deceased' && (
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        Akun ini terdaftar dengan status meninggal dunia
                                        {warga.tgl_meninggal && ` pada tanggal ${new Date(warga.tgl_meninggal).toLocaleDateString('id-ID')}`}.
                                        Jika ini adalah kesalahan, silakan hubungi admin.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Verification Information */}
                            {warga.verification_notes && (
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-sm font-medium mb-1">Catatan Admin:</p>
                                    <p className="text-sm text-muted-foreground">{warga.verification_notes}</p>
                                </div>
                            )}

                            {warga.verified_at && (
                                <div className="text-center text-sm text-muted-foreground">
                                    <p>Status diperbarui: {new Date(warga.verified_at).toLocaleString('id-ID')}</p>
                                    {warga.verifier && (
                                        <p>Oleh: {warga.verifier.name}</p>
                                    )}
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-3">
                                <Button
                                    onClick={handleContactAdmin}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <Mail className="w-4 h-4 mr-2" />
                                    Hubungi Admin
                                </Button>

                                <Button
                                    onClick={handleLogout}
                                    variant="ghost"
                                    className="w-full text-muted-foreground"
                                >
                                    Keluar
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Contact Information */}
                    <div className="mt-6 text-center text-sm text-muted-foreground space-y-2">
                        <p>Butuh bantuan? Hubungi admin perumahan:</p>
                        <div className="flex justify-center space-x-4">
                            <a href="mailto:admin@perumahan.com" className="flex items-center text-blue-600 hover:underline">
                                <Mail className="w-3 h-3 mr-1" />
                                Email
                            </a>
                            <a href="tel:+6281234567890" className="flex items-center text-blue-600 hover:underline">
                                <Phone className="w-3 h-3 mr-1" />
                                Telepon
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
