<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class KegiatanCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection->map(function ($kegiatan) {
                return [
                    'id' => $kegiatan->id,
                    'judul' => $kegiatan->judul,
                    'deskripsi' => $kegiatan->deskripsi,
                    'kategori' => $kegiatan->kategori,
                    'tanggal_kegiatan' => $kegiatan->tanggal_kegiatan,
                    'waktu_mulai' => $kegiatan->waktu_mulai,
                    'waktu_selesai' => $kegiatan->waktu_selesai,
                    'lokasi' => $kegiatan->lokasi,
                    'status' => $kegiatan->status,
                    'is_published' => $kegiatan->is_published,
                    'created_at' => $kegiatan->created_at?->format('Y-m-d H:i:s'),
                    'updated_at' => $kegiatan->updated_at?->format('Y-m-d H:i:s'),

                    // Calculated fields
                    'kategori_label' => $kegiatan->kategori_label ?? $kegiatan->kategori,
                    'status_label' => $kegiatan->status_label ?? $kegiatan->status,
                    'status_color' => $kegiatan->status_color ?? 'gray',
                    'is_upcoming' => $kegiatan->is_upcoming ?? false,
                    'tanggal_formatted' => $kegiatan->tanggal_kegiatan ?
                        \Carbon\Carbon::parse($kegiatan->tanggal_kegiatan)->translatedFormat('d M Y') :
                        null,

                    // Relations
                    'created_by' => $kegiatan->createdBy ? [
                        'id' => $kegiatan->createdBy->id,
                        'name' => $kegiatan->createdBy->name,
                    ] : null,
                ];
            }),
            'meta' => [
                'current_page' => $this->currentPage(),
                'from' => $this->firstItem(),
                'last_page' => $this->lastPage(),
                'path' => $this->path(),
                'per_page' => $this->perPage(),
                'to' => $this->lastItem(),
                'total' => $this->total(),
            ],
            'links' => [
                'first' => $this->url(1),
                'last' => $this->url($this->lastPage()),
                'prev' => $this->previousPageUrl(),
                'next' => $this->nextPageUrl(),
            ],
        ];
    }
}
