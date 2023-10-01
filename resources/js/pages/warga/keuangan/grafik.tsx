import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Receipt, DollarSign, BarChart3, TrendingUp } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, PageProps } from '@/types';
import { Head } from '@inertiajs/react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

interface MonthlyData {
    month: string;
    [key: string]: number | string;
}

interface ChartConfig {
    [key: string]: { label: string; color: string };
}

interface Props extends PageProps {
    monthlyData: MonthlyData[];
    chartConfig: ChartConfig;
    stats: {
        total_transactions: number;
        total_pemasukan: number;
        total_pengeluaran: number;
        saldo: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('warga.dashboard') },
    { title: 'Grafik Keuangan', href: route('warga.keuangan.grafik') },
];

export default function GrafikKeuangan({ monthlyData, chartConfig, stats }: Props) {
    const dataKeys = Object.keys(chartConfig);
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Grafik Keuangan" />
            <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                }).format(stats.total_pemasukan)}
                            </div>
                            <p className="text-xs text-muted-foreground">6 bulan terakhir</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
                            <TrendingUp className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                }).format(stats.total_pengeluaran)}
                            </div>
                            <p className="text-xs text-muted-foreground">6 bulan terakhir</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Saldo</CardTitle>
                            <DollarSign className={`h-4 w-4 ${stats.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${stats.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}> 
                                {new Intl.NumberFormat('id-ID', {
                                    style: 'currency',
                                    currency: 'IDR',
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                }).format(stats.saldo)}
                            </div>
                            <p className="text-xs text-muted-foreground">Pemasukan - Pengeluaran</p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Grafik Keuangan (6 Bulan Terakhir)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer config={chartConfig} className="h-[400px] w-full">
                            <BarChart accessibilityLayer data={monthlyData} margin={{ left: 12, right: 12 }}>
                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    tickFormatter={(value) => (value as string).slice(0, 3)}
                                />
                                <YAxis tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => `${Number(value) / 1000000}M`} />
                                <ChartTooltip
                                    cursor={false}
                                    content={<ChartTooltipContent indicator="dashed" />}
                                    formatter={(value, name) => [
                                        new Intl.NumberFormat('id-ID', {
                                            style: 'currency',
                                            currency: 'IDR',
                                            minimumFractionDigits: 0,
                                        }).format(value as number),
                                        name as string,
                                    ]}
                                />
                                {dataKeys.map((key) => (
                                    <Bar key={key} dataKey={key} fill={`var(--color-${key})`} />
                                ))}
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
