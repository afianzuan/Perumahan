import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    CreditCard,
    Download,
    Upload,
    ArrowLeft,
    CheckCircle,
    XCircle,
    AlertCircle,
    Clock,
    Banknote,
    Smartphone,
    Building,
    QrCode,
    Info
} from 'lucide-react';

interface JenisIuran {
    id: number;
    nama: string;
    nominal: number;
}

interface Pembayaran {
    id: number;
    jenis_iuran: JenisIuran;
    jumlah: number;
    tanggal_jatuh_tempo: string;
    tanggal_bayar: string | null;
    status: 'pending' | 'lunas' | 'terlambat' | 'denda';
    metode_pembayaran: string | null;
    keterangan: string | null;
    denda: number;
    bukti_pembayaran: string | null;
    nomor_referensi: string | null;
    created_at: string;
    updated_at: string;
}

interface PaymentMethod {
    id: string;
    name: string;
    type: 'bank' | 'ewallet' | 'cash';
    account_number?: string;
    account_name?: string;
    fee: number;
    instructions: string[];
}

interface Props extends PageProps {
    pembayaranList: Pembayaran[];
    paymentMethods: PaymentMethod[];
}

export default function PembayaranIndex({ pembayaranList, paymentMethods }: Props) {
    const [selectedPayment, setSelectedPayment] = useState<Pembayaran | null>(null);
    const [showPaymentForm, setShowPaymentForm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        pembayaran_id: '',
        metode_pembayaran: '',
        jumlah_bayar: 0,
        bukti_pembayaran: null as File | null,
        keterangan: '',
    });

    const getStatusBadge = (status: string) => {
        const variants = {
            pending: { variant: 'outline' as const, text: 'Pending', color: 'text-yellow-600', icon: Clock },
            lunas: { variant: 'default' as const, text: 'Lunas', color: 'text-green-600', icon: CheckCircle },
            terlambat: { variant: 'destructive' as const, text: 'Terlambat', color: 'text-red-600', icon: XCircle },
            denda: { variant: 'destructive' as const, text: 'Denda', color: 'text-red-700', icon: AlertCircle },
        } as const;

        const config = variants[status as keyof typeof variants] || variants.pending;
        const IconComponent = config.icon;

        return (
            <Badge variant={config.variant} className={`${config.color} flex items-center gap-1`}>
                <IconComponent className="h-3 w-3" />
                {config.text}
            </Badge>
        );
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const isOverdue = (jatuhTempo: string, status: string) => {
        if (status === 'lunas') return false;
        return new Date(jatuhTempo) < new Date();
    };

    const handlePaymentSelect = (pembayaran: Pembayaran) => {
        setSelectedPayment(pembayaran);
        setData({
            ...data,
            pembayaran_id: pembayaran.id.toString(),
            jumlah_bayar: pembayaran.jumlah + pembayaran.denda,
        });
        setShowPaymentForm(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('warga.pembayaran.store'), {
            onSuccess: () => {
                reset();
                setShowPaymentForm(false);
                setSelectedPayment(null);
            },
        });
    };

    const getMethodIcon = (type: string) => {
        const icons = {
            bank: Building,
            ewallet: Smartphone,
            cash: Banknote,
            qris: QrCode,
        } as const;
        return icons[type as keyof typeof icons] || Building;
    };

    const pendingPayments = pembayaranList.filter(p => p.status === 'pending' || p.status === 'terlambat' || p.status === 'denda');
    const completedPayments = pembayaranList.filter(p => p.status === 'lunas');

    return (
        <AppLayout>
            <Head title="Pembayaran" />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Pembayaran</h1>
                    <p className="text-muted-foreground">
                        Kelola pembayaran iuran Anda
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu Pembayaran</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{pendingPayments.length}</div>
                            <p className="text-xs text-muted-foreground">
                                Tagihan belum dibayar
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tagihan</CardTitle>
                            <CreditCard className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {formatCurrency(pendingPayments.reduce((sum, p) => sum + p.jumlah + p.denda, 0))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Belum dibayar
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{completedPayments.length}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran lunas
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {!showPaymentForm ? (
                    <>
                        {/* Pending Payments */}
                        {pendingPayments.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Tagihan Belum Dibayar</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {pendingPayments.map((pembayaran) => (
                                            <Card key={pembayaran.id} className="border-l-4 border-l-yellow-500">
                                                <CardContent className="pt-6">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1 space-y-2">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <h3 className="font-semibold text-lg">
                                                                    {pembayaran.jenis_iuran.nama}
                                                                </h3>
                                                                {getStatusBadge(pembayaran.status)}
                                                                {isOverdue(pembayaran.tanggal_jatuh_tempo, pembayaran.status) && (
                                                                    <Badge variant="destructive" className="text-xs">
                                                                        Terlambat
                                                                    </Badge>
                                                                )}
                                                            </div>

                                                            <div className="grid gap-2 md:grid-cols-2 text-sm">
                                                                <div>
                                                                    <span className="text-muted-foreground">Nominal: </span>
                                                                    <span className="font-bold text-lg">
                                                                        {formatCurrency(pembayaran.jumlah)}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="text-muted-foreground">Jatuh Tempo: </span>
                                                                    <span className={isOverdue(pembayaran.tanggal_jatuh_tempo, pembayaran.status)
                                                                        ? 'text-red-600 font-medium'
                                                                        : ''
                                                                    }>
                                                                        {formatDate(pembayaran.tanggal_jatuh_tempo)}
                                                                    </span>
                                                                </div>
                                                                {pembayaran.denda > 0 && (
                                                                    <div className="md:col-span-2">
                                                                        <span className="text-muted-foreground">Denda: </span>
                                                                        <span className="text-red-600 font-bold">
                                                                            {formatCurrency(pembayaran.denda)}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div className="bg-muted/50 p-3 rounded-lg">
                                                                <div className="text-sm">
                                                                    <span className="font-medium">Total yang harus dibayar: </span>
                                                                    <span className="text-xl font-bold text-primary">
                                                                        {formatCurrency(pembayaran.jumlah + pembayaran.denda)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-col gap-2 ml-4">
                                                            <Button
                                                                onClick={() => handlePaymentSelect(pembayaran)}
                                                                size="sm"
                                                            >
                                                                <CreditCard className="h-4 w-4 mr-2" />
                                                                Bayar Sekarang
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Completed Payments */}
                        {completedPayments.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Riwayat Pembayaran</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {completedPayments.slice(0, 5).map((pembayaran) => (
                                            <Card key={pembayaran.id} className="border-l-4 border-l-green-500">
                                                <CardContent className="pt-6">
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1 space-y-2">
                                                            <div className="flex items-center gap-2">
                                                                <h3 className="font-semibold">
                                                                    {pembayaran.jenis_iuran.nama}
                                                                </h3>
                                                                {getStatusBadge(pembayaran.status)}
                                                            </div>

                                                            <div className="grid gap-2 md:grid-cols-3 text-sm text-muted-foreground">
                                                                <div>
                                                                    <span className="font-medium">Nominal: </span>
                                                                    <span className="text-foreground font-bold">
                                                                        {formatCurrency(pembayaran.jumlah)}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="font-medium">Dibayar: </span>
                                                                    <span className="text-foreground">
                                                                        {pembayaran.tanggal_bayar && formatDate(pembayaran.tanggal_bayar)}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="font-medium">Metode: </span>
                                                                    <span className="text-foreground">
                                                                        {pembayaran.metode_pembayaran || '-'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            {pembayaran.bukti_pembayaran && (
                                                                <Button variant="outline" size="sm">
                                                                    <Download className="h-4 w-4 mr-2" />
                                                                    Bukti
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}

                                        {completedPayments.length > 5 && (
                                            <div className="text-center">
                                                <Button variant="outline" asChild>
                                                    <Link href={route('warga.keuangan.index')}>
                                                        Lihat Semua Riwayat
                                                    </Link>
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {pendingPayments.length === 0 && completedPayments.length === 0 && (
                            <Card>
                                <CardContent className="text-center py-12">
                                    <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold">Belum ada pembayaran</h3>
                                    <p className="text-muted-foreground">
                                        Belum ada data pembayaran yang tersedia
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </>
                ) : (
                    /* Payment Form */
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Back Button */}
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                                setShowPaymentForm(false);
                                setSelectedPayment(null);
                                reset();
                            }}
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali ke Daftar
                        </Button>

                        {/* Payment Details */}
                        {selectedPayment && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Detail Pembayaran</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <Label>Jenis Iuran</Label>
                                            <div className="text-lg font-semibold">{selectedPayment.jenis_iuran.nama}</div>
                                        </div>
                                        <div>
                                            <Label>Jatuh Tempo</Label>
                                            <div className="text-lg">{formatDate(selectedPayment.tanggal_jatuh_tempo)}</div>
                                        </div>
                                        <div>
                                            <Label>Nominal Iuran</Label>
                                            <div className="text-lg font-semibold">{formatCurrency(selectedPayment.jumlah)}</div>
                                        </div>
                                        {selectedPayment.denda > 0 && (
                                            <div>
                                                <Label>Denda</Label>
                                                <div className="text-lg font-semibold text-red-600">
                                                    {formatCurrency(selectedPayment.denda)}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <Separator />
                                    <div>
                                        <Label>Total Pembayaran</Label>
                                        <div className="text-2xl font-bold text-primary">
                                            {formatCurrency(selectedPayment.jumlah + selectedPayment.denda)}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Payment Method Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Pilih Metode Pembayaran</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup
                                    value={data.metode_pembayaran}
                                    onValueChange={(value) => setData('metode_pembayaran', value)}
                                >
                                    <div className="grid gap-4">
                                        {paymentMethods.map((method) => {
                                            const IconComponent = getMethodIcon(method.type);
                                            return (
                                                <div key={method.id} className="flex items-center space-x-2">
                                                    <RadioGroupItem value={method.id} id={method.id} />
                                                    <Label
                                                        htmlFor={method.id}
                                                        className="flex-1 flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                                                    >
                                                        <IconComponent className="h-6 w-6 text-primary" />
                                                        <div className="flex-1">
                                                            <div className="font-medium">{method.name}</div>
                                                            {method.account_number && (
                                                                <div className="text-sm text-muted-foreground">
                                                                    {method.account_number} - {method.account_name}
                                                                </div>
                                                            )}
                                                            {method.fee > 0 && (
                                                                <div className="text-sm text-muted-foreground">
                                                                    Biaya admin: {formatCurrency(method.fee)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </Label>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </RadioGroup>
                                {errors.metode_pembayaran && (
                                    <p className="text-sm text-red-600 mt-2">{errors.metode_pembayaran}</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Payment Instructions */}
                        {data.metode_pembayaran && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Info className="h-5 w-5" />
                                        Cara Pembayaran
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {(() => {
                                        const method = paymentMethods.find(m => m.id === data.metode_pembayaran);
                                        return method ? (
                                            <ol className="list-decimal list-inside space-y-2 text-sm">
                                                {method.instructions.map((instruction, index) => (
                                                    <li key={index}>{instruction}</li>
                                                ))}
                                            </ol>
                                        ) : null;
                                    })()}
                                </CardContent>
                            </Card>
                        )}

                        {/* Upload Bukti Pembayaran */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Upload Bukti Pembayaran</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="bukti_pembayaran">Bukti Pembayaran *</Label>
                                    <Input
                                        id="bukti_pembayaran"
                                        type="file"
                                        accept="image/*,application/pdf"
                                        onChange={(e) => setData('bukti_pembayaran', e.target.files?.[0] || null)}
                                        className="mt-1"
                                    />
                                    {errors.bukti_pembayaran && (
                                        <p className="text-sm text-red-600 mt-1">{errors.bukti_pembayaran}</p>
                                    )}
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Format: JPG, PNG, PDF. Maksimal 5MB
                                    </p>
                                </div>

                                <div>
                                    <Label htmlFor="keterangan">Keterangan (Opsional)</Label>
                                    <Textarea
                                        id="keterangan"
                                        value={data.keterangan}
                                        onChange={(e) => setData('keterangan', e.target.value)}
                                        placeholder="Tambahkan keterangan jika diperlukan..."
                                        className="mt-1"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Submit Button */}
                        <Card>
                            <CardContent className="pt-6">
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        Pastikan semua data sudah benar sebelum mengirim.
                                        Pembayaran akan diverifikasi oleh admin dalam 1x24 jam.
                                    </AlertDescription>
                                </Alert>

                                <div className="flex gap-4 mt-4">
                                    <Button type="submit" disabled={processing} className="flex-1">
                                        {processing ? (
                                            'Mengirim...'
                                        ) : (
                                            <>
                                                <Upload className="h-4 w-4 mr-2" />
                                                Kirim Bukti Pembayaran
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                )}
            </div>
        </AppLayout>
    );
}
