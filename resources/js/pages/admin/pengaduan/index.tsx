import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { PageProps } from '@/types';
import { Pengaduan, PengaduanStats, PengaduanFilters, ComponentActionData } from '@/types/pengaduan';
import { PaginatedData } from '@/types/admin';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { ColumnDef } from '@tanstack/react-table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ConfirmationModal from '@/components/admin/pengaduan/ConfirmationModal';
import PDFActions from '@/components/admin/pengaduan/PDFActions';
import SignatureActions from '@/components/admin/pengaduan/SignatureActions';
import StatusActions from '@/components/admin/pengaduan/StatusActions';
import {
    FileText,
    MessageSquare,
    CheckCircle,
    Clock,
    XCircle,
    Plus,
    Shield,
    Eye,
    Edit,
    Trash2,
    MoreHorizontal
} from 'lucide-react';

interface Props extends PageProps {
    pengaduan?: PaginatedData<Pengaduan>;
    stats?: PengaduanStats;
    filters: PengaduanFilters;
    sortBy: string;
    sortOrder: string;
    kategoriSurat: Array<{
        id: number;
        nama_kategori: string;
        deskripsi: string;
    }>;
}

export default function PengaduanIndex({
    pengaduan = {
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
        diajukan: 0,
        diproses: 0,
        selesai: 0,
        ditolak: 0,
    },
    filters,
    sortBy,
    sortOrder,
}: Props) {
    // Helper function to parse values that might be arrays
    const parseValue = (value: unknown): number => {
        if (Array.isArray(value)) {
            return Number(value[0]) || 0;
        }
        return Number(value) || 0;
    };

    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || "all");
    const [prioritasFilter, setPrioritasFilter] = useState(filters.prioritas || "all");
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    // Modal states
    const [modalState, setModalState] = useState({
        isOpen: false,
        type: '' as 'verify' | 'reject' | 'delete' | 'changeStatus' | 'bulkVerify',
        pengaduanId: 0,
        pengaduan: null as Pengaduan | null
    });

    // Pagination meta untuk DataTable dengan optimasi
    const paginationMeta = useMemo(() => {
        if (!pengaduan.meta) return null;

        return {
            current_page: parseValue(pengaduan.meta.current_page),
            last_page: parseValue(pengaduan.meta.last_page),
            per_page: parseValue(pengaduan.meta.per_page),
            total: parseValue(pengaduan.meta.total),
            from: parseValue(pengaduan.meta.from),
            to: parseValue(pengaduan.meta.to),
            prev_page_url: pengaduan.meta.prev_page_url,
            next_page_url: pengaduan.meta.next_page_url,
        };
    }, [pengaduan.meta]);

    // Column definitions untuk DataTable
    const columns: ColumnDef<Pengaduan>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                    disabled={row.original.status_penyelesaian !== 'diajukan'}
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "judul",
            header: "Judul",
            cell: ({ row }) => {
                const pengaduan = row.original;
                return (
                    <div className="font-medium">
                        <div className="flex items-center gap-2">
                            <Link href={route('admin.pengaduan.show', pengaduan.id)} className="hover:underline">
                                {pengaduan.judul}
                            </Link>
                            {pengaduan.pdf_path && (
                                <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                    PDF ✓
                                </Badge>
                            )}
                            {pengaduan.digital_signature && (
                                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                    TTD ✓
                                </Badge>
                            )}
                        </div>
                    </div>
                );
            }
        },
        {
            accessorKey: "kategori",
            header: "Kategori",
            cell: ({ row }) => (
                <Badge variant="outline">
                    {row.original.kategori_surat?.nama_kategori}
                </Badge>
            )
        },
        {
            accessorKey: "pelapor",
            header: "Pelapor",
            cell: ({ row }) => (
                <div>
                    {row.original.user?.warga?.nama_lengkap || row.original.user?.name}
                </div>
            )
        },
        {
            accessorKey: "prioritas",
            header: "Prioritas",
            cell: ({ row }) => getPrioritasBadge(row.original.prioritas)
        },
        {
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => (
                <StatusActions
                    pengaduan={row.original}
                    variant="badge"
                    onAction={handleComponentAction}
                />
            )
        },
        {
            accessorKey: "pdf",
            header: "PDF",
            cell: ({ row }) => (
                <PDFActions
                    pengaduan={row.original}
                    variant="inline"
                    size="sm"
                    onAction={handleComponentAction}
                />
            )
        },
        {
            accessorKey: "ttd",
            header: "TTD",
            cell: ({ row }) => (
                <SignatureActions
                    pengaduan={row.original}
                    variant="button"
                    size="sm"
                />
            )
        },
        {
            accessorKey: "created_at",
            header: "Tanggal",
            cell: ({ row }) => (
                <div>
                    {new Date(row.original.created_at).toLocaleDateString('id-ID')}
                </div>
            )
        },
        {
            id: "actions",
            header: "Aksi",
            cell: ({ row }) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={route('admin.pengaduan.show', row.original.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => handleChangeStatus(row.original.id)}
                            disabled={row.original.status_penyelesaian === 'selesai' || row.original.status_penyelesaian === 'ditolak'}
                        >
                            <Edit className="mr-2 h-4 w-4" />
                            Ubah Status
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => handleDelete(row.original.id)}
                            className="text-red-600"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            enableSorting: false,
            enableHiding: false,
        }
    ];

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

    const handleSearch = (value: string) => {
        setSearchTerm(value);
        router.get(route('admin.pengaduan.index'), {
            search: value || undefined,
            status: statusFilter === 'all' ? '' : statusFilter,
            prioritas: prioritasFilter === 'all' ? '' : prioritasFilter,
            sort_by: sortBy,
            sort_order: sortOrder,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const clearFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setPrioritasFilter('all');
        router.get(route('admin.pengaduan.index'));
    };

    // Modal functions
    const openModal = (type: 'verify' | 'reject' | 'delete' | 'changeStatus', pengaduanId: number) => {
        const pengaduanItem = pengaduan.data.find(p => p.id === pengaduanId);
        setModalState({
            isOpen: true,
            type,
            pengaduanId,
            pengaduan: pengaduanItem || null
        });
    };

    const closeModal = () => {
        setModalState({
            isOpen: false,
            type: 'verify',
            pengaduanId: 0,
            pengaduan: null
        });
    };

    const handleModalConfirm = (formData?: {
        catatan_admin?: string;
        status?: string;
        catatan?: string;
    }) => {
        const { type, pengaduanId } = modalState;
        setIsProcessing(true);

        switch (type) {
            case 'verify':
                router.post(route('admin.pengaduan.verify', pengaduanId), {
                    catatan_admin: formData?.catatan_admin || 'Pengaduan telah diverifikasi'
                }, {
                    preserveScroll: true,
                    onFinish: () => {
                        setIsProcessing(false);
                        closeModal();
                    }
                });
                break;

            case 'reject':
                router.post(route('admin.pengaduan.reject', pengaduanId), {
                    catatan_admin: formData?.catatan_admin || 'Pengaduan ditolak'
                }, {
                    preserveScroll: true,
                    onFinish: () => {
                        setIsProcessing(false);
                        closeModal();
                    }
                });
                break;

            case 'delete':
                router.delete(route('admin.pengaduan.destroy', pengaduanId), {
                    preserveScroll: true,
                    onFinish: () => {
                        setIsProcessing(false);
                        closeModal();
                    }
                });
                break;

            case 'changeStatus':
                router.post(route('admin.pengaduan.change-status', pengaduanId), {
                    status: formData?.status,
                    catatan_admin: formData?.catatan_admin
                }, {
                    preserveScroll: true,
                    onFinish: () => {
                        setIsProcessing(false);
                        closeModal();
                    }
                });
                break;

            case 'bulkVerify':
                router.post(route('admin.pengaduan.bulk-verify'), {
                    pengaduan_ids: selectedItems,
                }, {
                    preserveScroll: true,
                    onSuccess: () => {
                        setSelectedItems([]);
                        router.reload();
                    },
                    onFinish: () => {
                        setIsProcessing(false);
                        closeModal();
                    }
                });
                break;
        }
    };

    // Action handlers for both direct calls and modals
    const handleVerify = (id: number, skipModal: boolean = false) => {
        if (skipModal) {
            // Direct API call for component actions
            setIsProcessing(true);
            router.post(route('admin.pengaduan.verify', id), {
                catatan_admin: 'Pengaduan telah diverifikasi'
            }, {
                preserveScroll: true,
                onFinish: () => {
                    setIsProcessing(false);
                }
            });
        } else {
            // Open modal for manual actions
            openModal('verify', id);
        }
    };

    const handleReject = (id: number, skipModal: boolean = false) => {
        if (skipModal) {
            // Direct API call for component actions
            setIsProcessing(true);
            router.post(route('admin.pengaduan.reject', id), {
                catatan_admin: 'Pengaduan ditolak'
            }, {
                preserveScroll: true,
                onFinish: () => {
                    setIsProcessing(false);
                }
            });
        } else {
            // Open modal for manual actions
            openModal('reject', id);
        }
    };

    const handleDelete = (id: number) => openModal('delete', id);
    const handleChangeStatus = (id: number) => openModal('changeStatus', id);

    // Enhanced PDF handlers
    const handleGeneratePdf = (id: number) => {
        setIsProcessing(true);
        router.post(route('admin.pengaduan.generate-pdf', id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                router.reload();
            },
            onError: () => {
                // Error handling will be shown via flash messages
            },
            onFinish: () => {
                setIsProcessing(false);
            }
        });
    };

    // Enhanced signature handler - for programmatic use only
    const handleAddSignature = (id: number, signatureData?: ComponentActionData) => {
        if (!signatureData) {
            // If no signature data provided, let SignatureActions component handle it
            return;
        }

        setIsProcessing(true);

        // Build form data for signature upload
        const formData = new FormData();
        if (signatureData.signature_file) {
            formData.append('signature_file', signatureData.signature_file);
        }
        if (signatureData.signature_type) {
            formData.append('signature_type', signatureData.signature_type);
        }
        if (signatureData.signature_position) {
            formData.append('signature_position', signatureData.signature_position);
        }

        router.post(route('admin.pengaduan.add-signature', id), formData, {
            preserveScroll: true,
            onSuccess: () => {
                router.reload();
            },
            onError: () => {
                // Error handling will be shown via flash messages
            },
            onFinish: () => {
                setIsProcessing(false);
            }
        });
    };

    // Handler for actions from reusable components
    const handleComponentAction = (action: string, pengaduanId: number, additionalData?: ComponentActionData) => {
        console.log('Component Action:', { action, pengaduanId, additionalData });

        try {
            switch (action) {
                case 'generate-pdf':
                    setIsProcessing(true);
                    handleGeneratePdf(pengaduanId);
                    break;
                case 'download-pdf': {
                    // Konsisten dengan halaman show - gunakan route download-pdf dengan cache busting
                    const timestamp = new Date().getTime();
                    window.open(route('admin.pengaduan.download-pdf', pengaduanId) + `?t=${timestamp}`, '_blank');
                    break;
                }
                case 'view-pdf': {
                    // Use the same preview pattern as kategori-surat
                    const form = document.createElement('form');
                    form.method = 'POST';
                    form.action = route('admin.pengaduan.preview-pdf', pengaduanId);
                    form.target = '_blank';

                    // Add CSRF token
                    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                    const csrfInput = document.createElement('input');
                    csrfInput.type = 'hidden';
                    csrfInput.name = '_token';
                    csrfInput.value = csrfToken;
                    form.appendChild(csrfInput);

                    // Submit the form
                    document.body.appendChild(form);
                    form.submit();
                    document.body.removeChild(form);
                    break;
                }
                case 'regenerate-pdf':
                    setIsProcessing(true);
                    handleGeneratePdf(pengaduanId);
                    break;
                case 'add-signature':
                    // For signature actions with data from SignatureActions component
                    setIsProcessing(true);
                    if (additionalData) {
                        handleAddSignature(pengaduanId, additionalData);
                    } else {
                        handleAddSignature(pengaduanId);
                    }
                    break;
                case 'verify':
                    handleVerify(pengaduanId);
                    break;
                case 'reject':
                    handleReject(pengaduanId);
                    break;
                case 'change-status':
                    handleChangeStatus(pengaduanId);
                    break;
                case 'accept':
                case 'approve':
                    // Handle accept/approve action
                    handleVerify(pengaduanId);
                    break;
                case 'decline':
                case 'deny':
                    // Handle decline/deny action
                    handleReject(pengaduanId);
                    break;
                default:
                    console.warn('Unknown action:', action);
                    // Let the component handle unknown actions itself
                    break;
            }
        } catch (error) {
            console.error('Error handling component action:', error);
            setIsProcessing(false);
        }
    };

    const handleBulkVerify = () => {
        if (selectedItems.length === 0) {
            return;
        }

        setModalState({
            isOpen: true,
            type: 'bulkVerify',
            pengaduanId: 0,
            pengaduan: null
        });
    };

    return (
        <AppLayout>
            <Head title="Pengaduan" />

            <div className="space-y-6 p-4">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Pengaduan</h1>
                        <p className="text-muted-foreground">
                            Kelola pengaduan dan laporan dari warga
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={route('admin.pengaduan.create')}>
                            <Plus className="h-4 w-4 mr-2" />
                            Tambah Pengaduan
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Laporan</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <p className="text-xs text-muted-foreground">
                                Laporan masuk
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Diajukan</CardTitle>
                            <MessageSquare className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.diajukan}</div>
                            <p className="text-xs text-muted-foreground">
                                Menunggu proses
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Diproses</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.diproses}</div>
                            <p className="text-xs text-muted-foreground">
                                Sedang ditindaklanjuti
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.selesai}</div>
                            <p className="text-xs text-muted-foreground">
                                Pengaduan selesai
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Ditolak</CardTitle>
                            <XCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.ditolak}</div>
                            <p className="text-xs text-muted-foreground">
                                Pengaduan ditolak
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Bulk Actions */}
                {selectedItems.length > 0 && (
                    <Card className="border-blue-200 bg-blue-50">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm text-blue-700">
                                {selectedItems.length} pengaduan dipilih
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="flex gap-2">
                                <Button
                                    onClick={handleBulkVerify}
                                    disabled={isProcessing}
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                >
                                    <Shield className="h-4 w-4 mr-2" />
                                    Verifikasi Semua
                                </Button>
                                <Button
                                    onClick={() => setSelectedItems([])}
                                    variant="outline"
                                    size="sm"
                                >
                                    Batal Pilih
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Data Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Daftar Pengaduan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Filter Controls */}
                        <div className="flex flex-col md:flex-row gap-4 mb-6">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Status</SelectItem>
                                    <SelectItem value="diajukan">Diajukan</SelectItem>
                                    <SelectItem value="diproses">Diproses</SelectItem>
                                    <SelectItem value="dalam_tindak_lanjut">Dalam Tindak Lanjut</SelectItem>
                                    <SelectItem value="selesai">Selesai</SelectItem>
                                    <SelectItem value="ditolak">Ditolak</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select value={prioritasFilter} onValueChange={setPrioritasFilter}>
                                <SelectTrigger className="w-full md:w-48">
                                    <SelectValue placeholder="Prioritas" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Prioritas</SelectItem>
                                    <SelectItem value="rendah">Rendah</SelectItem>
                                    <SelectItem value="sedang">Sedang</SelectItem>
                                    <SelectItem value="tinggi">Tinggi</SelectItem>
                                    <SelectItem value="darurat">Darurat</SelectItem>
                                </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={clearFilters}>
                                    Reset
                                </Button>
                            </div>
                        </div>

                        <DataTable
                            columns={columns}
                            data={pengaduan.data}
                            searchValue={searchTerm}
                            onSearchChange={handleSearch}
                            searchPlaceholder="Cari pengaduan..."
                            pagination={paginationMeta || undefined}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSortChange={(field, order) => {
                                router.get(route('admin.pengaduan.index'), {
                                    search: searchTerm || undefined,
                                    status: statusFilter === "all" ? "" : statusFilter,
                                    prioritas: prioritasFilter === "all" ? "" : prioritasFilter,
                                    sort_by: field,
                                    sort_order: order,
                                }, {
                                    preserveState: true,
                                    replace: true,
                                });
                            }}
                            onPageChange={(page) => {
                                router.get(route('admin.pengaduan.index'), {
                                    search: searchTerm || undefined,
                                    status: statusFilter === "all" ? "" : statusFilter,
                                    prioritas: prioritasFilter === "all" ? "" : prioritasFilter,
                                    sort_by: sortBy,
                                    sort_order: sortOrder,
                                    page: page,
                                }, {
                                    preserveState: true,
                                    replace: true,
                                });
                            }}
                            onPerPageChange={(perPage) => {
                                router.get(route('admin.pengaduan.index'), {
                                    search: searchTerm || undefined,
                                    status: statusFilter === "all" ? "" : statusFilter,
                                    prioritas: prioritasFilter === "all" ? "" : prioritasFilter,
                                    sort_by: sortBy,
                                    sort_order: sortOrder,
                                    per_page: perPage,
                                    page: 1,
                                }, {
                                    preserveState: true,
                                    replace: true,
                                });
                            }}
                            isServerSide={true}
                        />
                    </CardContent>
                </Card>

                {/* Confirmation Modal */}
                <ConfirmationModal
                    isOpen={modalState.isOpen}
                    onClose={closeModal}
                    onConfirm={handleModalConfirm}
                    type={modalState.type}
                    title={getModalTitle()}
                    description={getModalDescription()}
                    isLoading={isProcessing}
                    pengaduan={modalState.pengaduan || undefined}
                />
            </div>
        </AppLayout>
    );

    function getModalTitle(): string {
        switch (modalState.type) {
            case 'verify':
                return 'Verifikasi Pengaduan';
            case 'reject':
                return 'Tolak Pengaduan';
            case 'delete':
                return 'Hapus Pengaduan';
            case 'changeStatus':
                return 'Ubah Status Pengaduan';
            case 'bulkVerify':
                return 'Verifikasi Massal';
            default:
                return 'Konfirmasi';
        }
    }

    function getModalDescription(): string {
        const pengaduan = modalState.pengaduan;
        const judul = pengaduan?.judul || 'pengaduan ini';

        switch (modalState.type) {
            case 'verify':
                return `Apakah Anda yakin ingin memverifikasi pengaduan "${judul}"? Pengaduan akan berstatus diproses.`;
            case 'reject':
                return `Pengaduan "${judul}" akan ditolak. Silakan berikan alasan penolakan.`;
            case 'delete':
                return `Apakah Anda yakin ingin menghapus pengaduan "${judul}"? Tindakan ini tidak dapat dibatalkan.`;
            case 'changeStatus':
                return `Ubah status pengaduan "${judul}" ke status baru.`;
            case 'bulkVerify':
                return `Apakah Anda yakin ingin memverifikasi ${selectedItems.length} pengaduan sekaligus? Semua pengaduan akan berstatus diproses.`;
            default:
                return 'Apakah Anda yakin ingin melanjutkan?';
        }
    }
}
