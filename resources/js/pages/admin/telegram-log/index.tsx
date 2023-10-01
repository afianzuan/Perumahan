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
import { MoreHorizontal, Eye, Trash2, MessageCircle, CheckCircle, XCircle, Clock, Download } from "lucide-react"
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
import type { TelegramLog, TelegramLogStats } from "@/types/telegram-log"
import type { PaginatedData } from "@/types/admin"
import { ExportDialog } from "@/components/ui/export-dialog"

interface TelegramLogFilters {
    search?: string;
    message_type?: string;
    status?: string;
    pengumuman_id?: string;
}

interface Props {
    telegram_logs: PaginatedData<TelegramLog>
    stats: TelegramLogStats
    filters: TelegramLogFilters
    pengumuman_options?: Array<{ value: string; label: string }>
    sortBy: string
    sortOrder: string
}

export default function TelegramLogIndex({
    telegram_logs = { data: [], links: [], meta: { current_page: 1, last_page: 1, per_page: 10, total: 0 } },
    stats = { total: 0, sent: 0, failed: 0, delivered: 0 },
    filters = {},
    pengumuman_options = [],
    sortBy = 'created_at',
    sortOrder = 'desc'
}: Props) {
    // Remap PaginatedData ke format DataTable yang konsisten
    const paginationMeta = {
        current_page: telegram_logs?.meta?.current_page || 1,
        total: telegram_logs?.meta?.total || 0,
        per_page: telegram_logs?.meta?.per_page || 10,
        last_page: telegram_logs?.meta?.last_page || 1,
        from: null,
        to: null,
        first_page_url: '',
        last_page_url: '',
        next_page_url: null,
        prev_page_url: null,
        path: '',
        links: telegram_logs?.links || []
    };

    const [selectedRows, setSelectedRows] = React.useState<TelegramLog[]>([])

    const getMessageTypeBadge = (type: string) => {
        const variants = {
            text: "default",
            photo: "secondary",
            document: "outline",
            notification: "destructive",
        } as const

        const labels = {
            text: "Text",
            photo: "Photo",
            document: "Document",
            notification: "Notifikasi",
        }

        return (
            <Badge variant={variants[type as keyof typeof variants] || "outline"}>
                {labels[type as keyof typeof labels] || type}
            </Badge>
        )
    }

    const getStatusBadge = (status: string) => {
        const variants = {
            sent: "secondary",
            delivered: "default",
            failed: "destructive",
        } as const

        const labels = {
            sent: "Terkirim",
            delivered: "Delivered",
            failed: "Gagal",
        }

        return (
            <Badge variant={variants[status as keyof typeof variants] || "outline"}>
                {labels[status as keyof typeof labels] || status}
            </Badge>
        )
    }

    const handleDelete = (id: number) => {
        router.delete(route("admin.telegram-log.destroy", id), {
            onSuccess: () => {
                toast.success("Log Telegram berhasil dihapus")
            },
            onError: () => {
                toast.error("Gagal menghapus log Telegram")
            },
        })
    }

    const handleSearch = (value: string) => {
        router.get(route('admin.telegram-log.index'), { ...filters, search: value }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleFilterChange = (key: string) => (value: string) => {
        router.get(route('admin.telegram-log.index'), { ...filters, [key]: value || undefined }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleSortChange = (sortBy: string, sortOrder: string) => {
        router.get(route('admin.telegram-log.index'), { ...filters, sort_by: sortBy, sort_order: sortOrder }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePageChange = (page: number) => {
        router.get(route('admin.telegram-log.index'), { ...filters, page }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePerPageChange = (perPage: number) => {
        router.get(route('admin.telegram-log.index'), { ...filters, per_page: perPage, page: 1 }, {
            preserveState: true,
            replace: true,
        })
    }

    const columns: ColumnDef<TelegramLog>[] = [
        {
            id: "select",
            header: ({ table }: { table: Table<TelegramLog> }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }: { row: Row<TelegramLog> }) => (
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
            accessorKey: "chat_id",
            header: "Chat ID",
            cell: ({ row }: { row: Row<TelegramLog> }) => (
                <div className="font-mono text-sm min-w-[100px]">{row.getValue("chat_id")}</div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "user",
            header: "User",
            cell: ({ row }: { row: Row<TelegramLog> }) => {
                const user = row.original.user
                return (
                    <div className="max-w-[150px]">
                        {user ? (
                            <div>
                                <div className="font-medium truncate">{user.name}</div>
                                <div className="text-sm text-muted-foreground truncate">{user.email}</div>
                            </div>
                        ) : (
                            <span className="text-muted-foreground">-</span>
                        )}
                    </div>
                )
            },
            enableSorting: false,
        },
        {
            accessorKey: "message_type",
            header: "Tipe",
            cell: ({ row }: { row: Row<TelegramLog> }) =>
                getMessageTypeBadge(row.getValue("message_type")),
            enableSorting: true,
        },
        {
            accessorKey: "message_content",
            header: "Pesan",
            cell: ({ row }: { row: Row<TelegramLog> }) => (
                <div className="max-w-[200px] truncate text-sm">
                    {row.getValue("message_content")}
                </div>
            ),
            enableSorting: false,
        },
        {
            accessorKey: "pengumuman",
            header: "Pengumuman",
            cell: ({ row }: { row: Row<TelegramLog> }) => {
                const pengumuman = row.original.pengumuman
                return (
                    <div className="max-w-[150px]">
                        {pengumuman ? (
                            <div>
                                <div className="font-medium truncate">{pengumuman.judul}</div>
                                <div className="text-sm text-muted-foreground">{pengumuman.tipe_pengumuman}</div>
                            </div>
                        ) : (
                            <span className="text-muted-foreground">-</span>
                        )}
                    </div>
                )
            },
            enableSorting: false,
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }: { row: Row<TelegramLog> }) => getStatusBadge(row.getValue("status")),
            enableSorting: true,
        },
        {
            accessorKey: "created_at",
            header: "Waktu",
            cell: ({ row }: { row: Row<TelegramLog> }) => (
                <div className="text-sm min-w-[120px]">
                    {new Date(row.getValue("created_at")).toLocaleString('id-ID')}
                </div>
            ),
            enableSorting: true,
        },
        {
            id: "actions",
            enableHiding: false,
            enableSorting: false,
            header: "Aksi",
            cell: ({ row }: { row: Row<TelegramLog> }) => {
                const log = row.original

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
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(log.chat_id)}>
                                Copy Chat ID
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={route("admin.telegram-log.show", log.id)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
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
                                            Apakah Anda yakin ingin menghapus log Telegram ini?
                                            Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(log.id)}>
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

    const toolbarFilters = [
        commonFilters.select(
            "Tipe Pesan",
            [
                { value: "text", label: "Text" },
                { value: "photo", label: "Photo" },
                { value: "document", label: "Document" },
                { value: "notification", label: "Notifikasi" },
            ],
            filters.message_type,
            handleFilterChange("message_type")
        ),
        commonFilters.status(
            [
                { value: "sent", label: "Terkirim" },
                { value: "delivered", label: "Delivered" },
                { value: "failed", label: "Gagal" },
            ],
            filters.status,
            handleFilterChange("status")
        ),
        commonFilters.select(
            "Pengumuman",
            pengumuman_options,
            filters.pengumuman_id,
            handleFilterChange("pengumuman_id")
        ),
    ]

    return (
        <AppLayout>
            <Head title="Log Telegram" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Log Telegram</h1>
                        <p className="text-muted-foreground">
                            Monitor aktivitas pesan Telegram yang terkirim
                        </p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Pesan</CardTitle>
                            <MessageCircle className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <p className="text-xs text-muted-foreground">
                                Total pesan terkirim
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.delivered}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total > 0 ? ((stats.delivered / stats.total) * 100).toFixed(1) : 0}% dari total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Terkirim</CardTitle>
                            <Clock className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats.sent}</div>
                            <p className="text-xs text-muted-foreground">
                                Menunggu konfirmasi
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Gagal</CardTitle>
                            <XCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                            <p className="text-xs text-muted-foreground">
                                Pesan gagal terkirim
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Log Telegram</CardTitle>
                        <CardDescription>
                            Riwayat pesan Telegram yang telah dikirim ke warga
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* Toolbar and Custom Actions */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                <div className="flex-1 w-full sm:w-auto">
                                    <DataTableToolbar
                                        filters={toolbarFilters}
                                        className="py-2"
                                    />
                                </div>

                                {/* Export Action */}
                                <div className="flex items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                                    <ExportDialog
                                        filters={filters as Record<string, string | number | boolean>}
                                        totalRecords={telegram_logs?.meta?.total || 0}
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
                            data={telegram_logs?.data || []}
                            onRowSelect={setSelectedRows}
                            searchValue={filters.search || ""}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari chat ID, pesan..."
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
                                    {selectedRows.length} log dipilih
                                </p>
                                <div className="mt-2 flex gap-2">
                                    <Button variant="destructive" size="sm">
                                        Hapus Terpilih
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
