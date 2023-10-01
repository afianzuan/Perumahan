<?php

namespace App\Enums;

enum StatusRumah: string
{
    case MILIK_SENDIRI = 'milik sendiri';
    case KONTRAK = 'kontrak';
    case KOST = 'kost';
    case NUMPANG = 'numpang';
    case LAINNYA = 'lainnya';

    public function label(): string
    {
        return match ($this) {
            self::MILIK_SENDIRI => 'Milik Sendiri',
            self::KONTRAK => 'Kontrak',
            self::KOST => 'Kost',
            self::NUMPANG => 'Numpang',
            self::LAINNYA => 'Lainnya',
        };
    }

    public static function options(): array
    {
        return [
            self::MILIK_SENDIRI->value => self::MILIK_SENDIRI->label(),
            self::KONTRAK->value => self::KONTRAK->label(),
            self::KOST->value => self::KOST->label(),
            self::NUMPANG->value => self::NUMPANG->label(),
            self::LAINNYA->value => self::LAINNYA->label(),
        ];
    }
}
