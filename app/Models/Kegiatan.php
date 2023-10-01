<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Carbon\Carbon;

class Kegiatan extends Model
{
    use HasFactory;

    protected $table = 'kegiatan';

    protected $fillable = [
        'judul',
        'deskripsi',
        'kategori',
        'tanggal_kegiatan',
        'waktu_mulai',
        'waktu_selesai',
        'lokasi',
        'foto_kegiatan',
        'foto_galeri',
        'status',
        'is_published',
        'max_peserta',
        'catatan',
        'created_by',
    ];

    protected $casts = [
        'tanggal_kegiatan' => 'date',
        'waktu_mulai' => 'datetime:H:i',
        'waktu_selesai' => 'datetime:H:i',
        'foto_galeri' => 'array',
        'is_published' => 'boolean',
    ];

    // Relationships
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Scopes
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    public function scopeUpcoming($query)
    {
        $today = now();

        return $query->where(function ($q) use ($today) {
                $q->where('tanggal_kegiatan', '>', $today->toDateString())
                    ->orWhere(function ($q2) use ($today) {
                        $q2->where('tanggal_kegiatan', $today->toDateString())
                            ->where(function ($q3) use ($today) {
                                $q3->whereNull('waktu_mulai')
                                    ->orWhere('waktu_mulai', '>=', $today->format('H:i:s'))
                                    ->orWhere(function ($q4) use ($today) {
                                        $q4->whereNotNull('waktu_selesai')
                                            ->where('waktu_selesai', '>=', $today->format('H:i:s'));
                                    });
                            });
                    });
            })
            ->where('status', '!=', 'selesai');
    }

    public function scopeCompleted($query)
    {
        $today = now();

        return $query->where('status', 'selesai')
            ->orWhere(function ($q) use ($today) {
                $q->where('tanggal_kegiatan', '<', $today->toDateString())
                    ->orWhere(function ($q2) use ($today) {
                        $q2->where('tanggal_kegiatan', $today->toDateString())
                            ->where(function ($q3) use ($today) {
                                $q3->whereNotNull('waktu_selesai')
                                    ->where('waktu_selesai', '<', $today->format('H:i:s'))
                                    ->orWhere(function ($q4) use ($today) {
                                        $q4->whereNull('waktu_selesai')
                                            ->where('waktu_mulai', '<', $today->format('H:i:s'));
                                    });
                            });
                    });
            });
    }

    public function scopeByKategori($query, $kategori)
    {
        return $query->where('kategori', $kategori);
    }

    // Accessors
    public function getKategoriLabelAttribute()
    {
        $labels = [
            'sosial' => 'Sosial',
            'kerja_bakti' => 'Kerja Bakti',
            'rapat' => 'Rapat',
            'keamanan' => 'Keamanan',
            'olahraga' => 'Olahraga',
            'keagamaan' => 'Keagamaan',
            'lainnya' => 'Lainnya',
        ];

        return $labels[$this->kategori] ?? $this->kategori;
    }

    public function getStatusLabelAttribute()
    {
        $labels = [
            'terjadwal' => 'Terjadwal',
            'berlangsung' => 'Berlangsung',
            'selesai' => 'Selesai',
            'dibatalkan' => 'Dibatalkan',
        ];

        return $labels[$this->status] ?? $this->status;
    }

    public function getStatusColorAttribute()
    {
        $colors = [
            'terjadwal' => 'blue',
            'berlangsung' => 'green',
            'selesai' => 'gray',
            'dibatalkan' => 'red',
        ];

        return $colors[$this->status] ?? 'gray';
    }

    public function getIsUpcomingAttribute()
    {
        return $this->tanggal_kegiatan >= now()->toDateString() && $this->status !== 'selesai';
    }

    /**
     * Update status to 'selesai' when the scheduled time has passed.
     */
    public function updateStatusIfPast(): void
    {
        if (!in_array($this->status, ['terjadwal', 'berlangsung'])) {
            return;
        }

        $endTime = Carbon::parse(
            $this->tanggal_kegiatan->format('Y-m-d') . ' ' . (
                $this->waktu_selesai?->format('H:i:s') ??
                $this->waktu_mulai?->format('H:i:s') ??
                '23:59:59'
            )
        );

        if ($endTime->isPast()) {
            $this->updateQuietly(['status' => 'selesai']);
        }
    }

    /**
     * Check all kegiatan and update status if the schedule has passed.
     */
    public static function updatePastStatuses(): void
    {
        self::whereIn('status', ['terjadwal', 'berlangsung'])
            ->get()
            ->each(function (self $kegiatan) {
                $kegiatan->updateStatusIfPast();
            });
    }
}
