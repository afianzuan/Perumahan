import * as React from "react"
import { Head, Link } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Calendar, MessageCircle, User, Hash, FileText, AlertCircle } from "lucide-react"
import type { TelegramLog } from "@/types/telegram-log"

interface Props {
    telegramLog: TelegramLog & {
        message_type_label: string;
        status_label: string;
    }
}

export default function TelegramLogShow({ telegramLog }: Props) {
    const getMessageTypeBadge = (type: string) => {
        const variants = {
            text: "default",
            photo: "secondary",
            document: "outline",
            notification: "destructive",
        } as const

        return (
            <Badge variant={variants[type as keyof typeof variants] || "outline"}>
                {telegramLog.message_type_label}
            </Badge>
        )
    }

    const getStatusBadge = (status: string) => {
        const variants = {
            sent: "default",
            delivered: "secondary",
            failed: "destructive",
        } as const

        return (
            <Badge variant={variants[status as keyof typeof variants] || "outline"}>
                {telegramLog.status_label}
            </Badge>
        )
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    }

    return (
        <AppLayout>
            <Head title={`Detail Log Telegram #${telegramLog.id}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href={route('admin.telegram-log.index')}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                            Detail Log Telegram #{telegramLog.id}
                        </h1>
                        <p className="text-muted-foreground">
                            Informasi lengkap pesan Telegram
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageCircle className="h-5 w-5" />
                                Informasi Pesan
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Chat ID</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-mono text-sm">{telegramLog.chat_id}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Message ID</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Hash className="h-4 w-4 text-muted-foreground" />
                                        <span className="font-mono text-sm">{telegramLog.telegram_message_id || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Tipe Pesan</label>
                                    <div className="mt-1">
                                        {getMessageTypeBadge(telegramLog.message_type)}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                                    <div className="mt-1">
                                        {getStatusBadge(telegramLog.status)}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Waktu Dikirim</label>
                                <div className="flex items-center gap-2 mt-1">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm">{formatDate(telegramLog.created_at)}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* User Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Informasi User
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {telegramLog.user ? (
                                <div className="space-y-3">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Nama</label>
                                        <p className="mt-1 font-medium">{telegramLog.user.name}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Email</label>
                                        <p className="mt-1 text-sm">{telegramLog.user.email}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">User ID</label>
                                        <p className="mt-1 text-sm font-mono">{telegramLog.user.id}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    <User className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                    <p>Tidak ada informasi user</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Message Content */}
                    <Card className="md:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Isi Pesan
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-muted p-4 rounded-lg">
                                <pre className="whitespace-pre-wrap text-sm font-mono">
                                    {telegramLog.message_content}
                                </pre>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pengumuman Information */}
                    {telegramLog.pengumuman && (
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5" />
                                    Informasi Pengumuman
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Judul</label>
                                    <p className="mt-1 font-medium">{telegramLog.pengumuman.judul}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Tipe</label>
                                    <p className="mt-1 text-sm">{telegramLog.pengumuman.tipe_pengumuman}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">ID Pengumuman</label>
                                    <p className="mt-1 text-sm font-mono">{telegramLog.pengumuman.id}</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Error Information */}
                    {telegramLog.error_message && (
                        <Card className="md:col-span-2">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-red-600">
                                    <AlertCircle className="h-5 w-5" />
                                    Error Message
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                                    <p className="text-red-800 text-sm">{telegramLog.error_message}</p>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </AppLayout>
    )
}
