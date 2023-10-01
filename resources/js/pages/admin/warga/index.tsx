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
import { MoreHorizontal, Eye, Edit, Trash2, Users, UserCheck, UserX, UserMinus, Download, Upload, Shield, CheckCircle, XCircle, Clock, UserPlus } from "lucide-react"
import { DownloadTrigger } from "@/components/ui/download-trigger"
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CreateUserDrawer } from "@/components/warga/create-user-drawer"
import { ResetPasswordDrawer } from "@/components/warga/reset-password-drawer"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { toast } from "sonner"
import { BreadcrumbItem } from "@/types"
import type { WargaDisplay } from "@/types/warga"
import type { PaginatedData, WargaStats, WargaFilters, RTRWOption } from "@/types/admin"
import { ExportDialog } from "@/components/ui/export-dialog"

interface Props {
    warga: PaginatedData<WargaDisplay>
    stats: WargaStats
    filters: WargaFilters
    rtRwOptions: RTRWOption[]
    sortBy: string
    sortOrder: string
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Manajemen Warga", href: route("admin.warga.index") },
]

export default function WargaIndex({ warga, stats, filters, sortBy, sortOrder }: Props) {
    // Remap PaginatedData ke format DataTable yang konsisten dengan parsing untuk mengatasi array values
    const paginationMeta = React.useMemo(() => {
        const meta = warga?.meta;
        if (!meta) return {
            current_page: 1,
            total: 0,
            per_page: 10,
            last_page: 1,
            from: 0,
            to: 0,
            prev_page_url: null,
            next_page_url: null
        };

        // Parse values - handle both array and primitive values
        const parseValue = (value: unknown): number => {
            if (Array.isArray(value)) {
                return Number(value[0]) || 0;
            }
            return Number(value) || 0;
        };

        return {
            current_page: parseValue(meta.current_page),
            total: parseValue(meta.total),
            per_page: parseValue(meta.per_page),
            last_page: parseValue(meta.last_page),
            from: parseValue(meta.from),
            to: parseValue(meta.to),
            prev_page_url: meta.prev_page_url || null,
            next_page_url: meta.next_page_url || null
        };
    }, [warga?.meta]);

    const [selectedRows, setSelectedRows] = React.useState<WargaDisplay[]>([])
    const [isBulkActionDialogOpen, setIsBulkActionDialogOpen] = React.useState(false)
    const [isStatusDialogOpen, setIsStatusDialogOpen] = React.useState(false)
    const [selectedStatus, setSelectedStatus] = React.useState("")
    const [statusDate, setStatusDate] = React.useState("")
    const [currentWargaId, setCurrentWargaId] = React.useState<number | null>(null)
    const [isCreateUserDrawerOpen, setIsCreateUserDrawerOpen] = React.useState(false)
    const [createUserWarga, setCreateUserWarga] = React.useState<{ id: number, name: string } | null>(null)
    const [isResetPasswordDrawerOpen, setIsResetPasswordDrawerOpen] = React.useState(false)
    const [resetPasswordWarga, setResetPasswordWarga] = React.useState<{ id: number, name: string, email: string } | null>(null)

    // Confirmation modal states
    const [confirmModal, setConfirmModal] = React.useState<{
        open: boolean
        title: string
        description: string
        onConfirm: () => void
        variant?: "default" | "destructive" | "success" | "warning"
        confirmText?: string
        requireTextInput?: {
            label: string
            placeholder?: string
            expectedValue?: string
            value: string
            onChange: (value: string) => void
        }
    }>({
        open: false,
        title: "",
        description: "",
        onConfirm: () => { }
    })
    const [confirmLoading, setConfirmLoading] = React.useState(false)

    const handleChangeStatus = (id: number, status: string) => {
        if (status === 'moved' || status === 'deceased') {
            setCurrentWargaId(id)
            setSelectedStatus(status)
            setStatusDate("")
            setIsStatusDialogOpen(true)
        } else {
            router.patch(route("admin.warga.update-status", id), { status }, {
                onSuccess: () => {
                    toast.success(`Status warga berhasil diubah ke ${status}`)
                },
                onError: () => {
                    toast.error("Gagal mengubah status warga")
                },
            })
        }
    }

    const handleStatusSubmit = () => {
        if (!currentWargaId || !selectedStatus) return

        const data: { status: string; tgl_pindah?: string; tgl_meninggal?: string } = { status: selectedStatus }
        if (selectedStatus === 'moved') {
            data.tgl_pindah = statusDate
        } else if (selectedStatus === 'deceased') {
            data.tgl_meninggal = statusDate
        }

        router.patch(route("admin.warga.update-status", currentWargaId), data, {
            onSuccess: () => {
                toast.success(`Status warga berhasil diubah ke ${selectedStatus}`)
                setIsStatusDialogOpen(false)
                setCurrentWargaId(null)
                setSelectedStatus("")
                setStatusDate("")
            },
            onError: () => {
                toast.error("Gagal mengubah status warga")
            },
        })
    }

    const handleBulkAction = (action: string) => {
        if (selectedRows.length === 0) {
            toast.error("Pilih data warga terlebih dahulu")
            return
        }

        const ids = selectedRows.map(row => row.id)

        if (action === 'delete') {
            setConfirmModal({
                open: true,
                title: "Konfirmasi Hapus Massal",
                description: `Apakah Anda yakin ingin menghapus ${selectedRows.length} data warga yang dipilih? Tindakan ini tidak dapat dibatalkan.`,
                variant: "destructive",
                confirmText: "Ya, Hapus",
                onConfirm: () => {
                    setConfirmLoading(true)
                    router.post(route("admin.warga.bulk-delete"), { ids }, {
                        onSuccess: () => {
                            toast.success(`${selectedRows.length} data warga berhasil dihapus`)
                            setSelectedRows([])
                            setConfirmModal(prev => ({ ...prev, open: false }))
                        },
                        onError: () => {
                            toast.error("Gagal menghapus data warga")
                        },
                        onFinish: () => {
                            setConfirmLoading(false)
                        }
                    })
                }
            })
        } else {
            // For status changes, open bulk action dialog
            setIsBulkActionDialogOpen(true)
        }
    }

    const handleBulkStatusChange = (status: string) => {
        const ids = selectedRows.map(row => row.id)

        router.post(route("admin.warga.bulk-status"), { ids, status }, {
            onSuccess: () => {
                toast.success(`Status ${selectedRows.length} warga berhasil diubah ke ${status}`)
                setSelectedRows([])
                setIsBulkActionDialogOpen(false)
            },
            onError: () => {
                toast.error("Gagal mengubah status warga")
            },
        })
    }

    const handleResetPassword = (id: number, wargaName: string, userEmail: string) => {
        setResetPasswordWarga({ id, name: wargaName, email: userEmail })
        setIsResetPasswordDrawerOpen(true)
    }

    const handleVerify = (id: number, wargaName: string) => {
        setConfirmModal({
            open: true,
            title: "Verifikasi Warga",
            description: `Apakah Anda yakin ingin memverifikasi dan mengaktifkan warga ${wargaName}?`,
            variant: "success",
            confirmText: "Ya, Verifikasi",
            onConfirm: () => {
                setConfirmLoading(true)
                router.patch(route("admin.warga.verify", id), {}, {
                    onSuccess: () => {
                        toast.success("Warga berhasil diverifikasi dan diaktifkan")
                        setConfirmModal(prev => ({ ...prev, open: false }))
                    },
                    onError: () => {
                        toast.error("Gagal memverifikasi warga")
                    },
                    onFinish: () => {
                        setConfirmLoading(false)
                    }
                })
            }
        })
    }

    const handleReject = (id: number, wargaName: string) => {
        let notesValue = ""

        setConfirmModal({
            open: true,
            title: "Tolak Verifikasi",
            description: `Apakah Anda yakin ingin menolak verifikasi untuk warga ${wargaName}?`,
            variant: "destructive",
            confirmText: "Ya, Tolak",
            requireTextInput: {
                label: "Alasan penolakan (opsional)",
                placeholder: "Masukkan alasan penolakan...",
                value: "",
                onChange: (value: string) => {
                    notesValue = value
                    setConfirmModal(prev => ({
                        ...prev,
                        requireTextInput: prev.requireTextInput ? {
                            ...prev.requireTextInput,
                            value: value
                        } : undefined
                    }))
                }
            },
            onConfirm: () => {
                setConfirmLoading(true)
                router.patch(route("admin.warga.reject", id), { notes: notesValue }, {
                    onSuccess: () => {
                        toast.success("Verifikasi warga berhasil ditolak")
                        setConfirmModal(prev => ({ ...prev, open: false }))
                    },
                    onError: () => {
                        toast.error("Gagal menolak verifikasi warga")
                    },
                    onFinish: () => {
                        setConfirmLoading(false)
                    }
                })
            }
        })
    }

    const handleUnverify = (id: number, wargaName: string) => {
        setConfirmModal({
            open: true,
            title: "Batalkan Verifikasi",
            description: `Apakah Anda yakin ingin membatalkan verifikasi untuk warga ${wargaName}? Status akan dikembalikan ke pending.`,
            variant: "warning",
            confirmText: "Ya, Batalkan",
            onConfirm: () => {
                setConfirmLoading(true)
                router.patch(route("admin.warga.unverify", id), {}, {
                    onSuccess: () => {
                        toast.success("Verifikasi warga berhasil dibatalkan")
                        setConfirmModal(prev => ({ ...prev, open: false }))
                    },
                    onError: () => {
                        toast.error("Gagal membatalkan verifikasi warga")
                    },
                    onFinish: () => {
                        setConfirmLoading(false)
                    }
                })
            }
        })
    }

    const handleCreateUser = (id: number, wargaName: string) => {
        setCreateUserWarga({ id, name: wargaName })
        setIsCreateUserDrawerOpen(true)
    }

    const getStatusBadge = (status: string) => {
        const variants = {
            pending: "secondary",
            active: "default",
            moved: "secondary",
            deceased: "destructive",
            inactive: "outline",
            rejected: "destructive",
        } as const

        const labels = {
            pending: "Menunggu Verifikasi",
            active: "Aktif",
            moved: "Pindah",
            deceased: "Meninggal",
            inactive: "Tidak Aktif",
            rejected: "Ditolak",
        }

        return (
            <Badge variant={variants[status as keyof typeof variants] || "outline"}>
                {labels[status as keyof typeof labels] || status}
            </Badge>
        )
    }



    const handleDelete = (id: number) => {
        router.delete(route("admin.warga.destroy", id), {
            onSuccess: () => {
                toast.success("Data warga berhasil dihapus")
            },
            onError: () => {
                toast.error("Gagal menghapus data warga")
            },
        })
    }

    const handleSearch = (value: string) => {
        router.get(route('admin.warga.index'), { ...filters, search: value }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleFilterChange = (key: string) => (value: string) => {
        router.get(route('admin.warga.index'), { ...filters, [key]: value || undefined }, {
            preserveState: true,
            replace: true,
        })
    }

    const handleSortChange = (sortBy: string, sortOrder: string) => {
        router.get(route('admin.warga.index'), { ...filters, sort_by: sortBy, sort_order: sortOrder }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePageChange = (page: number) => {
        // Ensure page is a valid number and within bounds
        const validPage = Math.max(1, Math.min(Number(page) || 1, paginationMeta.last_page))

        router.get(route('admin.warga.index'), { ...filters, page: validPage }, {
            preserveState: true,
            replace: true,
        })
    }

    const handlePerPageChange = (perPage: number) => {
        router.get(route('admin.warga.index'), { ...filters, per_page: perPage, page: 1 }, {
            preserveState: true,
            replace: true,
        })
    }

    const columns: ColumnDef<WargaDisplay>[] = [
        {
            id: "select",
            header: ({ table }: { table: Table<WargaDisplay> }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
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
            accessorKey: "nik",
            header: "NIK",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="font-mono text-sm min-w-[120px]">{row.getValue("nik")}</div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "nama_lengkap",
            header: "Nama Lengkap",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="max-w-[200px] truncate font-medium">
                    {row.getValue("nama_lengkap")}
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "jenis_kelamin",
            header: "L/P",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="text-center w-8">
                    {row.getValue("jenis_kelamin") === "L" ? "L" : "P"}
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "umur",
            header: "Umur",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="text-center w-12">{row.getValue("umur") || "-"}</div>
            ),
            enableSorting: false,
        },
        {
            accessorKey: "status_dalam_keluarga",
            header: "Status Keluarga",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="max-w-[120px] truncate text-sm">
                    {row.getValue("status_dalam_keluarga")}
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "no_kk",
            header: "No. KK / RT-RW",
            cell: ({ row }: { row: Row<WargaDisplay> }) => {
                const noKk = row.getValue("no_kk") as string
                const kk = row.original.kartu_keluarga
                return (
                    <div className="text-sm min-w-[140px]">
                        {noKk ? (
                            <div>
                                <div className="font-mono text-xs">{noKk}</div>
                                {kk && <div className="text-muted-foreground">RT {kk.rt}/RW {kk.rw}</div>}
                            </div>
                        ) : (
                            "-"
                        )}
                    </div>
                )
            },
            enableSorting: false,
        },
        {
            accessorKey: "pekerjaan",
            header: "Pekerjaan",
            cell: ({ row }: { row: Row<WargaDisplay> }) => (
                <div className="max-w-[120px] truncate text-sm">
                    {row.getValue("pekerjaan") || "-"}
                </div>
            ),
            enableSorting: true,
        },
        {
            accessorKey: "status_warga",
            header: "Status",
            cell: ({ row }: { row: Row<WargaDisplay> }) => getStatusBadge(row.getValue("status_warga")),
            enableSorting: true,
        },
        {
            accessorKey: "verified_at",
            header: "Verifikasi",
            cell: ({ row }: { row: Row<WargaDisplay> }) => {
                const warga = row.original
                const verifiedAt = warga.verified_at
                const verifier = warga.verifier

                if (warga.status_warga === 'pending') {
                    return (
                        <div className="text-sm text-muted-foreground">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Menunggu
                        </div>
                    )
                }

                if (warga.status_warga === 'rejected') {
                    return (
                        <div className="text-sm">
                            <div className="flex items-center text-red-600">
                                <XCircle className="w-3 h-3 mr-1" />
                                Ditolak
                            </div>
                            {warga.rejected_at && (
                                <div className="text-xs text-muted-foreground">
                                    {new Date(warga.rejected_at).toLocaleDateString('id-ID')}
                                </div>
                            )}
                            {warga.rejecter && (
                                <div className="text-xs text-muted-foreground">
                                    oleh {warga.rejecter.name}
                                </div>
                            )}
                        </div>
                    )
                }

                if (verifiedAt) {
                    return (
                        <div className="text-sm">
                            <div className="flex items-center text-green-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verified
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {new Date(verifiedAt).toLocaleDateString('id-ID')}
                            </div>
                            {verifier && (
                                <div className="text-xs text-muted-foreground">
                                    oleh {verifier.name}
                                </div>
                            )}
                        </div>
                    )
                }

                return (
                    <div className="text-sm text-muted-foreground">
                        <XCircle className="w-3 h-3 inline mr-1" />
                        Belum
                    </div>
                )
            },
            enableSorting: true,
        },
        {
            id: "actions",
            enableHiding: false,
            enableSorting: false,
            header: "Aksi",
            cell: ({ row }: { row: Row<WargaDisplay> }) => {
                const warga = row.original

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Aksi Data</DropdownMenuLabel>

                            <DropdownMenuItem asChild>
                                <Link href={route("admin.warga.show", warga.id)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild>
                                <Link href={route("admin.warga.edit", warga.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit Data
                                </Link>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Status</DropdownMenuLabel>

                            {/* Verification actions for pending warga */}
                            {warga.status_warga === 'pending' && (
                                <>
                                    <DropdownMenuItem onClick={() => handleVerify(warga.id, warga.nama_lengkap)}>
                                        <UserCheck className="mr-2 h-4 w-4 text-green-500" />
                                        Verifikasi & Aktifkan
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleReject(warga.id, warga.nama_lengkap)}>
                                        <UserX className="mr-2 h-4 w-4 text-red-500" />
                                        Tolak Verifikasi
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                </>
                            )}

                            {/* Actions for rejected warga */}
                            {warga.verified_at === null && (
                                <>
                                    <DropdownMenuItem onClick={() => handleVerify(warga.id, warga.nama_lengkap)}>
                                        <UserCheck className="mr-2 h-4 w-4 text-green-500" />
                                        Verifikasi & Aktifkan
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleChangeStatus(warga.id, 'pending')}>
                                        <Clock className="mr-2 h-4 w-4 text-yellow-500" />
                                        Kembalikan ke Pending
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                </>
                            )}

                            {/* Unverify action for verified warga */}
                            {warga.verified_at && warga.status_warga !== 'pending' && warga.status_warga !== 'rejected' && (
                                <>
                                    <DropdownMenuItem onClick={() => handleUnverify(warga.id, warga.nama_lengkap)}>
                                        <XCircle className="mr-2 h-4 w-4 text-orange-500" />
                                        Batalkan Verifikasi
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                </>
                            )}

                            {/* Status change actions for non-pending and non-rejected warga */}
                            {warga.status_warga !== 'pending' && warga.status_warga !== 'rejected' && warga.status_warga !== 'active' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus(warga.id, 'active')}>
                                    <UserCheck className="mr-2 h-4 w-4 text-green-500" />
                                    Aktifkan
                                </DropdownMenuItem>
                            )}

                            {warga.status_warga !== 'pending' && warga.status_warga !== 'rejected' && warga.status_warga !== 'inactive' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus(warga.id, 'inactive')}>
                                    <UserX className="mr-2 h-4 w-4 text-yellow-500" />
                                    Non-aktifkan
                                </DropdownMenuItem>
                            )}

                            {warga.status_warga !== 'pending' && warga.status_warga !== 'rejected' && warga.status_warga !== 'moved' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus(warga.id, 'moved')}>
                                    <UserMinus className="mr-2 h-4 w-4 text-blue-500" />
                                    Tandai Pindah
                                </DropdownMenuItem>
                            )}

                            {warga.status_warga !== 'pending' && warga.status_warga !== 'rejected' && warga.status_warga !== 'deceased' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus(warga.id, 'deceased')}>
                                    <UserX className="mr-2 h-4 w-4 text-red-500" />
                                    Tandai Meninggal
                                </DropdownMenuItem>
                            )}

                            {warga.user ? (
                                <DropdownMenuItem onClick={() => handleResetPassword(warga.id, warga.nama_lengkap, warga.user!.email)}>
                                    <Shield className="mr-2 h-4 w-4" />
                                    Reset Password
                                </DropdownMenuItem>
                            ) : (
                                <DropdownMenuItem onClick={() => handleCreateUser(warga.id, warga.nama_lengkap)}>
                                    <UserPlus className="mr-2 h-4 w-4 text-blue-500" />
                                    Buat Akun User
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600 focus:text-red-600">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Hapus Data
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus data warga <strong>{warga.nama_lengkap}</strong>?
                                            Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(warga.id)}
                                            className="bg-red-600 hover:bg-red-700"
                                        >
                                            Ya, Hapus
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
            label: "Tambah Warga",
            variant: "default" as const,
            onClick: () => router.visit(route('admin.warga.create')),
        },
    ]

    const toolbarFilters = [
        commonFilters.status(
            [
                { value: "pending", label: "Menunggu Verifikasi" },
                { value: "active", label: "Aktif" },
                { value: "moved", label: "Pindah" },
                { value: "deceased", label: "Meninggal" },
                { value: "inactive", label: "Tidak Aktif" },
                { value: "rejected", label: "Ditolak" },
            ],
            filters.status,
            handleFilterChange("status")
        ),
        commonFilters.gender(filters.jenis_kelamin, handleFilterChange("jenis_kelamin")),
    ]

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Warga" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Manajemen Warga</h1>
                        <p className="text-muted-foreground">
                            Kelola data warga perumahan
                        </p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Warga</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.laki_laki} Laki-laki, {stats.perempuan} Perempuan
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Warga Aktif</CardTitle>
                            <UserCheck className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total > 0 ? ((stats.active / stats.total) * 100).toFixed(1) : 0}% dari total
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Menunggu Verifikasi</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</div>
                            <p className="text-xs text-muted-foreground">
                                Perlu diverifikasi
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pindah</CardTitle>
                            <UserMinus className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{stats.moved}</div>
                            <p className="text-xs text-muted-foreground">
                                Warga yang telah pindah
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tidak Aktif</CardTitle>
                            <UserX className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {stats.deceased + stats.inactive + (stats.rejected || 0)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.deceased} Meninggal, {stats.inactive} Lainnya, {stats.rejected || 0} Ditolak
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Data Warga</CardTitle>
                        <CardDescription>
                            Daftar semua warga yang terdaftar di sistem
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

                                {/* Custom Action Dialogs */}
                                <div className="flex items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
                                    {/* Download Template */}
                                    <DownloadTrigger
                                        url={route('admin.warga.template')}
                                        variant="outline"
                                        size="sm"
                                        className="flex-1 sm:flex-initial"
                                        onSuccess={() => toast.success('Template berhasil diunduh')}
                                        onError={() => toast.error('Gagal mengunduh template')}
                                    >
                                        <Download className="mr-1 sm:mr-2 h-4 w-4" />
                                        <span className="hidden sm:inline">Template</span>
                                    </DownloadTrigger>

                                    {/* Bulk Actions */}
                                    {selectedRows.length > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setIsBulkActionDialogOpen(true)}
                                            className="flex-1 sm:flex-initial"
                                        >
                                            <CheckCircle className="mr-1 sm:mr-2 h-4 w-4" />
                                            <span className="hidden sm:inline">Aksi ({selectedRows.length})</span>
                                            <span className="sm:hidden">({selectedRows.length})</span>
                                        </Button>
                                    )}

                                    <ExportDialog
                                        filters={filters as Record<string, string | number | boolean>}
                                        totalRecords={warga.meta.total}
                                    >
                                        <Button variant="outline" size="sm" className="flex-1 sm:flex-initial">
                                            <Download className="mr-1 sm:mr-2 h-4 w-4" />
                                            <span className="hidden sm:inline">Export</span>
                                        </Button>
                                    </ExportDialog>

                                    <Link href={route('admin.warga.import')}>
                                        <Button variant="outline" size="sm" className="flex-1 sm:flex-initial">
                                            <Upload className="mr-1 sm:mr-2 h-4 w-4" />
                                            <span className="hidden sm:inline">Import</span>
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>

                        <DataTable
                            columns={columns}
                            data={warga.data}
                            onRowSelect={setSelectedRows}
                            searchValue={filters.search || ""}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari nama, NIK, No. KK..."
                            pagination={paginationMeta}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSortChange={handleSortChange}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                            isServerSide={true}
                        />


                    </CardContent>
                </Card>
            </div>

            {/* Status Dialog with Date Input */}
            <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ubah Status Warga</DialogTitle>
                        <DialogDescription>
                            Masukkan tanggal untuk status {selectedStatus}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="status-date">
                                Tanggal {selectedStatus === 'moved' ? 'Pindah' : 'Meninggal'}
                            </Label>
                            <Input
                                id="status-date"
                                type="date"
                                value={statusDate}
                                onChange={(e) => setStatusDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsStatusDialogOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={handleStatusSubmit}
                            disabled={!statusDate}
                        >
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Bulk Action Dialog */}
            <Dialog open={isBulkActionDialogOpen} onOpenChange={setIsBulkActionDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Aksi Massal ({selectedRows.length} warga dipilih)</DialogTitle>
                        <DialogDescription>
                            Pilih aksi yang ingin dilakukan pada warga yang dipilih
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
                            onClick={() => handleBulkStatusChange('pending')}
                            className="justify-start"
                        >
                            <Clock className="w-4 h-4 mr-2" />
                            Pending
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => handleBulkStatusChange('rejected')}
                            className="justify-start"
                        >
                            <UserX className="w-4 h-4 mr-2" />
                            Tolak
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                setIsBulkActionDialogOpen(false)
                                handleBulkAction('delete')
                            }}
                            className="justify-start col-span-2"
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

            {/* Create User Drawer */}
            {createUserWarga && (
                <CreateUserDrawer
                    open={isCreateUserDrawerOpen}
                    onOpenChange={setIsCreateUserDrawerOpen}
                    wargaId={createUserWarga.id}
                    wargaName={createUserWarga.name}
                    onSuccess={() => {
                        setCreateUserWarga(null)
                        router.reload()
                    }}
                />
            )}

            {/* Reset Password Drawer */}
            {resetPasswordWarga && (
                <ResetPasswordDrawer
                    open={isResetPasswordDrawerOpen}
                    onOpenChange={setIsResetPasswordDrawerOpen}
                    wargaId={resetPasswordWarga.id}
                    wargaName={resetPasswordWarga.name}
                    userEmail={resetPasswordWarga.email}
                    onSuccess={() => {
                        setResetPasswordWarga(null)
                        router.reload()
                    }}
                />
            )}

            {/* Confirmation Modal */}
            <ConfirmationModal
                open={confirmModal.open}
                onOpenChange={(open) => setConfirmModal(prev => ({ ...prev, open }))}
                title={confirmModal.title}
                description={confirmModal.description}
                variant={confirmModal.variant}
                confirmText={confirmModal.confirmText}
                onConfirm={confirmModal.onConfirm}
                requireTextInput={confirmModal.requireTextInput}
                loading={confirmLoading}
            />
        </AppLayout>
    )
}
