import React from 'react';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    FileText,
    Download,
    Eye,
    MoreHorizontal
} from 'lucide-react';
import { Pengaduan } from '@/types/pengaduan';

interface PDFActionsProps {
    pengaduan: Pengaduan;
    variant?: 'button' | 'dropdown' | 'inline';
    size?: 'sm' | 'default' | 'lg';
    className?: string;
    onAction?: (action: string, pengaduanId: number) => void;
}

export default function PDFActions({
    pengaduan,
    variant = 'dropdown',
    size = 'sm',
    className = '',
    onAction
}: PDFActionsProps) {
    const handleGeneratePdf = () => {
        if (onAction) {
            onAction('generate-pdf', pengaduan.id);
        } else {
            router.post(route('admin.pengaduan.generate-pdf', pengaduan.id), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    router.reload();
                },
                onError: (errors) => {
                    console.error('PDF generation failed:', errors);
                }
            });
        }
    };

    const handleDownloadPdf = () => {
        if (onAction) {
            onAction('download-pdf', pengaduan.id);
        } else {
            const timestamp = new Date().getTime();
            window.open(route('admin.pengaduan.download-pdf', pengaduan.id) + `?t=${timestamp}`, '_blank');
        }
    };

    const handleViewPdf = () => {
        if (onAction) {
            onAction('view-pdf', pengaduan.id);
        } else {
            // Use the same preview pattern as kategori-surat
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = route('admin.pengaduan.preview-pdf', pengaduan.id);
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
        }
    };

    const hasPdf = !!pengaduan.pdf_path;

    if (variant === 'inline') {
        return (
            <div className={`flex gap-1 ${className}`}>
                {hasPdf ? (
                    <>
                        <Button
                            variant="outline"
                            size={size}
                            onClick={handleViewPdf}
                            className="text-blue-600 hover:text-blue-700"
                        >
                            <Eye className="h-3 w-3 mr-1" />
                            Lihat
                        </Button>
                        <Button
                            variant="outline"
                            size={size}
                            onClick={handleDownloadPdf}
                            className="text-green-600 hover:text-green-700"
                        >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                        </Button>
                    </>
                ) : (
                    <Button
                        variant="outline"
                        size={size}
                        onClick={handleGeneratePdf}
                        className="text-blue-600 hover:text-blue-700"
                    >
                        <FileText className="h-3 w-3 mr-1" />
                        Buat PDF
                    </Button>
                )}
            </div>
        );
    }

    if (variant === 'button') {
        return hasPdf ? (
            <Button
                variant="outline"
                size={size}
                onClick={handleDownloadPdf}
                className={`text-green-600 hover:text-green-700 ${className}`}
            >
                <Download className="h-3 w-3 mr-1" />
                Download PDF
            </Button>
        ) : (
            <Button
                variant="outline"
                size={size}
                onClick={handleGeneratePdf}
                className={`text-blue-600 hover:text-blue-700 ${className}`}
            >
                <FileText className="h-3 w-3 mr-1" />
                Buat PDF
            </Button>
        );
    }

    // Default dropdown variant
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size={size} className={className}>
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">PDF Actions</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {hasPdf ? (
                    <>
                        <DropdownMenuItem onClick={handleViewPdf}>
                            <Eye className="h-4 w-4 mr-2" />
                            Lihat PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleDownloadPdf}>
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                    </>
                ) : (
                    <DropdownMenuItem onClick={handleGeneratePdf}>
                        <FileText className="h-4 w-4 mr-2" />
                        Buat PDF
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
