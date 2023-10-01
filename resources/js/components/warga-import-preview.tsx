import * as React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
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
    Upload,
    AlertCircle,
    CheckCircle,
    AlertTriangle,
    Eye,
    ArrowLeft,
    Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
    ImportPreviewData,
    WargaImportPreviewProps
} from "@/types/import"

export function WargaImportPreview({
    preview,
    selectedRows,
    onSelectedRowsChange,
    onBackToUpload,
    onImport,
    isImporting = false
}: WargaImportPreviewProps) {
    const [selectAll, setSelectAll] = useState(false)

    const getRowStatus = (row: ImportPreviewData): 'valid' | 'warning' | 'error' => {
        if (row.errors.length > 0) return 'error'
        if (row.warnings.length > 0) return 'warning'
        return 'valid'
    }

    const handleSelectAll = (checked: boolean) => {
        setSelectAll(checked)
        if (checked && preview) {
            const validRows = preview.preview
                .filter(row => getRowStatus(row) !== 'error')
                .map(row => row.row_number)
            onSelectedRowsChange(validRows)
        } else {
            onSelectedRowsChange([])
        }
    }

    const handleSelectByStatus = (status: 'valid' | 'warning' | 'error', checked: boolean) => {
        if (!preview) return

        const targetRows = preview.preview
            .filter(row => getRowStatus(row) === status)
            .map(row => row.row_number)

        if (checked) {
            onSelectedRowsChange([...new Set([...selectedRows, ...targetRows])])
        } else {
            onSelectedRowsChange(selectedRows.filter(id => !targetRows.includes(id)))
        }
    }

    if (!preview) {
        return (
            <Card>
                <CardContent className="p-6 text-center">
                    <div className="space-y-4">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                        <p>Memuat preview data...</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    const { summary, preview: data = [], errors } = preview

    // Check if there are global errors or no data
    const hasGlobalErrors = errors && errors.length > 0
    const hasNoData = !Array.isArray(data) || data.length === 0
    const hasOnlyErrors = hasGlobalErrors || hasNoData

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Preview Data Import
                        </CardTitle>
                        <CardDescription>
                            {hasOnlyErrors ? "Review error sebelum melanjutkan" : "Periksa dan validasi data sebelum melakukan import"}
                        </CardDescription>
                    </div>
                    <Button variant="outline" onClick={onBackToUpload} type="button">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Ganti File
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Only show summary if we have valid data */}
                {!hasOnlyErrors && summary && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <div className="text-2xl font-bold">{summary.total_rows || 0}</div>
                                    <div className="text-sm text-muted-foreground">Total Baris</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <div className="text-2xl font-bold text-green-600">{summary.valid_rows || 0}</div>
                                    <div className="text-sm text-muted-foreground">Valid</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <div className="text-2xl font-bold text-yellow-600">{summary.warning_rows || 0}</div>
                                    <div className="text-sm text-muted-foreground">Warning</div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <div className="text-2xl font-bold text-red-600">{summary.error_rows || 0}</div>
                                    <div className="text-sm text-muted-foreground">Error</div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Show skipped empty rows info */}
                        {summary.empty_rows_skipped && summary.empty_rows_skipped > 0 && (
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    <strong>{summary.empty_rows_skipped}</strong> baris kosong telah dilewati secara otomatis.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                )}

                {/* Global Errors */}
                {hasGlobalErrors && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error dalam File</AlertTitle>
                        <AlertDescription>
                            <ul className="list-disc list-inside space-y-1">
                                {errors.map((error, index) => (
                                    <li key={index}>{error}</li>
                                ))}
                            </ul>
                        </AlertDescription>
                    </Alert>
                )}

                {/* No Data Message */}
                {hasNoData && !hasGlobalErrors && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Tidak Ada Data</AlertTitle>
                        <AlertDescription>
                            File tidak mengandung data yang valid untuk diimport. Pastikan file menggunakan format yang benar.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Only show selection controls and table if we have valid data */}
                {!hasOnlyErrors && data.length > 0 && (
                    <>
                        {/* Selection Controls */}
                        <div className="flex flex-col sm:flex-row gap-4 p-4 bg-muted/50 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="select-all"
                                    checked={selectAll}
                                    onCheckedChange={handleSelectAll}
                                />
                                <label htmlFor="select-all" className="text-sm font-medium">
                                    Pilih Semua ({selectedRows.length}/{data.length})
                                </label>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {summary && summary.valid_rows > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleSelectByStatus('valid', true)}
                                        className="text-green-600 border-green-200 hover:bg-green-50"
                                    >
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        Pilih Valid ({summary.valid_rows})
                                    </Button>
                                )}
                                {summary && summary.warning_rows > 0 && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleSelectByStatus('warning', true)}
                                        className="text-yellow-600 border-yellow-200 hover:bg-yellow-50"
                                    >
                                        <AlertTriangle className="h-3 w-3 mr-1" />
                                        Pilih Warning ({summary.warning_rows})
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onSelectedRowsChange([])}
                                >
                                    Batal Pilih Semua
                                </Button>
                            </div>
                        </div>

                        {/* Data Table */}
                        <div className="border rounded-lg">
                            <div className="overflow-x-auto max-h-96">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">
                                                <Checkbox
                                                    checked={selectAll}
                                                    onCheckedChange={handleSelectAll}
                                                />
                                            </TableHead>
                                            <TableHead className="w-16">#</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Nama</TableHead>
                                            <TableHead>NIK</TableHead>
                                            <TableHead>Tempat Lahir</TableHead>
                                            <TableHead>Tanggal Lahir</TableHead>
                                            <TableHead>Pesan</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {data.map((row: ImportPreviewData) => {
                                            const rowStatus = getRowStatus(row)
                                            const isSelected = selectedRows.includes(row.row_number)

                                            return (
                                                <TableRow
                                                    key={row.row_number}
                                                    className={cn(
                                                        isSelected && "bg-blue-50 border-blue-200",
                                                        rowStatus === 'error' && "bg-red-50",
                                                        rowStatus === 'warning' && "bg-yellow-50",
                                                        rowStatus === 'valid' && "bg-green-50"
                                                    )}
                                                >
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={isSelected}
                                                            onCheckedChange={(checked) => {
                                                                if (checked) {
                                                                    onSelectedRowsChange([...selectedRows, row.row_number])
                                                                } else {
                                                                    onSelectedRowsChange(selectedRows.filter(id => id !== row.row_number))
                                                                }
                                                            }}
                                                            disabled={rowStatus === 'error'}
                                                        />
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">
                                                        {row.row_number}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {rowStatus === 'valid' && (
                                                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                                    Valid
                                                                </Badge>
                                                            )}
                                                            {rowStatus === 'warning' && (
                                                                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                                                    Warning
                                                                </Badge>
                                                            )}
                                                            {rowStatus === 'error' && (
                                                                <Badge variant="destructive">
                                                                    <AlertCircle className="h-3 w-3 mr-1" />
                                                                    Error
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {row.data?.nama_lengkap || '-'}
                                                    </TableCell>
                                                    <TableCell className="font-mono">
                                                        {row.data?.nik || '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {row.data?.tempat_lahir || '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {row.data?.tanggal_lahir || '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="space-y-1">
                                                            {row.errors && row.errors.length > 0 && (
                                                                <div className="text-red-600 text-sm">
                                                                    {row.errors.map((error, idx) => (
                                                                        <div key={idx} className="flex items-start gap-1">
                                                                            <AlertCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                                                            <span>{error}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            {row.warnings && row.warnings.length > 0 && (
                                                                <div className="text-yellow-600 text-sm">
                                                                    {row.warnings.map((warning, idx) => (
                                                                        <div key={idx} className="flex items-start gap-1">
                                                                            <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                                                            <span>{warning}</span>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            {(!row.errors || row.errors.length === 0) && (!row.warnings || row.warnings.length === 0) && (
                                                                <div className="text-green-600 text-sm flex items-center gap-1">
                                                                    <CheckCircle className="h-3 w-3" />
                                                                    Data valid
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>

                        {/* Import Button */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4">
                            <Button
                                onClick={onImport}
                                disabled={isImporting || selectedRows.length === 0 || (summary && summary.error_rows > 0)}
                                className="flex-1"
                            >
                                {isImporting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Mengimport...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-4 w-4 mr-2" />
                                        Import {selectedRows.length} Data
                                    </>
                                )}
                            </Button>
                            <Button variant="outline" onClick={onBackToUpload} type="button">
                                Batal
                            </Button>
                        </div>

                        {summary && summary.error_rows > 0 && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Perbaiki error terlebih dahulu sebelum import
                                </AlertDescription>
                            </Alert>
                        )}
                    </>
                )}

                {/* Back button for error cases */}
                {hasOnlyErrors && (
                    <div className="flex justify-center pt-4">
                        <Button variant="outline" onClick={onBackToUpload} type="button">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali ke Upload
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
