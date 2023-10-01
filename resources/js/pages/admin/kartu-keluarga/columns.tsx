import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"
import type { KartuKeluarga } from "@/types/kartu-keluarga"
import { KartuKeluargaActions } from "@/components/kartu-keluarga/kartu-keluarga-actions"

const getStatusBadge = (status: string) => {
    const variants = {
        aktif: "default",
        pindah: "secondary",
        tidak_aktif: "outline",
    } as const

    return (
        <Badge variant={variants[status as keyof typeof variants] || "outline"}>
            {status === 'active' ? 'Aktif' : status === 'moved' ? 'Pindah' : 'Tidak Aktif'}
        </Badge>
    )
}

export const kartuKeluargaColumns: ColumnDef<KartuKeluarga>[] = [
    {
        accessorKey: "no_kk",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="h-8 px-2 lg:px-3"
                >
                    No KK
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => {
            return (
                <div className="font-mono text-sm">
                    {row.getValue("no_kk")}
                </div>
            )
        },
    },
    {
        accessorKey: "kepala_keluarga",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                    className="h-8 px-2 lg:px-3"
                >
                    Kepala Keluarga
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            )
        },
        cell: ({ row }) => {
            const kepalaKeluarga = row.original.kepala_keluarga
            return (
                <div>
                    <p className="font-medium">
                        {kepalaKeluarga?.nama_lengkap || '-'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {row.original.kepala_keluarga_nik}
                    </p>
                </div>
            )
        },
    },
    {
        accessorKey: "alamat",
        header: "Alamat",
        cell: ({ row }) => {
            const kk = row.original
            return (
                <div className="max-w-[200px]">
                    <p className="truncate">{kk.alamat}</p>
                    {kk.no_rumah && (
                        <p className="text-sm text-muted-foreground">
                            No. {kk.no_rumah}
                        </p>
                    )}
                </div>
            )
        },
    },
    {
        id: "rt_rw",
        header: "RT/RW",
        cell: ({ row }) => {
            const kk = row.original
            return (
                <div className="text-sm">
                    RT {kk.rt} / RW {kk.rw}
                </div>
            )
        },
    },
    {
        accessorKey: "kelurahan",
        header: "Kelurahan",
        cell: ({ row }) => {
            return (
                <div className="text-sm">
                    {row.getValue("kelurahan")}
                </div>
            )
        },
    },
    {
        id: "anggota_count",
        header: "Anggota",
        cell: ({ row }) => {
            const anggotaCount = row.original.jumlah_anggota || 0
            return (
                <div className="text-center">
                    <Badge variant="secondary">
                        {anggotaCount} orang
                    </Badge>
                </div>
            )
        },
    },
    {
        accessorKey: "status_kk",
        header: "Status",
        cell: ({ row }) => {
            return getStatusBadge(row.getValue("status_kk"))
        },
    },
    {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => {
            const kk = row.original
            return (
                <KartuKeluargaActions
                    kartuKeluarga={kk}
                    variant="dropdown"
                    showView={true}
                    showEdit={true}
                    showDelete={true}
                    showStatusActions={true}
                    showCopyAddress={true}
                    showMemberActions={true}
                    showMapLink={true}
                />
            )
        },
    },
]
