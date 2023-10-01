<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Kegiatan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class KegiatanController extends Controller
{
    /**
     * Return list of published kegiatan for landing page sections.
     */
    public function index(Request $request)
    {
        $limit = (int) $request->get('limit', 6);

        $kegiatan = Kegiatan::published()
            ->orderBy('tanggal_kegiatan')
            ->limit($limit)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'judul' => $item->judul,
                    'deskripsi' => $item->deskripsi,
                    'kategori' => $item->kategori,
                    'kategori_label' => $item->kategori_label,
                    'tanggal_kegiatan' => $item->tanggal_kegiatan->toDateString(),
                    'waktu_mulai' => $item->waktu_mulai?->format('H:i'),
                    'waktu_selesai' => $item->waktu_selesai?->format('H:i'),
                    'lokasi' => $item->lokasi,
                    'foto_kegiatan' => $item->foto_kegiatan ? Storage::url($item->foto_kegiatan) : null,
                    'foto_galeri' => $item->foto_galeri ? array_map(fn($path) => Storage::url($path), $item->foto_galeri) : [],
                    'status' => $item->status,
                    'status_label' => $item->status_label,
                    'status_color' => $item->status_color,
                    'max_peserta' => $item->max_peserta,
                    'catatan' => $item->catatan,
                    'created_by' => $item->created_by,
                    'formatted_date' => $item->tanggal_kegiatan->translatedFormat('l, d F Y'),
                    'formatted_time' => $item->waktu_mulai && $item->waktu_selesai
                        ? $item->waktu_mulai->format('H:i') . ' - ' . $item->waktu_selesai->format('H:i')
                        : $item->waktu_mulai?->format('H:i'),
                    'is_today' => $item->tanggal_kegiatan->isToday(),
                ];
            });

        return response()->json(['kegiatan' => $kegiatan]);
    }
}
