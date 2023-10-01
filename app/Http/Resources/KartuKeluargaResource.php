<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KartuKeluargaResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'no_kk' => $this->no_kk,
            'kepala_keluarga_nik' => $this->kepala_keluarga_nik,
            'nama_kepala_keluarga' => $this->nama_kepala_keluarga,
            'nama_istri' => $this->nama_istri,
            'nama_anak' => $this->nama_anak,
            'alamat' => $this->alamat,
            'alamat_lengkap' => $this->alamat_lengkap,
            'rt' => $this->rt,
            'rw' => $this->rw,
            'kelurahan' => $this->kelurahan,
            'kecamatan' => $this->kecamatan,
            'kota' => $this->kota,
            'provinsi' => $this->provinsi,
            'kode_pos' => $this->kode_pos,
            'no_rumah' => $this->no_rumah,
            'blok_rumah' => $this->blok_rumah,
            'status_rumah' => $this->status_rumah,
            'plat_kendaraan' => $this->plat_kendaraan,
            'status_kk' => $this->status_kk,
            'status_label' => $this->getStatusLabel(),
            'tgl_pindah' => $this->tgl_pindah?->format('Y-m-d'),
            'jumlah_anggota' => $this->jumlah_anggota,
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),

            // Relationships
            'kepala_keluarga' => $this->whenLoaded('kepalaKeluarga', function () {
                return [
                    'nik' => $this->kepalaKeluarga->nik,
                    'nama_lengkap' => $this->kepalaKeluarga->nama_lengkap,
                    'jenis_kelamin' => $this->kepalaKeluarga->jenis_kelamin,
                    'tempat_lahir' => $this->kepalaKeluarga->tempat_lahir,
                    'tanggal_lahir' => $this->kepalaKeluarga->tanggal_lahir?->format('Y-m-d'),
                    'agama' => $this->kepalaKeluarga->agama,
                    'status_pernikahan' => $this->kepalaKeluarga->status_pernikahan,
                    'pekerjaan' => $this->kepalaKeluarga->pekerjaan,
                    'no_telp' => $this->kepalaKeluarga->no_telp,
                    'email' => $this->kepalaKeluarga->email,
                ];
            }),

            'anggota_keluarga' => $this->whenLoaded('warga', function () {
                return $this->warga->map(function ($anggota) {
                    return [
                        'id' => $anggota->id,
                        'nik' => $anggota->nik,
                        'nama_lengkap' => $anggota->nama_lengkap,
                        'jenis_kelamin' => $anggota->jenis_kelamin,
                        'tempat_lahir' => $anggota->tempat_lahir,
                        'tanggal_lahir' => $anggota->tanggal_lahir?->format('Y-m-d'),
                        'umur' => $anggota->umur,
                        'agama' => $anggota->agama,
                        'status_pernikahan' => $anggota->status_pernikahan,
                        'pekerjaan' => $anggota->pekerjaan,
                        'pendidikan' => $anggota->pendidikan,
                        'status_dalam_keluarga' => $anggota->status_dalam_keluarga,
                        'status_warga' => $anggota->status_warga,
                        'no_telp' => $anggota->no_telp,
                        'email' => $anggota->email,
                    ];
                });
            }),
        ];
    }

    /**
     * Get status label for display
     */
    private function getStatusLabel(): string
    {
        return match ($this->status_kk) {
            'aktif' => 'Aktif',
            'pindah' => 'Pindah',
            'tidak_aktif' => 'Tidak Aktif',
            default => $this->status_kk
        };
    }
}
