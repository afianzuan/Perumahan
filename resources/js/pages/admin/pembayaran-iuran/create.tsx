import React, { useState, useMemo } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
    ArrowLeft,
    Plus,
    Users,
    DollarSign,
    Search,
    Filter,
    ChevronDown,
    ChevronUp,
    Settings
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

interface Warga {
    id: number;
    user_id: number;
    name: string;
    email: string;
    no_kk: string | null;
    alamat: string | null;
    rt?: string;
    rw?: string;
}

interface JenisIuran {
    id: number;
    name: string;
    description: string | null;
    nominal_per_kk: number;
}

interface Month {
    value: number;
    label: string;
    label_id: string;
}

interface Year {
    value: number;
    label: number;
}

interface Props {
    warga: Warga[];
    jenisIuran: JenisIuran[];
    months: Month[];
    years: Year[];
}

export default function CreateTagihan({ warga, jenisIuran, months, years }: Props) {
    const [selectedWarga, setSelectedWarga] = useState<number[]>([]);
    const [selectAll, setSelectAll] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRT, setFilterRT] = useState('');
    const [filterRW, setFilterRW] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const itemsPerPage = 10;

    const { data, setData, post, processing, errors } = useForm({
        warga_ids: [] as number[],
        jenis_iuran_id: '',
        nominal: '',
        bulan: '',
        tahun: new Date().getFullYear().toString(),
        catatan: '',
        batas_pembayaran: '',
    });

    // Filter dan pagination logic
    const filteredWarga = useMemo(() => {
        return warga.filter(w => {
            const matchesSearch = !searchTerm ||
                w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (w.no_kk && w.no_kk.includes(searchTerm));

            const matchesRT = !filterRT || w.rt === filterRT;
            const matchesRW = !filterRW || w.rw === filterRW;

            return matchesSearch && matchesRT && matchesRW;
        });
    }, [warga, searchTerm, filterRT, filterRW]);

    const totalPages = Math.ceil(filteredWarga.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedWarga = filteredWarga.slice(startIndex, startIndex + itemsPerPage);

    // Get unique RT/RW values for filters
    const uniqueRT = [...new Set(warga.map(w => w.rt).filter(Boolean))].sort();
    const uniqueRW = [...new Set(warga.map(w => w.rw).filter(Boolean))].sort();

    const handleWargaToggle = (userId: number) => {
        const newSelected = selectedWarga.includes(userId)
            ? selectedWarga.filter(id => id !== userId)
            : [...selectedWarga, userId];

        setSelectedWarga(newSelected);
        setData('warga_ids', newSelected);

        // Update select all status
        setSelectAll(newSelected.length === filteredWarga.length && filteredWarga.length > 0);
    };

    const handleSelectAll = () => {
        if (selectAll) {
            // Unselect all visible warga
            const visibleIds = paginatedWarga.map(w => w.user_id);
            const newSelected = selectedWarga.filter(id => !visibleIds.includes(id));
            setSelectedWarga(newSelected);
            setData('warga_ids', newSelected);
            setSelectAll(false);
        } else {
            // Select all visible warga
            const visibleIds = paginatedWarga.map(w => w.user_id);
            const newSelected = [...new Set([...selectedWarga, ...visibleIds])];
            setSelectedWarga(newSelected);
            setData('warga_ids', newSelected);
            setSelectAll(true);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.pembayaran-iuran.store'));
    };

    const totalSelectedWarga = selectedWarga.length;
    const totalNominal = data.nominal ? parseFloat(data.nominal) * totalSelectedWarga : 0;

    return (
        <AppLayout>
            <Head title="Buat Tagihan Pembayaran" />

            <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                        <Button
                            variant="ghost"
                            onClick={() => window.history.back()}
                            className="flex items-center space-x-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Kembali</span>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Buat Tagihan Pembayaran</h1>
                            <p className="text-gray-600">Buat tagihan iuran untuk warga yang dipilih</p>
                        </div>
                    </div>
                    <Button variant="outline" onClick={() => window.location.href = '/admin/jenis-iuran'}>
                        <Settings className="h-4 w-4 mr-2" />
                        Kelola Jenis Iuran
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Pilih Warga */}
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <Users className="h-5 w-5" />
                                            <span>Pilih Warga</span>
                                        </div>
                                        <Badge variant="secondary">
                                            {selectedWarga.length} dari {filteredWarga.length} dipilih
                                        </Badge>
                                    </CardTitle>
                                    <CardDescription>
                                        Pilih warga yang akan ditagih iuran
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {/* Search & Filter */}
                                        <div className="space-y-3">
                                            <div className="flex flex-col sm:flex-row gap-3">
                                                <div className="relative flex-1">
                                                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        placeholder="Cari nama, email, atau No KK..."
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                        className="pl-10"
                                                    />
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setShowFilters(!showFilters)}
                                                    className="flex items-center space-x-2"
                                                >
                                                    <Filter className="h-4 w-4" />
                                                    <span>Filter</span>
                                                    {showFilters ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                </Button>
                                            </div>

                                            {showFilters && (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <Label>Filter RT</Label>
                                                        <Select value={filterRT || "all"} onValueChange={(value) => setFilterRT(value === "all" ? "" : value)}>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Semua RT" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="all">Semua RT</SelectItem>
                                                                {uniqueRT.map(rt => (
                                                                    <SelectItem key={rt} value={rt!}>RT {rt}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div>
                                                        <Label>Filter RW</Label>
                                                        <Select value={filterRW || "all"} onValueChange={(value) => setFilterRW(value === "all" ? "" : value)}>
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Semua RW" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="all">Semua RW</SelectItem>
                                                                {uniqueRW.map(rw => (
                                                                    <SelectItem key={rw} value={rw!}>RW {rw}</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Checkbox
                                                    checked={selectAll}
                                                    onCheckedChange={handleSelectAll}
                                                />
                                                <Label>Pilih Semua Halaman Ini ({paginatedWarga.length})</Label>
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                Halaman {currentPage} dari {totalPages}
                                            </div>
                                        </div>

                                        {errors.warga_ids && (
                                            <p className="text-sm text-red-600">{errors.warga_ids}</p>
                                        )}

                                        <div className="max-h-96 overflow-y-auto border rounded-lg">
                                            <div className="divide-y">
                                                {paginatedWarga.map((w) => (
                                                    <div key={w.user_id} className="p-4 hover:bg-gray-50">
                                                        <div className="flex items-center space-x-3">
                                                            <Checkbox
                                                                checked={selectedWarga.includes(w.user_id)}
                                                                onCheckedChange={() => handleWargaToggle(w.user_id)}
                                                            />
                                                            <div className="flex-1">
                                                                <div className="flex items-center justify-between">
                                                                    <div>
                                                                        <p className="font-medium text-gray-900">{w.name}</p>
                                                                        <p className="text-sm text-gray-500">{w.email}</p>
                                                                        {w.no_kk && (
                                                                            <p className="text-xs text-gray-400">No KK: {w.no_kk}</p>
                                                                        )}
                                                                        {w.alamat && (
                                                                            <p className="text-xs text-gray-400">{w.alamat}</p>
                                                                        )}
                                                                    </div>
                                                                    {(w.rt || w.rw) && (
                                                                        <div className="text-right">
                                                                            <div className="flex space-x-1">
                                                                                {w.rt && <Badge variant="outline" className="text-xs">RT {w.rt}</Badge>}
                                                                                {w.rw && <Badge variant="outline" className="text-xs">RW {w.rw}</Badge>}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Pagination */}
                                        {totalPages > 1 && (
                                            <div className="flex justify-between items-center">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                                    disabled={currentPage === 1}
                                                >
                                                    Sebelumnya
                                                </Button>
                                                <span className="text-sm text-gray-500">
                                                    {startIndex + 1}-{Math.min(startIndex + itemsPerPage, filteredWarga.length)} dari {filteredWarga.length}
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                                    disabled={currentPage === totalPages}
                                                >
                                                    Selanjutnya
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Detail Tagihan */}
                        <div>
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center space-x-2">
                                        <DollarSign className="h-5 w-5" />
                                        <span>Detail Tagihan</span>
                                    </CardTitle>
                                    <CardDescription>
                                        Atur detail pembayaran iuran
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <Label htmlFor="jenis_iuran_id">Jenis Iuran *</Label>
                                        <Select
                                            value={data.jenis_iuran_id}
                                            onValueChange={(value) => {
                                                setData('jenis_iuran_id', value);
                                                const selected = jenisIuran.find(j => j.id.toString() === value);
                                                if (selected) {
                                                    setData('nominal', selected.nominal_per_kk.toString());
                                                }
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih jenis iuran" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {jenisIuran.map((jenis) => (
                                                    <SelectItem key={jenis.id} value={jenis.id.toString()}>
                                                        {jenis.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.jenis_iuran_id && (
                                            <p className="text-sm text-red-600">{errors.jenis_iuran_id}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="nominal">Nominal (Rp) *</Label>
                                        <Input
                                            id="nominal"
                                            type="number"
                                            min="1000"
                                            step="1000"
                                            value={data.nominal}
                                            onChange={(e) => setData('nominal', e.target.value)}
                                            placeholder="Contoh: 50000"
                                        />
                                        {errors.nominal && (
                                            <p className="text-sm text-red-600">{errors.nominal}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <Label htmlFor="bulan">Bulan *</Label>
                                            <Select
                                                value={data.bulan}
                                                onValueChange={(value) => setData('bulan', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih bulan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {months.map((month) => (
                                                        <SelectItem key={month.value} value={month.value.toString()}>
                                                            {month.label_id}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.bulan && (
                                                <p className="text-sm text-red-600">{errors.bulan}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="tahun">Tahun *</Label>
                                            <Select
                                                value={data.tahun}
                                                onValueChange={(value) => setData('tahun', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih tahun" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {years.map((year) => (
                                                        <SelectItem key={year.value} value={year.value.toString()}>
                                                            {year.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.tahun && (
                                                <p className="text-sm text-red-600">{errors.tahun}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="due_date">Batas Pembayaran</Label>
                                        <Input
                                            id="due_date"
                                            type="date"
                                            value={data.batas_pembayaran}
                                            onChange={(e) => setData('batas_pembayaran', e.target.value)}
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="catatan">Catatan</Label>
                                        <Textarea
                                            id="catatan"
                                            value={data.catatan}
                                            onChange={(e) => setData('catatan', e.target.value)}
                                            placeholder="Catatan tambahan untuk tagihan ini..."
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Ringkasan Tagihan */}
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Ringkasan Tagihan</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Warga yang akan ditagih:</span>
                                            <span className="font-medium">{totalSelectedWarga} warga</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Nominal per warga:</span>
                                            <span className="font-medium">
                                                Rp {data.nominal ? parseInt(data.nominal).toLocaleString('id-ID') : 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-lg font-bold border-t pt-2">
                                            <span>Total tagihan:</span>
                                            <span>Rp {totalNominal.toLocaleString('id-ID')}</span>
                                        </div>
                                    </div>

                                    <div className="flex space-x-3 mt-6">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => window.history.back()}
                                            className="flex-1"
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            type="submit"
                                            disabled={processing || selectedWarga.length === 0}
                                            className="flex-1"
                                        >
                                            <Plus className="h-4 w-4 mr-2" />
                                            {processing ? 'Membuat...' : 'Buat Tagihan'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
