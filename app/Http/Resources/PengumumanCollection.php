<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class PengumumanCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection->map(function ($pengumuman) {
                return [
                    'id' => $pengumuman->id,
                    'judul' => $pengumuman->judul,
                    'konten' => $pengumuman->konten,
                    'tipe_pengumuman' => $pengumuman->tipe_pengumuman,
                    'target_audience' => $pengumuman->target_audience,
                    'is_published' => $pengumuman->is_published,
                    'publish_date' => $pengumuman->publish_date?->format('Y-m-d'),
                    'expire_date' => $pengumuman->expire_date?->format('Y-m-d'),
                    'send_telegram' => $pengumuman->send_telegram,
                    'telegram_sent_at' => $pengumuman->telegram_sent_at?->format('Y-m-d H:i:s'),
                    'created_at' => $pengumuman->created_at?->format('Y-m-d H:i:s'),
                    'updated_at' => $pengumuman->updated_at?->format('Y-m-d H:i:s'),

                    // Calculated fields
                    'is_aktif' => $pengumuman->is_aktif ?? false,
                    'tipe_pengumuman_label' => $pengumuman->tipe_pengumuman_label ?? $pengumuman->tipe_pengumuman,
                    'target_audience_label' => $pengumuman->target_audience_label ?? $pengumuman->target_audience,
                    'status_label' => $pengumuman->status_label ?? 'Unknown',

                    // Relations
                    'user' => $pengumuman->user ? [
                        'id' => $pengumuman->user->id,
                        'name' => $pengumuman->user->name,
                        'email' => $pengumuman->user->email,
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
