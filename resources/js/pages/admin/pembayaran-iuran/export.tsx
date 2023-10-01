import React from 'react';
import { Head, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileText, Calendar, Filter } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Checkbox } from '@/components/ui/checkbox';

interface JenisIuran {
    id: number;
    nama_iuran: string;
}

interface Stats {
    total_records: number;
    pending_count: number;
    diterima_count: number;
    ditolak_count: number;
    total_nominal: number;
    date_range: {
        start: string;
        end: string;
    };
}

interface Props {
    filters: {
        status?: string;
        bulan?: string;
        tahun?: string;
        search?: string;
        jenis_iuran_id?: string;
        date_from?: string;
        date_to?: string;
    };
    stats: Stats;
    jenis_iuran: JenisIuran[];
}

const EXPORT_FORMATS = [
    { value: 'excel', label: 'Excel (.xlsx)' },
    { value: 'csv', label: 'CSV (.csv)' },
    { value: 'pdf', label: 'PDF (.pdf)' },
];

const EXPORT_FIELDS = [
    { id: 'kode_pembayaran', label: 'Kode Pembayaran' },
    { id: 'user', label: 'Nama Warga' },
    { id: 'no_kk', label: 'No. KK' },
    { id: 'jenis_iuran', label: 'Jenis Iuran' },
    { id: 'nominal', label: 'Nominal' },
    { id: 'periode', label: 'Periode' },
    { id: 'tgl_pembayaran', label: 'Tanggal Pembayaran' },
    { id: 'metode_pembayaran', label: 'Metode Pembayaran' },
    { id: 'status_validasi', label: 'Status' },
    { id: 'catatan_validasi', label: 'Catatan' },
    { id: 'validated_by', label: 'Divalidasi Oleh' },
    { id: 'validated_at', label: 'Tanggal Validasi' },
    { id: 'created_at', label: 'Tanggal Dibuat' },
];

const BULAN_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export default function PembayaranIuranExport({ filters, stats, jenis_iuran }: Props) {
    const [exportFormat, setExportFormat] = React.useState('excel');
    const [selectedFields, setSelectedFields] = React.useState<string[]>(
        EXPORT_FIELDS.map(field => field.id)
    );
    const [exportFilters, setExportFilters] = React.useState(filters);

    const handleFieldChange = (fieldId: string, checked: boolean) => {
        if (checked) {
            setSelectedFields([...selectedFields, fieldId]);
        } else {
            setSelectedFields(selectedFields.filter(id => id !== fieldId));
        }
    };

    const handleSelectAllFields = () => {
        if (selectedFields.length === EXPORT_FIELDS.length) {
            setSelectedFields([]);
        } else {
            setSelectedFields(EXPORT_FIELDS.map(field => field.id));
        }
    };

    const handleExport = () => {
        const formData = new FormData();
        formData.append('format', exportFormat);
        formData.append('fields', JSON.stringify(selectedFields));

        // Add filters
        Object.entries(exportFilters).forEach(([key, value]) => {
            if (value) {
                formData.append(key, value);
            }
        });

        // Submit as POST request
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = '/admin/pembayaran-iuran/export';
        form.style.display = 'none';

        // Add CSRF token
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        if (csrfToken) {
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = '_token';
            csrfInput.value = csrfToken;
            form.appendChild(csrfInput);
        }

        // Add form data
        for (const [key, value] of formData.entries()) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value as string;
            form.appendChild(input);
        }

        document.body.appendChild(form);
        form.submit();
        document.body.removeChild(form);
    };

    return (
        <AppLayout>
            <Head title="Export Pembayaran Iuran" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Export Pembayaran Iuran</h1>
                        <p className="text-gray-600">Ekspor data pembayaran iuran dalam berbagai format</p>
                    </div>
                    <Button
                        onClick={() => router.visit('/admin/pembayaran-iuran')}
                        variant="outline"
                    >
                        Kembali
                    </Button>
                </div>

                {/* Stats Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total_records}</div>
                            <p className="text-xs text-muted-foreground">
                                Data yang akan diekspor
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.pending_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Menunggu validasi
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Diterima</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.diterima_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Total: Rp {stats.total_nominal.toLocaleString('id-ID')}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Ditolak</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.ditolak_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Pembayaran ditolak
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Export Configuration */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Format & Fields Selection */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Konfigurasi Export</CardTitle>
                            <CardDescription>
                                Pilih format dan data yang akan diekspor
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Format Selection */}
                            <div>
                                <label className="text-sm font-medium">Format Export</label>
                                <Select value={exportFormat} onValueChange={setExportFormat}>
                                    <SelectTrigger className="mt-2">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {EXPORT_FORMATS.map((format) => (
                                            <SelectItem key={format.value} value={format.value}>
                                                {format.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Fields Selection */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-sm font-medium">Kolom Data</label>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleSelectAllFields}
                                    >
                                        {selectedFields.length === EXPORT_FIELDS.length ? 'Hapus Semua' : 'Pilih Semua'}
                                    </Button>
                                </div>
                                <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
                                    {EXPORT_FIELDS.map((field) => (
                                        <div key={field.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={field.id}
                                                checked={selectedFields.includes(field.id)}
                                                onCheckedChange={(checked) =>
                                                    handleFieldChange(field.id, checked as boolean)
                                                }
                                            />
                                            <label
                                                htmlFor={field.id}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {field.label}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Filter Configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Filter Data</CardTitle>
                            <CardDescription>
                                Sesuaikan filter untuk data yang akan diekspor
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Status Filter */}
                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <Select
                                    value={exportFilters.status || 'all'}
                                    onValueChange={(value) =>
                                        setExportFilters({ ...exportFilters, status: value })
                                    }
                                >
                                    <SelectTrigger className="mt-2">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="pending">Menunggu</SelectItem>
                                        <SelectItem value="diterima">Diterima</SelectItem>
                                        <SelectItem value="ditolak">Ditolak</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Bulan Filter */}
                            <div>
                                <label className="text-sm font-medium">Bulan</label>
                                <Select
                                    value={exportFilters.bulan || 'all'}
                                    onValueChange={(value) =>
                                        setExportFilters({ ...exportFilters, bulan: value })
                                    }
                                >
                                    <SelectTrigger className="mt-2">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Bulan</SelectItem>
                                        {BULAN_NAMES.map((name, index) => (
                                            <SelectItem key={index + 1} value={(index + 1).toString()}>
                                                {name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Tahun Filter */}
                            <div>
                                <label className="text-sm font-medium">Tahun</label>
                                <Input
                                    type="number"
                                    value={exportFilters.tahun || '2025'}
                                    onChange={(e) =>
                                        setExportFilters({ ...exportFilters, tahun: e.target.value })
                                    }
                                    className="mt-2"
                                />
                            </div>

                            {/* Search Filter */}
                            <div>
                                <label className="text-sm font-medium">Pencarian</label>
                                <Input
                                    value={exportFilters.search || ''}
                                    onChange={(e) =>
                                        setExportFilters({ ...exportFilters, search: e.target.value })
                                    }
                                    placeholder="Nama warga, kode pembayaran..."
                                    className="mt-2"
                                />
                            </div>

                            {/* Date Range */}
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="text-sm font-medium">Dari Tanggal</label>
                                    <Input
                                        type="date"
                                        value={exportFilters.date_from || ''}
                                        onChange={(e) =>
                                            setExportFilters({ ...exportFilters, date_from: e.target.value })
                                        }
                                        className="mt-2"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Sampai Tanggal</label>
                                    <Input
                                        type="date"
                                        value={exportFilters.date_to || ''}
                                        onChange={(e) =>
                                            setExportFilters({ ...exportFilters, date_to: e.target.value })
                                        }
                                        className="mt-2"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Export Action */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h3 className="text-lg font-medium">Siap untuk Export</h3>
                                <p className="text-sm text-gray-600">
                                    {stats.total_records} records akan diekspor dalam format {exportFormat.toUpperCase()}
                                    dengan {selectedFields.length} kolom data
                                </p>
                            </div>
                            <Button
                                onClick={handleExport}
                                disabled={selectedFields.length === 0}
                                className="w-full sm:w-auto"
                            >
                                <Download className="h-4 w-4 mr-2" />
                                Download {exportFormat.toUpperCase()}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
