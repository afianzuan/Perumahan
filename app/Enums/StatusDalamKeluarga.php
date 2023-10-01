<?php

namespace App\Enums;

enum StatusDalamKeluarga: string
{
    case KEPALA_KELUARGA = 'Kepala Keluarga';
    case ISTRI = 'Istri';
    case SUAMI = 'Suami';
    case ANAK = 'Anak';
    case CUCU = 'Cucu';
    case ORANG_TUA = 'Orang Tua';
    case MERTUA = 'Mertua';
    case MENANTU = 'Menantu';
    case SAUDARA = 'Saudara';
    case LAINNYA = 'Lainnya';

    public function label(): string
    {
        return $this->value;
    }

    public static function options(): array
    {
        return [
            self::KEPALA_KELUARGA->value => self::KEPALA_KELUARGA->label(),
            self::ISTRI->value => self::ISTRI->label(),
            self::SUAMI->value => self::SUAMI->label(),
            self::ANAK->value => self::ANAK->label(),
            self::CUCU->value => self::CUCU->label(),
            self::ORANG_TUA->value => self::ORANG_TUA->label(),
            self::MERTUA->value => self::MERTUA->label(),
            self::MENANTU->value => self::MENANTU->label(),
            self::SAUDARA->value => self::SAUDARA->label(),
            self::LAINNYA->value => self::LAINNYA->label(),
        ];
    }

    // Options for adding new family members (exclude Kepala Keluarga)
    public static function optionsForNewMember(): array
    {
        return [
            self::ISTRI->value => self::ISTRI->label(),
            self::SUAMI->value => self::SUAMI->label(),
            self::ANAK->value => self::ANAK->label(),
            self::CUCU->value => self::CUCU->label(),
            self::ORANG_TUA->value => self::ORANG_TUA->label(),
            self::MERTUA->value => self::MERTUA->label(),
            self::MENANTU->value => self::MENANTU->label(),
            self::SAUDARA->value => self::SAUDARA->label(),
            self::LAINNYA->value => self::LAINNYA->label(),
        ];
    }
}
