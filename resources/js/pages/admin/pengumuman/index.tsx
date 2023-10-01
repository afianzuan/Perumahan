import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { DataTableToolbar, commonFilters } from "@/components/ui/data-table-toolbar"
import { ColumnDef, Table, Row } from "@tanstack/react-table"
import { MoreHorizontal, Eye, Edit, Trash2, Bell, Users, Calendar, MessageCircle, Download, Send } from "lucide-react"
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
import type { Pengumuman, PengumumanStats } from "@/types/pengumuman"
import type { PaginatedData } from "@/types/admin"
import { ExportDialog } from "@/components/ui/export-dialog"

interface PengumumanFilters {
    search?: string;
    tipe_pengumuman?: string;
    target_audience?: string;
    is_published?: string;
    status?: string;
}

interface Props {
    pengumuman?: PaginatedData<Pengumuman>
    stats?: PengumumanStats
    filters?: PengumumanFilters
    sortBy?: string
    sortOrder?: string
}

export default function PengumumanIndex({
    pengumuman = {
        data: [],
        meta: {
            current_page: 1,
            total: 0,
            per_page: 10,
            last_page: 1,
            from: 0,
            to: 0,
            prev_page_url: null,
            next_page_url: null
        },
        links: []
    },
    stats = {
        total: 0,
        aktif: 0,
        draft: 0,
        terjadwal: 0,
        kadaluarsa: 0,
    },
    filters = {},
    sortBy = 'created_at',
    sortOrder = 'desc'
}: Props) {
    // Helper function to parse values that might be arrays
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return Number(value[0]) || 0;
        }
        return Number(value) || 0;
    };

    // Remap PaginatedData ke format DataTable yang konsisten
    const paginationMeta = React.useMemo(() => ({
        current_page: parseValue(pengumuman?.meta?.current_page) || 1,
        total: parseValue(pengumuman?.meta?.total) || 0,
        per_page: parseValue(pengumuman?.meta?.per_page) || 10,
        last_page: parseValue(pengumuman?.meta?.last_page) || 1,
        from: parseValue(pengumuman?.meta?.from) || 0,
        to: parseValue(pengumuman?.meta?.to) || 0,
        first_page_url: '',
        last_page_url: '',
        next_page_url: pengumuman?.meta?.next_page_url || null,
        prev_page_url: pengumuman?.meta?.prev_page_url || null,
        path: '',
        links: pengumuman?.links || []
    }), [pengumuman]);

    const [selectedRows, setSelectedRows] = React.useState<Pengumuman[]>([])

    const getTipeBadge = (tipe: string) => {
        const variants = {
            informasi: "default",
            urgent: "destructive",
            kegiatan: "secondary",
            keuangan: "outline",
            umum: "default",
            rapat: "secondary",
            keamanan: "outline",
        } as const

        const labels = {
            informasi: "Informasi",
            urgent: "Urgent",
            kegiatan: "Kegiatan",
            keuangan: "Keuangan",
            umum: "Umum",
            rapat: "Rapat",
            keamanan: "Keamanan",
        }

        return (
            <Badge variant={variants[tipe as keyof typeof variants] || "outline"}>
                {labels[tipe as keyof typeof labels] || tipe}
            </Badge>
        )
    }

    const getStatusBadge = (pengumuman: Pengumuman) => {
        if (!pengumuman.is_published) {
            return <Badge variant="secondary">Draft</Badge>
        }

        const now = new Date()
        const publishDate = pengumuman.publish_date ? new Date(pengumuman.publish_date) : null
        const expireDate = pengumuman.expire_date ? new Date(pengumuman.expire_date) : null

        if (publishDate && publishDate > now) {
            return <Badge variant="outline">Terjadwal</Badge>
        }

        if (expireDate && expireDate < now) {
            return <Badge variant="destructive">Kadaluarsa</Badge>
        }

        return <Badge variant="default">Aktif</Badge>
    }

    const getTargetAudienceBadge = (target: string) => {
        const variants = {
            semua: "default",
            kepala_keluarga: "secondary",
            admin: "outline",
        } as const

        const labels = {
            semua: "Semua",
            kepala_keluarga: "Kepala Keluarga",
            admin: "Admin",
        }

        return (
            <Badge variant={variants[target as keyof typeof variants] || "outline"}>
                {labels[target as keyof typeof labels] || target}
            </Badge>
        )
    }

    const handleDelete = (id: number) => {
        router.delete(route("admin.pengumuman.destroy", id), {
            onSuccess: () => {
                toast.success("Pengumuman berhasil dihapus")
            },
            onError: () => {
                toast.error("Gagal menghapus pengumuman")
            },
        })
    }

    const handleResendTelegram = (id: number) => {
        router.post(route("admin.pengumuman.send-telegram", id), {}, {
            onSuccess: () => {
                toast.success("Pengumuman berhasil dikirim ke Telegram!")
            },
            onError: () => {
                toast.error("Gagal mengirim pengumuman ke Telegram")
            },
        })
    }

    const handleSearch = (value: string) => {
        router.get(route('admin.pengumuman.index'), { ...filters, search: value }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleFilterChange = (key: string) => (value: string) => {
        router.get(route('admin.pengumuman.index'), { ...filters, [key]: value || undefined }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleSortChange = (sortBy: string, sortOrder: string) => {
        router.get(route('admin.pengumuman.index'), { ...filters, sort_by: sortBy, sort_order: sortOrder }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePageChange = (page: number) => {
        router.get(route('admin.pengumuman.index'), { ...filters, page }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePerPageChange = (perPage: number) => {
        router.get(route('admin.pengumuman.index'), { ...filters, per_page: perPage, page: 1 }, {
            preserveState: true,
            replace: true,
        })
    }

    const columns: ColumnDef<Pengumuman>[] = [
        {
            id: "select",
            header: ({ table }: { table: Table<Pengumuman> }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }: { row: Row<Pengumuman> }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "judul",
            header: "Judul",
            cell: ({ row }: { row: Row<Pengumuman> }) => (
                <div className="max-w-[250px]">
                    <div className="font-medium truncate">{row.getValue("judul")}</div>
                    <div className="text-sm text-muted-foreground">
                        Oleh: {row.original.user?.name || "Unknown"}
                    </div>
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "tipe_pengumuman",
            header: "Tipe",
            cell: ({ row }: { row: Row<Pengumuman> }) =>
                getTipeBadge(row.getValue("tipe_pengumuman")),
            enableSorting: true,
        },
        {
            accessorKey: "target_audience",
            header: "Target",
            cell: ({ row }: { row: Row<Pengumuman> }) =>
                getTargetAudienceBadge(row.getValue("target_audience")),
            enableSorting: true,
        },
        {
            accessorKey: "publish_date",
            header: "Tanggal Publikasi",
            cell: ({ row }: { row: Row<Pengumuman> }) => {
                const publishDate = row.getValue("publish_date") as string
                return (
                    <div className="text-sm min-w-[100px]">
                        {publishDate ? new Date(publishDate).toLocaleDateString('id-ID') : '-'}
                    </div>
                )
            },
            enableSorting: true,
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }: { row: Row<Pengumuman> }) => getStatusBadge(row.original),
            enableSorting: false,
        },
        {
            accessorKey: "send_telegram",
            header: "Telegram",
            cell: ({ row }: { row: Row<Pengumuman> }) => {
                const sendTelegram = row.getValue("send_telegram") as boolean
                const telegramSentAt = row.original.telegram_sent_at

                if (sendTelegram && telegramSentAt) {
                    return <Badge variant="default">Terkirim</Badge>
                } else if (sendTelegram && !telegramSentAt) {
                    return <Badge variant="secondary">Pending</Badge>
                } else {
                    return <Badge variant="outline">Tidak</Badge>
                }
            },
            enableSorting: false,
        },
        {
            accessorKey: "created_at",
            header: "Dibuat",
            cell: ({ row }: { row: Row<Pengumuman> }) => (
                <div className="text-sm min-w-[100px]">
                    {new Date(row.getValue("created_at")).toLocaleDateString('id-ID')}
                </div>
            ),
            enableSorting: true,
        },
        {
            id: "actions",
            enableHiding: false,
            enableSorting: false,
            header: "Aksi",
            cell: ({ row }: { row: Row<Pengumuman> }) => {
                const pengumuman = row.original

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuItem asChild>
                                <Link href={route("admin.pengumuman.show", pengumuman.id)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={route("admin.pengumuman.edit", pengumuman.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            {pengumuman.is_published && (
                                <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => handleResendTelegram(pengumuman.id)}>
                                        <Send className="mr-2 h-4 w-4" />
                                        {pengumuman.telegram_sent_at ? 'Kirim Ulang ke Telegram' : 'Kirim ke Telegram'}
                                    </DropdownMenuItem>
                                </>
                            )}
                            <DropdownMenuSeparator />
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Hapus
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus pengumuman ini?
                                            Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(pengumuman.id)}>
                                            Hapus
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

    const toolbarActions = [
        {
            key: "create",
            label: "Tambah Pengumuman",
            variant: "default" as const,
            onClick: () => router.visit(route('admin.pengumuman.create')),
        },
    ]

    const toolbarFilters = [
        commonFilters.select(
            "Tipe",
            [
                { value: "informasi", label: "Informasi" },
                { value: "urgent", label: "Urgent" },
                { value: "kegiatan", label: "Kegiatan" },
                { value: "keuangan", label: "Keuangan" },
                { value: "umum", label: "Umum" },
                { value: "rapat", label: "Rapat" },
                { value: "keamanan", label: "Keamanan" },
            ],
            filters?.tipe_pengumuman,
            handleFilterChange("tipe_pengumuman")
        ),
        commonFilters.select(
            "Target",
            [
                { value: "semua", label: "Semua" },
                { value: "kepala_keluarga", label: "Kepala Keluarga" },
                { value: "admin", label: "Admin" },
            ],
            filters?.target_audience,
            handleFilterChange("target_audience")
        ),
        commonFilters.select(
            "Status",
            [
                { value: "active", label: "Aktif" },
                { value: "draft", label: "Draft" },
                { value: "terjadwal", label: "Terjadwal" },
                { value: "kadaluarsa", label: "Kadaluarsa" },
            ],
            filters?.status,
            handleFilterChange("status")
        ),
    ]

    return (
        <AppLayout>
            <Head title="Pengumuman" />

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Pengumuman</h1>
                    <p className="text-muted-foreground">
                        Kelola pengumuman untuk warga perumahan
                    </p>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Pengumuman</CardTitle>
                        <Bell className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                        <p className="text-xs text-muted-foreground">
                            Total pengumuman
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Aktif</CardTitle>
                        <Users className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{stats.aktif}</div>
                        <p className="text-xs text-muted-foreground">
                            {stats.total > 0 ? ((stats.aktif / stats.total) * 100).toFixed(1) : 0}% dari total
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Terjadwal</CardTitle>
                        <Calendar className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{stats.terjadwal}</div>
                        <p className="text-xs text-muted-foreground">
                            Akan dipublikasi
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Draft</CardTitle>
                        <MessageCircle className="h-4 w-4 text-yellow-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">{stats.draft}</div>
                        <p className="text-xs text-muted-foreground">
                            Belum dipublikasi
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Data Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Data Pengumuman</CardTitle>
                    <CardDescription>
                        Daftar semua pengumuman yang telah dibuat
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* Toolbar and Custom Actions */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex-1 w-full sm:w-auto">
                                <DataTableToolbar
                                    filters={toolbarFilters}
                                    actions={toolbarActions}
                                    className="py-2"
                                />
                            </div>

                            {/* Export Action */}
                            <div className="flex items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                                <ExportDialog
                                    filters={filters as Record<string, string | number | boolean>}
                                    totalRecords={pengumuman?.meta?.total ?? 0}
                                >
                                    <Button variant="outline" size="sm" className="flex-1 sm:flex-initial">
                                        <Download className="mr-1 sm:mr-2 h-4 w-4" />
                                        <span className="hidden sm:inline">Export</span>
                                    </Button>
                                </ExportDialog>
                            </div>
                        </div>
                    </div>

                    <DataTable
                        columns={columns}
                        data={pengumuman?.data ?? []}
                        onRowSelect={setSelectedRows}
                        searchValue={filters?.search || ""}
                        onSearchChange={handleSearch}
                        searchPlaceholder="Cari judul pengumuman..."
                        pagination={paginationMeta}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSortChange={handleSortChange}
                        onPageChange={handlePageChange}
                        onPerPageChange={handlePerPageChange}
                        isServerSide={true}
                    />

                    {selectedRows.length > 0 && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                            <p className="text-sm font-medium">
                                {selectedRows.length} pengumuman dipilih
                            </p>
                            <div className="mt-2 flex gap-2">
                                <Button variant="outline" size="sm">
                                    Export Terpilih
                                </Button>
                                <Button variant="destructive" size="sm">
                                    Hapus Terpilih
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </AppLayout>
    )
}
