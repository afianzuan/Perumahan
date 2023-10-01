import React, { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Upload,
    X,
    Save,
    AlertTriangle,
    FileSignature,
    User,
    Briefcase
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface DigitalSignatureModalProps {
    pengaduan: Pengaduan;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function DigitalSignatureModal({
    pengaduan,
    isOpen,
    onClose,
    onSuccess
}: DigitalSignatureModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [signatureFile, setSignatureFile] = useState<File | null>(null);
    const [signerName, setSignerName] = useState('');
    const [signerPosition, setSignerPosition] = useState('');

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

        setSignatureFile(file);
    };

    // Submit signature
    const handleSubmit = () => {
        if (!signatureFile) {
            alert('Pilih file tanda tangan terlebih dahulu');
            return;
        }

        if (!signerName.trim()) {
            alert('Nama penandatangan harus diisi');
            return;
        }

        if (!signerPosition.trim()) {
            alert('Jabatan penandatangan harus diisi');
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('signature_file', signatureFile);
        formData.append('signer_name', signerName.trim());
        formData.append('signer_position', signerPosition.trim());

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
        setSignatureFile(null);
        setSignerName('');
        setSignerPosition('');
        onClose();
    };

    const canSubmit = signatureFile !== null && signerName.trim() !== '' && signerPosition.trim() !== '';

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-3 text-xl font-semibold">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <FileSignature className="h-6 w-6 text-blue-600" />
                        </div>
                        Tanda Tangan Digital
                    </DialogTitle>
                    <DialogDescription className="text-base">
                        Tambahkan tanda tangan digital pada dokumen pengaduan {pengaduan.kode_pengaduan}.
                        {!pengaduan.pdf_path && (
                            <Alert className="mt-3 border-amber-200 bg-amber-50">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                <AlertDescription className="text-amber-800 font-medium">
                                    PDF belum tersedia. Generate PDF terlebih dahulu untuk menambahkan tanda tangan.
                                </AlertDescription>
                            </Alert>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Signature File Upload */}
                    <div className="space-y-3">
                        <Label className="text-sm font-medium flex items-center gap-2">
                            <Upload className="h-4 w-4" />
                            File Tanda Tangan
                        </Label>
                        <div className="space-y-2">
                            <Input
                                id="signature-file"
                                type="file"
                                accept="image/png,image/jpeg,image/jpg"
                                onChange={handleFileChange}
                                className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
                            />
                            <p className="text-xs text-muted-foreground">
                                Format: PNG, JPG, JPEG. Maksimal 2MB. Gunakan tanda tangan dengan background transparan untuk hasil terbaik.
                            </p>
                            {signatureFile && (
                                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                    <div className="flex-1">
                                        <div className="text-sm text-green-700 font-medium">
                                            {signatureFile.name}
                                        </div>
                                        <div className="text-xs text-green-600">
                                            {(signatureFile.size / 1024).toFixed(1)} KB • Siap digunakan
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Signer Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="signer-name" className="text-sm font-medium flex items-center gap-2">
                                <User className="h-4 w-4" />
                                Nama Penandatangan
                            </Label>
                            <Input
                                id="signer-name"
                                type="text"
                                placeholder="Masukkan nama lengkap"
                                value={signerName}
                                onChange={(e) => setSignerName(e.target.value)}
                                className="w-full"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="signer-position" className="text-sm font-medium flex items-center gap-2">
                                <Briefcase className="h-4 w-4" />
                                Jabatan
                            </Label>
                            <Input
                                id="signer-position"
                                type="text"
                                placeholder="Masukkan jabatan"
                                value={signerPosition}
                                onChange={(e) => setSignerPosition(e.target.value)}
                                className="w-full"
                            />
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h4 className="font-medium text-blue-900 mb-2">Informasi Tanda Tangan Digital</h4>
                        <ul className="text-sm text-blue-800 space-y-1">
                            <li>• Tanda tangan akan ditempatkan secara otomatis pada posisi yang sesuai dalam dokumen</li>
                            <li>• PDF akan di-generate ulang dengan tanda tangan terintegrasi</li>
                            <li>• Kode verifikasi unik akan dibuat untuk autentikasi dokumen</li>
                            <li>• Timestamp dan informasi penandatangan akan disimpan secara permanen</li>
                        </ul>
                    </div>

                    {/* Status Info */}
                    {pengaduan.digital_signature && (
                        <Alert className="border-amber-200 bg-amber-50">
                            <AlertTriangle className="h-5 w-5 text-amber-600" />
                            <AlertDescription className="text-amber-800 font-medium">
                                Dokumen sudah memiliki tanda tangan digital. Menambah tanda tangan baru akan mengganti yang lama.
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            {canSubmit ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span>Siap untuk ditandatangani</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                                    <span>Lengkapi semua field yang diperlukan</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <Button
                                variant="outline"
                                onClick={handleClose}
                                disabled={isSubmitting}
                            >
                                <X className="h-4 w-4 mr-2" />
                                Batal
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={!canSubmit || isSubmitting}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {isSubmitting ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Menandatangani...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Save className="h-4 w-4" />
                                        <span>Tandatangani Dokumen</span>
                                    </div>
                                )}
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
