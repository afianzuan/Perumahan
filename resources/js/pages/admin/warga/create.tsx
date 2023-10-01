import * as React from "react"
import { Head } from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { WargaForm } from "@/components/forms/warga-form"
import { BreadcrumbItem } from "@/types"
import { KartuKeluargaOption } from "@/types/kartu-keluarga"

interface Props {
    kartuKeluarga: KartuKeluargaOption[]
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("dashboard") },
    { title: "Manajemen Warga", href: route("admin.warga.index") },
    { title: "Tambah Warga", href: route("admin.warga.create") },
]

export default function WargaCreate({ kartuKeluarga }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Warga" />

            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold tracking-tight">Tambah Warga Baru</h1>
                    <p className="text-muted-foreground">
                        Tambahkan data warga baru ke dalam sistem
                    </p>
                </div>

                <WargaForm
                    kartuKeluarga={kartuKeluarga}
                    mode="create"
                />
            </div>
        </AppLayout>
    )
}
