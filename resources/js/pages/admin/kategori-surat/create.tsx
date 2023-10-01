import { Head, router, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { toast } from 'sonner';
import AppLayout from '@/layouts/app-layout';
import { ArrowLeft, Save } from 'lucide-react';
import TemplateBuilder from '@/components/template-builder';

export default function Create() {
    // Use type assertion to satisfy the FormDataType constraint
    const { data, setData, post, processing, errors, reset } = useForm({
        nama_kategori: '',
        deskripsi: '',
        is_active: true,
        template_header: '',
        template_body: '',
        template_footer: '',
        use_official_letterhead: true,
        template_type: 'official',
        paper_size: 'A4',
        orientation: 'portrait',
    });

    // Default official letterhead
    const defaultOfficialLetterhead = `
        <div style="display: flex; align-items: center; margin-bottom: 20px; padding: 20px 0;">
            <div style="flex: 0 0 120px; margin-right: 30px;">
                <img src="/assets/logo.png" alt="Logo Perumahan" style="width: 100px; height: 100px; object-fit: contain;">
            </div>
            <div style="flex: 1; text-align: center;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #2c3e50; margin-bottom: 8px;">
                    PERUMAHAN VILLA WISDORO PERMAI
                </h1>
                <p style="margin: 0; font-size: 14px; color: #555; line-height: 1.6;">
                    Jl. Villa Wisdoro Permai, Kelurahan Delima<br>
                    Kecamatan Binawidya, Kota Pekanbaru, Riau 28292<br>
                    Telp: (0761) 123456 | Email: info@villawisdoro.com
                </p>
            </div>
        </div>
        <hr style="border: none; border-top: 3px solid #2c3e50; margin: 0 0 30px 0;">
    `;
    const templateVariables = {
        'nama': 'Nama lengkap warga',
        'nik': 'Nomor Induk Kependudukan',
        'alamat': 'Alamat lengkap warga',
        'tanggal_lahir': 'Tanggal lahir warga',
        'jenis_kelamin': 'Jenis kelamin warga',
        'agama': 'Agama warga',
        'nomor_surat': 'Nomor surat otomatis',
        'tanggal': 'Tanggal surat otomatis',
        'nama_rt': 'Nama ketua RT',
        'jabatan_rt': 'Jabatan ketua RT',
    };

    // Handle template changes from the TemplateEditor
    const handleTemplateChange = (values: {
        template_header: string;
        template_body: string;
        template_footer: string;
        use_official_letterhead: boolean;
        template_type: string;
        paper_size: string;
        orientation: string;
    }) => {
        // Update each field individually
        setData('template_header', values.template_header);
        setData('template_body', values.template_body);
        setData('template_footer', values.template_footer);
        setData('use_official_letterhead', values.use_official_letterhead as true);
        setData('template_type', values.template_type);
        setData('paper_size', values.paper_size);
        setData('orientation', values.orientation);
    };

    // Handle preview of the template
    const handlePreview = () => {
        toast.info('Membuka preview template surat...');

        // Create a form and submit it to handle the preview
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = route('admin.kategori-surat.preview-template');
        form.target = '_blank';

        // Add CSRF token
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const csrfInput = document.createElement('input');
        csrfInput.type = 'hidden';
        csrfInput.name = '_token';
        csrfInput.value = csrfToken;
        form.appendChild(csrfInput);

        // Add template fields
        const fields = {
            'template_header': data.template_header,
            'template_body': data.template_body,
            'template_footer': data.template_footer,
            'use_official_letterhead': data.use_official_letterhead,
            'template_type': data.template_type,
            'paper_size': data.paper_size,
            'orientation': data.orientation,
        };

        Object.entries(fields).forEach(([key, value]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value?.toString() ?? '';
            form.appendChild(input);
        });

        // Submit the form
        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post(route('admin.kategori-surat.store'), {
            onSuccess: () => {
                toast.success('Kategori surat berhasil ditambahkan');
                reset();
            },
            onError: () => {
                toast.error('Gagal menambahkan kategori surat');
            },
        });
    };

    return (
        <AppLayout>
            <Head title="Tambah Kategori Surat" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.visit(route('admin.kategori-surat.index'))}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Kategori Surat</h1>
                    </div>
                    <p className="text-muted-foreground mt-2">
                        Tambahkan kategori surat baru untuk sistem administrasi
                    </p>
                </div>

                {/* Form */}
                <Card className="overflow-hidden">
                    <form onSubmit={handleSubmit}>
                        <CardHeader className="bg-muted/10">
                            <CardTitle>Formulir Kategori Surat</CardTitle>
                            <CardDescription>
                                Isi informasi kategori surat dengan lengkap
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6 p-6">
                            <div className="space-y-2">
                                <Label htmlFor="nama_kategori">
                                    Nama Kategori <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="nama_kategori"
                                    name="nama_kategori"
                                    value={data.nama_kategori}
                                    onChange={(e) => setData('nama_kategori', e.target.value)}
                                    placeholder="Masukkan nama kategori surat"
                                    className={errors.nama_kategori ? 'border-destructive' : ''}
                                />
                                {errors.nama_kategori && (
                                    <p className="text-sm text-destructive">{errors.nama_kategori}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="deskripsi">Deskripsi</Label>
                                <Textarea
                                    id="deskripsi"
                                    name="deskripsi"
                                    value={data.deskripsi}
                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                    placeholder="Masukkan deskripsi kategori surat (opsional)"
                                    className={errors.deskripsi ? 'border-destructive' : ''}
                                    rows={3}
                                />
                                {errors.deskripsi && (
                                    <p className="text-sm text-destructive">{errors.deskripsi}</p>
                                )}
                            </div>



                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="is_active"
                                    checked={data.is_active}
                                    onCheckedChange={(checked) => setData('is_active', !!checked as true)}
                                />
                                <Label htmlFor="is_active">Status Aktif</Label>
                            </div>

                            {/* Template Builder */}
                            <div className="mt-8 pt-6 border-t">
                                <h3 className="text-lg font-medium mb-4">Template Builder Surat</h3>
                                <TemplateBuilder
                                    initialHeader={data.template_header}
                                    initialBody={data.template_body}
                                    initialFooter={data.template_footer}
                                    useOfficialLetterhead={data.use_official_letterhead}
                                    templateType={data.template_type}
                                    paperSize={data.paper_size}
                                    orientation={data.orientation}
                                    officialLetterhead={defaultOfficialLetterhead}
                                    templateVariables={templateVariables}
                                    onChange={handleTemplateChange}
                                    onPreview={handlePreview}
                                />
                            </div>

                            {/* Preview Surat */}
                            {(data.template_header || data.template_body || data.template_footer) && (
                                <div className="mt-8 pt-6 border-t">
                                    <h3 className="text-lg font-medium mb-4">Preview Surat</h3>
                                    <div className="border rounded-lg p-6 bg-white shadow-sm max-h-96 overflow-y-auto">
                                        <style >{`
                                            .data-table {
                                                border-collapse: collapse;
                                                width: 100%;
                                                margin: 20px 0;
                                            }
                                            .data-table td {
                                                padding: 8px 12px;
                                                vertical-align: top;
                                                border: none;
                                            }
                                            .data-table tr:nth-child(even) {
                                                background-color: #f9f9f9;
                                            }
                                        `}</style>
                                        <div
                                            className="text-sm leading-relaxed"
                                            dangerouslySetInnerHTML={{
                                                __html: `
                                                    <style>
                                                        .data-table {
                                                            border-collapse: collapse;
                                                            width: 100%;
                                                            margin: 20px 0;
                                                        }
                                                        .data-table td {
                                                            padding: 8px 12px;
                                                            vertical-align: top;
                                                            border: none;
                                                        }
                                                        .data-table tr:nth-child(even) {
                                                            background-color: #f9f9f9;
                                                        }
                                                    </style>
                                                    ${data.use_official_letterhead ? defaultOfficialLetterhead : ''}
                                                    ${data.template_header}
                                                    ${data.template_body}
                                                    ${data.template_footer}
                                                `
                                            }}
                                        />
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handlePreview}
                                        >
                                            Buka Preview Lengkap
                                        </Button>
                                        <p className="text-xs text-muted-foreground self-center">
                                            Preview ini menampilkan template dengan placeholder. Template final akan diisi dengan data aktual.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="flex justify-between p-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.visit(route('admin.kategori-surat.index'))}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                <Save className="mr-2 h-4 w-4" />
                                Simpan Kategori
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </AppLayout>
    );
}
