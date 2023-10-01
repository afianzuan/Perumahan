import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Users, FileText, User } from 'lucide-react';

interface KegiatanDetailModalProps {
    kegiatan: {
        id: number;
        judul: string;
        deskripsi: string;
        kategori: string;
        tanggal_kegiatan: string;
        waktu_mulai?: string;
        waktu_selesai?: string;
        lokasi?: string;
        foto_kegiatan?: string;
        foto_galeri?: string[];
        status: string;
        is_published: boolean;
        max_peserta?: number;
        catatan?: string;
        created_by: number;
        kategori_label?: string;
        status_label?: string;
        status_color?: string;
        is_upcoming?: boolean;
        formatted_date?: string;
        formatted_time?: string;
        is_today?: boolean;
    };
    trigger: React.ReactNode;
}

export default function KegiatanDetailModal({ kegiatan, trigger }: KegiatanDetailModalProps) {
    // Fungsi untuk mendapatkan warna badge berdasarkan kategori
    const getCategoryColor = (kategori: string) => {
        switch (kategori) {
            case 'sosial': return 'bg-green-100 text-green-800 hover:bg-green-200';
            case 'kerja_bakti': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
            case 'rapat': return 'bg-purple-100 text-purple-800 hover:bg-purple-200';
            case 'keamanan': return 'bg-red-100 text-red-800 hover:bg-red-200';
            case 'olahraga': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
            case 'keagamaan': return 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
        }
    };

    // Fungsi untuk mendapatkan warna status
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'terjadwal': return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
            case 'berlangsung': return 'bg-green-100 text-green-800 hover:bg-green-200';
            case 'selesai': return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
            case 'dibatalkan': return 'bg-red-100 text-red-800 hover:bg-red-200';
            default: return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <DialogTitle className="text-xl font-bold text-gray-900 mb-2">
                                {kegiatan.judul}
                            </DialogTitle>
                            <div className="flex gap-2 mb-3">
                                <Badge className={getCategoryColor(kegiatan.kategori)}>
                                    {kegiatan.kategori_label}
                                </Badge>
                                <Badge className={getStatusColor(kegiatan.status)}>
                                    {kegiatan.status_label}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Image Section */}
                    {kegiatan.foto_kegiatan && (
                        <div className="aspect-video relative overflow-hidden rounded-lg">
                            <img
                                src={kegiatan.foto_kegiatan}
                                alt={kegiatan.judul}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                        </div>
                    )}

                    {/* Description */}
                    <div>
                        <DialogDescription className="text-gray-700 leading-relaxed">
                            {kegiatan.deskripsi}
                        </DialogDescription>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Date & Time */}
                        <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                            <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                            <div>
                                <div className="font-medium text-blue-900">Tanggal & Waktu</div>
                                <div className="text-sm text-blue-700">
                                    {kegiatan.formatted_date}
                                </div>
                                {kegiatan.formatted_time && (
                                    <div className="text-sm text-blue-600 flex items-center gap-1 mt-1">
                                        <Clock className="w-4 h-4" />
                                        {kegiatan.formatted_time}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Location */}
                        {kegiatan.lokasi && (
                            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                                <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
                                <div>
                                    <div className="font-medium text-green-900">Lokasi</div>
                                    <div className="text-sm text-green-700">
                                        {kegiatan.lokasi}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Participants */}
                        {kegiatan.max_peserta && (
                            <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                                <Users className="w-5 h-5 text-purple-600 mt-0.5" />
                                <div>
                                    <div className="font-medium text-purple-900">Kapasitas</div>
                                    <div className="text-sm text-purple-700">
                                        Maksimal {kegiatan.max_peserta} peserta
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Status Info */}
                        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <User className="w-5 h-5 text-gray-600 mt-0.5" />
                            <div>
                                <div className="font-medium text-gray-900">Status Kegiatan</div>
                                <div className="text-sm text-gray-700">
                                    {kegiatan.status_label}
                                </div>
                                {kegiatan.is_upcoming && (
                                    <div className="text-xs text-blue-600 mt-1">
                                        ✓ Kegiatan akan datang
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    {kegiatan.catatan && (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-start gap-3">
                                <FileText className="w-5 h-5 text-yellow-600 mt-0.5" />
                                <div>
                                    <div className="font-medium text-yellow-900 mb-1">Catatan Penting</div>
                                    <div className="text-sm text-yellow-800">
                                        {kegiatan.catatan}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Photo Gallery */}
                    {kegiatan.foto_galeri && kegiatan.foto_galeri.length > 0 && (
                        <div>
                            <h4 className="font-medium text-gray-900 mb-3">Galeri Foto</h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {kegiatan.foto_galeri.map((foto, index) => (
                                    <div key={index} className="aspect-square relative overflow-hidden rounded-lg group cursor-pointer">
                                        <img
                                            src={foto}
                                            alt={`${kegiatan.judul} - ${index + 1}`}
                                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
