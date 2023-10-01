<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\ResourceCollection;

class WargaCollection extends ResourceCollection
{
    /**
     * Transform the resource collection into an array.
     *
     * @return array<int|string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'data' => $this->collection->map(function ($warga) {
                return [
                    'id' => $warga->id,
                    'nik' => $warga->nik,
                    'nama_lengkap' => $warga->nama_lengkap,
                    'jenis_kelamin' => $warga->jenis_kelamin,
                    'tempat_lahir' => $warga->tempat_lahir,
                    'tanggal_lahir' => $warga->tanggal_lahir?->format('Y-m-d'),
                    'agama' => $warga->agama,
                    'status_pernikahan' => $warga->status_pernikahan,
                    'pekerjaan' => $warga->pekerjaan,
                    'pendidikan' => $warga->pendidikan,
                    'status_dalam_keluarga' => $warga->status_dalam_keluarga,
                    'status_warga' => $warga->status_warga,
                    'no_kk' => $warga->no_kk,
                    'no_telp' => $warga->no_telp,
                    'email' => $warga->email,
                    'umur' => $warga->umur,
                    'tgl_pindah' => $warga->tgl_pindah?->format('Y-m-d'),
                    'tgl_meninggal' => $warga->tgl_meninggal?->format('Y-m-d'),
                    'verified_at' => $warga->verified_at?->format('Y-m-d H:i:s'),
                    'verified_by' => $warga->verified_by,
                    'verification_notes' => $warga->verification_notes,
                    'created_at' => $warga->created_at?->format('Y-m-d H:i:s'),

                    // Simplified relations for table view
                    'kartu_keluarga' => $warga->kartuKeluarga ? [
                        'rt' => $warga->kartuKeluarga->rt,
                        'rw' => $warga->kartuKeluarga->rw,
                        'alamat' => $warga->kartuKeluarga->alamat,
                        'alamat_lengkap' => $warga->kartuKeluarga->alamat_lengkap,
                    ] : null,

                    'user' => $warga->user ? [
                        'name' => $warga->user->name,
                        'email' => $warga->user->email,
                    ] : null,

                    'verifier' => $warga->verifier ? [
                        'name' => $warga->verifier->name,
                        'email' => $warga->verifier->email,
                    ] : null,
                ];
            }),
            'meta' => [
                'current_page' => $this->currentPage(),
                'from' => $this->firstItem(),
                'last_page' => $this->lastPage(),
                'per_page' => $this->perPage(),
                'to' => $this->lastItem(),
                'total' => $this->total(),
                'prev_page_url' => $this->previousPageUrl(),
                'next_page_url' => $this->nextPageUrl(),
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
