import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, CheckCircle, X, Download, FileText, User, CreditCard, DollarSign } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface PembayaranIuran {
    id: number;
    kode_pembayaran: string;
    no_kk: string;
    user: {
        name: string;
        email: string;
        warga?: {
            nama_lengkap: string;
            nomor_telepon?: string;
        };
    };
    jenis_iuran: {
        name: string;
        nominal_default: number;
    } | null;
    nominal: number;
    bulan: number;
    tahun: number;
    tgl_pembayaran?: string;
    bukti_pembayaran?: string;
    metode_pembayaran: string;
    status_validasi: 'pending' | 'diproses' | 'diterima' | 'ditolak';
    catatan_validasi?: string;
    validated_by?: { name: string };
    validated_at?: string;
    created_at: string;
    formatted_nominal: string;
    formatted_date: string;
}

interface Props {
    pembayaran: PembayaranIuran;
}

const STATUS_COLORS = {
    pending: 'bg-yellow-100 text-yellow-800',
    diproses: 'bg-blue-100 text-blue-800',
    diterima: 'bg-green-100 text-green-800',
    ditolak: 'bg-red-100 text-red-800',
};

const STATUS_LABELS = {
    pending: 'Menunggu Validasi',
    diproses: 'Sedang Diproses',
    diterima: 'Diterima',
    ditolak: 'Ditolak',
};

const BULAN_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function PembayaranIuranShow({ pembayaran }: Props) {
    const [catatan, setCatatan] = React.useState(pembayaran.catatan_validasi || '');
    const [isProcessing, setIsProcessing] = React.useState(false);

    const handleValidate = (status: 'diterima' | 'ditolak') => {
        if (isProcessing) return;

        setIsProcessing(true);
        router.patch(route('admin.pembayaran-iuran.validate', pembayaran.id), {
            status_validasi: status,
            catatan_validasi: catatan.trim(),
        }, {
            onFinish: () => setIsProcessing(false),
            onSuccess: () => {
                router.visit(route('admin.pembayaran-iuran.index'));
            }
        });
    };

    const handleDownloadBukti = () => {
        if (pembayaran.bukti_pembayaran) {
            window.open(`/storage/${pembayaran.bukti_pembayaran}`, '_blank');
        }
    };

    return (
        <AppLayout>
            <Head title={`Detail Pembayaran ${pembayaran.kode_pembayaran}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-4">
                        <Link href={route('admin.pembayaran-iuran.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Detail Pembayaran</h1>
                            <p className="text-gray-600">{pembayaran.kode_pembayaran}</p>
                        </div>
                    </div>
                    <Badge className={STATUS_COLORS[pembayaran.status_validasi]}>
                        {STATUS_LABELS[pembayaran.status_validasi]}
                    </Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Payment Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5" />
                                    Informasi Pembayaran
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Kode Pembayaran</label>
                                        <p className="text-lg font-semibold">{pembayaran.kode_pembayaran}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Jenis Iuran</label>
                                        <p className="text-lg">{pembayaran.jenis_iuran?.name || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Periode</label>
                                        <p className="text-lg">{BULAN_NAMES[pembayaran.bulan - 1]} {pembayaran.tahun}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Nominal</label>
                                        <p className="text-lg font-bold text-green-600">{pembayaran.formatted_nominal}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Metode Pembayaran</label>
                                        <p className="text-lg capitalize">{pembayaran.metode_pembayaran}</p>
                                    </div>
                                    {pembayaran.tgl_pembayaran && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Tanggal Pembayaran</label>
                                            <p className="text-lg">{pembayaran.formatted_date}</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Warga Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Informasi Warga
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Nama Lengkap</label>
                                        <p className="text-lg">{pembayaran.user.warga?.nama_lengkap || pembayaran.user.name}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Email</label>
                                        <p className="text-lg">{pembayaran.user.email}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">No. Kartu Keluarga</label>
                                        <p className="text-lg font-mono">{pembayaran.no_kk}</p>
                                    </div>
                                    {pembayaran.user.warga?.nomor_telepon && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">No. Telepon</label>
                                            <p className="text-lg">{pembayaran.user.warga.nomor_telepon}</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Bukti Pembayaran */}
                        {pembayaran.bukti_pembayaran && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Bukti Pembayaran
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-8 w-8 text-blue-500" />
                                            <div>
                                                <p className="font-medium">Bukti Pembayaran</p>
                                                <p className="text-sm text-gray-500">Klik untuk melihat file</p>
                                            </div>
                                        </div>
                                        <Button onClick={handleDownloadBukti} variant="outline">
                                            <Download className="h-4 w-4 mr-2" />
                                            Lihat File
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar - Validation */}
                    <div className="space-y-6">
                        {/* Validation Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Status Validasi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center">
                                    <Badge className={`${STATUS_COLORS[pembayaran.status_validasi]} text-sm px-4 py-2`}>
                                        {STATUS_LABELS[pembayaran.status_validasi]}
                                    </Badge>
                                </div>

                                {pembayaran.validated_by && (
                                    <div className="text-center text-sm text-gray-500 space-y-1">
                                        <p>Divalidasi oleh: <span className="font-medium">{pembayaran.validated_by.name}</span></p>
                                        {pembayaran.validated_at && (
                                            <p>{new Date(pembayaran.validated_at).toLocaleString('id-ID')}</p>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Validation Actions */}
                        {pembayaran.status_validasi === 'pending' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Validasi Pembayaran</CardTitle>
                                    <CardDescription>
                                        Periksa detail pembayaran dan berikan validasi
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium">Catatan (Opsional)</label>
                                        <Textarea
                                            value={catatan}
                                            onChange={(e) => setCatatan(e.target.value)}
                                            placeholder="Tambahkan catatan untuk pembayaran ini..."
                                            className="mt-1"
                                        />
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            onClick={() => handleValidate('diterima')}
                                            disabled={isProcessing}
                                            className="flex-1 bg-green-600 hover:bg-green-700"
                                        >
                                            <CheckCircle className="h-4 w-4 mr-2" />
                                            Terima
                                        </Button>
                                        <Button
                                            onClick={() => handleValidate('ditolak')}
                                            disabled={isProcessing}
                                            variant="destructive"
                                            className="flex-1"
                                        >
                                            <X className="h-4 w-4 mr-2" />
                                            Tolak
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Validation History/Notes */}
                        {pembayaran.catatan_validasi && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Catatan Validasi</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-gray-700">{pembayaran.catatan_validasi}</p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <DollarSign className="h-5 w-5" />
                                    Info Cepat
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Dibuat:</span>
                                    <span className="text-sm font-medium">{new Date(pembayaran.created_at).toLocaleDateString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Nominal Default:</span>
                                    <span className="text-sm font-medium">
                                        {pembayaran.jenis_iuran ?
                                            new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(pembayaran.jenis_iuran.nominal_default) :
                                            'N/A'
                                        }
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Selisih:</span>
                                    <span className={`text-sm font-medium ${pembayaran.jenis_iuran && pembayaran.nominal >= pembayaran.jenis_iuran.nominal_default ?
                                        'text-green-600' : 'text-red-600'
                                        }`}>
                                        {pembayaran.jenis_iuran ?
                                            new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(
                                                pembayaran.nominal - pembayaran.jenis_iuran.nominal_default
                                            ) : 'N/A'
                                        }
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
