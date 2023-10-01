import * as React from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FileText, Download } from "lucide-react"

interface PaymentProofModalProps {
    keuanganId: number
    wargaName: string
    metodePembayaran: string
    trigger?: React.ReactNode
}

export function PaymentProofModal({ keuanganId, wargaName, metodePembayaran, trigger }: PaymentProofModalProps) {
    const [isOpen, setIsOpen] = React.useState(false)

    const defaultTrigger = (
        <Button variant="outline" size="sm">
            <FileText className="mr-2 h-4 w-4" />
            Lihat Bukti
        </Button>
    )

    const viewUrl = route("admin.keuangan.view-payment-proof", keuanganId)
    const downloadUrl = route("admin.keuangan.download-payment-proof", keuanganId)

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {trigger || defaultTrigger}
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        Bukti Pembayaran Iuran
                    </DialogTitle>
                    <div className="text-sm text-muted-foreground">
                        <p>Warga: {wargaName}</p>
                        <p>Metode Pembayaran: {metodePembayaran}</p>
                    </div>
                </DialogHeader>

                <div className="flex flex-col gap-4">
                    {/* Action Buttons */}
                    <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" asChild>
                            <a href={downloadUrl} download>
                                <Download className="mr-2 h-4 w-4" />
                                Download
                            </a>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <a href={viewUrl} target="_blank" rel="noopener noreferrer">
                                <FileText className="mr-2 h-4 w-4" />
                                Buka di Tab Baru
                            </a>
                        </Button>
                    </div>

                    {/* Image/Document Preview */}
                    <div className="flex-1 min-h-[400px] max-h-[60vh] overflow-auto border rounded-lg bg-gray-50 dark:bg-gray-900">
                        <iframe
                            src={viewUrl}
                            className="w-full h-full min-h-[400px]"
                            title="Bukti Pembayaran"
                            style={{ border: 'none' }}
                        />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
