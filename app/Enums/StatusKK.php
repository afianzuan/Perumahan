<?php

namespace App\Enums;

enum StatusKK: string
{
    case AKTIF = 'active';
    case TIDAK_AKTIF = 'inactive';
    case PINDAH = 'moved';

    public function label(): string
    {
        return match ($this) {
            self::AKTIF => 'Aktif',
            self::TIDAK_AKTIF => 'Tidak Aktif',
            self::PINDAH => 'Pindah',
        };
    }

    public static function options(): array
    {
        return [
            self::AKTIF->value => self::AKTIF->label(),
            self::TIDAK_AKTIF->value => self::TIDAK_AKTIF->label(),
            self::PINDAH->value => self::PINDAH->label(),
        ];
    }
}
