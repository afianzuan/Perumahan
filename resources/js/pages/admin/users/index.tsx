import * as React from "react"
import { Head, Link, router } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontal, Eye, Edit, Trash2, Users, Shield, UserCheck, UserX, Plus, KeyRound } from "lucide-react"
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
import { User, UserIndexProps } from "@/types/user"

export default function Index({ users, stats, filters }: UserIndexProps) {
    // Debug data yang diterima
    React.useEffect(() => {
        console.log('=== USERS DATA DEBUG ===');
        console.log('Users object:', users);
        console.log('Users meta:', users?.meta);
        console.log('Data count:', users?.data?.length || 0);

        if (users?.meta) {
            const meta = users.meta;
            console.log('=== PAGINATION META DETAILS ===');
            console.log('current_page:', meta.current_page, typeof meta.current_page);
            console.log('from:', meta.from, typeof meta.from);
            console.log('to:', meta.to, typeof meta.to);
            console.log('total:', meta.total, typeof meta.total);
            console.log('per_page:', meta.per_page, typeof meta.per_page);
            console.log('last_page:', meta.last_page, typeof meta.last_page);

            console.log('=== EXPECTED DISPLAY ===');
            console.log(`Should show: Menampilkan ${meta.from} - ${meta.to} dari ${meta.total} data`);
            console.log(`Should show: Halaman ${meta.current_page} dari ${meta.last_page}`);
        }
    }, [users]);

    // Create pagination meta directly from backend data
    const paginationMeta = React.useMemo(() => {
        if (!users?.meta) {
            console.warn('No pagination meta found');
            return {
                current_page: 1,
                total: 0,
                per_page: 10,
                last_page: 1,
                from: 0,
                to: 0,
                prev_page_url: null,
                next_page_url: null
            };
        }

        const meta = users.meta;
        const result = {
            current_page: meta.current_page,
            total: meta.total,
            per_page: meta.per_page,
            last_page: meta.last_page,
            from: meta.from,
            to: meta.to,
            prev_page_url: meta.prev_page_url,
            next_page_url: meta.next_page_url
        };

        console.log('=== FINAL PAGINATION META ===');
        console.log('Result:', result);
        console.log(`Final display: Menampilkan ${result.from} - ${result.to} dari ${result.total} data`);
        console.log(`Final page: Halaman ${result.current_page} dari ${result.last_page}`);

        return result;
    }, [users]);

    const [isDeleting, setIsDeleting] = React.useState(false)

    const handleSearch = (value: string) => {
        router.get(route('admin.users.index'), {
            ...filters,
            search: value,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handlePageChange = (page: number) => {
        router.get(route('admin.users.index'), {
            ...filters,
            page,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handleSortChange = (column: string, direction: string) => {
        router.get(route('admin.users.index'), {
            ...filters,
            sort_by: column,
            sort_order: direction,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const handlePerPageChange = (perPage: number) => {
        router.get(route('admin.users.index'), {
            ...filters,
            per_page: perPage,
            page: 1,
        }, {
            preserveState: true,
            preserveScroll: true,
        })
    }

    const getRoleBadgeColor = (role: string) => {
        const colors: Record<string, string> = {
            admin: 'bg-red-100 text-red-800 hover:bg-red-200',
            warga: 'bg-green-100 text-green-800 hover:bg-green-200',
        };
        return colors[role] || 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    };

    const getStatusBadgeColor = (isActive: boolean) => {
        return isActive
            ? 'bg-green-100 text-green-800 hover:bg-green-200'
            : 'bg-red-100 text-red-800 hover:bg-red-200';
    };

    const handleDelete = async (id: number) => {
        if (isDeleting) return

        setIsDeleting(true)
        try {
            router.delete(`/admin/users/${id}`, {
                onSuccess: () => {
                    toast.success('User berhasil dihapus')
                },
                onError: () => {
                    toast.error('Gagal menghapus user')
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

    const toggleStatus = (id: number) => {
        router.patch(`/admin/users/${id}/toggle-status`, {}, {
            onSuccess: () => {
                toast.success('Status user berhasil diubah')
            },
            onError: () => {
                toast.error('Gagal mengubah status user')
            }
        })
    }

    const columns: ColumnDef<User>[] = [
        {
            accessorKey: "name",
            header: "User",
            cell: ({ row }) => {
                const user = row.original
                return (
                    <div className="min-w-0">
                        <div className="font-medium truncate">{user.name}</div>
                        <div className="text-sm text-muted-foreground truncate">
                            {user.email}
                        </div>
                        {user.phone && (
                            <div className="text-sm text-muted-foreground">
                                {user.phone}
                            </div>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "role",
            header: "Role",
            cell: ({ row }) => (
                <Badge className={getRoleBadgeColor(row.original.role)}>
                    {row.original.role_label}
                </Badge>
            ),
        },
        {
            accessorKey: "is_active",
            header: "Status",
            cell: ({ row }) => (
                <Badge className={getStatusBadgeColor(row.original.is_active)}>
                    {row.original.status_label}
                </Badge>
            ),
        },
        {
            accessorKey: "created_at",
            header: "Terdaftar",
            cell: ({ row }) => (
                <div className="text-sm">
                    {row.original.created_formatted}
                </div>
            ),
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => {
                const user = row.original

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
                                <Link href={`/admin/users/${user.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/users/${user.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => toggleStatus(user.id)}
                            >
                                {user.is_active ? (
                                    <>
                                        <UserX className="mr-2 h-4 w-4" />
                                        Nonaktifkan
                                    </>
                                ) : (
                                    <>
                                        <UserCheck className="mr-2 h-4 w-4" />
                                        Aktifkan
                                    </>
                                )}
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={`/admin/users/${user.id}/reset-password`}>
                                    <KeyRound className="mr-2 h-4 w-4" />
                                    Reset Password
                                </Link>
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
                                        <AlertDialogTitle>Hapus User</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus user "{user.name}"?
                                            Tindakan ini tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={() => handleDelete(user.id)}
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
            <Head title="Kelola User" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Kelola User</h1>
                        <p className="text-muted-foreground">
                            Kelola semua user dan hak akses sistem
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/users/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah User
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total User</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.total || 0}</div>
                            <p className="text-xs text-muted-foreground">Semua user</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Admin</CardTitle>
                            <Shield className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats?.admin || 0}</div>
                            <p className="text-xs text-muted-foreground">Administrator</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Warga</CardTitle>
                            <Users className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats?.warga || 0}</div>
                            <p className="text-xs text-muted-foreground">User warga</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Aktif</CardTitle>
                            <UserCheck className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{stats?.active || 0}</div>
                            <p className="text-xs text-muted-foreground">User aktif</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tidak Aktif</CardTitle>
                            <UserX className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">{stats?.inactive || 0}</div>
                            <p className="text-xs text-muted-foreground">User nonaktif</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar User</CardTitle>
                        <CardDescription>
                            Kelola semua user dan hak akses sistem
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DataTable
                            columns={columns}
                            data={users?.data || []}
                            searchValue={filters.search || ""}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari user..."
                            pagination={paginationMeta}
                            sortBy={filters.sort_by || "created_at"}
                            sortOrder={filters.sort_order || "desc"}
                            onSortChange={handleSortChange}
                            onPageChange={handlePageChange}
                            onPerPageChange={handlePerPageChange}
                            isServerSide={true}
                        />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
