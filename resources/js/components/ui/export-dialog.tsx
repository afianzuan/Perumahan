import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { FileText, Download } from "lucide-react"
import { DownloadTrigger } from "@/components/ui/download-trigger"

interface ExportDialogProps {
    children: React.ReactNode
    filters?: Record<string, string | number | boolean>
    totalRecords?: number
}

export function ExportDialog({ children, filters = {}, totalRecords = 0 }: ExportDialogProps) {
    const [open, setOpen] = React.useState(false)
    const [format, setFormat] = React.useState<'xlsx' | 'xls' | 'csv'>('xlsx')

    const getFormatDescription = (format: string) => {
        switch (format) {
            case 'xlsx':
                return 'Microsoft Excel 2007+ (.xlsx)'
            case 'xls':
                return 'Microsoft Excel 97-2003 (.xls)'
            case 'csv':
                return 'Comma Separated Values (.csv)'
            default:
                return 'Unknown format'
        }
    }

    const getFilterDescription = () => {
        const activeFilters = Object.entries(filters)
            .filter(([, value]) => value && value !== '')
            .map(([key, value]) => {
                switch (key) {
                    case 'search':
                        return `Pencarian: "${value}"`
                    case 'status':
                        return `Status: ${value}`
                    case 'jenis_kelamin':
                        return `Jenis Kelamin: ${value}`
                    case 'rt':
                        return `RT: ${value}`
                    case 'rw':
                        return `RW: ${value}`
                    default:
                        return `${key}: ${value}`
                }
            })

        return activeFilters.length > 0 ? activeFilters.join(', ') : 'Semua data'
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] sm:max-w-md mx-4">
                <DialogHeader>
                    <DialogTitle>Export Data Warga</DialogTitle>
                    <DialogDescription>
                        Pilih format file untuk mengekspor data warga
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Export Summary */}
                    <Card>
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm font-medium">Data yang akan diekspor</span>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                    Jumlah record: <span className="font-medium">{totalRecords}</span>
                                </p>
                                <p className="text-xs sm:text-sm text-muted-foreground">
                                    Filter: <span className="font-medium">{getFilterDescription()}</span>
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Format Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="format">Format File</Label>
                        <Select value={format} onValueChange={(value) => setFormat(value as 'xlsx' | 'xls' | 'csv')}>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih format" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="xlsx">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="default" className="bg-green-100 text-green-800">XLSX</Badge>
                                        <span>Excel 2007+</span>
                                    </div>
                                </SelectItem>
                                <SelectItem value="xls">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="default" className="bg-blue-100 text-blue-800">XLS</Badge>
                                        <span>Excel 97-2003</span>
                                    </div>
                                </SelectItem>
                                <SelectItem value="csv">
                                    <div className="flex items-center gap-2">
                                        <Badge variant="default" className="bg-orange-100 text-orange-800">CSV</Badge>
                                        <span>Comma Separated</span>
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                            {getFormatDescription(format)}
                        </p>
                    </div>

                    {/* Export Info */}
                    <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="p-3 sm:p-4">
                            <div className="flex items-start gap-2">
                                <Download className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                <div className="text-xs sm:text-sm">
                                    <p className="font-medium text-blue-900">Informasi Export</p>
                                    <p className="text-blue-700">
                                        File akan diunduh secara otomatis setelah proses export selesai.
                                        Pastikan browser Anda mengizinkan unduhan file.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                        Batal
                    </Button>
                    <DownloadTrigger
                        url={route('admin.warga.export')}
                        method="GET"
                        data={{
                            ...filters,
                            format,
                        }}
                        onSuccess={() => setOpen(false)}
                        className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                    >
                        Export Data
                    </DownloadTrigger>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
