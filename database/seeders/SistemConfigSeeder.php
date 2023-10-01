<?php

namespace Database\Seeders;

use App\Models\SistemConfig;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class SistemConfigSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Konfigurasi sistem dengan struktur yang dikelompokkan
        $configs = [
            // Informasi Organisasi (JSON)
            [
                'config_key' => 'organization_info',
                'config_value' => json_encode([
                    'department' => '',
                    'sub_department' => '',
                ]),
                'config_type' => 'json',
                'deskripsi' => 'Informasi departemen dan sub departemen (opsional)',
                'is_public' => true,
            ],

            // Informasi Penandatangan Default (JSON)
            [
                'config_key' => 'signer_info',
                'config_value' => json_encode([
                    'position' => '',
                ]),
                'config_type' => 'json',
                'deskripsi' => 'Informasi penandatangan default untuk surat (opsional)',
                'is_public' => false,
            ],

            // Pengaturan PDF (JSON)
            [
                'config_key' => 'pdf_settings',
                'config_value' => json_encode([
                    'watermark_logo' => '/assets/logo.png',
                    'watermark_text' => 'VILLA WISDORO PERMAI',
                    'footer_text' => 'Dokumen ini telah ditandatangani secara elektronik dan sah tanpa perlu tanda tangan basah sesuai UU No. 11 Tahun 2008 tentang ITE',
                ]),
                'config_type' => 'json',
                'deskripsi' => 'Pengaturan tampilan PDF dan watermark',
                'is_public' => false,
            ],

            // Pengaturan Aplikasi (JSON)
            [
                'config_key' => 'app_settings',
                'config_value' => json_encode([
                    'name' => 'VILLA WISDORO PERMAI',
                    'logo' => '/assets/logo.png',
                    'favicon' => '/favicon.ico',
                    'apple_touch_icon' => '/apple-touch-icon.png',
                    'full_address' => 'Villa Wisdoro Permai, Pekanbaru, Kota Pekanbaru, Provinsi Riau 28292',
                ]),
                'config_type' => 'json',
                'deskripsi' => 'Pengaturan umum aplikasi',
                'is_public' => true,
            ],
        ];

        foreach ($configs as $config) {
            SistemConfig::updateOrCreate(
                ['config_key' => $config['config_key']],
                $config
            );
        }
    }
}
