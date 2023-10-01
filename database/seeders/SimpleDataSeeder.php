<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Models\Pengaduan;
use App\Models\Keuangan;
use App\Models\JenisIuran;

class SimpleDataSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🚀 Generating data for pagination testing...');

        // Create JenisIuran if not exists
        if (JenisIuran::count() === 0) {
            JenisIuran::create([
                'nama_iuran' => 'Iuran Sampah',
                'nominal_per_kk' => 25000,
                'deskripsi' => 'Iuran bulanan sampah',
                'periode' => 'bulanan',
                'is_active' => true
            ]);
            JenisIuran::create([
                'nama_iuran' => 'Iuran Keamanan',
                'nominal_per_kk' => 50000,
                'deskripsi' => 'Iuran bulanan keamanan',
                'periode' => 'bulanan',
                'is_active' => true
            ]);
        }

        // Generate Users (target: 15+ for pagination)
        $userCount = User::count();
        if ($userCount < 15) {
            $need = 15 - $userCount;
            $this->command->info("Creating {$need} users...");
            User::factory($need)->warga()->create();
        }

        // Generate Warga (target: 25+ for pagination)
        $wargaCount = Warga::count();
        if ($wargaCount < 25) {
            $need = 25 - $wargaCount;
            $this->command->info("Creating {$need} warga...");
            Warga::factory($need)->active()->create();
        }

        // Generate KartuKeluarga (target: 15+ for pagination)
        $kkCount = KartuKeluarga::count();
        if ($kkCount < 15) {
            $need = 15 - $kkCount;
            $this->command->info("Creating {$need} kartu keluarga...");
            KartuKeluarga::factory($need)->active()->create();
        }

        // Generate Pengaduan (target: 20+ for pagination)
        $pengaduanCount = Pengaduan::count();
        if ($pengaduanCount < 20) {
            $need = 20 - $pengaduanCount;
            $this->command->info("Creating {$need} pengaduan...");
            $users = User::all();
            for ($i = 0; $i < $need; $i++) {
                Pengaduan::factory()->create([
                    'user_id' => $users->random()->id
                ]);
            }
        }

        // Generate Keuangan (target: 30+ for pagination)
        $keuanganCount = Keuangan::count();
        if ($keuanganCount < 30) {
            $need = 30 - $keuanganCount;
            $this->command->info("Creating {$need} keuangan...");
            Keuangan::factory($need)->create();
        }

        $this->command->info('✅ Seeding completed!');
        $this->command->info('Data counts:');
        $this->command->info('- Users: ' . User::count());
        $this->command->info('- Warga: ' . Warga::count());
        $this->command->info('- Kartu Keluarga: ' . KartuKeluarga::count());
        $this->command->info('- Pengaduan: ' . Pengaduan::count());
        $this->command->info('- Keuangan: ' . Keuangan::count());
    }
}
