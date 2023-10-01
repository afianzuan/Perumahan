import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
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
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import AppLayout from '@/layouts/app-layout';
import { ArrowLeft, Edit, Trash2, Power, FileText, Download, Eye } from 'lucide-react';
import { KategoriSuratDetailPageProps } from '@/types/kategori-surat';

export default function Show({ kategoriSurat }: KategoriSuratDetailPageProps) {
    const handleDelete = () => {
        router.delete(route('admin.kategori-surat.destroy', kategoriSurat.id), {
            onSuccess: () => {
                toast.success('Kategori surat berhasil dihapus');
            },
            onError: () => {
                toast.error('Gagal menghapus kategori surat');
            },
        });
    };

    const handleToggleStatus = () => {
        router.patch(route('admin.kategori-surat.toggle-status', kategoriSurat.id), {}, {
            onSuccess: () => {
                const statusText = kategoriSurat.is_active ? 'dinonaktifkan' : 'diaktifkan';
                toast.success(`Kategori surat berhasil ${statusText}`);
            },
            onError: () => {
                toast.error('Gagal mengubah status kategori surat');
            },
        });
    };

    const handleGeneratePdf = () => {
        router.post(route('admin.kategori-surat.generate-pdf', kategoriSurat.id), {}, {
            onSuccess: () => {
                toast.success('PDF surat berhasil dibuat');
            },
            onError: () => {
                toast.error('Gagal membuat PDF surat');
            },
        });
    };

    const handlePreviewPdf = () => {
        toast.info('Membuka preview PDF...');

        // Create a form and submit it to handle the preview
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = route('admin.kategori-surat.preview-pdf', kategoriSurat.id);
        form.target = '_blank';

        // Add CSRF token
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const csrfInput = document.createElement('input');
        csrfInput.type = 'hidden';
        csrfInput.name = '_token';
        csrfInput.value = csrfToken;
        form.appendChild(csrfInput);

        // Submit the form
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
    };

    return (
        <AppLayout>
            <Head title={`Detail ${kategoriSurat.nama_kategori}`} />

            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.visit(route('admin.kategori-surat.index'))}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight">Detail Kategori Surat</h1>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 mb-8">
                <Button
                    variant="outline"
                    onClick={() => router.visit(route('admin.kategori-surat.edit', kategoriSurat.id))}
                >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </Button>
                <Button
                    variant="outline"
                    onClick={handleToggleStatus}
                >
                    <Power className="mr-2 h-4 w-4" />
                    {kategoriSurat.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                </Button>
                <Button
                    variant="outline"
                    onClick={handlePreviewPdf}
                >
                    <Eye className="mr-2 h-4 w-4" />
                    Preview PDF
                </Button>
                <Button
                    variant="outline"
                    onClick={handleGeneratePdf}
                >
                    <Download className="mr-2 h-4 w-4" />
                    Download PDF
                </Button>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Hapus Kategori Surat</AlertDialogTitle>
                            <AlertDialogDescription>
                                Apakah Anda yakin ingin menghapus kategori surat "{kategoriSurat.nama_kategori}"?
                                Tindakan ini tidak dapat dibatalkan.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>
                                Batal
                            </AlertDialogCancel>
                            <AlertDialogAction
    onClick={handleDelete}
    style={{ backgroundColor: '#ef4444', color: '#ffffff' }}
    className="hover:bg-destructive/90"
>
    Hapus
</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>

            {/* Detail Card */}
            <Card className="overflow-hidden mb-8">
                <CardHeader className="bg-muted/10">
                    <CardTitle>Informasi Kategori Surat</CardTitle>
                    <CardDescription>
                        Detail lengkap untuk kategori surat
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-6 p-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Nama Kategori</p>
                            <p className="font-semibold">{kategoriSurat?.nama_kategori || 'Tidak tersedia'}</p>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Status</p>
                            <Badge
                                variant={kategoriSurat?.is_active ? "default" : "secondary"}
                                className="capitalize"
                            >
                                {kategoriSurat?.status_label || 'Tidak tersedia'}
                            </Badge>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Dibuat Pada</p>
                            <p>{kategoriSurat?.created_at_formatted || 'Tidak tersedia'}</p>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Terakhir Diperbarui</p>
                            <p>{kategoriSurat?.updated_at_formatted || 'Tidak tersedia'}</p>
                        </div>

                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">Jumlah Pengaduan</p>
                            <Badge variant="outline">
                                {kategoriSurat?.pengaduan_count ?? 0} pengaduan
                            </Badge>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <p className="text-sm font-medium text-muted-foreground">Deskripsi</p>
                            <p className="whitespace-pre-wrap">{kategoriSurat?.deskripsi || '-'}</p>
                        </div>
                    </div>

                    {kategoriSurat?.template_surat && (
                        <div className="space-y-2 pt-6 border-t">
                            <div className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                <p className="font-medium">Template Surat (Legacy)</p>
                            </div>
                            <div className="p-4 bg-muted rounded-md">
                                <pre className="whitespace-pre-wrap text-sm font-mono">
                                    {kategoriSurat.template_surat}
                                </pre>
                            </div>
                        </div>
                    )}

                    {/* Template Configuration */}
                    <div className="space-y-4 pt-6 border-t">
                        <div className="flex items-center">
                            <FileText className="h-4 w-4 mr-2" />
                            <p className="font-medium">Konfigurasi Template</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-muted-foreground">Jenis Template</p>
                                <Badge variant="outline">
                                    {kategoriSurat?.template_type === 'official' ? 'Resmi' : 'Kustom'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-muted-foreground">Ukuran Kertas</p>
                                <Badge variant="outline">
                                    {kategoriSurat?.paper_size || 'A4'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-muted-foreground">Orientasi</p>
                                <Badge variant="outline">
                                    {kategoriSurat?.orientation === 'landscape' ? 'Landscape' : 'Portrait'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-muted-foreground">Kop Surat Resmi</p>
                                <Badge variant={kategoriSurat?.use_official_letterhead ? 'default' : 'secondary'}>
                                    {kategoriSurat?.use_official_letterhead ? 'Ya' : 'Tidak'}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* Template Content */}
                    {(kategoriSurat?.template_header || kategoriSurat?.template_body || kategoriSurat?.template_footer) && (
                        <div className="space-y-4 pt-6 border-t">
                            <div className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                <p className="font-medium">Konten Template</p>
                            </div>

                            {kategoriSurat?.template_header && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">Header</p>
                                    <div className="p-4 bg-muted rounded-md">
                                        <div
                                            className="text-sm"
                                            dangerouslySetInnerHTML={{ __html: kategoriSurat.template_header }}
                                        />
                                    </div>
                                </div>
                            )}

                            {kategoriSurat?.template_body && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">Body</p>
                                    <div className="p-4 bg-muted rounded-md">
                                        <div
                                            className="text-sm"
                                            dangerouslySetInnerHTML={{ __html: kategoriSurat.template_body }}
                                        />
                                    </div>
                                </div>
                            )}

                            {kategoriSurat?.template_footer && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">Footer</p>
                                    <div className="p-4 bg-muted rounded-md">
                                        <div
                                            className="text-sm"
                                            dangerouslySetInnerHTML={{ __html: kategoriSurat.template_footer }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Template Variables */}
                    {kategoriSurat?.available_template_variables && Object.keys(kategoriSurat.available_template_variables).length > 0 && (
                        <div className="space-y-4 pt-6 border-t">
                            <div className="flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                <p className="font-medium">Variabel Template</p>
                            </div>
                            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                {Object.entries(kategoriSurat.available_template_variables).map(([key, description]) => (
                                    <div key={key} className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                                        <Badge variant="outline" className="font-mono">
                                            [{key}]
                                        </Badge>
                                        <span className="text-sm text-muted-foreground">{description}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Pengaduan Terkait */}
            {kategoriSurat.pengaduan_count > 0 && (
                <Card className="overflow-hidden">
                    <CardHeader className="bg-muted/10">
                        <CardTitle>
                            Pengaduan Terkait <Badge variant="outline">{kategoriSurat.pengaduan_count}</Badge>
                        </CardTitle>
                        <CardDescription>
                            Daftar pengaduan yang menggunakan kategori ini
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-6 p-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Kode</TableHead>
                                    <TableHead>Judul</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Tanggal</TableHead>
                                    <TableHead>Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {/* This will be populated if pengaduan data is available in the resource */}
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                                        Silakan kunjungi halaman Pengaduan untuk melihat detail lebih lanjut
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </AppLayout>
    );
}
