import React from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, CheckCircle, UserX } from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface FormData {
    catatan_admin?: string;
    status?: string;
    catatan?: string;
}

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (data?: FormData) => void;
    type: 'verify' | 'reject' | 'delete' | 'changeStatus' | 'bulkVerify';
    title: string;
    description: string;
    isLoading?: boolean;
    pengaduan?: Pengaduan;
}

export default function ConfirmationModal({
    isOpen,
    onClose,
    onConfirm,
    type,
    title,
    description,
    isLoading = false,
    pengaduan
}: ConfirmationModalProps) {
    const [formData, setFormData] = React.useState<FormData>({
        catatan_admin: '',
        status: '',
        catatan: ''
    });

    React.useEffect(() => {
        if (isOpen) {
            setFormData({
                catatan_admin: '',
                status: pengaduan?.status_penyelesaian || '',
                catatan: ''
            });
        }
    }, [isOpen, pengaduan]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onConfirm(formData);
    };

    const getIcon = () => {
        switch (type) {
            case 'verify':
                return <CheckCircle className="h-6 w-6 text-green-600" />;
            case 'reject':
                return <UserX className="h-6 w-6 text-red-600" />;
            case 'delete':
                return <AlertTriangle className="h-6 w-6 text-red-600" />;
            default:
                return <AlertTriangle className="h-6 w-6 text-yellow-600" />;
        }
    };

    const renderFormFields = () => {
        switch (type) {
            case 'reject':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="catatan_admin">Alasan Penolakan *</Label>
                            <Textarea
                                id="catatan_admin"
                                value={formData.catatan_admin}
                                onChange={(e) => setFormData({ ...formData, catatan_admin: e.target.value })}
                                placeholder="Masukkan alasan penolakan..."
                                required
                                rows={3}
                            />
                        </div>
                    </div>
                );

            case 'changeStatus':
                return (
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="status">Status Baru *</Label>
                            <select
                                id="status"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                            >
                                <option value="">Pilih Status</option>
                                <option value="diajukan">Diajukan</option>
                                <option value="diproses">Diproses</option>
                                <option value="dalam_tindak_lanjut">Dalam Tindak Lanjut</option>
                                <option value="selesai">Selesai</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="catatan_admin">Catatan Admin</Label>
                            <Textarea
                                id="catatan_admin"
                                value={formData.catatan_admin}
                                onChange={(e) => setFormData({ ...formData, catatan_admin: e.target.value })}
                                placeholder="Masukkan catatan (opsional)..."
                                rows={3}
                            />
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    const requiresForm = ['reject', 'changeStatus'].includes(type);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        {getIcon()}
                        {title}
                    </DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                {requiresForm ? (
                    <form onSubmit={handleSubmit}>
                        {renderFormFields()}
                        <DialogFooter className="mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                disabled={isLoading}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className={
                                    type === 'reject' || type === 'delete'
                                        ? 'bg-red-600 hover:bg-red-700'
                                        : 'bg-blue-600 hover:bg-blue-700'
                                }
                            >
                                {isLoading ? 'Loading...' : 'Konfirmasi'}
                            </Button>
                        </DialogFooter>
                    </form>
                ) : (
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isLoading}
                        >
                            Batal
                        </Button>
                        <Button
                            onClick={() => onConfirm()}
                            disabled={isLoading}
                            className={
                                type === 'delete'
                                    ? 'bg-red-600 hover:bg-red-700'
                                    : 'bg-green-600 hover:bg-green-700'
                            }
                        >
                            {isLoading ? 'Loading...' : 'Konfirmasi'}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
