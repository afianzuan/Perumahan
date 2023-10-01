<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Pengumuman extends Model
{
    use HasFactory;

    protected $table = 'pengumuman';

    protected $fillable = [
        'judul',
        'konten',
        'tipe_pengumuman',
        'target_audience',
        'is_published',
        'publish_date',
        'expire_date',
        'foto_kegiatan',
        'send_telegram',
        'telegram_sent_at',
        'created_by',
    ];

    protected $casts = [
        'is_published' => 'boolean',
        'send_telegram' => 'boolean',
        'publish_date' => 'date',
        'expire_date' => 'date',
        'telegram_sent_at' => 'datetime',
    ];

    // Relasi
    public function user()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function telegramLogs()
    {
        return $this->hasMany(TelegramLog::class, 'pengumuman_id');
    }

    // Accessors
    public function isAktif(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->is_published) {
                    return false;
                }

                $now = now()->toDateString();

                if ($this->publish_date && $this->publish_date > $now) {
                    return false;
                }

                if ($this->expire_date && $this->expire_date < $now) {
                    return false;
                }

                return true;
            }
        );
    }

    public function tipePengumumanLabel(): Attribute
    {
        return Attribute::make(
            get: function () {
                $labels = [
                    'informasi' => 'Informasi',
                    'urgent' => 'Urgent',
                    'kegiatan' => 'Kegiatan',
                    'keuangan' => 'Keuangan',
                ];
                return $labels[$this->tipe_pengumuman] ?? ucfirst($this->tipe_pengumuman);
            }
        );
    }

    public function targetAudienceLabel(): Attribute
    {
        return Attribute::make(
            get: function () {
                $labels = [
                    'semua' => 'Semua Warga',
                    'kepala_keluarga' => 'Kepala Keluarga',
                    'admin' => 'Admin',
                ];
                return $labels[$this->target_audience] ?? ucfirst($this->target_audience);
            }
        );
    }

    public function statusLabel(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->is_published) {
                    return 'Draft';
                }

                $now = now()->toDateString();

                if ($this->publish_date && $this->publish_date > $now) {
                    return 'Terjadwal';
                }

                if ($this->expire_date && $this->expire_date < $now) {
                    return 'Kadaluarsa';
                }

                return 'Aktif';
            }
        );
    }

    // Scopes
    public function scopePublished($query)
    {
        return $query->where('is_published', true);
    }

    public function scopeActive($query)
    {
        $now = now()->toDateString();
        return $query->where('is_published', true)
            ->where(function ($q) use ($now) {
                $q->whereNull('publish_date')
                    ->orWhere('publish_date', '<=', $now);
            })
            ->where(function ($q) use ($now) {
                $q->whereNull('expire_date')
                    ->orWhere('expire_date', '>=', $now);
            });
    }

    public function scopeExpired($query)
    {
        $now = now()->toDateString();
        return $query->where('is_published', true)
            ->where('expire_date', '<', $now);
    }

    public function scopeScheduled($query)
    {
        $now = now()->toDateString();
        return $query->where('is_published', true)
            ->where('publish_date', '>', $now);
    }
}
