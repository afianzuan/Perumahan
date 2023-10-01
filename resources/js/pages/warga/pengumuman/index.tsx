import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Calendar,
    Clock,
    Megaphone,
    Search,
    Filter,
    ChevronRight,
    User,
    AlertCircle,
    MessageSquare
} from 'lucide-react';

interface Pengumuman {
    id: number;
    judul: string;
    konten: string;
    tipe_pengumuman: string;
    target_audience: string;
    is_published: boolean;
    publish_date: string;
    expire_date: string | null;
    foto_kegiatan?: string;
    send_telegram: boolean;
    telegram_sent_at?: string;
    created_at: string;
    updated_at: string;
    created_by: {
        id: number;
        name: string;
    };
}

interface Props extends PageProps {
    pengumuman: {
        data: Pengumuman[];
        links: {
            url: string | null;
            label: string;
            active: boolean;
        }[];
        meta: {
            current_page: number;
            total: number;
            per_page: number;
            from: number;
            to: number;
            last_page: number;
        };
    };
    filters: {
        search?: string;
        status?: string;
    };
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const getTipeIcon = (tipe: string) => {
    switch (tipe) {
        case 'informasi':
            return <MessageSquare className="h-4 w-4" />;
        case 'urgent':
            return <AlertCircle className="h-4 w-4" />;
        case 'kegiatan':
            return <Calendar className="h-4 w-4" />;
        case 'keuangan':
            return <Megaphone className="h-4 w-4" />;
        case 'umum':
            return <Megaphone className="h-4 w-4" />;
        case 'rapat':
            return <Megaphone className="h-4 w-4" />;
        case 'keamanan':
            return <AlertCircle className="h-4 w-4" />;
        default:
            return <AlertCircle className="h-4 w-4" />;
    }
};

const getTipeBadge = (tipe: string) => {
    switch (tipe) {
        case 'informasi':
            return <Badge variant="default" className="bg-purple-100 text-purple-800">Informasi</Badge>;
        case 'urgent':
            return <Badge variant="destructive">Urgent</Badge>;
        case 'kegiatan':
            return <Badge variant="default" className="bg-green-100 text-green-800">Kegiatan</Badge>;
        case 'keuangan':
            return <Badge variant="outline">Keuangan</Badge>;
        case 'umum':
            return <Badge variant="default">Umum</Badge>;
        case 'rapat':
            return <Badge variant="secondary">Rapat</Badge>;
        case 'keamanan':
            return <Badge variant="outline">Keamanan</Badge>;
        default:
            return <Badge variant="secondary">{tipe}</Badge>;
    }
};

const getTargetBadge = (target: string) => {
    switch (target) {
        case 'semua':
            return <Badge variant="outline" className="text-xs">Semua</Badge>;
        case 'kepala_keluarga':
            return <Badge variant="outline" className="text-xs">Kepala Keluarga</Badge>;
        case 'admin':
            return <Badge variant="outline" className="text-xs">Admin</Badge>;
        default:
            return <Badge variant="outline" className="text-xs">{target}</Badge>;
    }
};

export default function PengumumanIndex({ pengumuman, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');

    const handleSearch = () => {
        router.get('/warga/pengumuman', {
            search: search || undefined,
            status: status !== 'all' ? status : undefined,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleReset = () => {
        setSearch('');
        setStatus('all');
        router.get('/warga/pengumuman', {}, {
            preserveState: true,
            replace: true,
        });
    };

    const truncateText = (text: string, maxLength: number = 150) => {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    };

    const isExpired = (expireDate: string | null) => {
        if (!expireDate) return false;
        return new Date(expireDate) < new Date();
    };

    return (
        <AppSidebarLayout>
            <Head title="Pengumuman" />

            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold">Pengumuman</h1>
                    <p className="text-muted-foreground">
                        Lihat pengumuman dan informasi terbaru dari admin
                    </p>
                </div>

                {/* Search and Filter */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filter Pengumuman
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Cari pengumuman..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-10"
                                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                    />
                                </div>
                            </div>
                            <div className="w-full md:w-48">
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="active">Aktif</SelectItem>
                                        <SelectItem value="non_aktif">Non Aktif</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={handleSearch}>
                                    <Search className="h-4 w-4 mr-2" />
                                    Cari
                                </Button>
                                <Button variant="outline" onClick={handleReset}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pengumuman List */}
                <div className="space-y-4">
                    {(pengumuman?.data || []).length === 0 ? (
                        <Card>
                            <CardContent className="text-center py-12">
                                <Megaphone className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium mb-2">Belum ada pengumuman</h3>
                                <p className="text-muted-foreground">
                                    Pengumuman akan muncul di sini ketika ada informasi baru dari admin.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        (pengumuman?.data || []).map((item) => (
                            <Card key={item.id} className={`hover:shadow-md transition-shadow ${isExpired(item.expire_date) ? 'opacity-60' : ''
                                }`}>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            {getTipeIcon(item.tipe_pengumuman)}
                                            <div>
                                                <h3 className="font-semibold text-lg hover:text-blue-600">
                                                    <Link href={`/warga/pengumuman/${item.id}`}>
                                                        {item.judul}
                                                    </Link>
                                                </h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    {getTipeBadge(item.tipe_pengumuman)}
                                                    {getTargetBadge(item.target_audience)}
                                                    {isExpired(item.expire_date) && (
                                                        <Badge variant="destructive" className="text-xs">
                                                            Kedaluwarsa
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                    </div>

                                    <div
                                        className="text-muted-foreground mb-4"
                                        dangerouslySetInnerHTML={{
                                            __html: truncateText(item.konten.replace(/<[^>]*>/g, ''))
                                        }}
                                    />

                                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1">
                                                <User className="h-4 w-4" />
                                                <span>{item.created_by.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4" />
                                                <span>{formatDate(item.publish_date || item.created_at)}</span>
                                            </div>
                                        </div>

                                        {item.expire_date && (
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-4 w-4" />
                                                <span className={isExpired(item.expire_date) ? 'text-red-600' : ''}>
                                                    Berakhir: {formatDate(item.expire_date)}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {item.foto_kegiatan && (
                                        <div className="mt-4">
                                            <img
                                                src={`/storage/${item.foto_kegiatan}`}
                                                alt={item.judul}
                                                className="w-full h-48 object-cover rounded-lg"
                                            />
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>

                {/* Pagination */}
                {(pengumuman?.meta?.last_page || 0) > 1 && (
                    <div className="flex items-center justify-center space-x-2">
                        {pengumuman?.links?.map((link, index) => (
                            <Button
                                key={index}
                                variant={link.active ? "default" : "outline"}
                                size="sm"
                                onClick={() => link.url && router.visit(link.url)}
                                disabled={!link.url}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppSidebarLayout>
    );
}
