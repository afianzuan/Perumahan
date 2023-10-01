import * as React from "react"
import { Head, Link } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Shield, User, Mail, Phone, MapPin, Calendar, Clock, KeyRound } from "lucide-react"
import { UserShowProps } from "@/types/user"

export default function Show({ user }: UserShowProps) {
    const getRoleBadgeColor = (role: string) => {
        const colors: Record<string, string> = {
            admin: 'bg-red-100 text-red-800 hover:bg-red-200',
            warga: 'bg-green-100 text-green-800 hover:bg-green-200',
        };
        return colors[role] || 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    };

    const getStatusBadgeColor = (isActive: boolean) => {
        return isActive
            ? 'bg-green-100 text-green-800 hover:bg-green-200'
            : 'bg-red-100 text-red-800 hover:bg-red-200';
    };

    return (
        <AppLayout>
            <Head title={`Detail User - ${user.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/users">
                                <ArrowLeft className="h-4 w-4" />
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Detail User</h1>
                            <p className="text-muted-foreground">
                                Informasi lengkap user {user.name}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" asChild>
                            <Link href={`/admin/users/${user.id}/reset-password`}>
                                <KeyRound className="mr-2 h-4 w-4" />
                                Reset Password
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/admin/users/${user.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit User
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* User Info */}
                    <div className="md:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Informasi User
                                </CardTitle>
                                <CardDescription>
                                    Data personal dan informasi kontak user
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Nama Lengkap</h4>
                                        <p className="font-medium">{user.name}</p>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Role</h4>
                                        <Badge className={getRoleBadgeColor(user.role)}>
                                            <Shield className="mr-1 h-3 w-3" />
                                            {user.role_label}
                                        </Badge>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Status</h4>
                                        <Badge className={getStatusBadgeColor(user.is_active)}>
                                            {user.status_label}
                                        </Badge>
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Email</h4>
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-4 w-4 text-muted-foreground" />
                                            <p className="font-medium">{user.email}</p>
                                        </div>
                                    </div>
                                    {user.phone && (
                                        <div>
                                            <h4 className="font-medium text-sm text-muted-foreground mb-1">Nomor Telepon</h4>
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-muted-foreground" />
                                                <p className="font-medium">{user.phone}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {user.address && (
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Alamat</h4>
                                        <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                            <p className="font-medium leading-relaxed">{user.address}</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Activity Info */}
                    <div>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Aktivitas
                                </CardTitle>
                                <CardDescription>
                                    Riwayat aktivitas user
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Terdaftar</h4>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-muted-foreground" />
                                        <p className="font-medium text-sm">{user.created_formatted}</p>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Terakhir Diupdate</h4>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-muted-foreground" />
                                        <p className="font-medium text-sm">{user.updated_formatted}</p>
                                    </div>
                                </div>
                                {user.last_login_at && (
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Terakhir Login</h4>
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <p className="font-medium text-sm">{user.last_login_at}</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Telegram Info */}
                        {(user.telegram_chat_id || user.telegram_username) && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle className="text-lg">Telegram</CardTitle>
                                    <CardDescription>
                                        Informasi koneksi Telegram
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {user.telegram_username && (
                                        <div>
                                            <h4 className="font-medium text-sm text-muted-foreground mb-1">Username</h4>
                                            <p className="font-medium text-sm">@{user.telegram_username}</p>
                                        </div>
                                    )}
                                    {user.telegram_chat_id && (
                                        <div>
                                            <h4 className="font-medium text-sm text-muted-foreground mb-1">Chat ID</h4>
                                            <p className="font-medium text-sm font-mono">{user.telegram_chat_id}</p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Additional Info for Warga */}
                {user.role === 'warga' && user.warga && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Warga</CardTitle>
                            <CardDescription>
                                Data lengkap sebagai warga perumahan
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">NIK</h4>
                                    <p className="font-medium">{user.warga.nik}</p>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">No. KK</h4>
                                    <p className="font-medium">{user.warga.no_kk}</p>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Status dalam KK</h4>
                                    <p className="font-medium">{user.warga.status_dalam_keluarga || '-'}</p>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm text-muted-foreground mb-1">Jenis Kelamin</h4>
                                    <p className="font-medium">{user.warga.jenis_kelamin}</p>
                                </div>
                                {user.warga.tanggal_lahir && (
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Tanggal Lahir</h4>
                                        <p className="font-medium">{user.warga.tanggal_lahir}</p>
                                    </div>
                                )}
                                {user.warga.tempat_lahir && (
                                    <div>
                                        <h4 className="font-medium text-sm text-muted-foreground mb-1">Tempat Lahir</h4>
                                        <p className="font-medium">{user.warga.tempat_lahir}</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    )
}
