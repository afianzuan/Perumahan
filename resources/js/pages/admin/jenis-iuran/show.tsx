import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import { JenisIuran } from '@/types/jenis-iuran';
import { BreadcrumbItem } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/lib/utils';
import {
    ArrowLeft,
    Edit,
    Calendar,
    Receipt,
    TrendingUp
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Props extends PageProps {
    jenisIuran: JenisIuran;
}

const baseBreadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Jenis Iuran", href: route("admin.jenis-iuran.index") },
    { title: "Detail Jenis Iuran", href: "" },
];

export default function JenisIuranShow({ jenisIuran }: Props) {
    const formatDateTime = (dateString: string) => {
        return format(new Date(dateString), "dd MMMM yyyy, HH:mm", { locale: id });
    };

    const getStatusBadge = (isActive: boolean) => {
        return (
            <Badge variant={isActive ? "default" : "secondary"} className="flex items-center gap-1">
                {isActive ? (
                    <>
                        <TrendingUp className="h-3 w-3" />
                        Aktif
                    </>
                ) : (
                    <>
                        <TrendingUp className="h-3 w-3" />
                        Tidak Aktif
                    </>
                )}
            </Badge>
        );
    };

    const getPeriodeBadge = (periode: string) => {
        const variants = {
            bulanan: { variant: "default" as const, label: "Bulanan" },
            tahunan: { variant: "secondary" as const, label: "Tahunan" },
            sekali: { variant: "outline" as const, label: "Sekali Bayar" },
        };

        const config = variants[periode as keyof typeof variants] || { variant: "outline" as const, label: periode };

        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {config.label}
            </Badge>
        );
    };

    // Create breadcrumbs dynamically
    const updatedBreadcrumbs = React.useMemo(() => {
        return [
            ...baseBreadcrumbs.slice(0, -1),
            { title: jenisIuran.nama_iuran, href: route("admin.jenis-iuran.show", jenisIuran.id) },
        ];
    }, [jenisIuran]);

    return (
        <AppLayout breadcrumbs={updatedBreadcrumbs}>
            <Head title={`Detail Jenis Iuran - ${jenisIuran.nama_iuran}`} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Detail Jenis Iuran
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Informasi lengkap jenis iuran
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route("admin.jenis-iuran.index")}>
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={route("admin.jenis-iuran.edit", jenisIuran.id)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Jenis Iuran Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5" />
                            Informasi Jenis Iuran
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Nama Iuran
                                </label>
                                <p className="text-lg font-semibold text-gray-900">
                                    {jenisIuran.nama_iuran}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Status
                                </label>
                                <div>
                                    {getStatusBadge(jenisIuran.is_active)}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Nominal per KK
                                </label>
                                <p className="text-xl font-bold text-green-600 flex items-center gap-2">
                                    {formatCurrency(jenisIuran.nominal_per_kk)}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Periode
                                </label>
                                <div>
                                    {getPeriodeBadge(jenisIuran.periode)}
                                </div>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500">
                                Deskripsi
                            </label>
                            <p className="text-gray-900 leading-relaxed">
                                {jenisIuran.deskripsi || 'Tidak ada deskripsi'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Meta Information */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Calendar className="h-5 w-5" />
                            Informasi Sistem
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Dibuat Pada
                                </label>
                                <p className="text-gray-900">
                                    {formatDateTime(jenisIuran.created_at)}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500">
                                    Diperbarui Pada
                                </label>
                                <p className="text-gray-900">
                                    {formatDateTime(jenisIuran.updated_at)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
