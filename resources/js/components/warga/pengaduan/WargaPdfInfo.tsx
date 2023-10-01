import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pengaduan } from '@/types/pengaduan';
import {
    FileText,
    Download,
    CheckCircle,
    Clock,
    Shield
} from 'lucide-react';

interface WargaPdfInfoProps {
    pengaduan: Pengaduan;
}

export default function WargaPdfInfo({ pengaduan }: WargaPdfInfoProps) {
    const hasPdf = Boolean(pengaduan.pdf_path);
    const isSigned = Boolean(pengaduan.signed_at);

    const getStatusBadge = () => {
        if (!hasPdf) {
            return (
                <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Sedang Diproses
                </Badge>
            );
        }

        if (isSigned) {
            return (
                <Badge variant="default" className="flex items-center gap-1 bg-green-100 text-green-800 border-green-200">
                    <Shield className="h-3 w-3" />
                    Resmi & Ditandatangani
                </Badge>
            );
        }

        return (
            <Badge variant="default" className="flex items-center gap-1 bg-blue-100 text-blue-800 border-blue-200">
                <CheckCircle className="h-3 w-3" />
                Tersedia
            </Badge>
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Dokumen PDF Pengaduan
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Status */}
                <div className="flex items-center justify-between">
                    <span className="font-medium">Status Dokumen:</span>
                    {getStatusBadge()}
                </div>

                {hasPdf && (
                    <>
                        {/* Info Dokumen */}
                        <div className="border-t pt-4 space-y-3">
                            <h4 className="font-medium text-sm">Informasi Dokumen</h4>

                            {pengaduan.pdf_generated_at && (
                                <div className="text-sm">
                                    <span className="text-gray-600">Dibuat pada: </span>
                                    <span className="font-mono">
                                        {new Date(pengaduan.pdf_generated_at).toLocaleString('id-ID')}
                                    </span>
                                </div>
                            )}

                            {pengaduan.pdf_checksum && (
                                <div className="text-sm">
                                    <span className="text-gray-600">ID Keamanan: </span>
                                    <span className="font-mono text-xs break-all bg-gray-100 p-1 rounded">
                                        {pengaduan.pdf_checksum.substring(0, 16)}...
                                    </span>
                                </div>
                            )}

                            <div className="text-sm p-3 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center gap-2 text-green-700">
                                    <CheckCircle className="h-4 w-4" />
                                    <span className="font-medium">Dokumen Terjamin</span>
                                </div>
                                <p className="text-green-600 text-xs mt-1">
                                    Dokumen ini dilindungi dengan checksum keamanan yang memastikan
                                    keaslian dan integritas data pengaduan Anda.
                                </p>
                            </div>
                        </div>

                        {/* Info Tanda Tangan */}
                        {isSigned && pengaduan.signature_metadata && (
                            <div className="border-t pt-4 space-y-3">
                                <h4 className="font-medium text-sm">Tanda Tangan Digital</h4>

                                <div className="text-sm space-y-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="flex items-center gap-2 text-blue-700 font-medium">
                                        <Shield className="h-4 w-4" />
                                        Dokumen Resmi
                                    </div>

                                    {(() => {
                                        const metadata = pengaduan.signature_metadata as Record<string, unknown>;
                                        return (
                                            <>
                                                <div>
                                                    <span className="text-gray-600">Ditandatangani oleh: </span>
                                                    <span className="font-medium">{(metadata?.signed_by as string) || 'Admin'}</span>
                                                </div>

                                                <div>
                                                    <span className="text-gray-600">Waktu: </span>
                                                    <span className="font-mono">
                                                        {metadata?.signed_at ?
                                                            new Date(metadata.signed_at as string).toLocaleString('id-ID') :
                                                            pengaduan.signed_at ?
                                                                new Date(pengaduan.signed_at).toLocaleString('id-ID') :
                                                                'Tidak diketahui'
                                                        }
                                                    </span>
                                                </div>
                                            </>
                                        );
                                    })()}

                                    <p className="text-blue-600 text-xs mt-2">
                                        Dokumen ini telah ditandatangani secara digital oleh petugas berwenang
                                        dan memiliki kekuatan hukum yang sah.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="border-t pt-4 flex gap-2">
                            <Button
                                variant="default"
                                size="sm"
                                asChild
                                className="flex-1"
                            >
                                <a
                                    href={route('warga.pengaduan.download-pdf', pengaduan.id)}
                                    className="flex items-center justify-center gap-2"
                                >
                                    <Download className="h-4 w-4" />
                                    Download PDF
                                </a>
                            </Button>
                        </div>
                    </>
                )}

                {/* Jika PDF belum ada */}
                {!hasPdf && (
                    <div className="text-center py-6 text-gray-500">
                        <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                        <p className="text-sm font-medium">Dokumen Sedang Diproses</p>
                        <p className="text-xs text-gray-400 mt-1">
                            PDF dokumen pengaduan telah otomatis dibuat dan akan segera tersedia
                        </p>

                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-left">
                            <h5 className="font-medium text-blue-900 text-sm">Yang telah Anda dapatkan:</h5>
                            <ul className="text-xs text-blue-700 mt-2 space-y-1">
                                <li>• Dokumen PDF resmi telah dibuat otomatis</li>
                                <li>• Nomor pengaduan dan detail lengkap tersimpan</li>
                                <li>• Siap untuk ditandatangani oleh petugas</li>
                                <li>• Jaminan keamanan dengan checksum</li>
                            </ul>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
