<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Pengumuman;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PengumumanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        $pengumuman = [
            [
                'judul' => 'Pembayaran Iuran Bulanan',
                'konten' => 'Kepada seluruh warga, diingatkan untuk melakukan pembayaran iuran bulanan paling lambat tanggal 10 setiap bulannya. Pembayaran dapat dilakukan melalui bendahara RT atau transfer ke rekening yang telah ditentukan.',
                'tipe_pengumuman' => 'keuangan',
                'target_audience' => 'semua',
                'is_published' => true,
                'publish_date' => now(),
                'created_by' => $admin?->id,
            ],
            [
                'judul' => 'Gotong Royong Minggu Depan',
                'konten' => 'Akan diadakan gotong royong membersihkan lingkungan perumahan pada hari Minggu, 15 Juli 2025 pukul 07.00 WIB. Diharapkan setiap keluarga mengirimkan minimal 1 perwakilan. Bawa peralatan kebersihan masing-masing.',
                'tipe_pengumuman' => 'umum',
                'target_audience' => 'semua',
                'is_published' => true,
                'publish_date' => now(),
                'created_by' => $admin?->id,
            ],
            [
                'judul' => 'Rapat Bulanan RT',
                'konten' => 'Akan diadakan rapat bulanan RT pada hari Kamis, 12 Juli 2025 pukul 19.30 WIB di rumah Ketua RT. Agenda rapat: evaluasi kegiatan bulan lalu, rencana kegiatan bulan depan, dan pembahasan iuran kebersihan.',
                'tipe_pengumuman' => 'rapat',
                'target_audience' => 'kepala_keluarga',
                'is_published' => true,
                'publish_date' => now(),
                'created_by' => $admin?->id,
            ],
            [
                'judul' => 'Perbaikan Jalan Perumahan',
                'konten' => 'Mohon maaf atas ketidaknyamanan. Akan dilakukan perbaikan jalan utama perumahan mulai tanggal 20-25 Juli 2025. Selama perbaikan, akses kendaraan akan dibatasi. Harap menggunakan jalan alternatif.',
                'tipe_pengumuman' => 'umum',
                'target_audience' => 'semua',
                'is_published' => true,
                'publish_date' => now(),
                'created_by' => $admin?->id,
            ],
            [
                'judul' => 'Pengumuman Keamanan',
                'konten' => 'Dihimbau kepada seluruh warga untuk selalu mengunci pintu dan jendela rumah, terutama saat bepergian. Laporkan segera ke admin RT jika ada hal mencurigakan di lingkungan perumahan.',
                'tipe_pengumuman' => 'keamanan',
                'target_audience' => 'semua',
                'is_published' => true,
                'publish_date' => now()->subDays(5),
                'created_by' => $admin?->id,
            ],
            [
                'judul' => 'Pengumuman Lama (Non-Aktif)',
                'konten' => 'Ini adalah pengumuman lama yang sudah tidak aktif untuk keperluan testing filter.',
                'tipe_pengumuman' => 'umum',
                'target_audience' => 'semua',
                'is_published' => false,
                'publish_date' => now()->subDays(30),
                'created_by' => $admin?->id,
            ],
        ];

        foreach ($pengumuman as $item) {
            Pengumuman::create($item);
        }
    }
}
