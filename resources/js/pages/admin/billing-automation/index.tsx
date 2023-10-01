import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Calendar,
    DollarSign,
    TrendingUp,
    Bell,
    FileText,
    Clock,
    AlertTriangle,
    CheckCircle
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface CurrentReport {
    period: {
        month: number;
        year: number;
        month_name: string;
    };
    summary: {
        total_bills: number;
        total_paid: number;
        total_pending: number;
        total_amount: number;
        paid_amount: number;
        pending_amount: number;
        payment_rate: number;
    };
    by_jenis_iuran: Array<{
        jenis_iuran_id: number;
        nama_iuran: string;
        total_bills: number;
        total_paid: number;
        total_pending: number;
        total_amount: number;
        paid_amount: number;
        pending_amount: number;
        payment_rate: number;
    }>;
}

interface Props {
    currentReport: CurrentReport;
    previousReport: CurrentReport;
    statistics: {
        current_month: string;
        payment_rate_trend: number;
        total_amount_trend: number;
    };
}

export default function Index({ currentReport, statistics }: Omit<Props, 'previousReport'>) {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSendingReminders, setIsSendingReminders] = useState(false);

    const handleGenerateBills = async () => {
        setIsGenerating(true);
        try {
            const response = await fetch(route('admin.billing-automation.generate-monthly-bills'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    month: new Date().getMonth() + 1,
                    year: new Date().getFullYear()
                }),
            });

            const result = await response.json();

            if (result.success) {
                // Show success notification
                alert('Tagihan bulanan berhasil dibuat!');
                // Refresh page or update data
                window.location.reload();
            } else {
                alert('Gagal membuat tagihan: ' + result.message);
            }
        } catch (err) {
            console.error('Error generating bills:', err);
            alert('Terjadi kesalahan saat membuat tagihan');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSendReminders = async (type: 'upcoming' | 'overdue') => {
        setIsSendingReminders(true);
        try {
            const response = await fetch(route('admin.billing-automation.send-reminders'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    type,
                    days: type === 'upcoming' ? 3 : undefined
                }),
            });

            const result = await response.json();

            if (result.success) {
                alert(`Reminder ${type === 'upcoming' ? 'mendatang' : 'tunggakan'} berhasil dikirim!`);
            } else {
                alert('Gagal mengirim reminder: ' + result.message);
            }
        } catch (err) {
            console.error('Error sending reminders:', err);
            alert('Terjadi kesalahan saat mengirim reminder');
        } finally {
            setIsSendingReminders(false);
        }
    };

    return (
        <AppLayout>
            <Head title="Billing Automation" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Billing Automation</h1>
                        <p className="text-muted-foreground">
                            Kelola penagihan iuran otomatis dan reminder pembayaran
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => handleSendReminders('upcoming')}
                            disabled={isSendingReminders}
                        >
                            <Bell className="h-4 w-4 mr-2" />
                            Kirim Reminder
                        </Button>
                        <Button
                            onClick={handleGenerateBills}
                            disabled={isGenerating}
                        >
                            <Calendar className="h-4 w-4 mr-2" />
                            {isGenerating ? 'Generating...' : 'Generate Tagihan Bulanan'}
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Tagihan</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{currentReport.summary.total_bills}</div>
                            <p className="text-xs text-muted-foreground">
                                Periode {statistics.current_month}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tingkat Pembayaran</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{currentReport.summary.payment_rate}%</div>
                            <p className="text-xs text-muted-foreground">
                                {statistics.payment_rate_trend > 0 ? '+' : ''}{statistics.payment_rate_trend.toFixed(1)}% dari bulan lalu
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pembayaran</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(currentReport.summary.paid_amount)}</div>
                            <p className="text-xs text-muted-foreground">
                                Dari {formatCurrency(currentReport.summary.total_amount)} total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tagihan Pending</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{currentReport.summary.total_pending}</div>
                            <p className="text-xs text-muted-foreground">
                                {formatCurrency(currentReport.summary.pending_amount)} total
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Tabs */}
                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="by-type">By Jenis Iuran</TabsTrigger>
                        <TabsTrigger value="actions">Actions</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Ringkasan Periode {statistics.current_month}</CardTitle>
                                <CardDescription>
                                    Status pembayaran iuran untuk periode saat ini
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4 text-green-500" />
                                            <span>Sudah Dibayar</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-semibold">{currentReport.summary.total_paid} tagihan</div>
                                            <div className="text-sm text-muted-foreground">
                                                {formatCurrency(currentReport.summary.paid_amount)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-yellow-500" />
                                            <span>Menunggu Pembayaran</span>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-semibold">{currentReport.summary.total_pending} tagihan</div>
                                            <div className="text-sm text-muted-foreground">
                                                {formatCurrency(currentReport.summary.pending_amount)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold">Total</span>
                                            <div className="text-right">
                                                <div className="font-bold text-lg">{currentReport.summary.total_bills} tagihan</div>
                                                <div className="text-muted-foreground">
                                                    {formatCurrency(currentReport.summary.total_amount)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="by-type" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Detail per Jenis Iuran</CardTitle>
                                <CardDescription>
                                    Breakdown pembayaran berdasarkan jenis iuran
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {currentReport.by_jenis_iuran.map((item) => (
                                        <div key={item.jenis_iuran_id} className="p-4 border rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-semibold">{item.nama_iuran}</h3>
                                                <Badge variant={item.payment_rate > 75 ? "default" : item.payment_rate > 50 ? "secondary" : "destructive"}>
                                                    {item.payment_rate}% terbayar
                                                </Badge>
                                            </div>

                                            <div className="grid grid-cols-3 gap-4 text-sm">
                                                <div>
                                                    <div className="text-muted-foreground">Total Tagihan</div>
                                                    <div className="font-semibold">{item.total_bills}</div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground">Terbayar</div>
                                                    <div className="font-semibold text-green-600">{item.total_paid}</div>
                                                </div>
                                                <div>
                                                    <div className="text-muted-foreground">Pending</div>
                                                    <div className="font-semibold text-yellow-600">{item.total_pending}</div>
                                                </div>
                                            </div>

                                            <div className="mt-3 pt-3 border-t">
                                                <div className="flex justify-between text-sm">
                                                    <span>Total Amount:</span>
                                                    <span className="font-semibold">{formatCurrency(item.total_amount)}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span>Paid Amount:</span>
                                                    <span className="font-semibold text-green-600">{formatCurrency(item.paid_amount)}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span>Pending Amount:</span>
                                                    <span className="font-semibold text-yellow-600">{formatCurrency(item.pending_amount)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="actions" className="space-y-4">
                        <div className="grid gap-4 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Generate Tagihan</CardTitle>
                                    <CardDescription>
                                        Buat tagihan bulanan otomatis untuk semua jenis iuran aktif
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Button
                                        onClick={handleGenerateBills}
                                        disabled={isGenerating}
                                        className="w-full"
                                    >
                                        <Calendar className="h-4 w-4 mr-2" />
                                        {isGenerating ? 'Generating...' : 'Generate Tagihan Bulan Ini'}
                                    </Button>
                                    <p className="text-sm text-muted-foreground">
                                        Tagihan akan dibuat untuk semua warga aktif berdasarkan jenis iuran bulanan yang aktif.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Kirim Reminder</CardTitle>
                                    <CardDescription>
                                        Kirim notifikasi reminder pembayaran via Telegram
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => handleSendReminders('upcoming')}
                                            disabled={isSendingReminders}
                                            className="w-full"
                                        >
                                            <Bell className="h-4 w-4 mr-2" />
                                            Reminder Mendatang
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleSendReminders('overdue')}
                                            disabled={isSendingReminders}
                                            className="w-full"
                                        >
                                            <AlertTriangle className="h-4 w-4 mr-2" />
                                            Reminder Tunggakan
                                        </Button>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        Reminder akan dikirim ke warga yang memiliki tagihan pending atau overdue.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </AppLayout>
    );
}
