import React from 'react';
import { Link, usePage, Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Trash2, FileText, Calendar, User } from 'lucide-react';
import { Keuangan } from '@/types/keuangan';
import { PageProps } from '@/types';

interface Props extends PageProps {
    keuangan: Keuangan & {
        jenisIuran?: {
            id: number;
            nama_iuran: string;
        };
        user?: {
            id: number;
            name: string;
        };
    };
}

export default function Show() {
    const { keuangan } = usePage<Props>().props;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <AppLayout>
            <Head title={`Transaksi ${keuangan.kode_transaksi}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('admin.keuangan.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Detail Transaksi</h1>
                            <p className="text-muted-foreground">
                                Informasi lengkap transaksi keuangan
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('admin.keuangan.edit', keuangan.id)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => {
                            if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
                                // Handle delete
                            }
                        }}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Hapus
                        </Button>
                    </div>
                </div>

                {/* Transaction Info */}
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Informasi Transaksi
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Kode Transaksi</div>
                                <div className="text-lg font-mono">{keuangan.kode_transaksi}</div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Tipe Transaksi</div>
                                <Badge variant={keuangan.tipe_transaksi === 'pemasukan' ? 'default' : 'destructive'} className="mt-1">
                                    {keuangan.tipe_transaksi === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}
                                </Badge>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Nominal</div>
                                <div className={`text-2xl font-bold ${keuangan.tipe_transaksi === 'pemasukan' ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(keuangan.nominal)}
                                </div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Jenis Iuran</div>
                                <div>{keuangan.jenisIuran?.nama_iuran || 'Tidak ada'}</div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Sumber Dana</div>
                                <div>{keuangan.sumber_dana || '-'}</div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Detail Lainnya
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Tanggal Transaksi</div>
                                <div>{formatDate(keuangan.tanggal)}</div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Dibuat Oleh</div>
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    {keuangan.user?.name || 'Tidak diketahui'}
                                </div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Dibuat Pada</div>
                                <div>{formatDate(keuangan.created_at)}</div>
                            </div>

                            <div>
                                <div className="text-sm font-medium text-muted-foreground">Terakhir Diupdate</div>
                                <div>{formatDate(keuangan.updated_at)}</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Description */}
                <Card>
                    <CardHeader>
                        <CardTitle>Deskripsi</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap">{keuangan.deskripsi}</p>
                    </CardContent>
                </Card>

                {/* Bukti Transaksi */}
                {keuangan.bukti_transaksi && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Bukti Transaksi</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4">
                                <img
                                    src={`/storage/${keuangan.bukti_transaksi}`}
                                    alt="Bukti Transaksi"
                                    className="max-w-full max-h-96 object-contain rounded-lg shadow-lg"
                                />
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
