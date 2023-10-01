<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PembayaranIuran extends Model
{
    use HasFactory;

    protected $table = 'pembayaran_iuran';

    protected $fillable = [
        'kode_pembayaran',
        'no_kk',
        'user_id',
        'jenis_iuran_id',
        'nominal',
        'bulan',
        'tahun',
        'periode_pembayaran',
        'tgl_pembayaran',
        'bukti_pembayaran',
        'metode_pembayaran',
        'status',
        'status_validasi',
        'catatan_validasi',
        'catatan_admin',
        'validated_by',
        'validated_at',
        'keuangan_id',
        'batas_pembayaran',
    ];

    protected $casts = [
        'nominal' => 'decimal:2',
        'tgl_pembayaran' => 'date',
        'validated_at' => 'datetime',
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function kartuKeluarga()
    {
        return $this->belongsTo(KartuKeluarga::class, 'no_kk', 'no_kk');
    }

    public function jenisIuran()
    {
        return $this->belongsTo(JenisIuran::class, 'jenis_iuran_id');
    }

    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    public function validatedBy()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    public function warga()
    {
        return $this->belongsTo(Warga::class, 'user_id', 'user_id');
    }

    public function keuangan()
    {
        return $this->belongsTo(Keuangan::class, 'keuangan_id');
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status_validasi', 'pending');
    }

    public function scopeDikonfirmasi($query)
    {
        return $query->where('status_validasi', 'dikonfirmasi');
    }

    public function scopeDitolak($query)
    {
        return $query->where('status_validasi', 'ditolak');
    }

    public function scopeByPeriode($query, $bulan, $tahun)
    {
        return $query->where('bulan', $bulan)->where('tahun', $tahun);
    }

    // Accessors
    public function getStatusLabelAttribute()
    {
        $labels = [
            'outstanding' => 'Belum Dibayar',
            'pending' => 'Menunggu Validasi',
            'diproses' => 'Diproses',
            'diterima' => 'Diterima',
            'ditolak' => 'Ditolak'
        ];

        return $labels[$this->status_validasi] ?? $this->status_validasi;
    }

    public function getStatusColorAttribute()
    {
        $colors = [
            'outstanding' => 'gray',
            'pending' => 'yellow',
            'diproses' => 'blue',
            'diterima' => 'green',
            'ditolak' => 'red'
        ];

        return $colors[$this->status_validasi] ?? 'gray';
    }

    public function getNominalFormattedAttribute()
    {
        return 'Rp ' . number_format($this->nominal, 0, ',', '.');
    }

    public function getFormattedNominalAttribute()
    {
        return 'Rp ' . number_format($this->nominal, 0, ',', '.');
    }

    public function getFormattedDateAttribute()
    {
        return $this->tgl_pembayaran ? \Carbon\Carbon::parse($this->tgl_pembayaran)->format('d/m/Y') : '';
    }

    public function getMetodePembayaranLabelAttribute()
    {
        $labels = [
            'tunai' => 'Tunai',
            'transfer' => 'Transfer Bank',
            'digital_wallet' => 'Dompet Digital'
        ];

        return $labels[$this->metode_pembayaran] ?? $this->metode_pembayaran;
    }

    public function getPeriodeLabelAttribute()
    {
        $bulanNames = [
            1 => 'Januari',
            2 => 'Februari',
            3 => 'Maret',
            4 => 'April',
            5 => 'Mei',
            6 => 'Juni',
            7 => 'Juli',
            8 => 'Agustus',
            9 => 'September',
            10 => 'Oktober',
            11 => 'November',
            12 => 'Desember'
        ];

        return ($bulanNames[$this->bulan] ?? $this->bulan) . ' ' . $this->tahun;
    }

    public function getBuktiPembayaranUrlAttribute()
    {
        if (empty($this->bukti_pembayaran)) {
            return null;
        }

        // Jika sudah URL lengkap, return as is
        if (str_starts_with($this->bukti_pembayaran, 'http')) {
            return $this->bukti_pembayaran;
        }

        // Tambahkan storage URL
        return asset('storage/' . $this->bukti_pembayaran);
    }

    // Accessors for backward compatibility
    public function getJumlahBayarAttribute()
    {
        return $this->nominal;
    }

    public function getTanggalBayarAttribute()
    {
        return $this->tgl_pembayaran;
    }

    public function getStatusAttribute()
    {
        // Map new status values to old expected values
        return $this->status_validasi === 'diterima' ? 'lunas' : ($this->status_validasi === 'pending' ? 'pending' : 'ditolak');
    }

    // Boot method to generate kode_pembayaran
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($model) {
            if (empty($model->kode_pembayaran)) {
                $model->kode_pembayaran = 'PAY-' . date('Ymd') . '-' . str_pad(static::whereDate('created_at', today())->count() + 1, 4, '0', STR_PAD_LEFT);
            }
        });
    }
}
