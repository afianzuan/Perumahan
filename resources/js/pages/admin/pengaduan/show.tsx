import React, { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Pengaduan } from '@/types/pengaduan';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PdfInfoCard from '@/components/admin/pengaduan/PdfInfoCard';
import ProfessionalSignatureModal from '@/components/admin/pengaduan/ProfessionalSignatureModal';
import {
    ArrowLeft,
    Edit,
    FileText,
    Download,
    User,
    Tag,
    MessageSquare,
    Clock,
    FileSignature
} from 'lucide-react';

interface Props extends PageProps {
    pengaduan: Pengaduan;
    pdfInfo: {
        exists: boolean;
        path?: string;
        size?: number;
        generated_at?: string;
        checksum?: string;
        verification: {
            valid: boolean;
            stored_checksum?: string;
            current_checksum?: string;
            message: string;
            error?: string;
        };
        signed: boolean;
        signature_metadata?: {
            signed_at: string;
            signed_by: string;
            signature_type: string;
            checksum_method: string;
        };
        file_exists: boolean;
    };
}

export default function PengaduanShow({ pengaduan, pdfInfo }: Props) {
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const { data, setData, processing, errors, reset } = useForm({
        status: pengaduan.status_penyelesaian,
        catatan_admin: pengaduan.catatan_admin || '',
    });

    const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);

    const handleDownloadPdf = () => {
        if (pengaduan.pdf_path) {
            window.open(route('admin.pengaduan.download-pdf', pengaduan.id), '_blank');
        }
    };

    const handleGeneratePdf = () => {
        setIsGenerating(true);
        router.post(route('admin.pengaduan.generate-pdf', pengaduan.id), {}, {
            onSuccess: () => {
                router.reload();
            },
            onError: () => {
                // Error will be handled by flash messages
            },
            onFinish: () => {
                setIsGenerating(false);
            }
        });
    };

    const handleAddSignature = () => {
        setIsSignatureModalOpen(true);
    };

    const getStatusBadge = (status: string) => {
        const variants = {
            diajukan: 'secondary',
            diproses: 'default',
            dalam_tindak_lanjut: 'outline',
            selesai: 'default',
            ditolak: 'destructive',
        } as const;

        return (
            <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
                {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
            </Badge>
        );
    };

    const getPrioritasBadge = (prioritas: string) => {
        const variants = {
            rendah: 'outline',
            sedang: 'secondary',
            tinggi: 'default',
            darurat: 'destructive',
        } as const;

        return (
            <Badge variant={variants[prioritas as keyof typeof variants] || 'secondary'}>
                {prioritas.charAt(0).toUpperCase() + prioritas.slice(1)}
            </Badge>
        );
    };

    const handleChangeStatus = () => {
        router.post(route('admin.pengaduan.change-status', pengaduan.id), {
            status: data.status,
            catatan_admin: data.catatan_admin,
        }, {
            onSuccess: () => {
                setIsStatusDialogOpen(false);
                reset();
            },
            onError: () => {
                // Error akan ditampilkan melalui flash messages
            }
        });
    };

    const statusOptions = [
        { value: 'diajukan', label: 'Diajukan', color: 'bg-blue-100 text-blue-800' },
        { value: 'diproses', label: 'Diproses', color: 'bg-yellow-100 text-yellow-800' },
        { value: 'dalam_tindak_lanjut', label: 'Dalam Tindak Lanjut', color: 'bg-orange-100 text-orange-800' },
        { value: 'selesai', label: 'Selesai', color: 'bg-green-100 text-green-800' },
        { value: 'ditolak', label: 'Ditolak', color: 'bg-red-100 text-red-800' },
    ];

    return (
        <AppLayout>
            <Head title={`Detail Pengaduan - ${pengaduan.kode_pengaduan}`} />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('admin.pengaduan.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">
                                Detail Pengaduan
                            </h1>
                            <p className="text-muted-foreground">
                                {pengaduan.kode_pengaduan}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        {pengaduan.pdf_path ? (
                            <>
                                <Button onClick={handleDownloadPdf}>
                                    <Download className="h-4 w-4 mr-2" />
                                    Download PDF
                                </Button>
                                <Button onClick={handleAddSignature} variant="outline">
                                    <FileSignature className="h-4 w-4 mr-2" />
                                    Tanda Tangan Digital
                                </Button>
                            </>
                        ) : (
                            <Button onClick={handleGeneratePdf}>
                                <FileText className="h-4 w-4 mr-2" />
                                Buat PDF
                            </Button>
                        )}
                        <Button asChild>
                            <Link href={route('admin.pengaduan.edit', pengaduan.id)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Pengaduan Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    Informasi Pengaduan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Judul Pengaduan
                                    </label>
                                    <p className="text-lg font-semibold">{pengaduan.judul}</p>
                                </div>

                                <Separator />

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Deskripsi
                                    </label>
                                    <p className="text-sm leading-relaxed mt-1 whitespace-pre-wrap">
                                        {pengaduan.deskripsi}
                                    </p>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Lokasi
                                        </label>
                                        <p className="text-sm mt-1">{pengaduan.lokasi_pengaduan}</p>
                                    </div>

                                    {pengaduan.nama_fasilitas && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Fasilitas
                                            </label>
                                            <p className="text-sm mt-1">{pengaduan.nama_fasilitas}</p>
                                        </div>
                                    )}
                                </div>

                                <Separator />

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Tanggal Kejadian
                                    </label>
                                    <p className="text-sm mt-1">
                                        {pengaduan.tanggal_kejadian ?
                                            new Date(pengaduan.tanggal_kejadian).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            }) : '-'
                                        }
                                    </p>
                                </div>

                                {pengaduan.catatan_admin && (
                                    <>
                                        <Separator />
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Catatan Admin
                                            </label>
                                            <div className="mt-2 p-3 bg-muted rounded-lg">
                                                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                                    {pengaduan.catatan_admin}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}

                                {pengaduan.file_pendukung && (
                                    <>
                                        <Separator />
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                File Pendukung
                                            </label>
                                            <Button variant="outline" size="sm" className="mt-2" asChild>
                                                <a
                                                    href={`/storage/${pengaduan.file_pendukung}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <FileText className="h-4 w-4 mr-2" />
                                                    Lihat File
                                                </a>
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* PDF Management */}
                        <PdfInfoCard
                            pdfInfo={pdfInfo}
                            pengaduanId={pengaduan.id}
                            canSign={true}
                            onAddSignature={handleAddSignature}
                            onGeneratePdf={handleGeneratePdf}
                            isGenerating={isGenerating}
                        />
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status & Priority */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Tag className="h-5 w-5" />
                                    Status & Prioritas
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Status
                                        </label>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIsStatusDialogOpen(true)}
                                            className="text-xs"
                                        >
                                            Ubah Status
                                        </Button>
                                    </div>
                                    <div className="mt-1">
                                        {getStatusBadge(pengaduan.status_penyelesaian)}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Prioritas
                                    </label>
                                    <div className="mt-1">
                                        {getPrioritasBadge(pengaduan.prioritas)}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Kategori
                                    </label>
                                    <p className="text-sm mt-1">
                                        {pengaduan.kategori_surat?.nama_kategori || 'N/A'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Pemohon Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Informasi Pemohon
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Nama
                                    </label>
                                    <p className="text-sm mt-1">{pengaduan.user?.name || pengaduan.warga?.nama_lengkap}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Email
                                    </label>
                                    <p className="text-sm mt-1">{pengaduan.user?.email}</p>
                                </div>
                                {pengaduan.warga && (
                                    <>
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                NIK
                                            </label>
                                            <p className="text-sm mt-1">{pengaduan.warga.no_ktp}</p>
                                        </div>
                                        {pengaduan.warga.no_hp && (
                                            <div>
                                                <label className="text-sm font-medium text-muted-foreground">
                                                    No. HP
                                                </label>
                                                <p className="text-sm mt-1">{pengaduan.warga.no_hp}</p>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock className="h-5 w-5" />
                                    Timeline
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Tanggal Pengaduan
                                    </label>
                                    <p className="text-sm mt-1">
                                        {new Date(pengaduan.tgl_pengaduan).toLocaleDateString('id-ID', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                                {pengaduan.tgl_selesai && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">
                                            Tanggal Selesai
                                        </label>
                                        <p className="text-sm mt-1">
                                            {new Date(pengaduan.tgl_selesai).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Dibuat
                                    </label>
                                    <p className="text-sm mt-1">
                                        {new Date(pengaduan.created_at).toLocaleString('id-ID')}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">
                                        Terakhir Diperbarui
                                    </label>
                                    <p className="text-sm mt-1">
                                        {new Date(pengaduan.updated_at).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Status Change Dialog */}
            <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Ubah Status Pengaduan</DialogTitle>
                        <DialogDescription>
                            Ubah status pengaduan dan tambahkan catatan admin jika diperlukan.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="status">Status Baru</Label>
                            <Select
                                value={data.status}
                                onValueChange={(value: 'diajukan' | 'diproses' | 'dalam_tindak_lanjut' | 'selesai' | 'ditolak') => setData('status', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih status" />
                                </SelectTrigger>
                                <SelectContent>
                                    {statusOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}>
                                                {option.label}
                                            </span>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.status && (
                                <p className="text-sm text-red-600">{errors.status}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="catatan_admin">Catatan Admin (Opsional)</Label>
                            <textarea
                                id="catatan_admin"
                                className="min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Masukkan catatan untuk perubahan status..."
                                value={data.catatan_admin}
                                onChange={(e) => setData('catatan_admin', e.target.value)}
                            />
                            {errors.catatan_admin && (
                                <p className="text-sm text-red-600">{errors.catatan_admin}</p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setIsStatusDialogOpen(false);
                                reset();
                            }}
                            disabled={processing}
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={handleChangeStatus}
                            disabled={processing || !data.status}
                        >
                            {processing ? 'Memproses...' : 'Ubah Status'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Professional Signature Modal */}
            <ProfessionalSignatureModal
                pengaduan={pengaduan}
                isOpen={isSignatureModalOpen}
                onClose={() => setIsSignatureModalOpen(false)}
                onSuccess={() => router.reload()}
            />
        </AppLayout>
    );
}
