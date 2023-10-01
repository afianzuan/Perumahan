<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Keuangan extends Model
{
    use HasFactory;

    protected $table = 'keuangan';

    protected $fillable = [
        'kode_transaksi',
        'tipe_transaksi',
        'jenis_iuran_id',
        'deskripsi',
        'nominal',
        'tanggal',
        'bukti_transaksi',
        'sumber_dana',
        'created_by',
    ];

    protected $casts = [
        'tanggal' => 'date',
        'nominal' => 'decimal:2',
    ];

    public function pembayaranIuran(): HasOne
    {
        return $this->hasOne(PembayaranIuran::class, 'keuangan_id');
    }

    public function jenisIuran(): BelongsTo
    {
        return $this->belongsTo(JenisIuran::class, 'jenis_iuran_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Alternative relation name for consistency
    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Alias for user relationship (for consistency with frontend expectations)
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeByTipe($query, $tipe)
    {
        return $query->where('tipe_transaksi', $tipe);
    }

    public function scopeByJenisIuran($query, $jenisIuranId)
    {
        return $query->where('jenis_iuran_id', $jenisIuranId);
    }

    public function scopeByDateRange($query, $start, $end)
    {
        return $query->whereBetween('tanggal', [$start, $end]);
    }
}
