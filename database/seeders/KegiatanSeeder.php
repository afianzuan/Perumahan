<?php

namespace Database\Seeders;

use App\Models\Kegiatan;
use App\Models\User;
use Illuminate\Database\Seeder;

class KegiatanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();
        
        if (!$admin) {
            $this->command->warn('Admin user not found. Creating sample admin user for kegiatan.');
            $admin = User::create([
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password' => bcrypt('password'),
                'role' => 'admin',
                'is_active' => true,
            ]);
        }

        $kegiatan = [
            [
                'judul' => 'Kerja Bakti Bulanan',
                'deskripsi' => 'Kegiatan kerja bakti rutin bulanan untuk membersihkan lingkungan perumahan. Mari bergotong royong menjaga kebersihan bersama.',
                'kategori' => 'kerja_bakti',
                'tanggal_kegiatan' => now()->addDays(7),
                'waktu_mulai' => '07:00',
                'waktu_selesai' => '10:00',
                'lokasi' => 'Area Taman Utama',
                'status' => 'terjadwal',
                'is_published' => true,
                'max_peserta' => 50,
                'catatan' => 'Harap membawa peralatan kebersihan sendiri',
                'created_by' => $admin->id,
            ],
            [
                'judul' => 'Rapat RT Bulanan',
                'deskripsi' => 'Rapat rutin RT untuk membahas program kerja bulan ini dan evaluasi kegiatan bulan lalu.',
                'kategori' => 'rapat',
                'tanggal_kegiatan' => now()->addDays(14),
                'waktu_mulai' => '19:30',
                'waktu_selesai' => '21:00',
                'lokasi' => 'Balai RT',
                'status' => 'terjadwal',
                'is_published' => true,
                'max_peserta' => 30,
                'catatan' => 'Diharapkan kepala keluarga hadir',
                'created_by' => $admin->id,
            ],
            [
                'judul' => 'Senam Sehat Bersama',
                'deskripsi' => 'Kegiatan senam sehat rutin mingguan untuk menjaga kebugaran warga perumahan.',
                'kategori' => 'olahraga',
                'tanggal_kegiatan' => now()->addDays(3),
                'waktu_mulai' => '06:00',
                'waktu_selesai' => '07:00',
                'lokasi' => 'Lapangan Badminton',
                'status' => 'terjadwal',
                'is_published' => true,
                'max_peserta' => 40,
                'catatan' => 'Gratis untuk semua warga',
                'created_by' => $admin->id,
            ],
            [
                'judul' => '17 Agustus Kemerdekaan RI',
                'deskripsi' => 'Perayaan kemerdekaan RI dengan berbagai lomba tradisional dan hiburan untuk seluruh keluarga.',
                'kategori' => 'sosial',
                'tanggal_kegiatan' => now()->subDays(30),
                'waktu_mulai' => '08:00',
                'waktu_selesai' => '16:00',
                'lokasi' => 'Lapangan Utama',
                'status' => 'selesai',
                'is_published' => true,
                'max_peserta' => 200,
                'catatan' => 'Acara meriah dengan hadiah menarik',
                'created_by' => $admin->id,
            ],
            [
                'judul' => 'Pengajian Rutin',
                'deskripsi' => 'Kegiatan pengajian rutin mingguan untuk meningkatkan nilai-nilai spiritual warga.',
                'kategori' => 'keagamaan',
                'tanggal_kegiatan' => now()->addDays(5),
                'waktu_mulai' => '20:00',
                'waktu_selesai' => '21:30',
                'lokasi' => 'Mushola Al-Ikhlas',
                'status' => 'terjadwal',
                'is_published' => true,
                'max_peserta' => 60,
                'created_by' => $admin->id,
            ],
            [
                'judul' => 'Ronda Malam',
                'deskripsi' => 'Kegiatan ronda malam untuk menjaga keamanan lingkungan perumahan.',
                'kategori' => 'keamanan',
                'tanggal_kegiatan' => now()->addDays(1),
                'waktu_mulai' => '22:00',
                'waktu_selesai' => '06:00',
                'lokasi' => 'Keliling Perumahan',
                'status' => 'terjadwal',
                'is_published' => true,
                'max_peserta' => 8,
                'catatan' => 'Bergantian per RT',
                'created_by' => $admin->id,
            ],
        ];

        foreach ($kegiatan as $item) {
            Kegiatan::create($item);
        }

        $this->command->info('Kegiatan seeder completed successfully.');
    }
}
