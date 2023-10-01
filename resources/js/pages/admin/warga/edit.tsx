import * as React from "react"
import { Head } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { WargaForm } from "@/components/forms/warga-form"
import { BreadcrumbItem } from "@/types"
import type { WargaDisplay } from "@/types/warga"
import { KartuKeluargaOption } from "@/types/kartu-keluarga"

interface Props {
    warga: WargaDisplay
    kartuKeluarga: KartuKeluargaOption[]
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Manajemen Warga", href: route("admin.warga.index") },
    { title: "Edit Warga", href: "" },
]

export default function WargaEdit({ warga, kartuKeluarga }: Props) {
    const updatedBreadcrumbs = [
        ...breadcrumbs.slice(0, -1),
        { title: `Edit ${warga.nama_lengkap}`, href: route("admin.warga.edit", warga.id) },
    ]

    return (
        <AppLayout breadcrumbs={updatedBreadcrumbs}>
            <Head title={`Edit ${warga.nama_lengkap}`} />

            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold tracking-tight">Edit Warga</h1>
                    <p className="text-muted-foreground">
                        Perbarui data warga: {warga.nama_lengkap}
                    </p>
                </div>

                <WargaForm
                    warga={warga}
                    kartuKeluarga={kartuKeluarga}
                    mode="edit"
                />
            </div>
        </AppLayout>
    )
}
