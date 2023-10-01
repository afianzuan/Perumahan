import React, { useState, useEffect, useMemo } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, FileText, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface JenisIuran {
    id: number;
    nama_iuran: string;
    nama?: string; // accessor
    nominal_per_kk?: number;
    nominal?: number; // accessor
    is_active: boolean;
}

interface TagihanBelumBayar {
    id: number;
    kode_pembayaran: string;
    jenis_iuran: JenisIuran;
    bulan: number;
    tahun: number;
    nominal?: number;
    status_validasi: string;
}

interface ExistingPayment {
    id: number;
    kode_pembayaran: string;
    jenis_iuran: JenisIuran;
    bulan: number;
    tahun: number;
    nominal?: number;
    status_validasi: 'pending' | 'ditolak';
    bukti_pembayaran: string | null;
    tgl_pembayaran: string;
    metode_pembayaran: string;
    catatan_validasi?: string;
}

interface Props {
    jenisIuran?: JenisIuran[];
    tagihanBelumBayar?: TagihanBelumBayar[];
    existingPayment?: ExistingPayment | null;
    selectedTagihan?: TagihanBelumBayar | null;
    action?: 'upload' | 'replace' | 'reupload';
    uploadType?: string;
    errors?: {
        [key: string]: string;
    };
}

const METODE_PEMBAYARAN = [
    { value: 'transfer', label: 'Transfer Bank' },
    { value: 'qris', label: 'QRIS' },
    { value: 'cash', label: 'Tunai' },
];

const MONTHS = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function UploadBukti({
    jenisIuran = [],
    tagihanBelumBayar = [],
    existingPayment,
    selectedTagihan,
    action = 'upload',
    uploadType: initialUploadType,
    errors
}: Props) {
    console.log('UploadBukti props:', {
        selectedTagihan,
        initialUploadType,
        action,
        tagihanBelumBayarCount: tagihanBelumBayar.length,
        tagihanIds: tagihanBelumBayar.map(t => t.id)
    });

    const [uploadType, setUploadType] = useState<'new' | 'tagihan' | 'existing'>(() => {
        if (existingPayment) return 'existing';
        if (selectedTagihan || initialUploadType === 'tagihan') return 'tagihan';
        return 'new';
    });

    // Ensure selectedTagihan is included in the available tagihan list
    const availableTagihan = useMemo(() => {
        const tagihan = [...tagihanBelumBayar];

        // If selectedTagihan exists and is not already in the list, add it
        if (selectedTagihan && !tagihan.some(t => t.id === selectedTagihan.id)) {
            tagihan.unshift(selectedTagihan); // Add at the beginning
        }

        return tagihan;
    }, [tagihanBelumBayar, selectedTagihan]);

    const { data, setData, post, processing } = useForm({
        jenis_iuran_id: existingPayment?.jenis_iuran?.id?.toString() || '',
        bulan: existingPayment?.bulan?.toString() || '',
        tahun: existingPayment?.tahun?.toString() || new Date().getFullYear().toString(),
        nominal: (existingPayment?.nominal || 0).toString(),
        tgl_pembayaran: existingPayment?.tgl_pembayaran || '',
        bukti_pembayaran: null as File | null,
        metode_pembayaran: existingPayment?.metode_pembayaran || '',
        tagihan_id: '',
        existing_payment_id: existingPayment?.id?.toString() || '',
    });

    // Auto-fill form when selectedTagihan is provided
    useEffect(() => {
        if (selectedTagihan) {
            console.log('Auto-filling form with selectedTagihan:', {
                id: selectedTagihan.id,
                tagihan_id: selectedTagihan.id.toString(),
                jenis_iuran: selectedTagihan.jenis_iuran.nama_iuran
            });
            setUploadType('tagihan');
            setData(prev => ({
                ...prev,
                jenis_iuran_id: selectedTagihan.jenis_iuran.id.toString(),
                bulan: selectedTagihan.bulan.toString(),
                tahun: selectedTagihan.tahun.toString(),
                nominal: (selectedTagihan.nominal || 0).toString(),
                tagihan_id: selectedTagihan.id.toString(),
                tgl_pembayaran: '',
                bukti_pembayaran: null,
                metode_pembayaran: '',
                existing_payment_id: '',
            }));
        }
    }, [selectedTagihan, setData]);

    // Debug log to track form data changes
    useEffect(() => {
        console.log('Form data changed:', {
            tagihan_id: data.tagihan_id,
            jenis_iuran_id: data.jenis_iuran_id,
            uploadType
        });
    }, [data.tagihan_id, data.jenis_iuran_id, uploadType]);

    const handleJenisIuranChange = (value: string) => {
        setData('jenis_iuran_id', value);
        const selectedJenis = jenisIuran.find(j => j.id.toString() === value);
        if (selectedJenis) {
            setData((prev) => ({
                ...prev,
                jenis_iuran_id: value,
                nominal: (selectedJenis.nominal_per_kk || 0).toString(),
            }));
        }
    };

    const handleTagihanChange = (value: string) => {
        setData('tagihan_id', value);
        const selectedTagihan = availableTagihan.find(t => t.id.toString() === value);
        if (selectedTagihan) {
            setData((prev) => ({
                ...prev,
                tagihan_id: value,
                jenis_iuran_id: selectedTagihan.jenis_iuran.id.toString(),
                bulan: selectedTagihan.bulan.toString(),
                tahun: selectedTagihan.tahun.toString(),
                nominal: (selectedTagihan.nominal || 0).toString(),
            }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (uploadType === 'existing' && existingPayment) {
            // For existing payment replacement
            setData({
                ...data,
                existing_payment_id: data.existing_payment_id,
                tgl_pembayaran: data.tgl_pembayaran,
                metode_pembayaran: data.metode_pembayaran,
            });
        } else if (uploadType === 'tagihan') {
            // For existing tagihan
            setData({
                ...data,
                tagihan_id: data.tagihan_id,
                tgl_pembayaran: data.tgl_pembayaran,
                metode_pembayaran: data.metode_pembayaran,
            });
        }

        post(route('warga.keuangan.store'), {
            forceFormData: true,
        });
    };

    const getPageTitle = () => {
        if (existingPayment) {
            switch (action) {
                case 'replace':
                    return 'Ganti Bukti Pembayaran';
                case 'reupload':
                    return 'Upload Ulang Bukti';
                default:
                    return 'Edit Bukti Pembayaran';
            }
        }
        return 'Upload Bukti Pembayaran';
    };

    const getActionDescription = () => {
        if (existingPayment) {
            switch (action) {
                case 'replace':
                    return `Mengganti bukti pembayaran untuk ${existingPayment.kode_pembayaran}`;
                case 'reupload':
                    return `Upload ulang bukti pembayaran yang ditolak untuk ${existingPayment.kode_pembayaran}`;
                default:
                    return `Mengubah bukti pembayaran untuk ${existingPayment.kode_pembayaran}`;
            }
        }
        return 'Upload bukti pembayaran iuran baru atau untuk tagihan yang sudah ada';
    };

    return (
        <AppLayout>
            <Head title={getPageTitle()} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Kembali
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
                        <p className="text-muted-foreground">{getActionDescription()}</p>
                    </div>
                </div>

                {/* Alert for existing payment status */}
                {existingPayment && (
                    <Alert className={existingPayment.status_validasi === 'ditolak' ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                            {existingPayment.status_validasi === 'ditolak'
                                ? `Pembayaran ${existingPayment.kode_pembayaran} ditolak. ${existingPayment.catatan_validasi || 'Silakan upload bukti pembayaran yang valid.'}`
                                : `Pembayaran ${existingPayment.kode_pembayaran} sedang menunggu validasi. Anda dapat mengganti bukti pembayaran jika diperlukan.`
                            }
                        </AlertDescription>
                    </Alert>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Upload className="h-5 w-5" />
                            Form Upload Bukti
                        </CardTitle>
                        <CardDescription>
                            Pastikan bukti pembayaran jelas dan dapat dibaca. Format yang didukung: JPG, PNG, PDF (max 5MB)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Upload Type Selection - Only show if not editing existing payment and no specific tagihan selected */}
                            {!existingPayment && !selectedTagihan && (
                                <div className="space-y-4">
                                    <Label className="text-base font-medium">Jenis Upload</Label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <Card
                                            className={`cursor-pointer transition-colors ${uploadType === 'new' ? 'ring-2 ring-primary' : 'hover:bg-muted'}`}
                                            onClick={() => setUploadType('new')}
                                        >
                                            <CardContent className="p-4">
                                                <div className="flex items-center space-x-2">
                                                    <input
                                                        type="radio"
                                                        checked={uploadType === 'new'}
                                                        onChange={() => setUploadType('new')}
                                                        className="text-primary"
                                                    />
                                                    <div>
                                                        <h3 className="font-medium">Pembayaran Baru</h3>
                                                        <p className="text-sm text-muted-foreground">Upload bukti untuk pembayaran iuran baru</p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        <Card
                                            className={`cursor-pointer transition-colors ${uploadType === 'tagihan' ? 'ring-2 ring-primary' : 'hover:bg-muted'} ${availableTagihan.length === 0 ? 'opacity-50' : ''}`}
                                            onClick={() => availableTagihan.length > 0 && setUploadType('tagihan')}
                                        >
                                            <CardContent className="p-4">
                                                <div className="flex items-center space-x-2">
                                                    <input
                                                        type="radio"
                                                        checked={uploadType === 'tagihan'}
                                                        onChange={() => setUploadType('tagihan')}
                                                        disabled={availableTagihan.length === 0}
                                                        className="text-primary"
                                                    />
                                                    <div>
                                                        <h3 className="font-medium">Tagihan Existing</h3>
                                                        <p className="text-sm text-muted-foreground">
                                                            Upload bukti untuk tagihan yang sudah ada ({availableTagihan.length} tagihan)
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </div>
                            )}

                            {/* Show selected tagihan info when pre-selected */}
                            {selectedTagihan && (
                                <div className="space-y-2">
                                    <Label className="text-base font-medium">Tagihan yang Dipilih</Label>
                                    <Card className="border-primary/20 bg-primary/5">
                                        <CardContent className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 bg-primary rounded-full"></div>
                                                <div>
                                                    <p className="font-medium">
                                                        {selectedTagihan.kode_pembayaran} - {selectedTagihan.jenis_iuran.nama_iuran || selectedTagihan.jenis_iuran.nama}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {MONTHS[selectedTagihan.bulan - 1]} {selectedTagihan.tahun} - Rp {(selectedTagihan.nominal || 0).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {/* Tagihan Selection - Only show if tagihan type selected */}
                            {uploadType === 'tagihan' && availableTagihan.length > 0 && (
                                <div className="space-y-2">
                                    <Label htmlFor="tagihan_id">Pilih Tagihan</Label>
                                    <Select
                                        value={data.tagihan_id}
                                        onValueChange={(value) => {
                                            console.log('Tagihan selected:', value);
                                            handleTagihanChange(value);
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih tagihan yang akan dibayar" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {availableTagihan.map((tagihan) => (
                                                <SelectItem key={tagihan.id} value={tagihan.id.toString()}>
                                                    {tagihan.kode_pembayaran} - {tagihan.jenis_iuran.nama_iuran || tagihan.jenis_iuran.nama} ({MONTHS[tagihan.bulan - 1]} {tagihan.tahun}) - Rp {(tagihan.nominal || 0).toLocaleString()}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors?.tagihan_id && <div className="text-red-500 text-sm">{errors.tagihan_id}</div>}
                                </div>
                            )}

                            {/* Form Fields - Show based on upload type */}
                            {(uploadType === 'new' || uploadType === 'tagihan' || existingPayment) && (
                                <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="jenis_iuran_id">Jenis Iuran</Label>
                                            <Select
                                                value={data.jenis_iuran_id}
                                                onValueChange={handleJenisIuranChange}
                                                disabled={!!existingPayment || uploadType === 'tagihan'}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih jenis iuran" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {jenisIuran && jenisIuran.length > 0 ? (
                                                        jenisIuran.map((jenis) => (
                                                            <SelectItem key={jenis.id} value={jenis.id.toString()}>
                                                                {jenis.nama_iuran || jenis.nama} - Rp {(jenis.nominal_per_kk || jenis.nominal || 0).toLocaleString()}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <SelectItem value="" disabled>
                                                            Tidak ada jenis iuran yang tersedia
                                                        </SelectItem>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            {errors?.jenis_iuran_id && <div className="text-red-500 text-sm">{errors.jenis_iuran_id}</div>}
                                            {jenisIuran && jenisIuran.length === 0 && (
                                                <div className="text-yellow-600 text-sm">
                                                    Belum ada jenis iuran yang aktif. Silakan hubungi admin.
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="nominal">Nominal (Rp)</Label>
                                            <Input
                                                id="nominal"
                                                type="number"
                                                value={data.nominal}
                                                onChange={(e) => setData('nominal', e.target.value)}
                                                placeholder="0"
                                                disabled={!!existingPayment || uploadType === 'tagihan'}
                                            />
                                            {errors?.nominal && <div className="text-red-500 text-sm">{errors.nominal}</div>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="bulan">Bulan</Label>
                                            <Select
                                                value={data.bulan}
                                                onValueChange={(value) => setData('bulan', value)}
                                                disabled={!!existingPayment || uploadType === 'tagihan'}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih bulan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {MONTHS.map((month, index) => (
                                                        <SelectItem key={index + 1} value={(index + 1).toString()}>
                                                            {month}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors?.bulan && <div className="text-red-500 text-sm">{errors.bulan}</div>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="tahun">Tahun</Label>
                                            <Select
                                                value={data.tahun}
                                                onValueChange={(value) => setData('tahun', value)}
                                                disabled={!!existingPayment || uploadType === 'tagihan'}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih tahun" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((year) => (
                                                        <SelectItem key={year} value={year.toString()}>
                                                            {year}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors?.tahun && <div className="text-red-500 text-sm">{errors.tahun}</div>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="metode_pembayaran">Metode Pembayaran</Label>
                                            <Select
                                                value={data.metode_pembayaran}
                                                onValueChange={(value) => setData('metode_pembayaran', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih metode" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {METODE_PEMBAYARAN.map((metode) => (
                                                        <SelectItem key={metode.value} value={metode.value}>
                                                            {metode.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors?.metode_pembayaran && <div className="text-red-500 text-sm">{errors.metode_pembayaran}</div>}
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Common Fields */}
                            <div className="space-y-2">
                                <Label htmlFor="tgl_pembayaran">Tanggal Pembayaran</Label>
                                <Input
                                    id="tgl_pembayaran"
                                    type="date"
                                    value={data.tgl_pembayaran}
                                    onChange={(e) => setData('tgl_pembayaran', e.target.value)}
                                />
                                {errors?.tgl_pembayaran && <div className="text-red-500 text-sm">{errors.tgl_pembayaran}</div>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="bukti_pembayaran">
                                    Bukti Pembayaran
                                    {existingPayment && action === 'replace' && ' (Ganti File)'}
                                </Label>
                                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                                    <input
                                        id="bukti_pembayaran"
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) => setData('bukti_pembayaran', e.target.files?.[0] || null)}
                                        className="hidden"
                                    />
                                    <label htmlFor="bukti_pembayaran" className="cursor-pointer">
                                        <div className="space-y-2">
                                            <FileText className="h-10 w-10 mx-auto text-muted-foreground" />
                                            <div>
                                                <p className="text-sm font-medium">
                                                    {data.bukti_pembayaran ? data.bukti_pembayaran.name : 'Klik untuk pilih file'}
                                                </p>
                                                <p className="text-xs text-muted-foreground">JPG, PNG, PDF (max 5MB)</p>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                                {errors?.bukti_pembayaran && <div className="text-red-500 text-sm">{errors.bukti_pembayaran}</div>}
                            </div>

                            {/* Current file info for existing payment */}
                            {existingPayment?.bukti_pembayaran && (
                                <Alert>
                                    <CheckCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        File saat ini: {existingPayment.bukti_pembayaran.split('/').pop()}
                                        {action === 'replace' && ' (akan diganti dengan file baru)'}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="flex justify-end gap-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                >
                                    Batal
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Mengupload...' : existingPayment ? 'Update Bukti' : 'Upload Bukti'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
