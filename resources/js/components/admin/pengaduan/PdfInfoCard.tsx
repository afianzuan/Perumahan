import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    FileText,
    Download,
    CheckCircle,
    XCircle,
    Clock,
    Shield,
    ExternalLink,
    AlertTriangle,
    Loader2
} from 'lucide-react';

interface PdfInfo {
    exists: boolean;
    path?: string;
    generated_at?: string;
    checksum?: string;
    verification: {
        valid: boolean;
        stored_checksum?: string;
        current_checksum?: string;
        message: string;
        error?: string;
    };
    signed: boolean;
    signature_metadata?: {
        signed_at: string;
        signed_by: string;
        signature_type: string;
        checksum_method: string;
    };
    file_exists: boolean;
}

interface PdfInfoCardProps {
    pdfInfo: PdfInfo;
    pengaduanId: number;
    canSign?: boolean;
    onAddSignature?: () => void;
    onGeneratePdf?: () => void;
    isGenerating?: boolean;
}

export default function PdfInfoCard({
    pdfInfo,
    pengaduanId,
    canSign = false,
    onAddSignature,
    onGeneratePdf,
    isGenerating = false
}: PdfInfoCardProps) {
    // Safety check for pdfInfo - but preserve the original structure
    const safePdfInfo = pdfInfo ? {
        exists: Boolean(pdfInfo.exists || pdfInfo.path || pdfInfo.file_exists),
        path: pdfInfo.path || null,
        generated_at: pdfInfo.generated_at || null,
        checksum: pdfInfo.checksum || null,
        verification: pdfInfo.verification || {
            valid: false,
            stored_checksum: null,
            current_checksum: null,
            message: 'PDF belum dibuat',
            error: null
        },
        signed: Boolean(pdfInfo.signed),
        signature_metadata: pdfInfo.signature_metadata || null,
        file_exists: Boolean(pdfInfo.file_exists)
    } : {
        exists: false,
        path: null,
        generated_at: null,
        checksum: null,
        verification: {
            valid: false,
            stored_checksum: null,
            current_checksum: null,
            message: 'PDF belum dibuat',
            error: null
        },
        signed: false,
        signature_metadata: null,
        file_exists: false
    };

    // Debug log to help identify the issue
    console.log('PdfInfoCard Debug:', {
        originalPdfInfo: pdfInfo,
        safePdfInfo: safePdfInfo,
        pengaduanId: pengaduanId
    });

    const getVerificationBadge = () => {
        // Check multiple conditions to determine if PDF exists
        const pdfExists = safePdfInfo.exists || safePdfInfo.path || safePdfInfo.file_exists || safePdfInfo.checksum;

        if (!pdfExists) {
            return (
                <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Belum Dibuat
                </Badge>
            );
        }

        if (safePdfInfo.exists && !safePdfInfo.file_exists) {
            return (
                <Badge variant="destructive" className="flex items-center gap-1">
                    <XCircle className="h-3 w-3" />
                    File Tidak Ditemukan
                </Badge>
            );
        }

        if (safePdfInfo.verification.valid) {
            return (
                <Badge variant="default" className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
                    <CheckCircle className="h-3 w-3" />
                    Valid & Terverifikasi
                </Badge>
            );
        } else if (pdfExists) {
            return (
                <Badge variant="outline" className="flex items-center gap-1 bg-yellow-100 text-yellow-800 border-yellow-200">
                    <AlertTriangle className="h-3 w-3" />
                    Perlu Verifikasi
                </Badge>
            );
        } else {
            return (
                <Badge variant="destructive" className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Tidak Valid
                </Badge>
            );
        }
    };

    const getSignatureBadge = () => {
        if (safePdfInfo.signed) {
            return (
                <Badge variant="default" className="flex items-center gap-1 bg-blue-100 text-blue-800 border-blue-200">
                    <Shield className="h-3 w-3" />
                    Sudah Ditandatangani
                </Badge>
            );
        } else {
            return (
                <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Belum Ditandatangani
                </Badge>
            );
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Informasi PDF & Keamanan
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Status PDF */}
                <div className="flex items-center justify-between">
                    <span className="font-medium">Status PDF:</span>
                    {getVerificationBadge()}
                </div>

                {/* Status Tanda Tangan */}
                <div className="flex items-center justify-between">
                    <span className="font-medium">Tanda Tangan:</span>
                    {getSignatureBadge()}
                </div>

                {/* Info PDF jika ada */}
                {(safePdfInfo.exists || safePdfInfo.path || safePdfInfo.file_exists || safePdfInfo.checksum) && (
                    <>
                        <div className="border-t pt-4 space-y-3">
                            <h4 className="font-medium text-sm">Detail PDF</h4>

                            {safePdfInfo.generated_at && (
                                <div className="text-sm">
                                    <span className="text-gray-600">Dibuat pada: </span>
                                    <span className="font-mono">
                                        {new Date(safePdfInfo.generated_at).toLocaleString('id-ID')}
                                    </span>
                                </div>
                            )}

                            {safePdfInfo.checksum && (
                                <div className="text-sm">
                                    <span className="text-gray-600">Checksum: </span>
                                    <span className="font-mono text-xs break-all bg-gray-100 p-1 rounded">
                                        {safePdfInfo.checksum}
                                    </span>
                                </div>
                            )}

                            <div className="text-sm">
                                <span className="text-gray-600">Verifikasi: </span>
                                <span className={safePdfInfo.verification.valid ? 'text-green-600' : 'text-red-600'}>
                                    {safePdfInfo.verification.message}
                                </span>
                            </div>

                            {safePdfInfo.path && (
                                <div className="text-sm">
                                    <span className="text-gray-600">Path: </span>
                                    <span className="font-mono text-xs break-all bg-gray-100 p-1 rounded">
                                        {safePdfInfo.path}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Info Tanda Tangan jika ada */}
                        {safePdfInfo.signed && safePdfInfo.signature_metadata && (
                            <div className="border-t pt-4 space-y-3">
                                <h4 className="font-medium text-sm">Detail Tanda Tangan</h4>

                                <div className="text-sm space-y-2">
                                    <div>
                                        <span className="text-gray-600">Ditandatangani oleh: </span>
                                        <span className="font-medium">{safePdfInfo.signature_metadata.signed_by}</span>
                                    </div>

                                    <div>
                                        <span className="text-gray-600">Waktu: </span>
                                        <span className="font-mono">
                                            {new Date(safePdfInfo.signature_metadata.signed_at).toLocaleString('id-ID')}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="text-gray-600">Metode: </span>
                                        <span className="font-mono">{safePdfInfo.signature_metadata.checksum_method}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="border-t pt-4 flex gap-2 flex-wrap">
                            {(safePdfInfo.file_exists || safePdfInfo.path) && (
                                <>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            // Use the same preview pattern as kategori-surat
                                            const form = document.createElement('form');
                                            form.method = 'POST';
                                            form.action = route('admin.pengaduan.preview-pdf', pengaduanId);
                                            form.target = '_blank';

                                            // Add CSRF token
                                            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
                                            const csrfInput = document.createElement('input');
                                            csrfInput.type = 'hidden';
                                            csrfInput.name = '_token';
                                            csrfInput.value = csrfToken;
                                            form.appendChild(csrfInput);

                                            // Submit the form
                                            document.body.appendChild(form);
                                            form.submit();
                                            document.body.removeChild(form);
                                        }}
                                        className="flex items-center gap-2"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                        Lihat PDF
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <a
                                            href={route('admin.pengaduan.download-pdf', pengaduanId)}
                                            className="flex items-center gap-2"
                                        >
                                            <Download className="h-4 w-4" />
                                            Download
                                        </a>
                                    </Button>
                                </>
                            )}

                            {canSign && !safePdfInfo.signed && onAddSignature && (
                                <Button
                                    variant="default"
                                    size="sm"
                                    onClick={onAddSignature}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                                >
                                    <Shield className="h-4 w-4" />
                                    Tambah Tanda Tangan
                                </Button>
                            )}
                        </div>
                    </>
                )}

                {/* Jika PDF belum ada */}
                {!(safePdfInfo.exists || safePdfInfo.path || safePdfInfo.file_exists || safePdfInfo.checksum) && (
                    <div className="text-center py-4 text-gray-500">
                        <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                        <p className="text-sm">PDF belum dibuat untuk pengaduan ini</p>
                        {onGeneratePdf ? (
                            <>
                                <p className="text-xs text-gray-400 mt-1">
                                    Klik tombol di bawah untuk membuat PDF
                                </p>
                                <Button
                                    onClick={onGeneratePdf}
                                    disabled={isGenerating}
                                    className="mt-3"
                                    size="sm"
                                >
                                    {isGenerating ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                            Membuat PDF...
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="h-4 w-4 mr-2" />
                                            Buat PDF
                                        </>
                                    )}
                                </Button>
                            </>
                        ) : (
                            <p className="text-xs text-gray-400 mt-1">
                                PDF akan dibuat otomatis saat pengaduan diajukan
                            </p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
