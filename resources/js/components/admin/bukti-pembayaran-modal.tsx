import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Download,
    FileText,
    Camera,
    Eye,
    ExternalLink,
    ZoomIn,
    ZoomOut,
    RotateCw,
    Maximize2
} from 'lucide-react';

interface BuktiPembayaranModalProps {
    buktiPembayaran: string;
    kodePembayaran: string;
    nominal: number;
    tanggalPembayaran: string;
    metodePembayaran: string;
    namaWarga: string;
    jenisIuran: string;
    periode: string;
    children?: React.ReactNode;
}

export default function BuktiPembayaranModal({
    buktiPembayaran,
    kodePembayaran,
    nominal,
    tanggalPembayaran,
    metodePembayaran,
    namaWarga,
    jenisIuran,
    periode,
    children
}: BuktiPembayaranModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);

    const fileName = buktiPembayaran?.split('/').pop() || '';
    const fileUrl = `/storage/${buktiPembayaran}`;
    const isImage = fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);
    const isPDF = fileName.toLowerCase().includes('.pdf');

    const formatRupiah = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
    const handleRotate = () => setRotation(prev => (prev + 90) % 360);
    const handleReset = () => {
        setZoom(1);
        setRotation(0);
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = fileUrl;
        link.download = fileName;
        link.click();
    };

    if (!buktiPembayaran) {
        return (
            <div className="text-center py-8">
                <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Bukti pembayaran tidak tersedia</p>
                <p className="text-sm text-gray-500">Warga belum mengunggah bukti pembayaran</p>
            </div>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        Lihat Bukti
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Camera className="w-5 h-5" />
                        Bukti Pembayaran - {kodePembayaran}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex gap-6 h-full max-h-[calc(90vh-120px)]">
                    {/* Detail Pembayaran - Sidebar */}
                    <div className="w-80 border-r pr-6 space-y-4 overflow-y-auto">
                        <div className="space-y-3">
                            <div>
                                <label className="text-sm font-medium text-gray-600">Kode Pembayaran</label>
                                <p className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{kodePembayaran}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Nama Warga</label>
                                <p className="font-medium">{namaWarga}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Jenis Iuran</label>
                                <p>{jenisIuran}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Periode</label>
                                <p>{periode}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Nominal</label>
                                <p className="text-lg font-bold text-green-600">{formatRupiah(nominal)}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Tanggal Pembayaran</label>
                                <p>{tanggalPembayaran}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600">Metode Pembayaran</label>
                                <Badge variant="outline">{metodePembayaran}</Badge>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-3">
                            <div>
                                <label className="text-sm font-medium text-gray-600">Nama File</label>
                                <p className="text-sm break-all">{fileName}</p>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleDownload}
                                    className="flex-1"
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    Unduh
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => window.open(fileUrl, '_blank')}
                                    className="flex-1"
                                >
                                    <ExternalLink className="w-4 h-4 mr-2" />
                                    Buka
                                </Button>
                            </div>
                        </div>

                        {isImage && (
                            <>
                                <Separator />
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-gray-600">Kontrol Gambar</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleZoomIn}
                                            disabled={zoom >= 3}
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleZoomOut}
                                            disabled={zoom <= 0.5}
                                        >
                                            <ZoomOut className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleRotate}
                                        >
                                            <RotateCw className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleReset}
                                        >
                                            <Maximize2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    <div className="text-xs text-gray-500 text-center">
                                        Zoom: {Math.round(zoom * 100)}%
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Preview Area */}
                    <div className="flex-1 overflow-hidden">
                        <div className="h-full bg-gray-50 rounded-lg overflow-auto">
                            {isImage ? (
                                <div className="p-4 flex items-center justify-center min-h-full">
                                    <img
                                        src={fileUrl}
                                        alt="Bukti Pembayaran"
                                        className="max-w-full max-h-full object-contain shadow-lg rounded-lg"
                                        style={{
                                            transform: `scale(${zoom}) rotate(${rotation}deg)`,
                                            transition: 'transform 0.2s ease'
                                        }}
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                            const parent = target.parentElement;
                                            if (parent) {
                                                parent.innerHTML = `
                                                    <div class="text-center py-8">
                                                        <div class="w-16 h-16 mx-auto text-gray-400 mb-4">
                                                            <svg fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        </div>
                                                        <p class="text-gray-600">Tidak dapat memuat gambar</p>
                                                        <p class="text-sm text-gray-500">Gunakan tombol "Buka" untuk melihat file</p>
                                                    </div>
                                                `;
                                            }
                                        }}
                                    />
                                </div>
                            ) : isPDF ? (
                                <div className="p-8 text-center">
                                    <FileText className="w-24 h-24 mx-auto text-red-500 mb-4" />
                                    <p className="text-xl font-medium text-gray-700 mb-2">File PDF</p>
                                    <p className="text-gray-500 mb-6">
                                        Gunakan tombol "Buka" untuk melihat dokumen PDF
                                    </p>
                                    <Button
                                        onClick={() => window.open(fileUrl, '_blank')}
                                        size="lg"
                                    >
                                        <FileText className="w-5 h-5 mr-2" />
                                        Buka PDF
                                    </Button>
                                </div>
                            ) : (
                                <div className="p-8 text-center">
                                    <FileText className="w-24 h-24 mx-auto text-gray-400 mb-4" />
                                    <p className="text-xl font-medium text-gray-700 mb-2">File Dokumen</p>
                                    <p className="text-gray-500 mb-6">
                                        Gunakan tombol "Unduh" untuk mengunduh file
                                    </p>
                                    <Button
                                        onClick={handleDownload}
                                        size="lg"
                                    >
                                        <Download className="w-5 h-5 mr-2" />
                                        Unduh File
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
