import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { router } from "@inertiajs/react"
import { FileText, AlertCircle, CheckCircle, AlertTriangle, Settings, Upload, Eye } from "lucide-react"

interface ImportPreviewData {
    row_number: number
    data: {
        nik: string
        nama_lengkap: string
        jenis_kelamin: string
        tempat_lahir: string
        tanggal_lahir: string
        agama: string
        status_pernikahan: string
        pekerjaan: string
        pendidikan: string
        status_dalam_keluarga: string
        status_warga: string
        no_kk: string
        no_telp: string
        email: string
    }
    errors: string[]
    warnings: string[]
    status: 'valid' | 'warning' | 'error'
}

interface ImportPreviewResponse {
    success: boolean
    data: ImportPreviewData[]
    summary: {
        total_rows: number
        valid_rows: number
        error_rows: number
        warning_rows: number
    }
    errors: string[]
    warnings: string[]
}

interface ImportDialogProps {
    children: React.ReactNode
    onImportSuccess?: () => void
}

export function ImportDialog({ children, onImportSuccess }: ImportDialogProps) {
    const [open, setOpen] = React.useState(false)
    const [file, setFile] = React.useState<File | null>(null)
    const [preview, setPreview] = React.useState<ImportPreviewResponse | null>(null)
    const [loading, setLoading] = React.useState(false)
    const [importing, setImporting] = React.useState(false)
    const fileInputRef = React.useRef<HTMLInputElement>(null)

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0]
        if (selectedFile) {
            setFile(selectedFile)
            setPreview(null)
        }
    }

    const handlePreview = async () => {
        if (!file) return

        setLoading(true)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch(route('admin.warga.import.preview'), {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            })

            const data = await response.json()

            if (data.success) {
                setPreview(data)
                toast.success('Preview berhasil dimuat')
            } else {
                toast.error(data.message || 'Gagal memuat preview')
            }
        } catch (error) {
            console.error('Error previewing import:', error)
            toast.error('Gagal memuat preview')
        } finally {
            setLoading(false)
        }
    }

    const handleImport = async () => {
        if (!file || !preview) return

        setImporting(true)
        try {
            const formData = new FormData()
            formData.append('file', file)
            formData.append('confirmed', 'true')

            router.post(route('admin.warga.import'), formData, {
                onSuccess: () => {
                    toast.success('Data berhasil diimpor')
                    setOpen(false)
                    resetForm()
                    onImportSuccess?.()
                },
                onError: (errors) => {
                    console.error('Import errors:', errors)
                    toast.error('Gagal mengimpor data')
                },
            })
        } catch (error) {
            console.error('Error importing:', error)
            toast.error('Gagal mengimpor data')
        } finally {
            setImporting(false)
        }
    }

    const resetForm = () => {
        setFile(null)
        setPreview(null)
        setLoading(false)
        setImporting(false)
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleClose = () => {
        setOpen(false)
        resetForm()
    }

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen)
        if (!newOpen) {
            resetForm()
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'valid':
                return <Badge variant="default" className="bg-green-100 text-green-800">Valid</Badge>
            case 'warning':
                return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>
            case 'error':
                return <Badge variant="destructive">Error</Badge>
            default:
                return <Badge variant="outline">Unknown</Badge>
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] sm:max-w-6xl max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Import Data Warga</DialogTitle>
                    <DialogDescription>
                        Upload file Excel atau CSV untuk mengimpor data warga
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* File Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="file">Pilih File</Label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <Input
                                id="file"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={handleFileSelect}
                                ref={fileInputRef}
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                onClick={handlePreview}
                                disabled={!file || loading}
                                className="whitespace-nowrap w-full sm:w-auto"
                            >
                                {loading ? 'Memuat...' : 'Preview'}
                            </Button>
                        </div>
                        {file && (
                            <p className="text-sm text-muted-foreground">
                                File dipilih: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                            </p>
                        )}
                    </div>

                    {/* Preview Summary */}
                    {preview && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
                                <Card>
                                    <CardContent className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs sm:text-sm font-medium">Total Baris</p>
                                                <p className="text-lg font-bold">{preview.summary.total_rows}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                            <div>
                                                <p className="text-xs sm:text-sm font-medium">Valid</p>
                                                <p className="text-lg font-bold text-green-600">{preview.summary.valid_rows}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2">
                                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                            <div>
                                                <p className="text-xs sm:text-sm font-medium">Warning</p>
                                                <p className="text-lg font-bold text-yellow-600">{preview.summary.warning_rows}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardContent className="p-3 sm:p-4">
                                        <div className="flex items-center gap-2">
                                            <AlertCircle className="h-4 w-4 text-red-600" />
                                            <div>
                                                <p className="text-xs sm:text-sm font-medium">Error</p>
                                                <p className="text-lg font-bold text-red-600">{preview.summary.error_rows}</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Error/Warning Summary */}
                            {(preview.errors.length > 0 || preview.warnings.length > 0) && (
                                <div className="space-y-2">
                                    {preview.errors.length > 0 && (
                                        <Alert variant="destructive">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertTitle>Error ditemukan</AlertTitle>
                                            <AlertDescription>
                                                {preview.errors.slice(0, 5).map((error, index) => (
                                                    <div key={index} className="text-sm">{error}</div>
                                                ))}
                                                {preview.errors.length > 5 && (
                                                    <div className="text-sm font-medium">
                                                        Dan {preview.errors.length - 5} error lainnya...
                                                    </div>
                                                )}
                                            </AlertDescription>
                                        </Alert>
                                    )}

                                    {preview.warnings.length > 0 && (
                                        <Alert>
                                            <AlertTriangle className="h-4 w-4" />
                                            <AlertTitle>Warning ditemukan</AlertTitle>
                                            <AlertDescription>
                                                {preview.warnings.slice(0, 5).map((warning, index) => (
                                                    <div key={index} className="text-sm">{warning}</div>
                                                ))}
                                                {preview.warnings.length > 5 && (
                                                    <div className="text-sm font-medium">
                                                        Dan {preview.warnings.length - 5} warning lainnya...
                                                    </div>
                                                )}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                </div>
                            )}

                            {/* Preview Table */}
                            <div className="border rounded-lg">
                                <ScrollArea className="h-[250px] sm:h-[400px] w-full">
                                    <div className="min-w-[600px]">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-16">Baris</TableHead>
                                                    <TableHead className="w-20">Status</TableHead>
                                                    <TableHead>NIK</TableHead>
                                                    <TableHead>Nama Lengkap</TableHead>
                                                    <TableHead>L/P</TableHead>
                                                    <TableHead>Tempat Lahir</TableHead>
                                                    <TableHead>Tanggal Lahir</TableHead>
                                                    <TableHead>Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {preview.data.map((row) => (
                                                    <TableRow key={row.row_number}>
                                                        <TableCell className="font-mono text-sm">{row.row_number}</TableCell>
                                                        <TableCell>{getStatusBadge(row.status)}</TableCell>
                                                        <TableCell className="font-mono text-sm">{row.data.nik}</TableCell>
                                                        <TableCell>{row.data.nama_lengkap}</TableCell>
                                                        <TableCell>{row.data.jenis_kelamin}</TableCell>
                                                        <TableCell>{row.data.tempat_lahir}</TableCell>
                                                        <TableCell>{row.data.tanggal_lahir}</TableCell>
                                                        <TableCell>{row.data.status_warga}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </ScrollArea>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">
                        Batal
                    </Button>
                    {preview && (
                        <Button
                            onClick={handleImport}
                            disabled={importing || preview.summary.error_rows > 0}
                            className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                        >
                            {importing ? 'Mengimpor...' : 'Import Data'}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
