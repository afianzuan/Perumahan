<?php

namespace App\Enums;

enum TipeTransaksi: string
{
    case PEMASUKAN = 'pemasukan';
    case PENGELUARAN = 'pengeluaran';

    public function label(): string
    {
        return match ($this) {
            self::PEMASUKAN => 'Pemasukan',
            self::PENGELUARAN => 'Pengeluaran',
        };
    }

    public static function options(): array
    {
        return [
            self::PEMASUKAN->value => self::PEMASUKAN->label(),
            self::PENGELUARAN->value => self::PENGELUARAN->label(),
        ];
    }
}
