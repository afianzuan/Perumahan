<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class KartuKeluargaCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection->map(function ($kartuKeluarga) {
                return [
                    'id' => $kartuKeluarga->id,
                    'no_kk' => $kartuKeluarga->no_kk,
                    'kepala_keluarga_nik' => $kartuKeluarga->kepala_keluarga_nik,
                    'alamat' => $kartuKeluarga->alamat,
                    'alamat_lengkap' => $kartuKeluarga->alamat_lengkap,
                    'rt' => $kartuKeluarga->rt,
                    'rw' => $kartuKeluarga->rw,
                    'kelurahan' => $kartuKeluarga->kelurahan,
                    'kecamatan' => $kartuKeluarga->kecamatan,
                    'kota' => $kartuKeluarga->kota,
                    'provinsi' => $kartuKeluarga->provinsi,
                    'kode_pos' => $kartuKeluarga->kode_pos,
                    'no_rumah' => $kartuKeluarga->no_rumah,
                    'status_kk' => $kartuKeluarga->status_kk,
                    'status_label' => $this->getStatusLabel($kartuKeluarga->status_kk),
                    'tgl_pindah' => $kartuKeluarga->tgl_pindah?->format('Y-m-d'),
                    'jumlah_anggota' => $kartuKeluarga->jumlah_anggota,
                    'created_at' => $kartuKeluarga->created_at?->format('Y-m-d H:i:s'),
                    'updated_at' => $kartuKeluarga->updated_at?->format('Y-m-d H:i:s'),

                    // Basic kepala keluarga info
                    'kepala_keluarga' => $kartuKeluarga->kepalaKeluarga ? [
                        'nik' => $kartuKeluarga->kepalaKeluarga->nik,
                        'nama_lengkap' => $kartuKeluarga->kepalaKeluarga->nama_lengkap,
                        'jenis_kelamin' => $kartuKeluarga->kepalaKeluarga->jenis_kelamin,
                        'no_telp' => $kartuKeluarga->kepalaKeluarga->no_telp,
                    ] : null,
                ];
            }),
            'links' => $this->resource->links(),
            'meta' => [
                'current_page' => $this->resource->currentPage(),
                'from' => $this->resource->firstItem(),
                'to' => $this->resource->lastItem(),
                'last_page' => $this->resource->lastPage(),
                'per_page' => $this->resource->perPage(),
                'total' => $this->resource->total(),
                'prev_page_url' => $this->resource->previousPageUrl(),
                'next_page_url' => $this->resource->nextPageUrl(),
            ],
        ];
    }

    /**
     * Get status label for display
     */
    private function getStatusLabel(string $status): string
    {
        return match ($status) {
            'active' => 'Aktif',
            'moved' => 'Pindah',
            'inactive' => 'Tidak Aktif',
            default => $status
        };
    }
}
