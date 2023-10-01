import React, { useState } from 'react';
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
import PDFSignatureEditor from './PDFSignatureEditor';

interface SignatureActionsProps {
    pengaduan: Pengaduan;
    variant?: 'button' | 'dropdown';
    size?: 'sm' | 'default' | 'lg';
    className?: string;
    onAction?: (action: string, pengaduanId: number) => void;
}

export default function SignatureActions({
    pengaduan,
    variant = 'button',
    size = 'default',
    className = '',
    onAction
}: SignatureActionsProps) {
    const [isEditorOpen, setIsEditorOpen] = useState(false);

    const hasPdf = !!pengaduan.pdf_path;
    const hasSignature = !!pengaduan.digital_signature;

    const handleAddSignature = () => {
        if (!hasPdf) {
            alert('PDF belum tersedia. Buat PDF terlebih dahulu.');
            return;
        }
        if (onAction) {
            onAction('add-signature', pengaduan.id);
        } else {
            setIsEditorOpen(true);
        }
    };

    const handleEditorSuccess = () => {
        setIsEditorOpen(false);
        // Trigger page reload or data refresh if needed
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

                <PDFSignatureEditor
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

            <PDFSignatureEditor
                pengaduan={pengaduan}
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSuccess={handleEditorSuccess}
            />
        </>
    );
}
