import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { DataTable } from "@/components/ui/data-table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Home,
    Plus,
    Filter,
    Users,
    MapPin,
    CheckCircle,
    XCircle,
    Clock,
    Trash2,
} from "lucide-react"
import { useState } from "react"
import { debounce } from "lodash"
import { route } from "ziggy-js"
import type { BreadcrumbItem } from "@/types"
import type {
    KartuKeluarga,
    KartuKeluargaStats,
    KartuKeluargaFilters,
    RtRwOption
} from "@/types/kartu-keluarga"
import { kartuKeluargaColumns } from "./columns"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"

interface PaginationLink {
    url: string | null
    label: string
    active: boolean
}

interface PaginationMeta {
    current_page: number
    last_page: number
    per_page: number
    total: number
    from: number
    to: number
    prev_page_url: string | null
    next_page_url: string | null
}

interface Props {
    kartuKeluarga: {
        data: KartuKeluarga[]
        links: PaginationLink[]
        meta: PaginationMeta
    }
    stats: KartuKeluargaStats
    filters: KartuKeluargaFilters
    rtRwOptions: RtRwOption[]
    sortBy: string
    sortOrder: string
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Manajemen Kartu Keluarga", href: "" },
]

export default function KartuKeluargaIndex({
    kartuKeluarga,
    stats,
    filters,
    rtRwOptions,
    sortBy,
    sortOrder
}: Props) {
    // Helper function to parse values that might be arrays
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return Number(value[0]) || 0;
        }
        return Number(value) || 0;
    };

    // Remap data ke format DataTable yang konsisten
    const paginationMeta = React.useMemo(() => ({
        current_page: parseValue(kartuKeluarga?.meta?.current_page) || 1,
        total: parseValue(kartuKeluarga?.meta?.total) || 0,
        per_page: parseValue(kartuKeluarga?.meta?.per_page) || 10,
        last_page: parseValue(kartuKeluarga?.meta?.last_page) || 1,
        from: parseValue(kartuKeluarga?.meta?.from) || 0,
        to: parseValue(kartuKeluarga?.meta?.to) || 0,
        prev_page_url: kartuKeluarga?.meta?.prev_page_url || null,
        next_page_url: kartuKeluarga?.meta?.next_page_url || null
    }), [kartuKeluarga?.meta]);

    const [localFilters, setLocalFilters] = useState<KartuKeluargaFilters>(filters)
    const [searchValue, setSearchValue] = useState(filters.search || '')
    const [selectedRows, setSelectedRows] = React.useState<KartuKeluarga[]>([])
    const [isBulkActionDialogOpen, setIsBulkActionDialogOpen] = React.useState(false)
    const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = React.useState(false)

    // Debounced search function
    const debouncedSearch = React.useMemo(
        () => debounce((value: string) => {
            const newFilters = { ...localFilters }
            if (value) {
                newFilters.search = value
            } else {
                delete newFilters.search
            }
            setLocalFilters(newFilters)

            router.visit(route('admin.kartu-keluarga.index'), {
                data: { ...newFilters, sort_by: sortBy, sort_order: sortOrder },
                preserveState: true,
                preserveScroll: true,
            })
        }, 500),
        [localFilters, sortBy, sortOrder]
    )

    const handleSearch = (value: string) => {
        setSearchValue(value)
        debouncedSearch(value)
    }

    const handleFilterChange = (key: string) => (value: string) => {
        const newFilters = { ...localFilters }
        if (value === '' || value === 'all') {
            delete newFilters[key as keyof KartuKeluargaFilters]
        } else {
            newFilters[key as keyof KartuKeluargaFilters] = value
        }
        setLocalFilters(newFilters)

        router.visit(route('admin.kartu-keluarga.index'), {
            data: { ...newFilters, sort_by: sortBy, sort_order: sortOrder },
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handleSortChange = (newSortBy: string, newSortOrder: string) => {
        router.visit(route('admin.kartu-keluarga.index'), {
            data: { ...localFilters, sort_by: newSortBy, sort_order: newSortOrder },
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handlePageChange = (page: number) => {
        // Ensure page is a valid number and within bounds
        const validPage = Math.max(1, Math.min(Number(page) || 1, paginationMeta.last_page))

        router.visit(route('admin.kartu-keluarga.index'), {
            data: { ...localFilters, sort_by: sortBy, sort_order: sortOrder, page: validPage },
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handlePerPageChange = (perPage: number) => {
        router.visit(route('admin.kartu-keluarga.index'), {
            data: { ...localFilters, sort_by: sortBy, sort_order: sortOrder, per_page: perPage, page: 1 },
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handleBulkAction = (action: string) => {
        if (selectedRows.length === 0) {
            return
        }

        if (action === 'delete') {
            setIsBulkDeleteDialogOpen(true);
        } else {
            // For status changes, open bulk action dialog
            setIsBulkActionDialogOpen(true)
        }
    }

    const confirmBulkDelete = () => {
        const ids = selectedRows.map(row => row.id);
        router.post(route("admin.kartu-keluarga.bulk-delete"), { ids }, {
            onSuccess: () => {
                setSelectedRows([]);
                setIsBulkDeleteDialogOpen(false);
            },
            onError: (errors) => {
                console.error('Error deleting kartu keluarga:', errors);
            }
        });
    }

    // Calculate total members that will be deleted
    const getTotalMembersToDelete = () => {
        return selectedRows.reduce((total, kk) => total + (kk.jumlah_anggota || 0), 0);
    }

    const handleBulkStatusChange = (status: string) => {
        const ids = selectedRows.map(row => row.id)

        router.post(route("admin.kartu-keluarga.bulk-status"), { ids, status }, {
            onSuccess: () => {
                setSelectedRows([])
                setIsBulkActionDialogOpen(false)
            },
        })
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Kartu Keluarga" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Kartu Keluarga</h1>
                        <p className="text-muted-foreground">
                            Kelola data kartu keluarga dan anggota keluarga
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route("admin.kartu-keluarga.create")}>
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah KK
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total KK</CardTitle>
                            <Home className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">KK Aktif</CardTitle>
                            <Home className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">KK Pindah</CardTitle>
                            <MapPin className="h-4 w-4 text-orange-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">{stats.moved}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">KK Tidak Aktif</CardTitle>
                            <Home className="h-4 w-4 text-gray-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-600">{stats.inactive}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Anggota</CardTitle>
                            <Users className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats.total_anggota}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <Filter className="mr-2 h-5 w-5" />
                            Filter & Pencarian
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Status</label>
                                <Select
                                    value={localFilters.status || 'all'}
                                    onValueChange={handleFilterChange('status')}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="active">Aktif</SelectItem>
                                        <SelectItem value="moved">Pindah</SelectItem>
                                        <SelectItem value="inactive">Tidak Aktif</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">RT</label>
                                <Select
                                    value={localFilters.rt || 'all'}
                                    onValueChange={handleFilterChange('rt')}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua RT" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua RT</SelectItem>
                                        {rtRwOptions.map((option) => (
                                            <SelectItem key={option.rt} value={option.rt}>
                                                RT {option.rt}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">RW</label>
                                <Select
                                    value={localFilters.rw || 'all'}
                                    onValueChange={handleFilterChange('rw')}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua RW" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua RW</SelectItem>
                                        {localFilters.rt &&
                                            rtRwOptions
                                                .find(option => option.rt === localFilters.rt)
                                                ?.rw_list?.map((rw: string) => (
                                                    <SelectItem key={rw} value={rw}>
                                                        RW {rw}
                                                    </SelectItem>
                                                ))
                                        }
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Kelurahan</label>
                                <Input
                                    placeholder="Cari kelurahan..."
                                    value={localFilters.kelurahan || ''}
                                    onChange={(e) => handleFilterChange('kelurahan')(e.target.value)}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Data Kartu Keluarga</CardTitle>
                            {selectedRows.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsBulkActionDialogOpen(true)}
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Aksi ({selectedRows.length})
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={kartuKeluargaColumns}
                            data={kartuKeluarga.data}
                            onRowSelect={setSelectedRows}
                            searchPlaceholder="Cari No KK, alamat, kepala keluarga..."
                            searchValue={searchValue}
                            onSearchChange={handleSearch}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSortChange={handleSortChange}
                            pagination={paginationMeta}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                            isServerSide={true}
                        />
                    </CardContent>
                </Card>

                {/* Bulk Action Dialog */}
                <Dialog open={isBulkActionDialogOpen} onOpenChange={setIsBulkActionDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Aksi Massal ({selectedRows.length} KK dipilih)</DialogTitle>
                            <DialogDescription>
                                Pilih aksi yang ingin dilakukan pada kartu keluarga yang dipilih
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                onClick={() => handleBulkStatusChange('active')}
                                className="justify-start"
                            >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Aktifkan
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => handleBulkStatusChange('inactive')}
                                className="justify-start"
                            >
                                <XCircle className="w-4 h-4 mr-2" />
                                Non-aktifkan
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => handleBulkStatusChange('moved')}
                                className="justify-start"
                            >
                                <Clock className="w-4 h-4 mr-2" />
                                Pindah
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={() => {
                                    setIsBulkActionDialogOpen(false)
                                    handleBulkAction('delete')
                                }}
                                className="justify-start"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Hapus
                            </Button>
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setIsBulkActionDialogOpen(false)}
                            >
                                Batal
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Confirmation Modal for Bulk Delete */}
                <ConfirmationModal
                    open={isBulkDeleteDialogOpen}
                    onOpenChange={setIsBulkDeleteDialogOpen}
                    title="Hapus Kartu Keluarga"
                    description={`Apakah Anda yakin ingin menghapus ${selectedRows.length} kartu keluarga yang dipilih?

⚠️ PERHATIAN: Tindakan ini akan menghapus semua data anggota keluarga terkait dan tidak dapat dibatalkan.

📊 Total data yang akan dihapus:
• ${selectedRows.length} Kartu Keluarga
• ${getTotalMembersToDelete()} Anggota Keluarga

Semua data terkait seperti riwayat pembayaran iuran dan aktivitas lainnya juga akan dihapus secara permanen.`}
                    confirmText="Ya, Hapus Semua"
                    cancelText="Batal"
                    variant="destructive"
                    onConfirm={confirmBulkDelete}
                />
            </div>
        </AppLayout>
    )
}
