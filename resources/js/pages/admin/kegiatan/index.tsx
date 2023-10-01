import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Eye, Edit, Trash2, Calendar, Users, Activity, MapPin, Clock, Plus, EyeOff } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Kegiatan, KegiatanStats } from "@/types/kegiatan"
import { PaginatedData, KegiatanFilters } from "@/types/admin"

interface Props {
    kegiatan: PaginatedData<Kegiatan>
    stats: KegiatanStats
    filters: KegiatanFilters
}

export default function Index({ kegiatan, stats, filters }: Props) {
    const [isDeleting, setIsDeleting] = React.useState(false)

    // Helper function to parse values that might be arrays
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return Number(value[0]) || 0;
        }
        return Number(value) || 0;
    };

    // Remap Laravel pagination ke format DataTable
    const paginationMeta = React.useMemo(() => ({
        current_page: parseValue(kegiatan?.meta?.current_page) || 1,
        total: parseValue(kegiatan?.meta?.total) || 0,
        per_page: parseValue(kegiatan?.meta?.per_page) || 10,
        last_page: parseValue(kegiatan?.meta?.last_page) || 1,
        from: parseValue(kegiatan?.meta?.from) || 0,
        to: parseValue(kegiatan?.meta?.to) || 0,
        prev_page_url: kegiatan?.meta?.prev_page_url || null,
        next_page_url: kegiatan?.meta?.next_page_url || null
    }), [kegiatan])

    const handleSearch = (value: string) => {
        router.get(route('admin.kegiatan.index'), {
            ...filters,
            search: value,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handlePageChange = (page: number) => {
        router.get(route('admin.kegiatan.index'), {
            ...filters,
            page,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handleSortChange = (column: string, direction: string) => {
        router.get(route('admin.kegiatan.index'), {
            ...filters,
            sort_by: column,
            sort_order: direction,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const getStatusBadgeColor = (status: string) => {
        const colors: Record<string, string> = {
            terjadwal: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
            berlangsung: 'bg-green-100 text-green-800 hover:bg-green-200',
            selesai: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
            dibatalkan: 'bg-red-100 text-red-800 hover:bg-red-200',
        };
        return colors[status] || 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    };

    const handleDelete = async (id: number) => {
        if (isDeleting) return

        setIsDeleting(true)
        try {
            router.delete(`/admin/kegiatan/${id}`, {
                onSuccess: () => {
                    toast.success('Kegiatan berhasil dihapus')
                },
                onError: () => {
                    toast.error('Gagal menghapus kegiatan')
                },
                onFinish: () => {
                    setIsDeleting(false)
                }
            })
        } catch {
            toast.error('Terjadi kesalahan')
            setIsDeleting(false)
        }
    }

    const togglePublish = (id: number) => {
        router.patch(`/admin/kegiatan/${id}/toggle-publish`, {}, {
            onSuccess: () => {
                toast.success('Status publikasi berhasil diubah')
            },
            onError: () => {
                toast.error('Gagal mengubah status publikasi')
            }
        })
    }

    const columns: ColumnDef<Kegiatan>[] = [
        {
            accessorKey: "judul",
            header: "Kegiatan",
            cell: ({ row }) => {
                const kegiatan = row.original
                return (
                    <div className="min-w-0">
                        <div className="font-medium truncate">{kegiatan.judul}</div>
                        <div className="text-sm text-muted-foreground line-clamp-2 mt-1">
                            {kegiatan.deskripsi}
                        </div>
                        {kegiatan.lokasi && (
                            <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                <MapPin className="h-3 w-3" />
                                <span className="truncate">{kegiatan.lokasi}</span>
                            </div>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "kategori",
            header: "Kategori",
            cell: ({ row }) => (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                    {row.original.kategori_label}
                </Badge>
            ),
        },
        {
            accessorKey: "tanggal_kegiatan",
            header: "Tanggal",
            cell: ({ row }) => {
                const kegiatan = row.original
                return (
                    <div className="text-sm">
                        <div className="font-medium">{kegiatan.tanggal_formatted}</div>
                        {(kegiatan.waktu_mulai || kegiatan.waktu_selesai) && (
                            <div className="text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {kegiatan.waktu_mulai} - {kegiatan.waktu_selesai}
                            </div>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => (
                <Badge className={getStatusBadgeColor(row.original.status)}>
                    {row.original.status_label}
                </Badge>
            ),
        },
        {
            accessorKey: "is_published",
            header: "Published",
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePublish(row.original.id)}
                    className="h-8 w-8 p-0"
                >
                    {row.original.is_published ? (
                        <Eye className="h-4 w-4 text-green-600" />
                    ) : (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                    )}
                </Button>
            ),
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => {
                const kegiatan = row.original

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Buka menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/kegiatan/${kegiatan.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/kegiatan/${kegiatan.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => togglePublish(kegiatan.id)}
                            >
                                <Activity className="mr-2 h-4 w-4" />
                                {kegiatan.is_published ? 'Sembunyikan' : 'Publikasikan'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem
                                        className="text-red-600 focus:text-red-600"
                                        onSelect={(e) => e.preventDefault()}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Hapus
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Hapus Kegiatan</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus kegiatan "{kegiatan.judul}"?
                                            Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(kegiatan.id)}
                                            className="bg-red-600 hover:bg-red-700"
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? 'Menghapus...' : 'Hapus'}
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            },
        },
    ]

    return (
        <AppLayout>
            <Head title="Kelola Kegiatan" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Kelola Kegiatan</h1>
                        <p className="text-muted-foreground">
                            Kelola semua kegiatan perumahan
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/kegiatan/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah Kegiatan
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Kegiatan</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.total || 0}</div>
                            <p className="text-xs text-muted-foreground">Semua kegiatan</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Terjadwal</CardTitle>
                            <Calendar className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats?.terjadwal || 0}</div>
                            <p className="text-xs text-muted-foreground">Kegiatan terjadwal</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Berlangsung</CardTitle>
                            <Clock className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats?.berlangsung || 0}</div>
                            <p className="text-xs text-muted-foreground">Sedang berlangsung</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                            <Users className="h-4 w-4 text-gray-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-600">{stats?.selesai || 0}</div>
                            <p className="text-xs text-muted-foreground">Kegiatan selesai</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Kegiatan</CardTitle>
                        <CardDescription>
                            Kelola semua kegiatan perumahan
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={kegiatan?.data || []}
                            searchValue={filters.search || ""}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari kegiatan..."
                            pagination={paginationMeta}
                            sortBy={filters.sort_by || "tanggal_kegiatan"}
                            sortOrder={filters.sort_order || "desc"}
                            onSortChange={handleSortChange}
                            onPageChange={handlePageChange}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
