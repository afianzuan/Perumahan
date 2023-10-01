<?php

// Script sederhana untuk generate data pagination
require_once 'bootstrap/app.php';

use App\Models\User;
use App\Models\Warga;

echo "Generating data for pagination...\n";

// Generate 10 users
for ($i = 0; $i < 10; $i++) {
    User::create([
        'name' => 'Test User ' . ($i + 1),
        'email' => 'user' . ($i + 1) . '@test.com',
        'password' => bcrypt('password'),
        'role' => 'warga',
        'is_active' => true,
    ]);
}

// Generate 20 warga
for ($i = 0; $i < 20; $i++) {
    Warga::create([
        'nik' => '3201234567890' . str_pad($i + 100, 3, '0', STR_PAD_LEFT),
        'no_kk' => '3201234567890' . str_pad($i + 1, 3, '0', STR_PAD_LEFT),
        'nama_lengkap' => 'Warga Test ' . ($i + 1),
        'jenis_kelamin' => $i % 2 == 0 ? 'L' : 'P',
        'tempat_lahir' => 'Jakarta',
        'tanggal_lahir' => '1990-01-01',
        'agama' => 'islam',
        'status_pernikahan' => 'menikah',
        'pekerjaan' => 'Karyawan Swasta',
        'pendidikan' => 's1',
        'status_dalam_keluarga' => 'Kepala Keluarga',
        'status_warga' => 'active',
    ]);
}

echo "Data generated successfully!\n";
echo "Users: " . User::count() . "\n";
echo "Warga: " . Warga::count() . "\n";
