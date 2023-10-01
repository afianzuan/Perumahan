import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    History as HistoryIcon,
    Filter,
    Download,
    Eye,
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    Users
} from 'lucide-react';

interface BillingHistory {
    id: number;
    action_type: 'generate_bills' | 'send_reminders' | 'billing_report';
    description: string;
    status: 'success' | 'failed' | 'partial';
    executed_at: string;
    execution_time: number; // in seconds
    details: {
        bills_generated?: number | null;
        reminders_sent?: number | null;
        failed_count?: number | null;
        error_message?: string | null;
    };
    executed_by?: {
        name: string;
        type: 'user' | 'system';
    } | null;
}

interface Props {
    history: {
        data: BillingHistory[];
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
        meta: {
            current_page: number;
            total: number;
            per_page: number;
            last_page: number;
        };
    };
    filters: {
        action_type: string;
        status: string;
        date_from: string;
        date_to: string;
    };
}

export default function History({ history, filters }: Props) {
    const [showFilters, setShowFilters] = useState(false);

    // Safely handle history data
    const historyData = history?.data || [];
    const historyMeta = history?.meta || { total: 0, current_page: 1, per_page: 15, last_page: 1 };
    const historyLinks = history?.links || [];

    const { data, setData, get } = useForm({
        action_type: filters?.action_type || 'all',
        status: filters?.status || 'all',
        date_from: filters?.date_from || '',
        date_to: filters?.date_to || '',
    });

    const handleFilter = () => {
        get(route('admin.billing-automation.history'), {
            preserveState: true,
        });
    };

    const resetFilters = () => {
        router.get(route('admin.billing-automation.history'));
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'success':
                return <Badge variant="outline" className="text-green-600"><CheckCircle className="h-3 w-3 mr-1" />Berhasil</Badge>;
            case 'failed':
                return <Badge variant="outline" className="text-red-600"><XCircle className="h-3 w-3 mr-1" />Gagal</Badge>;
            case 'partial':
                return <Badge variant="outline" className="text-yellow-600"><Clock className="h-3 w-3 mr-1" />Sebagian</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getActionTypeBadge = (type: string) => {
        switch (type) {
            case 'generate_bills':
                return <Badge variant="secondary">Generate Tagihan</Badge>;
            case 'send_reminders':
                return <Badge variant="outline">Kirim Reminder</Badge>;
            case 'billing_report':
                return <Badge variant="default">Laporan Billing</Badge>;
            default:
                return <Badge variant="outline">{type}</Badge>;
        }
    };

    const formatExecutionTime = (seconds: number) => {
        if (seconds < 60) {
            return `${seconds}s`;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}m ${remainingSeconds}s`;
    };

    return (
        <AppLayout>
            <Head title="Riwayat Billing Automation" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Riwayat Billing Automation</h1>
                        <p className="text-muted-foreground">
                            Riwayat eksekusi sistem otomatis billing dan reminder
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Filter
                        </Button>
                        <Button variant="outline">
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </Button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center">
                                <CheckCircle className="h-8 w-8 text-green-600" />
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Berhasil</p>
                                    <p className="text-2xl font-bold">
                                        {historyData.filter(h => h.status === 'success').length}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center">
                                <XCircle className="h-8 w-8 text-red-600" />
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Gagal</p>
                                    <p className="text-2xl font-bold">
                                        {historyData.filter(h => h.status === 'failed').length}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center">
                                <Users className="h-8 w-8 text-blue-600" />
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Reminder</p>                    <p className="text-2xl font-bold">
                                        {historyData
                                            .filter(h => h.action_type === 'send_reminders')
                                            .reduce((sum, h) => sum + (h.details?.reminders_sent ?? 0), 0)
                                        }
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center">
                                <Calendar className="h-8 w-8 text-purple-600" />
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Tagihan Dibuat</p>                    <p className="text-2xl font-bold">
                                        {historyData
                                            .filter(h => h.action_type === 'generate_bills')
                                            .reduce((sum, h) => sum + (h.details?.bills_generated ?? 0), 0)
                                        }
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                {showFilters && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Filter Riwayat</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-4">
                                <div className="space-y-2">
                                    <Label>Jenis Aksi</Label>
                                    <Select
                                        value={data.action_type}
                                        onValueChange={(value) => setData('action_type', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Semua jenis aksi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Jenis Aksi</SelectItem>
                                            <SelectItem value="generate_bills">Generate Tagihan</SelectItem>
                                            <SelectItem value="send_reminders">Kirim Reminder</SelectItem>
                                            <SelectItem value="billing_report">Laporan Billing</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) => setData('status', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Semua status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Status</SelectItem>
                                            <SelectItem value="success">Berhasil</SelectItem>
                                            <SelectItem value="failed">Gagal</SelectItem>
                                            <SelectItem value="partial">Sebagian</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Tanggal Dari</Label>
                                    <Input
                                        type="date"
                                        value={data.date_from}
                                        onChange={(e) => setData('date_from', e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Tanggal Sampai</Label>
                                    <Input
                                        type="date"
                                        value={data.date_to}
                                        onChange={(e) => setData('date_to', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-4 mt-4">
                                <Button variant="outline" onClick={resetFilters}>
                                    Reset
                                </Button>
                                <Button onClick={handleFilter}>
                                    Terapkan Filter
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* History Table */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <HistoryIcon className="h-5 w-5" />
                            Riwayat Eksekusi
                        </CardTitle>
                        <CardDescription>
                            {historyMeta.total} riwayat ditemukan
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tanggal & Waktu</TableHead>
                                    <TableHead>Jenis Aksi</TableHead>
                                    <TableHead>Deskripsi</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Detail</TableHead>
                                    <TableHead>Durasi</TableHead>
                                    <TableHead>Eksekutor</TableHead>
                                    <TableHead>Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {historyData.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                                            Belum ada riwayat eksekusi
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    historyData.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <p className="font-medium">
                                                        {new Date(item.executed_at).toLocaleDateString('id-ID', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        {new Date(item.executed_at).toLocaleTimeString('id-ID', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {getActionTypeBadge(item.action_type)}
                                            </TableCell>
                                            <TableCell>
                                                <p className="max-w-xs truncate" title={item.description}>
                                                    {item.description}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(item.status)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1 text-sm">
                                                    {item.details?.bills_generated && item.details.bills_generated > 0 && (
                                                        <p>Tagihan: {item.details.bills_generated}</p>
                                                    )}
                                                    {item.details?.reminders_sent && item.details.reminders_sent > 0 && (
                                                        <p>Reminder: {item.details.reminders_sent}</p>
                                                    )}
                                                    {item.details?.failed_count && item.details.failed_count > 0 && (
                                                        <p className="text-red-600">Gagal: {item.details.failed_count}</p>
                                                    )}
                                                    {item.details?.error_message && (
                                                        <p className="text-red-600 text-xs" title={item.details.error_message}>
                                                            Error: {item.details.error_message.substring(0, 50)}...
                                                        </p>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-muted-foreground">
                                                    {formatExecutionTime(item.execution_time)}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium">
                                                        {item.executed_by?.name || 'System'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.executed_by?.type || 'system'}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button size="sm" variant="outline">
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Detail
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>

                        {/* Pagination */}
                        {historyLinks && historyLinks.length > 3 && (
                            <div className="flex items-center justify-center gap-2 mt-4">
                                {historyLinks.map((link, index) => (
                                    <Button
                                        key={index}
                                        variant={link.active ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => link.url && router.get(link.url)}
                                        disabled={!link.url}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
