<?php

namespace App\Enums;

enum Agama: string
{
    case ISLAM = 'Islam';
    case KRISTEN = 'Kristen';
    case KATOLIK = 'Katolik';
    case HINDU = 'Hindu';
    case BUDDHA = 'Buddha';
    case KONGHUCU = 'Konghucu';
    case LAINNYA = 'Lainnya';

    public function label(): string
    {
        return $this->value;
    }

    public static function options(): array
    {
        return [
            self::ISLAM->value => self::ISLAM->label(),
            self::KRISTEN->value => self::KRISTEN->label(),
            self::KATOLIK->value => self::KATOLIK->label(),
            self::HINDU->value => self::HINDU->label(),
            self::BUDDHA->value => self::BUDDHA->label(),
            self::KONGHUCU->value => self::KONGHUCU->label(),
            self::LAINNYA->value => self::LAINNYA->label(),
        ];
    }
}
