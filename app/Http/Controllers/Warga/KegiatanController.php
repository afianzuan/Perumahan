<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Kegiatan;
use Inertia\Inertia;

class KegiatanController extends Controller
{
    /**
     * Display kegiatan detail for warga
     */
    public function show(Kegiatan $kegiatan)
    {
        // Check if kegiatan is published
        if (!$kegiatan->is_published) {
            abort(404);
        }

        // Load relationship data
        $kegiatan->load('createdBy:id,name');

        return Inertia::render('warga/kegiatan-detail', [
            'kegiatan' => [
                'id' => $kegiatan->id,
                'judul' => $kegiatan->judul,
                'deskripsi' => $kegiatan->deskripsi,
                'kategori' => $kegiatan->kategori,
                'kategori_label' => $kegiatan->kategori_label,
                'tanggal_kegiatan' => $kegiatan->tanggal_kegiatan,
                'waktu_mulai' => $kegiatan->waktu_mulai,
                'waktu_selesai' => $kegiatan->waktu_selesai,
                'lokasi' => $kegiatan->lokasi,
                'foto_kegiatan' => $kegiatan->foto_kegiatan,
                'status' => $kegiatan->status,
                'status_label' => $kegiatan->status_label,
                'status_color' => $kegiatan->status_color,
                'max_peserta' => $kegiatan->max_peserta,
                'catatan' => $kegiatan->catatan,
                'created_at' => $kegiatan->created_at->toISOString(),
                'created_by' => [
                    'name' => $kegiatan->createdBy->name ?? 'Admin',
                ],
            ],
        ]);
    }
}
