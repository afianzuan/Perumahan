<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Observers\WargaObserver;

class Warga extends Model
{
    use HasFactory;

    protected $table = 'warga';
    protected $fillable = [
        'nik',
        'no_kk',
        'user_id',
        'nama_lengkap',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'agama',
        'status_pernikahan',
        'pekerjaan',
        'pendidikan',
        'status_dalam_keluarga',
        'status_warga',
        'tgl_pindah',
        'tgl_meninggal',
        'no_telp',
        'email',
        'foto_profil',
        'verified_at',
        'verified_by',
        'verification_notes',
        'rejected_at',
        'rejected_by',
        'rejection_reason',
    ];

    protected $casts = [
        'tanggal_lahir' => 'date',
        'tgl_pindah' => 'date',
        'tgl_meninggal' => 'date',
        'verified_at' => 'datetime',
        'rejected_at' => 'datetime',
    ];

    /**
     * Boot method untuk mendaftarkan observer
     */
    protected static function boot()
    {
        parent::boot();

        static::observe(WargaObserver::class);
    }

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function kartuKeluarga()
    {
        return $this->belongsTo(KartuKeluarga::class, 'no_kk', 'no_kk');
    }

    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function rejecter()
    {
        return $this->belongsTo(User::class, 'rejected_by');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status_warga', 'active');
    }

    public function scopePending($query)
    {
        return $query->where('status_warga', 'pending');
    }

    public function scopeVerified($query)
    {
        return $query->whereNotNull('verified_at');
    }

    public function scopeKepalaKeluarga($query)
    {
        return $query->where('status_dalam_keluarga', 'Kepala Keluarga');
    }

    public function scopeByGender($query, $gender)
    {
        return $query->where('jenis_kelamin', $gender);
    }

    public function scopeByAge($query, $minAge, $maxAge = null)
    {
        $minDate = now()->subYears($maxAge ?? 150);
        $maxDate = now()->subYears($minAge);

        return $query->whereBetween('tanggal_lahir', [$minDate, $maxDate]);
    }

    // Accessors
    public function getUmurAttribute()
    {
        return optional($this->tanggal_lahir)->age;
    }

    public function getTempatTanggalLahirAttribute()
    {
        return $this->tempat_lahir . ', ' . optional($this->tanggal_lahir)->format('d F Y');
    }

    public function getIsKepalaKeluargaAttribute()
    {
        return $this->status_dalam_keluarga === 'Kepala Keluarga';
    }

    public function getStatusLabelAttribute()
    {
        $labels = [
            'pending' => 'Menunggu Verifikasi',
            'active' => 'Aktif',
            'moved' => 'Pindah',
            'deceased' => 'Meninggal',
            'inactive' => 'Tidak Aktif'
        ];

        return $labels[$this->status_warga] ?? $this->status_warga;
    }

    // Helper methods
    public function isPending()
    {
        return $this->status_warga === 'pending';
    }

    public function isActive()
    {
        return $this->status_warga === 'active';
    }

    public function isVerified()
    {
        return !is_null($this->verified_at);
    }

    public function canAccessSystem()
    {
        return $this->isActive();
    }
}
