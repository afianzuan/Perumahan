<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class KartuKeluarga extends Model
{
    use HasFactory;

    protected $table = 'kartu_keluarga';
    protected $fillable = [
        'no_kk',
        'kepala_keluarga_nik',
        'nama_kepala_keluarga',
        'nama_istri',
        'nama_anak',
        'alamat',
        'rt',
        'rw',
        'kelurahan',
        'kecamatan',
        'kota',
        'provinsi',
        'kode_pos',
        'no_rumah',
        'blok_rumah',
        'status_rumah',
        'plat_kendaraan',
        'status_kk',
        'tgl_pindah',
    ];

    protected $casts = [
        'tgl_pindah' => 'date',
        'plat_kendaraan' => 'array',
    ];

    // Relationships
    public function warga()
    {
        return $this->hasMany(Warga::class, 'no_kk', 'no_kk');
    }

    public function kepalaKeluarga()
    {
        return $this->hasOne(Warga::class, 'nik', 'kepala_keluarga_nik');
    }

    public function pembayaranIuran()
    {
        return $this->hasMany(PembayaranIuran::class, 'no_kk', 'no_kk');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status_kk', 'active');
    }

    public function scopeByRtRw($query, $rt, $rw)
    {
        return $query->where('rt', $rt)->where('rw', $rw);
    }

    // Accessors
    public function getAlamatLengkapAttribute()
    {
        $alamat = $this->alamat;
        if ($this->no_rumah) {
            $alamat .= ' No. ' . $this->no_rumah;
        }
        return $alamat . ', RT ' . $this->rt . '/RW ' . $this->rw . ', ' .
            $this->kelurahan . ', ' . $this->kecamatan . ', ' . $this->kota;
    }

    public function getJumlahAnggotaAttribute()
    {
        return $this->warga()->where('status_warga', 'active')->count();
    }
}
