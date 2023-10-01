import * as React from "react"
import { router } from "@inertiajs/react"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import {
    Edit,
    Trash2,
    Eye,
    MoreHorizontal,
    CheckCircle,
    XCircle,
    Clock,
    Copy,
    Users,
    UserPlus,
    MapPin
} from "lucide-react"
import { useState } from "react"
import { route } from "ziggy-js"
import { toast } from "sonner"

interface KartuKeluarga {
    id: number
    no_kk: string
    status_kk: 'active' | 'inactive' | 'moved'
    alamat?: string
    no_rumah?: string
    rt?: string
    rw?: string
    kelurahan?: string
    kecamatan?: string
    kota?: string
    jumlah_anggota?: number
}

interface KartuKeluargaActionsProps {
    kartuKeluarga: KartuKeluarga
    variant?: 'dropdown' | 'buttons'
    showView?: boolean
    showEdit?: boolean
    showDelete?: boolean
    showStatusActions?: boolean
    showCopyAddress?: boolean
    showMemberActions?: boolean
    showMapLink?: boolean
    onSuccess?: () => void
    className?: string
    triggerVariant?: 'default' | 'table' // New prop for trigger button style
}

export function KartuKeluargaActions({
    kartuKeluarga,
    variant = 'dropdown',
    showView = true,
    showEdit = true,
    showDelete = true,
    showStatusActions = true,
    showCopyAddress = false,
    showMemberActions = false,
    showMapLink = false,
    onSuccess,
    className = "",
    triggerVariant = 'default'
}: KartuKeluargaActionsProps) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [isChangingStatus, setIsChangingStatus] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [showStatusDialog, setShowStatusDialog] = useState(false)
    const [pendingStatus, setPendingStatus] = useState<'active' | 'inactive' | 'moved' | null>(null)

    const statusLabels = {
        active: 'Aktif',
        inactive: 'Tidak Aktif',
        moved: 'Pindah'
    }

    const handleView = () => {
        router.visit(route('admin.kartu-keluarga.show', kartuKeluarga.id))
    }

    const handleEdit = () => {
        router.visit(route('admin.kartu-keluarga.edit', kartuKeluarga.id))
    }

    const handleDelete = async () => {
        if (isDeleting) return

        setIsDeleting(true)
        router.delete(route('admin.kartu-keluarga.destroy', kartuKeluarga.id), {
            onSuccess: () => {
                toast.success('Kartu keluarga berhasil dihapus')
                onSuccess?.()
            },
            onError: () => {
                toast.error('Gagal menghapus kartu keluarga')
            },
            onFinish: () => {
                setIsDeleting(false)
                setShowDeleteDialog(false)
            }
        })
    }

    const handleChangeStatus = (status: 'active' | 'inactive' | 'moved') => {
        setPendingStatus(status)
        setShowStatusDialog(true)
    }

    const confirmStatusChange = async () => {
        if (!pendingStatus || isChangingStatus) return

        setIsChangingStatus(true)
        router.patch(route('admin.kartu-keluarga.update-status', kartuKeluarga.id),
            { status: pendingStatus },
            {
                onSuccess: () => {
                    toast.success(`Status kartu keluarga dan anggota keluarga berhasil diubah ke ${statusLabels[pendingStatus]}`)
                    onSuccess?.()
                },
                onError: () => {
                    toast.error("Gagal mengubah status kartu keluarga")
                },
                onFinish: () => {
                    setIsChangingStatus(false)
                    setShowStatusDialog(false)
                    setPendingStatus(null)
                }
            }
        )
    }

    const handleCopyAddress = async () => {
        const addressParts = [
            kartuKeluarga.alamat,
            kartuKeluarga.no_rumah ? `No. ${kartuKeluarga.no_rumah}` : '',
            `RT ${kartuKeluarga.rt}/RW ${kartuKeluarga.rw}`,
            kartuKeluarga.kelurahan,
            kartuKeluarga.kecamatan,
            kartuKeluarga.kota
        ].filter(Boolean) // Remove empty strings

        const address = addressParts.join(', ')

        try {
            await navigator.clipboard.writeText(address)
            toast.success("Alamat berhasil disalin ke clipboard")
        } catch {
            // Fallback untuk browser yang tidak mendukung clipboard API
            const textArea = document.createElement('textarea')
            textArea.value = address
            document.body.appendChild(textArea)
            textArea.select()
            try {
                document.execCommand('copy')
                toast.success("Alamat berhasil disalin ke clipboard")
            } catch {
                toast.error("Gagal menyalin alamat")
            }
            document.body.removeChild(textArea)
        }
    }

    const handleMapLink = () => {
        const address = `${kartuKeluarga.alamat}, ${kartuKeluarga.kelurahan}, ${kartuKeluarga.kecamatan}`
        window.open(`https://maps.google.com/?q=${encodeURIComponent(address)}`, '_blank')
    }

    const handleViewMembers = () => {
        router.visit(route('admin.warga.index', { no_kk: kartuKeluarga.no_kk }))
    }

    const handleAddMember = () => {
        router.visit(route('admin.warga.create', { no_kk: kartuKeluarga.no_kk }))
    }

    if (variant === 'buttons') {
        return (
            <div className={`flex items-center gap-2 ${className}`}>
                {showView && (
                    <Button variant="outline" size="sm" onClick={handleView}>
                        <Eye className="h-4 w-4 mr-2" />
                        Lihat
                    </Button>
                )}
                {showEdit && (
                    <Button variant="outline" size="sm" onClick={handleEdit}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                    </Button>
                )}
                {showDelete && (
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                        disabled={isDeleting}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        {isDeleting ? 'Menghapus...' : 'Hapus'}
                    </Button>
                )}

                {/* Status Action Buttons */}
                {showStatusActions && (
                    <>
                        {kartuKeluarga.status_kk !== 'active' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleChangeStatus('active')}
                                disabled={isChangingStatus}
                            >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Aktifkan
                            </Button>
                        )}
                        {kartuKeluarga.status_kk !== 'inactive' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleChangeStatus('inactive')}
                                disabled={isChangingStatus}
                            >
                                <XCircle className="h-4 w-4 mr-2" />
                                Non-aktifkan
                            </Button>
                        )}
                        {kartuKeluarga.status_kk !== 'moved' && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleChangeStatus('moved')}
                                disabled={isChangingStatus}
                            >
                                <Clock className="h-4 w-4 mr-2" />
                                Pindah
                            </Button>
                        )}
                    </>
                )}

                {/* Member Action Buttons */}
                {showMemberActions && (
                    <>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleAddMember}
                        >
                            <UserPlus className="h-4 w-4 mr-2" />
                            Tambah Anggota
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleViewMembers}
                        >
                            <Users className="h-4 w-4 mr-2" />
                            Lihat Anggota
                        </Button>
                    </>
                )}

                {/* Additional Action Buttons */}
                {showCopyAddress && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyAddress}
                    >
                        <Copy className="h-4 w-4 mr-2" />
                        Salin Alamat
                    </Button>
                )}

                {showMapLink && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMapLink}
                    >
                        <MapPin className="h-4 w-4 mr-2" />
                        Lihat di Maps
                    </Button>
                )}

                {/* Dialogs for button variant */}
                <ConfirmationModal
                    open={showDeleteDialog}
                    onOpenChange={setShowDeleteDialog}
                    title="Hapus Kartu Keluarga"
                    description={`Apakah Anda yakin ingin menghapus kartu keluarga ${kartuKeluarga.no_kk}?

⚠️ PERHATIAN: Tindakan ini akan menghapus kartu keluarga dan SEMUA anggota keluarga terkait secara permanen.

📊 Data yang akan dihapus:
• Kartu Keluarga ${kartuKeluarga.no_kk}
• ${kartuKeluarga.jumlah_anggota || 0} Anggota keluarga
• Riwayat pembayaran iuran terkait
• Data aktivitas lainnya

Data yang sudah dihapus tidak dapat dikembalikan.`}
                    confirmText="Ya, Hapus"
                    cancelText="Batal"
                    variant="destructive"
                    onConfirm={handleDelete}
                    loading={isDeleting}
                />

                <ConfirmationModal
                    open={showStatusDialog}
                    onOpenChange={setShowStatusDialog}
                    title="Ubah Status Kartu Keluarga"
                    description={pendingStatus ?
                        `Apakah Anda yakin ingin mengubah status kartu keluarga ${kartuKeluarga.no_kk} menjadi ${statusLabels[pendingStatus]}?\n\n⚠️ PERHATIAN: Perubahan ini akan mempengaruhi status SEMUA anggota keluarga dan mengubah status mereka menjadi ${statusLabels[pendingStatus]}.${pendingStatus === 'moved' ? '\n\n📅 Tanggal pindah akan dicatat secara otomatis untuk KK dan semua anggota keluarga.' : ''}` :
                        ''
                    }
                    confirmText="Ya, Ubah Status"
                    cancelText="Batal"
                    variant={pendingStatus === 'inactive' ? 'warning' : 'default'}
                    onConfirm={confirmStatusChange}
                    loading={isChangingStatus}
                />
            </div>
        )
    }

    // Dropdown variant
    return (
        <div className={className}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    {triggerVariant === 'table' ? (
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Buka menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button variant="outline" className="h-9 px-3">
                            <MoreHorizontal className="h-4 w-4 mr-2" />
                            Aksi
                        </Button>
                    )}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {showView && (
                        <DropdownMenuItem onClick={handleView}>
                            <Eye className="mr-2 h-4 w-4" />
                            Lihat Detail
                        </DropdownMenuItem>
                    )}

                    {showEdit && (
                        <DropdownMenuItem onClick={handleEdit}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                    )}

                    {showCopyAddress && (
                        <DropdownMenuItem onClick={handleCopyAddress}>
                            <Copy className="mr-2 h-4 w-4" />
                            Salin Alamat
                        </DropdownMenuItem>
                    )}

                    {showMapLink && (
                        <DropdownMenuItem onClick={handleMapLink}>
                            <MapPin className="mr-2 h-4 w-4" />
                            Lihat di Maps
                        </DropdownMenuItem>
                    )}

                    {showMemberActions && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Manajemen Anggota</DropdownMenuLabel>

                            <DropdownMenuItem onClick={handleAddMember}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Tambah Anggota
                            </DropdownMenuItem>

                            <DropdownMenuItem onClick={handleViewMembers}>
                                <Users className="mr-2 h-4 w-4" />
                                Lihat Anggota
                            </DropdownMenuItem>
                        </>
                    )}

                    {showStatusActions && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Status Kartu Keluarga</DropdownMenuLabel>

                            {kartuKeluarga.status_kk !== 'active' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus('active')}>
                                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                    Aktifkan
                                </DropdownMenuItem>
                            )}

                            {kartuKeluarga.status_kk !== 'inactive' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus('inactive')}>
                                    <XCircle className="mr-2 h-4 w-4 text-orange-600" />
                                    Non-aktifkan
                                </DropdownMenuItem>
                            )}

                            {kartuKeluarga.status_kk !== 'moved' && (
                                <DropdownMenuItem onClick={() => handleChangeStatus('moved')}>
                                    <Clock className="mr-2 h-4 w-4 text-blue-600" />
                                    Pindah
                                </DropdownMenuItem>
                            )}
                        </>
                    )}

                    {showDelete && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => setShowDeleteDialog(true)}
                                className="text-red-600 focus:text-red-600"
                            >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Hapus
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Dialogs for dropdown variant */}
            <ConfirmationModal
                open={showDeleteDialog}
                onOpenChange={setShowDeleteDialog}
                title="Hapus Kartu Keluarga"
                description={`Apakah Anda yakin ingin menghapus kartu keluarga ${kartuKeluarga.no_kk}?

⚠️ PERHATIAN: Tindakan ini akan menghapus kartu keluarga dan SEMUA anggota keluarga terkait secara permanen.

📊 Data yang akan dihapus:
• Kartu Keluarga ${kartuKeluarga.no_kk}
• ${kartuKeluarga.jumlah_anggota || 0} Anggota keluarga
• Riwayat pembayaran iuran terkait
• Data aktivitas lainnya

Data yang sudah dihapus tidak dapat dikembalikan.`}
                confirmText="Ya, Hapus"
                cancelText="Batal"
                variant="destructive"
                onConfirm={handleDelete}
                loading={isDeleting}
            />

            <ConfirmationModal
                open={showStatusDialog}
                onOpenChange={setShowStatusDialog}
                title="Ubah Status Kartu Keluarga"
                description={pendingStatus ?
                    `Apakah Anda yakin ingin mengubah status kartu keluarga ${kartuKeluarga.no_kk} menjadi ${statusLabels[pendingStatus]}?\n\n⚠️ PERHATIAN: Perubahan ini akan mempengaruhi status SEMUA anggota keluarga dan mengubah status mereka menjadi ${statusLabels[pendingStatus]}.${pendingStatus === 'moved' ? '\n\n📅 Tanggal pindah akan dicatat secara otomatis untuk KK dan semua anggota keluarga.' : ''}` :
                    ''
                }
                confirmText="Ya, Ubah Status"
                cancelText="Batal"
                variant={pendingStatus === 'inactive' ? 'warning' : 'default'}
                onConfirm={confirmStatusChange}
                loading={isChangingStatus}
            />
        </div>
    )
}
