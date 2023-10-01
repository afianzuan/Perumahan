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
import { ScrollArea } from '@/components/ui/scroll-area';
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
    Shield
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface ProfessionalSignatureModalProps {
    pengaduan: Pengaduan;
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export default function ProfessionalSignatureModal({
    pengaduan,
    isOpen,
    onClose,
    onSuccess
}: ProfessionalSignatureModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [signatureFile, setSignatureFile] = useState<File | null>(null);
    const [signerName, setSignerName] = useState('Pengurus Perumahan Villa Wisdoro Permai');
    const [signerPosition, setSignerPosition] = useState('Pengurus');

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
        setSignerName('Pengurus Perumahan Villa Wisdoro Permai');
        setSignerPosition('Pengurus');
        onClose();
    };

    const canSubmit = signatureFile !== null && signerName.trim() !== '' && signerPosition.trim() !== '';

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[85vh]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-3 text-xl font-bold">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <FileSignature className="h-6 w-6 text-blue-600" />
                        </div>
                        Tanda Tangan Digital
                    </DialogTitle>
                    <DialogDescription className="text-base mt-2">
                        Upload tanda tangan digital untuk dokumen pengaduan <strong>{pengaduan.kode_pengaduan}</strong>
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

                <ScrollArea className="max-h-[50vh] px-1">
                    <div className="space-y-6 py-4 pr-4">
                        {/* Signer Information */}
                        <div className="space-y-4">
                            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                                <User className="h-5 w-5 text-gray-600" />
                                Informasi Penandatangan
                            </h4>

                            <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="signer-name">Nama Penandatangan</Label>
                                    <Input
                                        id="signer-name"
                                        value={signerName}
                                        onChange={(e) => setSignerName(e.target.value)}
                                        placeholder="Masukkan nama penandatangan"
                                        className="h-11"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="signer-position">Jabatan</Label>
                                    <Input
                                        id="signer-position"
                                        value={signerPosition}
                                        onChange={(e) => setSignerPosition(e.target.value)}
                                        placeholder="Masukkan jabatan penandatangan"
                                        className="h-11"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Signature File Upload */}
                        <div className="space-y-4">
                            <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                                <Upload className="h-5 w-5 text-gray-600" />
                                Upload Tanda Tangan
                            </h4>

                            <div className="space-y-3">
                                <Input
                                    id="signature-file"
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg"
                                    onChange={handleFileChange}
                                    className="cursor-pointer h-11 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />

                                <div className="text-sm text-gray-600">
                                    <p>• Format yang didukung: PNG, JPG, JPEG</p>
                                    <p>• Ukuran maksimal: 2MB</p>
                                    <p>• Untuk hasil terbaik, gunakan gambar dengan background transparan</p>
                                </div>

                                {signatureFile && (
                                    <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                        <Shield className="h-5 w-5 text-green-600" />
                                        <div className="flex-1">
                                            <div className="text-sm text-green-700 font-semibold">
                                                {signatureFile.name}
                                            </div>
                                            <div className="text-xs text-green-600">
                                                {(signatureFile.size / 1024).toFixed(1)} KB • Siap untuk ditandatangani
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Current Signature Status */}
                        {pengaduan.digital_signature && (
                            <Alert className="border-amber-200 bg-amber-50">
                                <AlertTriangle className="h-5 w-5 text-amber-600" />
                                <AlertDescription className="text-amber-800 font-medium">
                                    Dokumen sudah memiliki tanda tangan digital. Menambah tanda tangan baru akan mengganti yang lama.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </ScrollArea>

                <DialogFooter className="flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        {canSubmit ? (
                            <div className="flex items-center gap-2 text-green-600">
                                <Shield className="h-4 w-4" />
                                <span className="font-medium">Siap untuk ditandatangani</span>
                            </div>
                        ) : (
                            <span>Lengkapi semua field untuk melanjutkan</span>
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
                                    <span>Menyimpan...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Save className="h-4 w-4" />
                                    <span>Simpan Tanda Tangan</span>
                                </div>
                            )}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
