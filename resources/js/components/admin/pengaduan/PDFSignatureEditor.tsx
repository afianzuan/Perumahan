import React, { useState, useRef, useCallback } from 'react';
import { router } from '@inertiajs/react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    PenTool,
    Upload,
    X,
    Save,
    AlertTriangle,
    FileText
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface PDFSignatureEditorProps {
    pengaduan: Pengaduan;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

interface SignaturePosition {
    x: number;
    y: number;
    page: number;
}

interface SignatureData {
    signature_type: 'digital' | 'upload';
    signature_file: File | null;
    position: SignaturePosition;
}

export default function PDFSignatureEditor({
    pengaduan,
    isOpen,
    onClose,
    onSuccess
}: PDFSignatureEditorProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [signatureData, setSignatureData] = useState<SignatureData>({
        signature_type: 'digital',
        signature_file: null,
        position: { x: 0, y: 0, page: 1 }
    });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const pdfViewerRef = useRef<HTMLDivElement>(null);
    const signatureRef = useRef<HTMLDivElement>(null);

    // Handle drag start
    const handleDragStart = useCallback((e: React.MouseEvent) => {
        if (!signatureRef.current) return;

        setIsDragging(true);
        const rect = signatureRef.current.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    }, []);

    // Handle drag move
    const handleDragMove = useCallback((e: React.MouseEvent) => {
        if (!isDragging || !pdfViewerRef.current || !signatureRef.current) return;

        const viewerRect = pdfViewerRef.current.getBoundingClientRect();
        const newX = e.clientX - viewerRect.left - dragOffset.x;
        const newY = e.clientY - viewerRect.top - dragOffset.y;

        // Ensure signature stays within PDF bounds
        const maxX = viewerRect.width - signatureRef.current.offsetWidth;
        const maxY = viewerRect.height - signatureRef.current.offsetHeight;

        const clampedX = Math.max(0, Math.min(newX, maxX));
        const clampedY = Math.max(0, Math.min(newY, maxY));

        setSignatureData(prev => ({
            ...prev,
            position: {
                ...prev.position,
                x: clampedX,
                y: clampedY
            }
        }));
    }, [isDragging, dragOffset]);

    // Handle drag end
    const handleDragEnd = useCallback(() => {
        setIsDragging(false);
    }, []);

    // Handle file upload
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        if (file) {
            // Validate file type
            const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
            if (!allowedTypes.includes(file.type)) {
                alert('File harus berformat PNG, JPG, atau JPEG');
                return;
            }

            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert('Ukuran file maksimal 2MB');
                return;
            }
        }

        setSignatureData(prev => ({ ...prev, signature_file: file }));
    };

    // Submit signature
    const handleSubmit = () => {
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('signature_type', signatureData.signature_type);
        formData.append('signature_position_x', signatureData.position.x.toString());
        formData.append('signature_position_y', signatureData.position.y.toString());
        formData.append('signature_page', signatureData.position.page.toString());

        if (signatureData.signature_type === 'upload' && signatureData.signature_file) {
            formData.append('signature_file', signatureData.signature_file);
        }

        router.post(route('admin.pengaduan.add-signature', pengaduan.id), formData, {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                if (onSuccess) onSuccess();
                router.reload();
            },
            onError: () => {
                // Error will be shown via flash messages
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    // Reset form when closing
    const handleClose = () => {
        setSignatureData({
            signature_type: 'digital',
            signature_file: null,
            position: { x: 0, y: 0, page: 1 }
        });
        onClose();
    };

    const canSubmit = signatureData.signature_type === 'digital' ||
        (signatureData.signature_type === 'upload' && signatureData.signature_file);

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-7xl max-h-[95vh] w-[95vw] h-[95vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <PenTool className="h-5 w-5" />
                        Tambah Tanda Tangan Digital
                    </DialogTitle>
                    <DialogDescription>
                        Pilih jenis tanda tangan dan posisi pada dokumen PDF. Drag signature box ke posisi yang diinginkan.
                        {!pengaduan.pdf_path && (
                            <span className="block mt-1 text-amber-600">
                                ⚠️ PDF belum tersedia. Generate PDF terlebih dahulu untuk melihat preview.
                            </span>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 xl:grid-cols-5 gap-0 h-[calc(100vh-160px)] overflow-hidden">
                    {/* Settings Panel */}
                    <div className="space-y-4 xl:col-span-1 overflow-y-auto pr-2 max-h-full bg-gray-50 border-r hidden xl:block p-4">
                        {/* Signature Type */}
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">Jenis Tanda Tangan</Label>
                            <RadioGroup
                                value={signatureData.signature_type}
                                onValueChange={(value) =>
                                    setSignatureData(prev => ({
                                        ...prev,
                                        signature_type: value as 'digital' | 'upload',
                                        signature_file: value === 'digital' ? null : prev.signature_file
                                    }))
                                }
                                className="space-y-2"
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="digital" id="digital" />
                                    <Label htmlFor="digital" className="flex items-center gap-2 cursor-pointer">
                                        <PenTool className="h-4 w-4" />
                                        Tanda Tangan Digital
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="upload" id="upload" />
                                    <Label htmlFor="upload" className="flex items-center gap-2 cursor-pointer">
                                        <Upload className="h-4 w-4" />
                                        Upload Gambar
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        {/* File Upload for signature */}
                        {signatureData.signature_type === 'upload' && (
                            <div className="space-y-2">
                                <Label htmlFor="signature-file" className="text-sm font-medium">
                                    File Tanda Tangan
                                </Label>
                                <Input
                                    id="signature-file"
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg"
                                    onChange={handleFileChange}
                                    className="cursor-pointer"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Format: PNG, JPG, JPEG. Maksimal 2MB.
                                </p>
                                {signatureData.signature_file && (
                                    <Badge variant="secondary" className="w-fit">
                                        {signatureData.signature_file.name}
                                    </Badge>
                                )}
                            </div>
                        )}

                        {/* Position Info */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">Posisi Tanda Tangan</Label>
                            <div className="text-xs space-y-1 text-muted-foreground">
                                <div>X: {Math.round(signatureData.position.x)}px</div>
                                <div>Y: {Math.round(signatureData.position.y)}px</div>
                                <div>Halaman: {signatureData.position.page}</div>
                            </div>
                        </div>

                        {/* Status Info */}
                        {pengaduan.digital_signature && (
                            <Alert>
                                <AlertTriangle className="h-4 w-4" />
                                <AlertDescription>
                                    Dokumen sudah memiliki tanda tangan. Menambah tanda tangan baru akan mengganti yang lama.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>

                    {/* PDF Preview Panel */}
                    <div className="xl:col-span-3">
                        <div className="space-y-2 h-full flex flex-col">
                            <Label className="text-sm font-medium">Preview Dokumen PDF</Label>
                            <div className="relative border-2 border-muted rounded-lg overflow-hidden flex-1" style={{ minHeight: '70vh' }}>
                                {/* PDF Iframe */}
                                {pengaduan.pdf_path ? (
                                    <>
                                        <iframe
                                            src={route('admin.pengaduan.view-pdf', pengaduan.id)}
                                            className="w-full h-full border-0"
                                            title="PDF Preview"
                                            onError={() => {
                                                console.error('Failed to load PDF');
                                            }}
                                        />
                                        {/* Alternative embed approach as fallback */}
                                        <noscript>
                                            <embed
                                                src={route('admin.pengaduan.view-pdf', pengaduan.id)}
                                                type="application/pdf"
                                                className="w-full h-full"
                                            />
                                        </noscript>
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-muted/5 flex items-center justify-center text-muted-foreground">
                                        <div className="text-center">
                                            <FileText className="h-16 w-16 mx-auto mb-2" />
                                            <p className="text-sm">PDF belum tersedia</p>
                                            <p className="text-xs">Generate PDF terlebih dahulu untuk melihat preview</p>
                                        </div>
                                    </div>
                                )}

                                {/* Signature Position Overlay */}
                                <div
                                    ref={pdfViewerRef}
                                    className="absolute inset-0 bg-transparent"
                                    style={{ pointerEvents: isDragging ? 'auto' : 'none' }}
                                    onMouseMove={handleDragMove}
                                    onMouseUp={handleDragEnd}
                                    onMouseLeave={handleDragEnd}
                                >
                                    {/* Draggable Signature Box */}
                                    <div
                                        ref={signatureRef}
                                        className={`absolute w-32 h-16 border-2 border-blue-500 bg-blue-500/20 rounded cursor-move flex items-center justify-center text-xs font-medium text-blue-700 backdrop-blur-sm ${isDragging ? 'shadow-lg z-50' : 'shadow z-40'
                                            }`}
                                        style={{
                                            left: `${signatureData.position.x}px`,
                                            top: `${signatureData.position.y}px`,
                                            pointerEvents: 'auto'
                                        }}
                                        onMouseDown={handleDragStart}
                                    >
                                        {signatureData.signature_type === 'digital' ? (
                                            <div className="text-center">
                                                <PenTool className="h-4 w-4 mx-auto mb-1" />
                                                <div>TTD Digital</div>
                                            </div>
                                        ) : (
                                            <div className="text-center">
                                                <Upload className="h-4 w-4 mx-auto mb-1" />
                                                <div>TTD Upload</div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Instructions */}
                                    <div className="absolute bottom-4 left-4 text-xs text-white bg-black/70 px-3 py-2 rounded-lg backdrop-blur-sm border border-white/20 shadow-lg">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                            <span>Drag kotak biru untuk mengatur posisi tanda tangan</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
                        <X className="h-4 w-4 mr-2" />
                        Batal
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!canSubmit || isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {isSubmitting ? (
                            'Menyimpan...'
                        ) : (
                            <>
                                <Save className="h-4 w-4 mr-2" />
                                Simpan Tanda Tangan
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
