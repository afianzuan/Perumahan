import React from 'react';
import { Head, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
    Calendar,
    Clock,
    Megaphone,
    ArrowLeft,
    User,
    AlertCircle,
    MessageSquare,
    Share2,
    Edit,
    Trash2,
    Send
} from 'lucide-react';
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
} from "@/components/ui/alert-dialog";

interface Pengumuman {
    id: number;
    judul: string;
    konten: string;
    tipe_pengumuman: string;
    target_audience: string;
    is_published: boolean;
    publish_date: string;
    expire_date: string | null;
    foto_kegiatan?: string;
    send_telegram: boolean;
    telegram_sent_at?: string;
    created_at: string;
    updated_at: string;
    user: {
        id: number;
        name: string;
    };
    is_aktif?: boolean;
    tipe_pengumuman_label?: string;
    target_audience_label?: string;
    status_label?: string;
}

interface Props extends PageProps {
    pengumuman: Pengumuman;
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const getTipeIcon = (tipe: string) => {
    switch (tipe) {
        case 'informasi':
            return <MessageSquare className="h-5 w-5" />;
        case 'urgent':
            return <AlertCircle className="h-5 w-5" />;
        case 'kegiatan':
            return <Calendar className="h-5 w-5" />;
        case 'keuangan':
            return <Megaphone className="h-5 w-5" />;
        case 'umum':
            return <Megaphone className="h-5 w-5" />;
        case 'rapat':
            return <Megaphone className="h-5 w-5" />;
        case 'keamanan':
            return <AlertCircle className="h-5 w-5" />;
        default:
            return <AlertCircle className="h-5 w-5" />;
    }
};

const getTipeBadge = (tipe: string, label?: string) => {
    const displayText = label || tipe;
    switch (tipe) {
        case 'informasi':
            return <Badge variant="default" className="bg-purple-100 text-purple-800">{displayText}</Badge>;
        case 'urgent':
            return <Badge variant="destructive">{displayText}</Badge>;
        case 'kegiatan':
            return <Badge variant="default" className="bg-green-100 text-green-800">{displayText}</Badge>;
        case 'keuangan':
            return <Badge variant="outline">{displayText}</Badge>;
        case 'umum':
            return <Badge variant="default">{displayText}</Badge>;
        case 'rapat':
            return <Badge variant="secondary">{displayText}</Badge>;
        case 'keamanan':
            return <Badge variant="outline">{displayText}</Badge>;
        default:
            return <Badge variant="secondary">{displayText}</Badge>;
    }
};

const getTargetBadge = (target: string, label?: string) => {
    const displayText = label || target;
    switch (target) {
        case 'semua':
            return <Badge variant="outline">Semua Warga</Badge>;
        case 'kepala_keluarga':
            return <Badge variant="outline">Kepala Keluarga</Badge>;
        case 'admin':
            return <Badge variant="outline">Admin</Badge>;
        default:
            return <Badge variant="outline">{displayText}</Badge>;
    }
};

const getStatusBadge = (pengumuman: Pengumuman) => {
    if (!pengumuman.is_published) {
        return <Badge variant="secondary">Draft</Badge>;
    }

    if (pengumuman.expire_date && new Date(pengumuman.expire_date) < new Date()) {
        return <Badge variant="destructive">Kedaluwarsa</Badge>;
    }

    return <Badge variant="default" className="bg-green-100 text-green-800">Aktif</Badge>;
};

export default function AdminPengumumanDetail({ pengumuman }: Props) {
    const isExpired = (expireDate: string | null) => {
        if (!expireDate) return false;
        return new Date(expireDate) < new Date();
    };

    const handleEdit = () => {
        router.visit(route('admin.pengumuman.edit', pengumuman.id));
    };

    const handleDelete = () => {
        router.delete(route('admin.pengumuman.destroy', pengumuman.id), {
            onSuccess: () => {
                toast.success('Pengumuman berhasil dihapus!');
                router.visit(route('admin.pengumuman.index'));
            },
            onError: () => {
                toast.error('Gagal menghapus pengumuman!');
            }
        });
    };

    const handleSendTelegram = () => {
        router.post(route('admin.pengumuman.send-telegram', pengumuman.id), {}, {
            onSuccess: () => {
                toast.success('Pengumuman berhasil dikirim ke Telegram!');
            },
            onError: () => {
                toast.error('Gagal mengirim pengumuman ke Telegram!');
            }
        });
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: pengumuman.judul,
                    text: pengumuman.konten.replace(/<[^>]*>/g, '').substring(0, 100) + '...',
                    url: window.location.href,
                });
                toast.success('Pengumuman berhasil dibagikan!');
            } catch (error) {
                console.error('Error sharing:', error);
                // Fallback to clipboard if share fails
                await handleCopyToClipboard();
            }
        } else {
            // Fallback: copy to clipboard
            await handleCopyToClipboard();
        }
    };

    const handleCopyToClipboard = async () => {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(window.location.href);
                toast.success('Link berhasil disalin ke clipboard!');
            } else {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = window.location.href;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                toast.success('Link berhasil disalin ke clipboard!');
            }
        } catch (error) {
            console.error('Gagal menyalin link:', error);
            toast.error('Gagal menyalin link. Silakan coba lagi.');
        }
    };

    return (
        <AppLayout>
            <Head title={`Detail Pengumuman: ${pengumuman.judul}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <Button
                        variant="ghost"
                        onClick={() => router.visit(route('admin.pengumuman.index'))}
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali ke Daftar Pengumuman
                    </Button>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleShare}
                            className="flex items-center gap-2"
                        >
                            <Share2 className="h-4 w-4" />
                            Bagikan
                        </Button>

                        {pengumuman.is_published && !pengumuman.telegram_sent_at && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleSendTelegram}
                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                            >
                                <Send className="h-4 w-4" />
                                Kirim ke Telegram
                            </Button>
                        )}

                        {pengumuman.telegram_sent_at && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleSendTelegram}
                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                            >
                                <Send className="h-4 w-4" />
                                Kirim Ulang ke Telegram
                            </Button>
                        )}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleEdit}
                            className="flex items-center gap-2"
                        >
                            <Edit className="h-4 w-4" />
                            Edit
                        </Button>

                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center gap-2 text-red-600 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Hapus
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus Pengumuman</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Apakah Anda yakin ingin menghapus pengumuman "{pengumuman.judul}"?
                                        Tindakan ini tidak dapat dibatalkan.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                                        Hapus
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                {/* Main Content */}
                <Card>
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                {getTipeIcon(pengumuman.tipe_pengumuman)}
                                <div>
                                    <h1 className="text-2xl font-bold">{pengumuman.judul}</h1>
                                    <div className="flex items-center gap-2 mt-2">
                                        {getTipeBadge(pengumuman.tipe_pengumuman, pengumuman.tipe_pengumuman_label)}
                                        {getTargetBadge(pengumuman.target_audience, pengumuman.target_audience_label)}
                                        {getStatusBadge(pengumuman)}
                                        {pengumuman.send_telegram && (
                                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                                                Telegram
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6">
                        {/* Meta Information */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                            <div className="flex items-center gap-2 text-sm">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">Dibuat oleh</p>
                                    <p className="text-muted-foreground">{pengumuman.user.name}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 text-sm">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="font-medium">Tanggal Publikasi</p>
                                    <p className="text-muted-foreground">
                                        {pengumuman.publish_date ? formatDate(pengumuman.publish_date) : 'Belum dipublikasi'}
                                    </p>
                                </div>
                            </div>

                            {pengumuman.expire_date && (
                                <div className="flex items-center gap-2 text-sm">
                                    <Clock className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium">Berakhir</p>
                                        <p className={`text-muted-foreground ${isExpired(pengumuman.expire_date) ? 'text-red-600' : ''
                                            }`}>
                                            {formatDate(pengumuman.expire_date)}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <Separator />

                        {/* Featured Image */}
                        {pengumuman.foto_kegiatan && (
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">Foto Kegiatan</h3>
                                <img
                                    src={`/storage/${pengumuman.foto_kegiatan}`}
                                    alt={pengumuman.judul}
                                    className="w-full h-64 md:h-96 object-cover rounded-lg"
                                />
                            </div>
                        )}

                        {/* Content */}
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">Isi Pengumuman</h2>
                            <div
                                className="prose prose-gray max-w-none"
                                dangerouslySetInnerHTML={{ __html: pengumuman.konten }}
                            />
                        </div>

                        {/* Additional Information */}
                        {pengumuman.tipe_pengumuman === 'kegiatan' && (
                            <>
                                <Separator />
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold">Informasi Kegiatan</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Card className="p-4">
                                            <div className="flex items-center gap-2 mb-2">
                                                <Calendar className="h-4 w-4 text-blue-600" />
                                                <span className="font-medium">Tanggal & Waktu</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                Lihat detail di konten pengumuman
                                            </p>
                                        </Card>

                                        <Card className="p-4">
                                            <div className="flex items-center gap-2 mb-2">
                                                <User className="h-4 w-4 text-green-600" />
                                                <span className="font-medium">Kontak Person</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {pengumuman.user.name}
                                            </p>
                                        </Card>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Telegram Information */}
                        {pengumuman.send_telegram && pengumuman.telegram_sent_at && (
                            <>
                                <Separator />
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                        <MessageSquare className="h-4 w-4 text-blue-600" />
                                        <span className="font-medium text-blue-900">Notifikasi Telegram</span>
                                    </div>
                                    <p className="text-sm text-blue-700">
                                        Pengumuman ini telah dikirim melalui Telegram pada {formatDate(pengumuman.telegram_sent_at)}
                                    </p>
                                </div>
                            </>
                        )}

                        {/* Admin Information */}
                        <Separator />
                        <div className="p-4 bg-gray-50 rounded-lg">
                            <h3 className="text-lg font-semibold mb-3">Informasi Admin</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="font-medium">Status Publikasi:</p>
                                    <p className="text-muted-foreground">
                                        {pengumuman.is_published ? 'Dipublikasi' : 'Draft'}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-medium">Target Audience:</p>
                                    <p className="text-muted-foreground">
                                        {pengumuman.target_audience_label || pengumuman.target_audience}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-medium">Tipe Pengumuman:</p>
                                    <p className="text-muted-foreground">
                                        {pengumuman.tipe_pengumuman_label || pengumuman.tipe_pengumuman}
                                    </p>
                                </div>
                                <div>
                                    <p className="font-medium">Status:</p>
                                    <p className="text-muted-foreground">
                                        {pengumuman.status_label || (pengumuman.is_aktif ? 'Aktif' : 'Tidak Aktif')}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <Separator />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div>
                                <p>Dibuat: {formatDate(pengumuman.created_at)}</p>
                                {pengumuman.updated_at !== pengumuman.created_at && (
                                    <p>Diperbarui: {formatDate(pengumuman.updated_at)}</p>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleEdit}
                                    className="flex items-center gap-2"
                                >
                                    <Edit className="h-4 w-4" />
                                    Edit Pengumuman
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
