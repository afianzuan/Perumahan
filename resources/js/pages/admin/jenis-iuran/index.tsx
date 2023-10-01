import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { JenisIuran, JenisIuranStats, JenisIuranFilters } from '@/types/jenis-iuran';
import { LaravelPaginatedData } from '@/types/admin';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Search,
    Filter,
    Plus,
    Eye,
    Edit,
    Trash2,
    Receipt,
    TrendingUp,
    TrendingDown,
    MoreHorizontal,
    Check,
    ChevronsUpDown
} from 'lucide-react';

interface Props extends PageProps {
    jenisIuran?: LaravelPaginatedData<JenisIuran>;
    stats: JenisIuranStats;
    filters: JenisIuranFilters;
    sortBy: string;
    sortOrder: string;
}

export default function JenisIuranIndex({
    jenisIuran = {
        data: [],
        current_page: 1,
        total: 0,
        per_page: 10,
        last_page: 1,
        from: null,
        to: null,
        first_page_url: '',
        last_page_url: '',
        next_page_url: null,
        prev_page_url: null,
        path: '',
        links: []
    },
    stats,
    filters,
    sortBy,
    sortOrder
}: Props) {
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');
    const [periodeFilter, setPeriodeFilter] = useState(filters.periode || 'all');
    const [openStatus, setOpenStatus] = useState(false);
    const [openPeriode, setOpenPeriode] = useState(false);

    const handleSearch = (value: string) => {
        router.get(route('admin.jenis-iuran.index'), {
            search: value,
            status: statusFilter === 'all' ? '' : statusFilter,
            periode: periodeFilter === 'all' ? '' : periodeFilter,
            sort_by: sortBy,
            sort_order: sortOrder,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setStatusFilter('all');
        setPeriodeFilter('all');
        router.get(route('admin.jenis-iuran.index'));
    };

    const getStatusBadge = (isActive: boolean) => {
        return (
            <Badge variant={isActive ? 'default' : 'secondary'}>
                {isActive ? 'Aktif' : 'Tidak Aktif'}
            </Badge>
        );
    };

    const getPeriodeBadge = (periode: string) => {
        const variants = {
            bulanan: 'default',
            tahunan: 'outline',
            sekali: 'secondary',
        } as const;

        return (
            <Badge variant={variants[periode as keyof typeof variants] || 'secondary'}>
                {periode.charAt(0).toUpperCase() + periode.slice(1)}
            </Badge>
        );
    };

    const handleDelete = (id: number) => {
        if (confirm('Apakah Anda yakin ingin menghapus jenis iuran ini?')) {
            router.delete(route('admin.jenis-iuran.destroy', id), {
                onSuccess: () => {
                    router.reload()
                }
            })
        }
    }

    // Pagination metadata untuk DataTable
    const paginationMeta = {
        current_page: jenisIuran?.current_page || 1,
        total: jenisIuran?.total || 0,
        per_page: jenisIuran?.per_page || 10,
        last_page: jenisIuran?.last_page || 1,
        from: jenisIuran?.from || null,
        to: jenisIuran?.to || null,
        first_page_url: jenisIuran?.first_page_url || '',
        last_page_url: jenisIuran?.last_page_url || '',
        next_page_url: jenisIuran?.next_page_url || null,
        prev_page_url: jenisIuran?.prev_page_url || null,
        path: jenisIuran?.path || '',
        links: jenisIuran?.links || []
    }

    // Definisi columns untuk DataTable
    const columns: ColumnDef<JenisIuran>[] = [
        {
            accessorKey: "nama_iuran",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="h-auto p-0 hover:bg-transparent"
                >
                    Nama Iuran
                    {column.getIsSorted() === "asc" ? (
                        <TrendingUp className="ml-2 h-4 w-4" />
                    ) : column.getIsSorted() === "desc" ? (
                        <TrendingDown className="ml-2 h-4 w-4" />
                    ) : null}
                </Button>
            ),
            cell: ({ row }) => (
                <div className="font-medium">
                    {row.getValue("nama_iuran")}
                </div>
            ),
        },
        {
            accessorKey: "deskripsi",
            header: "Deskripsi",
            cell: ({ row }) => (
                <p className="text-sm text-muted-foreground truncate max-w-xs">
                    {row.getValue("deskripsi") || '-'}
                </p>
            ),
        },
        {
            accessorKey: "nominal_per_kk",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="h-auto p-0 hover:bg-transparent"
                >
                    Nominal per KK
                    {column.getIsSorted() === "asc" ? (
                        <TrendingUp className="ml-2 h-4 w-4" />
                    ) : column.getIsSorted() === "desc" ? (
                        <TrendingDown className="ml-2 h-4 w-4" />
                    ) : null}
                </Button>
            ),
            cell: ({ row }) => {
                const amount = row.getValue("nominal_per_kk") as number;
                return (
                    <div className="flex items-center gap-1">
                        <span className="font-medium text-green-700">
                            {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: 'IDR',
                                minimumFractionDigits: 0,
                            }).format(amount)}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: "periode",
            header: "Periode",
            cell: ({ row }) => getPeriodeBadge(row.getValue("periode")),
        },
        {
            accessorKey: "is_active",
            header: "Status",
            cell: ({ row }) => getStatusBadge(row.getValue("is_active")),
        },
        {
            accessorKey: "created_at",
            header: "Dibuat",
            cell: ({ row }) => {
                const date = new Date(row.getValue("created_at"));
                return date.toLocaleDateString('id-ID');
            },
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => {
                const item = row.original;
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={route('admin.jenis-iuran.show', item.id)}>
                                    <Eye className="h-4 w-4 mr-2" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={route('admin.jenis-iuran.edit', item.id)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleDelete(item.id)}
                                className="text-red-600"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Hapus
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
        },
    ];

    return (
        <AppLayout>
            <Head title="Manajemen Jenis Iuran" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Jenis Iuran</h1>
                        <p className="text-muted-foreground">
                            Kelola jenis iuran dan tarif pembayaran warga
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route('admin.jenis-iuran.create')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Tambah Jenis Iuran
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Jenis Iuran</CardTitle>
                            <Receipt className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Aktif</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.active}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tidak Aktif</CardTitle>
                            <TrendingDown className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.inactive}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-5 w-5" />
                            Filter Jenis Iuran
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-3">
                            <Popover open={openStatus} onOpenChange={setOpenStatus}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={openStatus}
                                        className="w-full justify-between"
                                    >
                                        {statusFilter === 'all' ? 'Semua Status' :
                                            statusFilter === 'active' ? 'Aktif' :
                                                statusFilter === 'inactive' ? 'Tidak Aktif' : 'Status'}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0">
                                    <Command>
                                        <CommandInput placeholder="Cari status..." />
                                        <CommandList>
                                            <CommandEmpty>Status tidak ditemukan.</CommandEmpty>
                                            <CommandGroup>
                                                <CommandItem
                                                    value="all"
                                                    onSelect={() => {
                                                        setStatusFilter('all');
                                                        setOpenStatus(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${statusFilter === 'all' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Semua Status
                                                </CommandItem>
                                                <CommandItem
                                                    value="active"
                                                    onSelect={() => {
                                                        setStatusFilter('active');
                                                        setOpenStatus(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${statusFilter === 'active' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Aktif
                                                </CommandItem>
                                                <CommandItem
                                                    value="inactive"
                                                    onSelect={() => {
                                                        setStatusFilter('inactive');
                                                        setOpenStatus(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${statusFilter === 'inactive' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Tidak Aktif
                                                </CommandItem>
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            <Popover open={openPeriode} onOpenChange={setOpenPeriode}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={openPeriode}
                                        className="w-full justify-between"
                                    >
                                        {periodeFilter === 'all' ? 'Semua Periode' :
                                            periodeFilter === 'bulanan' ? 'Bulanan' :
                                                periodeFilter === 'tahunan' ? 'Tahunan' :
                                                    periodeFilter === 'sekali' ? 'Sekali Bayar' : 'Periode'}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-full p-0">
                                    <Command>
                                        <CommandInput placeholder="Cari periode..." />
                                        <CommandList>
                                            <CommandEmpty>Periode tidak ditemukan.</CommandEmpty>
                                            <CommandGroup>
                                                <CommandItem
                                                    value="all"
                                                    onSelect={() => {
                                                        setPeriodeFilter('all');
                                                        setOpenPeriode(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${periodeFilter === 'all' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Semua Periode
                                                </CommandItem>
                                                <CommandItem
                                                    value="bulanan"
                                                    onSelect={() => {
                                                        setPeriodeFilter('bulanan');
                                                        setOpenPeriode(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${periodeFilter === 'bulanan' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Bulanan
                                                </CommandItem>
                                                <CommandItem
                                                    value="tahunan"
                                                    onSelect={() => {
                                                        setPeriodeFilter('tahunan');
                                                        setOpenPeriode(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${periodeFilter === 'tahunan' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Tahunan
                                                </CommandItem>
                                                <CommandItem
                                                    value="sekali"
                                                    onSelect={() => {
                                                        setPeriodeFilter('sekali');
                                                        setOpenPeriode(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={`mr-2 h-4 w-4 ${periodeFilter === 'sekali' ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    Sekali Bayar
                                                </CommandItem>
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                            <div className="flex gap-2">
                                <Button onClick={() => handleSearch(filters.search || '')} className="flex-1">
                                    <Search className="h-4 w-4 mr-2" />
                                    Cari
                                </Button>
                                <Button variant="outline" onClick={clearFilters}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Jenis Iuran</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={jenisIuran.data}
                            searchValue={filters.search || ''}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari jenis iuran..."
                            pagination={paginationMeta}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
