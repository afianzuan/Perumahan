import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Pengaduan } from '@/types/pengaduan';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Plus,
    Search,
    Eye,
    Download,
    Calendar,
    AlertCircle,
    CheckCircle,
    Clock,
    XCircle,
    FileText
} from 'lucide-react';
import { useState } from 'react';

interface Props extends PageProps {
    pengaduanList: {
        data: Pengaduan[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
        meta: {
            current_page: number;
            total: number;
            per_page: number;
        };
    };
}

export default function PengaduanIndex({ pengaduanList }: Props) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const getStatusBadge = (status: string) => {
        const variants = {
            pending: { variant: 'secondary' as const, icon: Clock, text: 'Pending' },
            diproses: { variant: 'default' as const, icon: AlertCircle, text: 'Diproses' },
            selesai: { variant: 'default' as const, icon: CheckCircle, text: 'Selesai' },
            dibatalkan: { variant: 'outline' as const, icon: XCircle, text: 'Dibatalkan' },
            ditolak: { variant: 'destructive' as const, icon: XCircle, text: 'Ditolak' },
        } as const;

        const config = variants[status as keyof typeof variants] || variants.pending;
        const Icon = config.icon;

        return (
            <Badge variant={config.variant} className="flex items-center gap-1">
                <Icon className="h-3 w-3" />
                {config.text}
            </Badge>
        );
    };

    const getPrioritasBadge = (prioritas: string) => {
        const variants = {
            rendah: 'outline',
            sedang: 'secondary',
            tinggi: 'default',
            darurat: 'destructive',
        } as const;

        return (
            <Badge variant={variants[prioritas as keyof typeof variants] || 'secondary'}>
                {prioritas.charAt(0).toUpperCase() + prioritas.slice(1)}
            </Badge>
        );
    };

    const filteredPengaduan = pengaduanList.data.filter(pengaduan => {
        const matchesSearch = search === '' ||
            pengaduan.judul?.toLowerCase().includes(search.toLowerCase()) ||
            pengaduan.kode_pengaduan?.toLowerCase().includes(search.toLowerCase());

        const matchesStatus = statusFilter === '' || statusFilter === 'all' || pengaduan.status_penyelesaian === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <AppLayout>
            <Head title="Pengaduan Saya" />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Pengaduan Saya</h1>
                        <p className="text-muted-foreground">
                            Kelola dan pantau status pengaduan Anda
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route('warga.pengaduan.create')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Buat Pengaduan
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pengaduan</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{pengaduanList.data.length}</div>
                            <p className="text-xs text-muted-foreground">
                                Semua pengaduan yang pernah dibuat
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu Proses</CardTitle>
                            <Clock className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {pengaduanList.data.filter(p => p.status_penyelesaian === 'diajukan').length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Belum diproses
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Sedang Diproses</CardTitle>
                            <AlertCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {pengaduanList.data.filter(p => ['diproses', 'dalam_tindak_lanjut'].includes(p.status_penyelesaian)).length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Dalam penanganan
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                            <CheckCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {pengaduanList.data.filter(p => p.status_penyelesaian === 'selesai').length}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Telah diselesaikan
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <div className="flex gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Cari berdasarkan judul atau kode pengaduan..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua Status</SelectItem>
                            <SelectItem value="diajukan">Diajukan</SelectItem>
                            <SelectItem value="diproses">Diproses</SelectItem>
                            <SelectItem value="dalam_tindak_lanjut">Dalam Tindak Lanjut</SelectItem>
                            <SelectItem value="selesai">Selesai</SelectItem>
                            <SelectItem value="dibatalkan">Dibatalkan</SelectItem>
                            <SelectItem value="ditolak">Ditolak</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Pengaduan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filteredPengaduan.length === 0 ? (
                            <div className="text-center py-8">
                                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-semibold">Belum ada pengaduan</h3>
                                <p className="text-muted-foreground mb-4">
                                    Mulai buat pengaduan pertama Anda
                                </p>
                                <Button asChild>
                                    <Link href={route('warga.pengaduan.create')}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Buat Pengaduan
                                    </Link>
                                </Button>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Kode</TableHead>
                                        <TableHead>Judul</TableHead>
                                        <TableHead>Kategori</TableHead>
                                        <TableHead>Prioritas</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Tanggal</TableHead>
                                        <TableHead>Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredPengaduan.map((pengaduan) => (
                                        <TableRow key={pengaduan.id}>
                                            <TableCell className="font-medium">
                                                {pengaduan.kode_pengaduan}
                                            </TableCell>
                                            <TableCell>
                                                <div className="max-w-xs">
                                                    <p className="font-medium truncate">
                                                        {pengaduan.judul}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground truncate">
                                                        {pengaduan.deskripsi}
                                                    </p>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">
                                                    {pengaduan.kategori_surat?.nama_kategori?.replace('Pengaduan Lingkungan - ', '')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {getPrioritasBadge(pengaduan.prioritas)}
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(pengaduan.status_penyelesaian)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                    <Calendar className="h-4 w-4" />
                                                    {new Date(pengaduan.tgl_pengaduan).toLocaleDateString('id-ID')}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        asChild
                                                    >
                                                        <Link href={route('warga.pengaduan.show', pengaduan.id)}>
                                                            <Eye className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                    {pengaduan.file_surat_pdf && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <Link href={route('warga.pengaduan.download-pdf', pengaduan.id)}>
                                                                <Download className="h-4 w-4" />
                                                            </Link>
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
