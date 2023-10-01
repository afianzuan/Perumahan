import React from 'react'
import { Head, router } from '@inertiajs/react'
import { ArrowLeft, Download, FileText, AlertCircle } from 'lucide-react'
import { Link } from '@inertiajs/react'
import { toast } from 'sonner'

import AppLayout from '@/layouts/app-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { WargaImportForm } from '@/components/warga-import-form'
import { DownloadTrigger } from '@/components/ui/download-trigger'
import { BreadcrumbItem } from '@/types'
import { ImportPreviewResponse } from '@/types/import'

const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: route("admin.dashboard") },
    { title: "Manajemen Warga", href: route("admin.warga.index") },
    { title: "Import Data Warga", href: route("admin.warga.import") },
]

export default function ImportWarga() {
    const [currentStep, setCurrentStep] = React.useState<'upload' | 'preview' | 'result'>('upload')
    const [preview, setPreview] = React.useState<ImportPreviewResponse | null>(null)
    const [selectedFile, setSelectedFile] = React.useState<File | null>(null)

    const handleImportSuccess = () => {
        // Reload page after successful import
        router.reload()
        toast.success("Import data warga berhasil!")

        // Auto redirect after 3 seconds
        setTimeout(() => {
            router.visit(route('admin.warga.index'))
        }, 3000)
    }

    const handleStepChange = (step: 'upload' | 'preview' | 'result') => {
        setCurrentStep(step)
    }

    const handlePreviewUpdate = (previewData: ImportPreviewResponse | null) => {
        setPreview(previewData)
    }

    const handleFileSelect = (file: File | null) => {
        setSelectedFile(file)
    }


    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Import Data Warga" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Link href={route('admin.warga.index')}>
                                <Button variant="ghost" size="sm" className="gap-1">
                                    <ArrowLeft className="h-4 w-4" />
                                    Kembali
                                </Button>
                            </Link>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Import Data Warga</h1>
                        <p className="text-muted-foreground">
                            Upload file Excel atau CSV untuk mengimport data warga secara bulk
                        </p>
                    </div>
                </div>

                {/* Instructions and Form Layout */}

                {currentStep === 'upload' ? (
                    // Two-column layout for upload step
                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Instructions Card */}
                        <div className="lg:col-span-1">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Panduan Import
                                    </CardTitle>
                                    <CardDescription>
                                        Ikuti langkah-langkah berikut untuk import data yang benar
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex gap-3">
                                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                                                1
                                            </div>
                                            <div>
                                                <div className="font-medium">Download Template</div>
                                                <div className="text-sm text-muted-foreground">
                                                    Unduh template Excel dengan format kolom yang benar
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                                                2
                                            </div>
                                            <div>
                                                <div className="font-medium">Isi Data</div>
                                                <div className="text-sm text-muted-foreground">
                                                    Lengkapi data warga sesuai kolom yang tersedia
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex gap-3">
                                            <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-sm font-medium">
                                                3
                                            </div>
                                            <div>
                                                <div className="font-medium">Upload & Import</div>
                                                <div className="text-sm text-muted-foreground">
                                                    Upload file dan review sebelum import
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <Alert>
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-sm">
                                            <div className="font-medium mb-1">Format Yang Didukung:</div>
                                            <ul className="space-y-1 text-xs">
                                                <li>• Excel (.xlsx, .xls) dan CSV (.csv)</li>
                                                <li>• Maksimal ukuran: 10MB</li>
                                                <li>• NIK dan No. KK harus unik</li>
                                                <li>• Format tanggal: YYYY-MM-DD</li>
                                            </ul>
                                        </AlertDescription>
                                    </Alert>

                                    <div className="pt-2">
                                        <DownloadTrigger
                                            url={route('admin.warga.template')}
                                            variant="default"
                                            className="w-full"
                                            onSuccess={() => toast.success('Template berhasil diunduh')}
                                            onError={() => toast.error('Gagal mengunduh template')}
                                        >
                                            <Download className="mr-2 h-4 w-4" />
                                            Download Template Excel
                                        </DownloadTrigger>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Import Form Card */}
                        <div className="lg:col-span-2">
                            <WargaImportForm
                                onImportSuccess={handleImportSuccess}
                                onStepChange={handleStepChange}
                                onPreviewUpdate={handlePreviewUpdate}
                                onFileSelect={handleFileSelect}
                                currentStep={currentStep}
                                preview={preview}
                                selectedFile={selectedFile}
                            />
                        </div>
                    </div>
                ) : (
                    // Full-width layout for preview and result steps
                    <div className="w-full">
                        <WargaImportForm
                            onImportSuccess={handleImportSuccess}
                            onStepChange={handleStepChange}
                            onPreviewUpdate={handlePreviewUpdate}
                            onFileSelect={handleFileSelect}
                            currentStep={currentStep}
                            preview={preview}
                            selectedFile={selectedFile}
                        />
                    </div>
                )}
            </div>
        </AppLayout>
    )
}
