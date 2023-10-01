<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class QuickDataSeeder extends Seeder
{
    public function run()
    {
        $this->command->info('🚀 Memulai QuickDataSeeder...');

        // Get current counts
        $currentWarga = DB::table('warga')->count();
        $currentKK = DB::table('kartu_keluarga')->count();
        $currentPengaduan = DB::table('pengaduan')->count();
        $currentKeuangan = DB::table('keuangan')->count();

        $this->command->info("📊 Data saat ini:");
        $this->command->info("- Warga: {$currentWarga}");
        $this->command->info("- Kartu Keluarga: {$currentKK}");
        $this->command->info("- Pengaduan: {$currentPengaduan}");
        $this->command->info("- Keuangan: {$currentKeuangan}");

        // 1. Tambah Warga jika kurang dari 11
        if ($currentWarga < 11) {
            $needed = 11 - $currentWarga;
            $this->command->info("📋 Menambah {$needed} data Warga...");

            for ($i = 1; $i <= $needed; $i++) {
                $baseNik = 3201234567890200 + $i; // Mulai dari 200 untuk avoid conflict

                DB::table('warga')->insert([
                    'nik' => (string)$baseNik,
                    'nama_lengkap' => 'Warga Seeder ' . $i,
                    'jenis_kelamin' => $i % 2 == 0 ? 'perempuan' : 'laki-laki',
                    'tempat_lahir' => 'Jakarta',
                    'tanggal_lahir' => Carbon::now()->subYears(25 + $i)->format('Y-m-d'),
                    'pekerjaan' => $i % 2 == 0 ? 'Karyawan Swasta' : 'Wiraswasta',
                    'agama' => 'islam',
                    'status_pernikahan' => 'menikah',
                    'pendidikan' => 'sma',
                    'no_telp' => '08123456' . str_pad(800 + $i, 3, '0', STR_PAD_LEFT),
                    'email' => 'seeder' . $i . '@test.com',
                    'no_kk' => '3201234567890001',
                    'status_dalam_keluarga' => 'Anak',
                    'status_warga' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $this->command->info("✅ Berhasil menambah {$needed} data Warga");
        } else {
            $this->command->info("✅ Data Warga sudah cukup ({$currentWarga})");
        }

        // 2. Tambah Kartu Keluarga jika kurang dari 10
        if ($currentKK < 10) {
            $needed = 10 - $currentKK;
            $this->command->info("📋 Menambah {$needed} data Kartu Keluarga...");

            for ($i = 1; $i <= $needed; $i++) {
                $baseKK = 3201234567890300 + $i; // Mulai dari 300 untuk avoid conflict
                $baseNik = 3201234567890400 + $i; // Mulai dari 400 untuk avoid conflict

                // Insert Kepala Keluarga dulu
                DB::table('warga')->insert([
                    'nik' => (string)$baseNik,
                    'nama_lengkap' => 'Kepala KK Seeder ' . $i,
                    'jenis_kelamin' => 'laki-laki',
                    'tempat_lahir' => 'Medan',
                    'tanggal_lahir' => Carbon::now()->subYears(30 + $i)->format('Y-m-d'),
                    'pekerjaan' => 'Karyawan Swasta',
                    'agama' => 'islam',
                    'status_pernikahan' => 'menikah',
                    'pendidikan' => 'sma',
                    'no_telp' => '08123456' . str_pad(900 + $i, 3, '0', STR_PAD_LEFT),
                    'email' => 'kkseeder' . $i . '@test.com',
                    'no_kk' => (string)$baseKK,
                    'status_dalam_keluarga' => 'Kepala Keluarga',
                    'status_warga' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Kemudian insert KK
                DB::table('kartu_keluarga')->insert([
                    'no_kk' => (string)$baseKK,
                    'kepala_keluarga_nik' => (string)$baseNik,
                    'alamat' => 'Jalan Seeder KK No. ' . $i,
                    'rt' => sprintf('%03d', 10 + $i),
                    'rw' => '002',
                    'kelurahan' => 'Suka Maju',
                    'kecamatan' => 'Tanjung Morawa',
                    'kota' => 'Deli Serdang',
                    'provinsi' => 'Sumatera Utara',
                    'kode_pos' => '20362',
                    'status_kk' => 'active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $this->command->info("✅ Berhasil menambah {$needed} data Kartu Keluarga");
        } else {
            $this->command->info("✅ Data Kartu Keluarga sudah cukup ({$currentKK})");
        }

        // 3. Tambah Pengaduan jika kurang dari 11
        if ($currentPengaduan < 11) {
            $needed = 11 - $currentPengaduan;
            $this->command->info("📋 Menambah {$needed} data Pengaduan...");

            $kategoriSurat = DB::table('kategori_surat')->first();
            $user = DB::table('users')->first();

            if ($kategoriSurat && $user) {
                for ($i = 1; $i <= $needed; $i++) {
                    DB::table('pengaduan')->insert([
                        'kode_pengaduan' => 'PGD-' . date('ymd') . '-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                        'judul' => 'Pengaduan Seeder ' . $i,
                        'deskripsi' => 'Deskripsi pengaduan seeder nomor ' . $i . '. Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
                        'kategori_surat_id' => $kategoriSurat->id,
                        'user_id' => $user->id,
                        'tipe_pengaduan' => ['lingkungan', 'administrasi', 'kegiatan'][($i - 1) % 3],
                        'sub_kategori' => ['sampah', 'domisili', 'keamanan'][($i - 1) % 3],
                        'prioritas' => ['rendah', 'sedang', 'tinggi'][($i - 1) % 3],
                        'status_penyelesaian' => ['diajukan', 'diproses', 'selesai'][($i - 1) % 3],
                        'tgl_pengaduan' => Carbon::now()->subDays($i)->format('Y-m-d'),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
                $this->command->info("✅ Berhasil menambah {$needed} data Pengaduan");
            } else {
                $this->command->warn("⚠️ Tidak dapat menambah pengaduan: kategori_surat atau user tidak ditemukan");
            }
        } else {
            $this->command->info("✅ Data Pengaduan sudah cukup ({$currentPengaduan})");
        }

        // 4. Tambah Keuangan jika kurang dari 11
        if ($currentKeuangan < 11) {
            $needed = 11 - $currentKeuangan;
            $this->command->info("📋 Menambah {$needed} data Keuangan...");

            for ($i = 1; $i <= $needed; $i++) {
                $tipe = $i % 2 == 0 ? 'pemasukan' : 'pengeluaran';
                $nominal = $tipe == 'pemasukan' ? 100000 + ($i * 50000) : 50000 + ($i * 25000);

                DB::table('keuangan')->insert([
                    'kode_transaksi' => 'TRX-SEED-' . date('ymd') . '-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                    'tanggal' => Carbon::now()->subDays($i)->format('Y-m-d'),
                    'tipe_transaksi' => $tipe,
                    'nominal' => $nominal,
                    'deskripsi' => 'Transaksi seeder ' . $tipe . ' nomor ' . $i,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
            $this->command->info("✅ Berhasil menambah {$needed} data Keuangan");
        } else {
            $this->command->info("✅ Data Keuangan sudah cukup ({$currentKeuangan})");
        }

        // Summary
        $this->command->info('');
        $this->command->info('📊 RINGKASAN DATA SETELAH SEEDING:');
        $this->command->info('👥 Users: ' . DB::table('users')->count());
        $this->command->info('🏠 Warga: ' . DB::table('warga')->count());
        $this->command->info('👨‍👩‍👧‍👦 Kartu Keluarga: ' . DB::table('kartu_keluarga')->count());
        $this->command->info('📝 Pengaduan: ' . DB::table('pengaduan')->count());
        $this->command->info('💰 Keuangan: ' . DB::table('keuangan')->count());
        $this->command->info('');
        $this->command->info('🎉 Seeding selesai! Semua modul seharusnya sudah memiliki data cukup untuk pagination.');
    }
}
