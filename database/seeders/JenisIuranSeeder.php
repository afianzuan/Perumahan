<?php

namespace Database\Seeders;

use App\Models\JenisIuran;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class JenisIuranSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $jenisIuran = [
            [
                'nama_iuran' => 'Iuran Sampah',
                'deskripsi' => 'Iuran bulanan untuk pengelolaan sampah',
                'nominal_per_kk' => 25000.00,
                'periode' => 'bulanan',
                'is_active' => true
            ],
            [
                'nama_iuran' => 'Iuran Keamanan',
                'deskripsi' => 'Iuran bulanan untuk keamanan lingkungan',
                'nominal_per_kk' => 30000.00,
                'periode' => 'bulanan',
                'is_active' => true
            ],
            [
                'nama_iuran' => 'Iuran Dana Sosial',
                'deskripsi' => 'Iuran bulanan untuk dana sosial',
                'nominal_per_kk' => 20000.00,
                'periode' => 'bulanan',
                'is_active' => true
            ]
        ];

        foreach ($jenisIuran as $iuran) {
            JenisIuran::create($iuran);
        }
    }
}
