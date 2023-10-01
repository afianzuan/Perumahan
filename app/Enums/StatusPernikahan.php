<?php

namespace App\Enums;

enum StatusPernikahan: string
{
    case BELUM_MENIKAH = 'Belum Menikah';
    case MENIKAH = 'Menikah';
    case CERAI_HIDUP = 'Cerai Hidup';
    case CERAI_MATI = 'Cerai Mati';

    public function label(): string
    {
        return $this->value;
    }

    public static function options(): array
    {
        return [
            self::BELUM_MENIKAH->value => self::BELUM_MENIKAH->label(),
            self::MENIKAH->value => self::MENIKAH->label(),
            self::CERAI_HIDUP->value => self::CERAI_HIDUP->label(),
            self::CERAI_MATI->value => self::CERAI_MATI->label(),
        ];
    }
}
