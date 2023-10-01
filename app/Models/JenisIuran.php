<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JenisIuran extends Model
{
    use HasFactory;

    protected $table = "jenis_iuran";

    protected $fillable = [
        'nama_iuran',
        'deskripsi',
        'nominal_per_kk',
        'periode',
        'is_active'
    ];

    protected $casts = [
        'nominal_per_kk' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    // Relationships
    public function pembayaranIuran()
    {
        return $this->hasMany(PembayaranIuran::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    // Accessors
    public function getNameAttribute()
    {
        return $this->nama_iuran;
    }

    public function getNamaAttribute()
    {
        return $this->nama_iuran;
    }

    public function getNominalAttribute()
    {
        return $this->nominal_per_kk;
    }

    public function getNominalDefaultAttribute()
    {
        return $this->nominal_per_kk;
    }

    public function getStatusLabelAttribute()
    {
        return $this->is_active ? 'Aktif' : 'Tidak Aktif';
    }

    public function getStatusColorAttribute()
    {
        return $this->is_active ? 'green' : 'red';
    }

    public function getNominalFormattedAttribute()
    {
        return 'Rp ' . number_format($this->nominal_per_kk, 0, ',', '.');
    }

    public function getPeriodeLabelAttribute()
    {
        $labels = [
            'bulanan' => 'Bulanan',
            'tahunan' => 'Tahunan',
            'sekali' => 'Sekali Bayar'
        ];

        return $labels[$this->periode] ?? $this->periode;
    }
}
