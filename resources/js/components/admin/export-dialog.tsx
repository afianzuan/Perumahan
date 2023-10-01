import * as React from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, FileText, FileSpreadsheet } from "lucide-react"
import { DownloadTrigger } from "@/components/ui/download-trigger"

interface ExportDialogProps {
    children: React.ReactNode
    filters?: Record<string, string | number | boolean>
    totalRecords?: number
    baseUrl?: string
}

export function ExportDialog({
    children,
    filters = {},
    totalRecords = 0,
    baseUrl = 'admin.pembayaran-iuran.export'
}: ExportDialogProps) {
    const [isOpen, setIsOpen] = React.useState(false)
    const [format, setFormat] = React.useState<'excel' | 'pdf'>('excel')
    const [exportAll, setExportAll] = React.useState(false)

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Download className="h-5 w-5" />
                        Export Data
                    </DialogTitle>
                    <DialogDescription>
                        Pilih format dan opsi untuk mengekspor data
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                    {/* Format Selection */}
                    <div className="space-y-2">
                        <Label htmlFor="format">Format Export</Label>
                        <Select value={format} onValueChange={(value: 'excel' | 'pdf') => setFormat(value)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih format" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="excel">
                                    <div className="flex items-center gap-2">
                                        <FileSpreadsheet className="h-4 w-4" />
                                        Excel (.xlsx)
                                    </div>
                                </SelectItem>
                                <SelectItem value="pdf">
                                    <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        PDF (.pdf)
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Export Options */}
                    <div className="space-y-2">
                        <Label>Opsi Export</Label>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="exportAll"
                                checked={exportAll}
                                onCheckedChange={(checked) => setExportAll(checked as boolean)}
                            />
                            <Label htmlFor="exportAll" className="text-sm font-normal">
                                Export semua data ({totalRecords.toLocaleString()} record)
                            </Label>
                        </div>
                        {!exportAll && (
                            <p className="text-sm text-muted-foreground">
                                Hanya data pada halaman saat ini yang akan diekspor
                            </p>
                        )}
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Batal
                    </Button>
                    <DownloadTrigger
                        url={route(baseUrl)}
                        method="GET"
                        data={{
                            format,
                            ...filters,
                            ...(exportAll ? {} : { current_page_only: true })
                        }}
                        onSuccess={() => setIsOpen(false)}
                    >
                        Export
                    </DownloadTrigger>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
