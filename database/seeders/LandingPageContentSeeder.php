<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\LandingPageContent;

class LandingPageContentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $contents = [
            // Hero Section
            [
                'key' => 'hero_title',
                'value' => 'Manajemen Perumahan Terpadu & Efisien',
                'type' => 'text',
                'description' => 'Judul utama di halaman awal',
                'sort_order' => 1,
            ],
            [
                'key' => 'hero_subtitle',
                'value' => 'Sistem manajemen modern yang memudahkan warga dalam mengurus surat, iuran, pengaduan, dan berbagai keperluan administrasi perumahan dengan mudah dan efisien.',
                'type' => 'text',
                'description' => 'Subtitle di hero section',
                'sort_order' => 2,
            ],
            [
                'key' => 'hero_cta_text',
                'value' => 'Mulai Sekarang',
                'type' => 'text',
                'description' => 'Teks tombol call-to-action',
                'sort_order' => 3,
            ],

            // Statistics
            [
                'key' => 'stats_kartu_keluarga',
                'value' => '2',
                'type' => 'number',
                'description' => 'Jumlah Kartu Keluarga',
                'sort_order' => 10,
            ],
            [
                'key' => 'stats_warga',
                'value' => '0',
                'type' => 'number',
                'description' => 'Jumlah Warga',
                'sort_order' => 11,
            ],
            [
                'key' => 'stats_surat',
                'value' => '2',
                'type' => 'number',
                'description' => 'Jenis Surat',
                'sort_order' => 12,
            ],
            [
                'key' => 'stats_pengumuman',
                'value' => '2',
                'type' => 'number',
                'description' => 'Jumlah Pengumuman',
                'sort_order' => 13,
            ],

            // About Section
            [
                'key' => 'about_title',
                'value' => 'Tentang Perumahan Villa Windaro Permai',
                'type' => 'text',
                'description' => 'Judul section tentang perumahan',
                'sort_order' => 20,
            ],
            [
                'key' => 'about_description',
                'value' => 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet elit. Consectetur adipiscing elit lorem sit amet elit. Lorem ipsum elit consectetur lorem elit. Lorem ipsum elit lorem.',
                'type' => 'text',
                'description' => 'Deskripsi tentang perumahan',
                'sort_order' => 21,
            ],

            // Vision & Mission
            [
                'key' => 'visi',
                'value' => 'Visi : Perumahan Villa Windaro Permai RT 03/RW 01 Kelurahan Delima, Kecamatan Binawidya, Kota Pekanbaru adalah menjadi warga negara Republik Indonesia yang mandiri, amanah, terbuka dan bertanggungjawab.',
                'type' => 'text',
                'description' => 'Visi Perumahan',
                'sort_order' => 30,
            ],
            [
                'key' => 'misi',
                'value' => 'Misi : Perumahan Villa Windaro Permai RT 03/RW 01 Kelurahan Delima, Kecamatan Binawidya, Kota Pekanbaru adalah menjalin kekeluargaan, kebersamaan, kekompakan, keguyuban, serta memelihara kerukunan warga sehingga tercipta tatanan masyarakat yang berakhlaqul karimah, adil, damai dan sejahtera.',
                'type' => 'text',
                'description' => 'Misi Perumahan',
                'sort_order' => 31,
            ],

            // Features
            [
                'key' => 'features',
                'value' => json_encode([
                    [
                        'title' => 'Transparansi Keuangan',
                        'description' => 'Laporan keuangan yang transparan dan mudah diakses oleh warga.',
                        'icon' => 'receipt'
                    ],
                    [
                        'title' => 'Sistem Administrasi',
                        'description' => 'Pengelolaan surat dan dokumen yang efisien dan terdigitalisasi.',
                        'icon' => 'file-text'
                    ],
                    [
                        'title' => 'Komunikasi Efektif',
                        'description' => 'Platform komunikasi terintegrasi untuk pengumuman dan informasi.',
                        'icon' => 'message-circle'
                    ],
                    [
                        'title' => 'Keamanan Terjaga',
                        'description' => 'Sistem keamanan dan monitoring yang terpadu untuk kenyamanan warga.',
                        'icon' => 'shield'
                    ],
                    [
                        'title' => 'Pembayaran Mudah',
                        'description' => 'Sistem pembayaran iuran yang mudah dan terintegrasi.',
                        'icon' => 'credit-card'
                    ],
                    [
                        'title' => 'Manajemen Pengaduan',
                        'description' => 'Pengelolaan keluhan dan saran warga yang responsif.',
                        'icon' => 'headphones'
                    ]
                ]),
                'type' => 'json',
                'description' => 'Daftar fitur unggulan sistem',
                'sort_order' => 40,
            ],

            // Services for different user types
            [
                'key' => 'services_admin',
                'value' => json_encode([
                    'Login & Dashboard',
                    'Kelola Kartu Keluarga',
                    'Kelola Data Warga',
                    'Manajemen Surat & Dokumen',
                    'Kelola Jenis & Pembayaran Iuran',
                    'Kelola Kategori & Pengaduan',
                    'Program & Identitas'
                ]),
                'type' => 'json',
                'description' => 'Layanan untuk Admin/Pengurus',
                'sort_order' => 50,
            ],
            [
                'key' => 'services_warga',
                'value' => json_encode([
                    'Registrasi & Login',
                    'Pembayaran Iuran Online',
                    'Pengajuan Surat & Keperluan',
                    'Laporan Keluhan & Saran',
                    'Notifikasi Informasi & Pengumuman',
                    'Lisensi, Kontak & Penggunaan'
                ]),
                'type' => 'json',
                'description' => 'Layanan untuk Warga',
                'sort_order' => 51,
            ],

            // Contact Information
            [
                'key' => 'contact_title',
                'value' => 'Hubungi Kami',
                'type' => 'text',
                'description' => 'Judul section kontak',
                'sort_order' => 60,
            ],
            [
                'key' => 'contact_description',
                'value' => 'Punya pertanyaan atau butuh bantuan? Jangan ragu untuk menghubungi kami. Kami siap membantu Anda.',
                'type' => 'text',
                'description' => 'Deskripsi section kontak',
                'sort_order' => 61,
            ],
            [
                'key' => 'contact_info',
                'value' => json_encode([
                    [
                        'type' => 'address',
                        'label' => 'Alamat',
                        'value' => 'RT 03/RW 01 Kelurahan Delima, Kecamatan Binawidya, Kota Pekanbaru, Riau',
                        'icon' => 'map-pin'
                    ],
                    [
                        'type' => 'email',
                        'label' => 'Email',
                        'value' => 'admin@villawindaro.com',
                        'icon' => 'mail'
                    ],
                    [
                        'type' => 'phone',
                        'label' => 'Telefon',
                        'value' => '+62 761 123456',
                        'icon' => 'phone'
                    ],
                    [
                        'type' => 'hours',
                        'label' => 'Jam Operasional',
                        'value' => 'Senin - Jumat: 08:00 - 17:00',
                        'icon' => 'clock'
                    ]
                ]),
                'type' => 'json',
                'description' => 'Informasi kontak lengkap',
                'sort_order' => 62,
            ]
        ];

        foreach ($contents as $content) {
            LandingPageContent::updateOrCreate(
                ['key' => $content['key']],
                $content
            );
        }
    }
}
