<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'phone',
        'photo',
        'telegram_chat_id',
        'telegram_username',
        'role',
        'is_active',
        'last_login_at',
        'telegram_token', // token unik untuk 1 klik koneksi telegram
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'last_login_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    public function warga()
    {
        return $this->hasOne(Warga::class);
    }

    public function pengaduan()
    {
        return $this->hasMany(Pengaduan::class);
    }

    public function pembayaranIuran()
    {
        return $this->hasMany(PembayaranIuran::class);
    }

    public function pengumuman()
    {
        return $this->hasMany(Pengumuman::class, 'created_by');
    }

    public function telegramLogs()
    {
        return $this->hasMany(TelegramLogs::class);
    }

    public function keuangan()
    {
        return $this->hasMany(Keuangan::class, 'created_by');
    }

    public function validatedPayments()
    {
        return $this->hasMany(PembayaranIuran::class, 'validated_by');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeBulanan($query)
    {
        return $query->where('periode', 'bulanan');
    }

    public function getNominalFormatAttribute()
    {
        return 'Rp ' . number_format($this->nominal_per_kk, 0, ',', '.');
    }

    public function scopeRole($query, $role)
    {
        return $query->where('role', $role);
    }

    public function scopeWithTelegram($query)
    {
        return $query->whereNotNull('telegram_chat_id');
    }

    // Accessors & Mutators
    public function getIsAdminAttribute()
    {
        return $this->role === 'admin';
    }

    public function getIsWargaAttribute()
    {
        return $this->role === 'warga';
    }

    public function getHasTelegramAttribute()
    {
        return !empty($this->telegram_chat_id);
    }

    /**
     * Get role label for display
     */
    public function getRoleLabelAttribute(): string
    {
        return match ($this->role) {
            'admin' => 'Administrator',
            'warga' => 'Warga',
            default => ucfirst($this->role)
        };
    }

    /**
     * Check if user has specific role
     */
    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    /**
     * Check if user has any of the specified roles
     */
    public function hasAnyRole(array $roles): bool
    {
        return in_array($this->role, $roles);
    }
}
