import React from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    CheckCircle,
    AlertTriangle,
    FileImage,
    Target,
    Info
} from 'lucide-react';

export default function SignatureUploadGuide() {
    const tips = [
        {
            icon: <FileImage className="h-4 w-4" />,
            title: "Format File",
            description: "Gunakan PNG dengan latar transparan untuk hasil terbaik"
        },
        {
            icon: <Target className="h-4 w-4" />,
            title: "Posisi Optimal",
            description: "Letakkan di kanan bawah atau sesuai area kosong dokumen"
        },
        {
            icon: <CheckCircle className="h-4 w-4" />,
            title: "Kualitas Gambar",
            description: "Pastikan tanda tangan terlihat jelas dan tidak buram"
        }
    ];

    return (
        <div className="space-y-4">
            <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                    <strong>Panduan Upload Tanda Tangan:</strong> Upload gambar tanda tangan Anda dan atur posisinya dengan drag-and-drop untuk hasil yang optimal.
                </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {tips.map((tip, index) => (
                    <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start gap-2">
                            <div className="text-blue-600 mt-0.5">
                                {tip.icon}
                            </div>
                            <div>
                                <div className="font-medium text-blue-900 text-sm">
                                    {tip.title}
                                </div>
                                <div className="text-xs text-blue-700 mt-1">
                                    {tip.description}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                    <div className="text-sm">
                        <div className="font-medium text-amber-900">
                            Persyaratan File:
                        </div>
                        <ul className="text-amber-700 text-xs mt-1 space-y-1">
                            <li>• Format: PNG, JPG, JPEG</li>
                            <li>• Ukuran maksimal: 2MB</li>
                            <li>• Resolusi minimum: 200x100 pixel</li>
                            <li>• Latar belakang transparan (direkomendasikan)</li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <div className="text-sm">
                        <div className="font-medium text-green-900">
                            Langkah-langkah:
                        </div>
                        <ol className="text-green-700 text-xs mt-1 space-y-1">
                            <li>1. Pilih file gambar tanda tangan</li>
                            <li>2. Drag kotak biru ke posisi yang diinginkan</li>
                            <li>3. Klik "Simpan Tanda Tangan" untuk menerapkan</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    );
}
