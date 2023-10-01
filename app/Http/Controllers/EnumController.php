<?php

namespace App\Http\Controllers;

use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusRumah;
use App\Enums\StatusDalamKeluarga;
use App\Enums\StatusWarga;
use App\Enums\StatusKK;
use App\Enums\TipeTransaksi;

class EnumController extends Controller
{
    /**
     * Get all enum options for forms
     */
    public static function getFormOptions()
    {
        return [
            'jenisKelamin' => JenisKelamin::options(),
            'statusPernikahan' => StatusPernikahan::options(),
            'pendidikan' => Pendidikan::options(),
            'agama' => Agama::options(),
            'statusRumah' => StatusRumah::options(),
            'statusDalamKeluarga' => StatusDalamKeluarga::options(),
            'statusDalamKeluargaForNewMember' => StatusDalamKeluarga::optionsForNewMember(),
            'statusWarga' => StatusWarga::options(),
            'statusKK' => StatusKK::options(),
            'tipeTransaksi' => TipeTransaksi::options(),
        ];
    }

    /**
     * Return enum options as JSON (for API endpoints)
     */
    public function index()
    {
        return response()->json(self::getFormOptions());
    }
}
