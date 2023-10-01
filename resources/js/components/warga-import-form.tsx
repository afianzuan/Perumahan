import * as React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
    Upload,
    Eye,
    Loader2,
} from "lucide-react"
import { useOptimizedLoading } from "@/hooks/use-optimized-loading"
import { WargaImportPreview } from "@/components/warga-import-preview"
import { WargaImportResult } from "@/components/warga-import-result"
import {
    ImportPreviewData,
    ImportFormProps
} from "@/types/import"

const AVAILABLE_DELIMITERS = {
    ',': 'Koma (,)',
    ';': 'Titik koma (;)',
    '\t': 'Tab',
    '|': 'Pipe (|)',
    ':': 'Titik dua (:)',
}

const AVAILABLE_ENCODINGS = {
    'UTF-8': 'UTF-8',
    'ISO-8859-1': 'ISO-8859-1 (Latin-1)',
    'Windows-1252': 'Windows-1252',
    'ASCII': 'ASCII',
}

export function WargaImportForm({
    onImportSuccess,
    onStepChange,
    onPreviewUpdate,
    onFileSelect,
    currentStep: parentCurrentStep = 'upload',
    preview: parentPreview = null,
    selectedFile: parentSelectedFile = null
}: ImportFormProps) {
    // Use parent state instead of internal state
    const currentStep = parentCurrentStep
    const preview = parentPreview
    const file = parentSelectedFile

    const [isImporting, setIsImporting] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)
    const [selectedRows, setSelectedRows] = useState<number[]>([])

    // CSV specific options
    const [delimiter, setDelimiter] = useState(',')
    const [encoding, setEncoding] = useState('UTF-8')
    const [hasHeader, setHasHeader] = useState(true)

    const fileInputRef = useRef<HTMLInputElement>(null)
    const { startLoading: startFileLoading, stopLoading: stopFileLoading } = useOptimizedLoading()

    // Notify parent when step changes (simplified - no sync back)
    const notifyStepChange = useCallback((step: 'upload' | 'preview' | 'result') => {
        onStepChange?.(step)
    }, [onStepChange])

    // Only notify parent when step changes, don't sync back
    useEffect(() => {
        notifyStepChange(currentStep)
    }, [currentStep, notifyStepChange])

    // Handle step change when preview data is available
    useEffect(() => {
        if (preview && currentStep === 'upload') {
            onStepChange?.('preview')
        }
    }, [preview, currentStep, onStepChange])

    const resetForm = () => {
        // Clear preview and selected file before switching step
        onFileSelect?.(null)
        onPreviewUpdate?.(null)
        onStepChange?.('upload')
        setSelectedRows([])
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0]
        if (selectedFile) {
            onFileSelect?.(selectedFile)
        }
    }

    const handlePreview = async () => {
        if (!file) {
            return
        }

        

        setIsProcessing(true)
        startFileLoading()
        const formData = new FormData()
        formData.append('file', file)
        formData.append('delimiter', delimiter)
        formData.append('encoding', encoding)
        formData.append('has_header', hasHeader.toString())

        try {
            const response = await fetch('/admin/warga/import/preview', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            })

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`)
            }

            const result = await response.json()

            if (result.success) {
                // Add the config to the result for use in import
                result.config = {
                    delimiter,
                    encoding,
                    has_header: hasHeader,
                    date_format: 'Y-m-d'
                }

                // Store file info for later use
                result.fileInfo = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified
                }

                onPreviewUpdate?.(result)
                // Don't change step here, let useEffect handle it

                // Auto select valid rows if preview data exists
                if (Array.isArray(result.preview) && result.preview.length > 0) {
                    const validRows = result.preview
                        .filter((row: ImportPreviewData) => row.status !== 'error')
                        .map((row: ImportPreviewData) => row.row_number)
                    setSelectedRows(validRows)
                }
            } else {
                onPreviewUpdate?.(result)
                // Don't change step here, let useEffect handle it
                toast.error(result.message || 'Terdapat error dalam file')
            }
        } catch (error) {
            console.error('Preview error:', error)
            toast.error('Gagal memproses file: ' + (error as Error).message)
        } finally {
            setIsProcessing(false)
            stopFileLoading()
        }
    }

    const handleImport = async () => {
        if (!preview || selectedRows.length === 0) return

        if (!file) {
            toast.error('File tidak ditemukan. Silakan upload file lagi.')
            return
        }

        // Validate file matches preview
        if (preview.fileInfo &&
            (file.name !== preview.fileInfo.name ||
                file.size !== preview.fileInfo.size ||
                file.lastModified !== preview.fileInfo.lastModified)) {
            toast.error('File yang diupload berbeda dengan file preview. Silakan upload ulang.')
            return
        }

        setIsImporting(true)

        const formData = new FormData()
        formData.append('file', file)
        formData.append('selected_rows', JSON.stringify(selectedRows))
        formData.append('config', JSON.stringify(preview.config || {
            delimiter: ',',
            encoding: 'UTF-8',
            has_header: true,
            date_format: 'Y-m-d'
        }))



        try {
            const response = await fetch('/admin/warga/import/process-selection', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            })

            const result = await response.json()

            if (result.success) {
                toast.success(`Berhasil mengimport ${result.imported_count} data warga`)
                onStepChange?.('result')
                onImportSuccess?.()
            } else {
                toast.error(result.message || 'Gagal mengimport data')
            }
        } catch (error) {
            console.error('Import error:', error)
            toast.error('Gagal mengimport data')
        } finally {
            setIsImporting(false)
        }
    }

    const renderUploadForm = () => (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Import Data Warga
                </CardTitle>
                <CardDescription>
                    Upload file Excel atau CSV dengan data warga yang akan diimport
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* File Upload */}
                <div className="space-y-2">
                    <Label htmlFor="file">Pilih File Excel atau CSV</Label>
                    <Input
                        id="file"
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        onChange={handleFileSelect}
                        disabled={isProcessing}
                    />
                    <p className="text-sm text-muted-foreground">
                        Format yang didukung: Excel (.xlsx, .xls) dan CSV (.csv). Gunakan template yang tersedia di sebelah kiri.
                    </p>
                </div>

                {/* CSV Options - only show if CSV file selected */}
                {file?.name.endsWith('.csv') && (
                    <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                        <h4 className="font-medium">Pengaturan CSV</h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="delimiter">Pemisah</Label>
                                <Select value={delimiter} onValueChange={setDelimiter}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(AVAILABLE_DELIMITERS).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="encoding">Encoding</Label>
                                <Select value={encoding} onValueChange={setEncoding}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(AVAILABLE_ENCODINGS).map(([value, label]) => (
                                            <SelectItem key={value} value={value}>
                                                {label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="has_header"
                                checked={hasHeader}
                                onCheckedChange={(checked) => setHasHeader(checked === true)}
                            />
                            <Label htmlFor="has_header">File memiliki header</Label>
                        </div>
                    </div>
                )}

                {/* Action Button */}
                <div className="flex gap-3 pt-4">
                    <Button
                        onClick={handlePreview}
                        disabled={!file || isProcessing}
                        className="flex-1"
                    >
                        {isProcessing ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Memproses...
                            </>
                        ) : (
                            <>
                                <Eye className="h-4 w-4 mr-2" />
                                Preview Data
                            </>
                        )}
                    </Button>
                    {file && (
                        <Button
                            variant="outline"
                            onClick={resetForm}
                            disabled={isProcessing}
                        >
                            Reset
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    )

    return (
        <div className="w-full max-w-4xl mx-auto">
            {currentStep === 'upload' && renderUploadForm()}
            {currentStep === 'preview' && (
                <WargaImportPreview
                    preview={preview}
                    selectedRows={selectedRows}
                    onSelectedRowsChange={setSelectedRows}
                    onBackToUpload={resetForm}
                    onImport={handleImport}
                    isImporting={isImporting}
                />
            )}
            {currentStep === 'result' && (
                <WargaImportResult onReset={resetForm} />
            )}
        </div>
    )
}
