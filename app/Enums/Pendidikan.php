<?php

namespace App\Enums;

enum Pendidikan: string
{
    case TIDAK_BELUM_SEKOLAH = 'Tidak/Belum Sekolah';
    case BELUM_TAMAT_SD = 'Belum Tamat SD/Sederajat';
    case TAMAT_SD = 'Tamat SD/Sederajat';
    case SLTP = 'SLTP/Sederajat';
    case SLTA = 'SLTA/Sederajat';
    case DIPLOMA_I_II = 'Diploma I/II';
    case DIPLOMA_III = 'Akademi/Diploma III/S.Muda';
    case DIPLOMA_IV_S1 = 'Diploma IV/Strata I';
    case S2 = 'Strata II';
    case S3 = 'Strata III';

    public function label(): string
    {
        return $this->value;
    }

    public static function options(): array
    {
        return [
            self::TIDAK_BELUM_SEKOLAH->value => self::TIDAK_BELUM_SEKOLAH->label(),
            self::BELUM_TAMAT_SD->value => self::BELUM_TAMAT_SD->label(),
            self::TAMAT_SD->value => self::TAMAT_SD->label(),
            self::SLTP->value => self::SLTP->label(),
            self::SLTA->value => self::SLTA->label(),
            self::DIPLOMA_I_II->value => self::DIPLOMA_I_II->label(),
            self::DIPLOMA_III->value => self::DIPLOMA_III->label(),
            self::DIPLOMA_IV_S1->value => self::DIPLOMA_IV_S1->label(),
            self::S2->value => self::S2->label(),
            self::S3->value => self::S3->label(),
        ];
    }
}
