<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WargaResource extends JsonResource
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
            'nik' => $this->nik,
            'nama_lengkap' => $this->nama_lengkap,
            'jenis_kelamin' => $this->jenis_kelamin,
            'tempat_lahir' => $this->tempat_lahir,
            'tanggal_lahir' => $this->tanggal_lahir?->format('Y-m-d'),
            'tempat_tanggal_lahir' => $this->tempat_tanggal_lahir,
            'agama' => $this->agama,
            'status_pernikahan' => $this->status_pernikahan,
            'pekerjaan' => $this->pekerjaan,
            'pendidikan' => $this->pendidikan,
            'status_dalam_keluarga' => $this->status_dalam_keluarga,
            'status_warga' => $this->status_warga,
            'status_label' => $this->status_label,
            'no_kk' => $this->no_kk,
            'no_telp' => $this->no_telp,
            'email' => $this->email,
            'umur' => $this->umur,
            'tgl_pindah' => $this->tgl_pindah?->format('Y-m-d'),
            'tgl_meninggal' => $this->tgl_meninggal?->format('Y-m-d'),
            'verified_at' => $this->verified_at?->format('Y-m-d H:i:s'),
            'verified_by' => $this->verified_by,
            'verification_notes' => $this->verification_notes,
            'created_at' => $this->created_at?->format('Y-m-d H:i:s'),
            'updated_at' => $this->updated_at?->format('Y-m-d H:i:s'),

            // Relationships
            'user' => $this->whenLoaded('user', function () {
                return [
                    'id' => $this->user->id,
                    'name' => $this->user->name,
                    'email' => $this->user->email,
                ];
            }),

            'verifier' => $this->whenLoaded('verifier', function () {
                return [
                    'id' => $this->verifier->id,
                    'name' => $this->verifier->name,
                    'email' => $this->verifier->email,
                ];
            }),

            'kartu_keluarga' => $this->whenLoaded('kartuKeluarga', function () {
                return [
                    'no_kk' => $this->kartuKeluarga->no_kk,
                    'rt' => $this->kartuKeluarga->rt,
                    'rw' => $this->kartuKeluarga->rw,
                    'alamat' => $this->kartuKeluarga->alamat,
                    'alamat_lengkap' => $this->kartuKeluarga->alamat_lengkap, // This will use the accessor
                    'kelurahan' => $this->kartuKeluarga->kelurahan,
                    'kecamatan' => $this->kartuKeluarga->kecamatan,
                    'kota' => $this->kartuKeluarga->kota,
                    'provinsi' => $this->kartuKeluarga->provinsi,
                    'jumlah_anggota' => $this->kartuKeluarga->jumlah_anggota,
                    'kepala_keluarga' => $this->whenLoaded('kartuKeluarga.kepalaKeluarga', function () {
                        return [
                            'nik' => $this->kartuKeluarga->kepalaKeluarga->nik,
                            'nama_lengkap' => $this->kartuKeluarga->kepalaKeluarga->nama_lengkap,
                        ];
                    }),
                    'anggota_keluarga' => $this->whenLoaded('kartuKeluarga.warga', function () {
                        return $this->kartuKeluarga->warga->map(function ($anggota) {
                            return [
                                'id' => $anggota->id,
                                'nik' => $anggota->nik,
                                'nama_lengkap' => $anggota->nama_lengkap,
                                'status_dalam_keluarga' => $anggota->status_dalam_keluarga,
                                'status_warga' => $anggota->status_warga,
                            ];
                        });
                    }),
                ];
            }),
        ];
    }
}
