<?php

namespace App\Enums;

enum StatusWarga: string
{
    case PENDING = 'pending';
    case AKTIF = 'active';
    case TIDAK_AKTIF = 'inactive';
    case PINDAH = 'moved';
    case MENINGGAL = 'deceased';
    case REJECTED = 'rejected';

    /**
     * Get the display label for the enum
     */
    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Menunggu Verifikasi',
            self::AKTIF => 'Aktif',
            self::TIDAK_AKTIF => 'Tidak Aktif',
            self::PINDAH => 'Pindah',
            self::MENINGGAL => 'Meninggal',
            self::REJECTED => 'Ditolak',
        };
    }

    /**
     * Get the color variant for the status
     */
    public function variant(): string
    {
        return match ($this) {
            self::PENDING => 'warning',
            self::AKTIF => 'default',
            self::TIDAK_AKTIF => 'outline',
            self::PINDAH => 'secondary',
            self::MENINGGAL => 'destructive',
            self::REJECTED => 'destructive',
        };
    }

    /**
     * Get the color class for the status
     */
    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'text-yellow-600',
            self::AKTIF => 'text-green-600',
            self::TIDAK_AKTIF => 'text-gray-600',
            self::PINDAH => 'text-blue-600',
            self::MENINGGAL => 'text-red-600',
            self::REJECTED => 'text-red-600',
        };
    }

    /**
     * Check if status requires verification
     */
    public function requiresVerification(): bool
    {
        return $this === self::PENDING;
    }

    /**
     * Check if status is active (can access system)
     */
    public function isActive(): bool
    {
        return $this === self::AKTIF;
    }

    /**
     * Get all available options for forms
     */
    public static function options(): array
    {
        return array_map(
            fn(StatusWarga $status) => [
                'value' => $status->value,
                'label' => $status->label(),
                'variant' => $status->variant(),
                'color' => $status->color(),
            ],
            self::cases()
        );
    }

    /**
     * Get options for admin approval (excluding pending)
     */
    public static function approvalOptions(): array
    {
        return array_map(
            fn(StatusWarga $status) => [
                'value' => $status->value,
                'label' => $status->label(),
                'variant' => $status->variant(),
                'color' => $status->color(),
            ],
            array_filter(self::cases(), fn($status) => $status !== self::PENDING)
        );
    }
}
