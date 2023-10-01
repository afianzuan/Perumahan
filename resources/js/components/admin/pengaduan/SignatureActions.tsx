import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    PenTool,
    MoreHorizontal,
    Shield
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';
import ProfessionalSignatureModal from './ProfessionalSignatureModal';

interface SignatureActionsProps {
    pengaduan: Pengaduan;
    variant?: 'button' | 'dropdown';
    size?: 'sm' | 'default' | 'lg';
    className?: string;
}

export default function SignatureActions({
    pengaduan,
    variant = 'button',
    size = 'default',
    className = ''
}: SignatureActionsProps) {
    const [isEditorOpen, setIsEditorOpen] = useState(false);

    const hasPdf = !!pengaduan.pdf_path;
    const hasSignature = !!pengaduan.digital_signature;

    const handleAddSignature = () => {
        if (!hasPdf) {
            alert('PDF belum tersedia. Buat PDF terlebih dahulu.');
            return;
        }
        // Selalu buka modal signature editor
        setIsEditorOpen(true);
    };

    const handleEditorSuccess = () => {
        setIsEditorOpen(false);
        // Reload halaman untuk refresh data menggunakan Inertia router
        router.reload();
    };

    if (variant === 'dropdown') {
        return (
            <>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size={size} className={className}>
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Signature Actions</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                            onClick={handleAddSignature}
                            disabled={!hasPdf}
                            className={hasSignature ? 'text-green-600' : ''}
                        >
                            <PenTool className="mr-2 h-4 w-4" />
                            {hasSignature ? 'Perbarui TTD' : 'Tambah TTD'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <ProfessionalSignatureModal
                    pengaduan={pengaduan}
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    onSuccess={handleEditorSuccess}
                />
            </>
        );
    }

    // Button variant
    return (
        <>
            <Button
                variant={hasSignature ? "default" : "outline"}
                size={size}
                className={className}
                onClick={handleAddSignature}
                disabled={!hasPdf}
            >
                {hasSignature ? (
                    <>
                        <Shield className="h-4 w-4 mr-2" />
                        TTD ✓
                    </>
                ) : (
                    <>
                        <PenTool className="h-4 w-4 mr-2" />
                        Tambah TTD
                    </>
                )}
            </Button>

            <ProfessionalSignatureModal
                pengaduan={pengaduan}
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSuccess={handleEditorSuccess}
            />
        </>
    );
}
