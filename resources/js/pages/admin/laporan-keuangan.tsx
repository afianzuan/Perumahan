import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DownloadTrigger } from '@/components/ui/download-trigger';
import {
    Download,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Calendar,
    Filter
} from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface PembayaranIuran {
    id: number;
    nominal: number;
    kode_pembayaran: string;
    user: {
        name: string;
    };
}

interface KeuanganTransaction {
    id: number;
    nominal: number;
    deskripsi: string;
    tanggal: string;
    pembayaranIuran?: PembayaranIuran;
}

interface CategoryReport {
    id: number;
    name: string;
    incomes: KeuanganTransaction[];
    expenses: KeuanganTransaction[];
    totalIncome: number;
    totalExpense: number;
}

interface Props {
    [key: string]: unknown;
    report: CategoryReport[];
    month: number;
    year: number;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("admin.dashboard") },
    { title: "Laporan Keuangan", href: route("admin.laporan-keuangan.index") },
];

const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
};

const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function LaporanKeuangan() {
    const { report, month, year } = usePage<Props>().props;
    const [selectedMonth, setSelectedMonth] = useState(month.toString());
    const [selectedYear, setSelectedYear] = useState(year.toString());

    const handleFilter = () => {
        router.get(route('admin.laporan-keuangan.index'), {
            month: selectedMonth,
            year: selectedYear,
        });
    };

    const totalIncome = report.reduce((sum, category) => sum + category.totalIncome, 0);
    const totalExpense = report.reduce((sum, category) => sum + category.totalExpense, 0);
    const netIncome = totalIncome - totalExpense;

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Laporan Keuangan ${monthNames[month - 1]} ${year}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Laporan Keuangan</h1>
                        <p className="text-muted-foreground">
                            Laporan bulanan per kategori iuran - {monthNames[month - 1]} {year}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <DownloadTrigger
                            url={`/admin/laporan-keuangan/export?month=${selectedMonth}&year=${selectedYear}`}
                            variant="outline"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export Excel
                        </DownloadTrigger>
                        <Button variant="outline" asChild>
                            <Link href={route('admin.keuangan.index')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Filter Controls */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filter Periode
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Bulan</label>
                                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                    <SelectTrigger className="w-40">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {monthNames.map((monthName, index) => (
                                            <SelectItem key={index + 1} value={(index + 1).toString()}>
                                                {monthName}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Tahun</label>
                                <Select value={selectedYear} onValueChange={setSelectedYear}>
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {years.map((yearOption) => (
                                            <SelectItem key={yearOption} value={yearOption.toString()}>
                                                {yearOption}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button onClick={handleFilter} className="mt-8">
                                <Filter className="h-4 w-4 mr-2" />
                                Terapkan Filter
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Summary Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</div>
                            <p className="text-xs text-muted-foreground">
                                Semua kategori iuran
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
                            <TrendingDown className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{formatCurrency(totalExpense)}</div>
                            <p className="text-xs text-muted-foreground">
                                Semua kategori pengeluaran
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Saldo Bersih</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatCurrency(netIncome)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Pemasukan - Pengeluaran
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Category Reports */}
                <div className="space-y-6">
                    <div className="border-b pb-4">
                        <h2 className="text-2xl font-bold tracking-tight">Laporan per Kategori</h2>
                        <p className="text-sm text-muted-foreground mt-1">Detail transaksi berdasarkan kategori iuran</p>
                    </div>

                    {report.map((category) => (
                        <Card key={category.id} className="overflow-hidden">
                            <CardHeader className="bg-muted/30 border-b">
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    <div>
                                        <CardTitle className="text-lg font-bold">{category.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {category.incomes.length + category.expenses.length} total transaksi
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-1 bg-green-50 dark:bg-green-950 px-2 py-1 rounded text-sm border border-green-200 dark:border-green-800">
                                            <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                                            <span className="font-medium text-green-700 dark:text-green-300">
                                                {formatCurrency(category.totalIncome)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950 px-2 py-1 rounded text-sm border border-red-200 dark:border-red-800">
                                            <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
                                            <span className="font-medium text-red-700 dark:text-red-300">
                                                {formatCurrency(category.totalExpense)}
                                            </span>
                                        </div>
                                        <div className={`flex items-center gap-1 px-2 py-1 rounded text-sm font-semibold border ${category.totalIncome >= category.totalExpense
                                                ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                                                : 'bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800'
                                            }`}>
                                            <DollarSign className="h-3 w-3" />
                                            <span>{formatCurrency(category.totalIncome - category.totalExpense)}</span>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="grid lg:grid-cols-2">
                                    {/* Pemasukan Section */}
                                    <div className="border-r">
                                        <div className="bg-green-50 dark:bg-green-950/50 px-4 py-3 border-b border-green-200 dark:border-green-800">
                                            <h4 className="font-semibold text-green-800 dark:text-green-200 flex items-center gap-2">
                                                <TrendingUp className="h-4 w-4" />
                                                Pemasukan ({category.incomes.length})
                                            </h4>
                                        </div>
                                        {category.incomes.length > 0 ? (
                                            <div className="max-h-80 overflow-y-auto">
                                                <table className="w-full text-sm">
                                                    <thead className="bg-muted/50 sticky top-0">
                                                        <tr>
                                                            <th className="text-left p-3 font-medium text-muted-foreground">Deskripsi</th>
                                                            <th className="text-left p-3 font-medium text-muted-foreground">Tanggal</th>
                                                            <th className="text-right p-3 font-medium text-muted-foreground">Nominal</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {category.incomes.map((income) => (
                                                            <tr key={income.id} className="hover:bg-muted/50 transition-colors">
                                                                <td className="p-3">
                                                                    <div>
                                                                        <p className="font-medium line-clamp-1">
                                                                            {income.deskripsi}
                                                                        </p>
                                                                        {income.pembayaranIuran && (
                                                                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded w-fit">
                                                                                {income.pembayaranIuran.kode_pembayaran} • {income.pembayaranIuran.user.name}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="p-3 text-muted-foreground">
                                                                    {new Date(income.tanggal).toLocaleDateString('id-ID', {
                                                                        day: '2-digit',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    })}
                                                                </td>
                                                                <td className="p-3 text-right font-semibold text-green-600 dark:text-green-400">
                                                                    {formatCurrency(income.nominal)}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                                                <p className="text-sm">Tidak ada pemasukan</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Pengeluaran Section */}
                                    <div>
                                        <div className="bg-red-50 dark:bg-red-950/50 px-4 py-3 border-b border-red-200 dark:border-red-800">
                                            <h4 className="font-semibold text-red-800 dark:text-red-200 flex items-center gap-2">
                                                <TrendingDown className="h-4 w-4" />
                                                Pengeluaran ({category.expenses.length})
                                            </h4>
                                        </div>
                                        {category.expenses.length > 0 ? (
                                            <div className="max-h-80 overflow-y-auto">
                                                <table className="w-full text-sm">
                                                    <thead className="bg-muted/50 sticky top-0">
                                                        <tr>
                                                            <th className="text-left p-3 font-medium text-muted-foreground">Deskripsi</th>
                                                            <th className="text-left p-3 font-medium text-muted-foreground">Tanggal</th>
                                                            <th className="text-right p-3 font-medium text-muted-foreground">Nominal</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-border">
                                                        {category.expenses.map((expense) => (
                                                            <tr key={expense.id} className="hover:bg-muted/50 transition-colors">
                                                                <td className="p-3">
                                                                    <p className="font-medium line-clamp-1">
                                                                        {expense.deskripsi}
                                                                    </p>
                                                                </td>
                                                                <td className="p-3 text-muted-foreground">
                                                                    {new Date(expense.tanggal).toLocaleDateString('id-ID', {
                                                                        day: '2-digit',
                                                                        month: 'short',
                                                                        year: 'numeric'
                                                                    })}
                                                                </td>
                                                                <td className="p-3 text-right font-semibold text-red-600 dark:text-red-400">
                                                                    {formatCurrency(expense.nominal)}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <TrendingDown className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                                                <p className="text-sm">Tidak ada pengeluaran</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Empty State */}
                {report.length === 0 && (
                    <Card>
                        <CardContent className="text-center py-8">
                            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-semibold">Tidak ada data</h3>
                            <p className="text-muted-foreground">
                                Belum ada transaksi keuangan untuk periode {monthNames[month - 1]} {year}.
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
