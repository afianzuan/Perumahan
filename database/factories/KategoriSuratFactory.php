<?php

namespace Database\Factories;

use App\Models\KategoriSurat;
use Illuminate\Database\Eloquent\Factories\Factory;

class KategoriSuratFactory extends Factory
{
    protected $model = KategoriSurat::class;

    public function definition(): array
    {
        $categories = [
            'Surat Keterangan Domisili',
            'Surat Keterangan Tidak Mampu',
            'Surat Keterangan Usaha',
            'Surat Keterangan Belum Menikah',
            'Surat Keterangan Kelahiran',
            'Surat Keterangan Kematian',
            'Surat Keterangan Pindah',
            'Surat Keterangan Penghasilan',
            'Surat Keterangan Ahli Waris',
            'Surat Keterangan Janda/Duda',
            'Surat Pengantar KTP',
            'Surat Pengantar Kartu Keluarga',
            'Surat Izin Keramaian',
            'Surat Izin Usaha RT',
            'Surat Rekomendasi',
        ];

        $templateTypes = ['formal', 'semiformal', 'custom'];
        $paperSizes = ['A4', 'F4', 'Letter'];
        $orientations = ['portrait', 'landscape'];

        return [
            'nama_kategori' => $this->faker->randomElement($categories),
            'deskripsi' => $this->faker->sentence(10),
            'template_surat' => $this->generateTemplateSurat(),
            'is_active' => $this->faker->boolean(80), // 80% chance of being active
            'template_fields' => $this->generateTemplateFields(),
            'template_header' => $this->generateTemplateHeader(),
            'template_body' => $this->generateTemplateBody(),
            'template_footer' => $this->generateTemplateFooter(),
            'use_official_letterhead' => $this->faker->boolean(70),
            'template_type' => $this->faker->randomElement($templateTypes),
            'template_variables' => $this->generateTemplateVariables(),
            'paper_size' => $this->faker->randomElement($paperSizes),
            'orientation' => $this->faker->randomElement($orientations),
        ];
    }

    private function generateTemplateSurat(): string
    {
        return "SURAT KETERANGAN\n\n" .
            "Yang bertanda tangan di bawah ini, Ketua RT {{rt_number}}/RW {{rw_number}}, " .
            "Kelurahan {{kelurahan}}, Kecamatan {{kecamatan}}, dengan ini menerangkan bahwa:\n\n" .
            "Nama\t\t: {{nama_lengkap}}\n" .
            "NIK\t\t: {{nik}}\n" .
            "Alamat\t\t: {{alamat_lengkap}}\n\n" .
            "{{body_content}}\n\n" .
            "Demikian surat keterangan ini dibuat untuk dapat dipergunakan sebagaimana mestinya.\n\n" .
            "{{tempat}}, {{tanggal}}\n" .
            "Ketua RT {{rt_number}}\n\n\n" .
            "{{nama_ketua_rt}}\n" .
            "NIK: {{nik_ketua_rt}}";
    }

    private function generateTemplateFields(): array
    {
        return [
            'nama_lengkap' => [
                'label' => 'Nama Lengkap',
                'type' => 'text',
                'required' => true,
                'placeholder' => 'Masukkan nama lengkap'
            ],
            'nik' => [
                'label' => 'NIK',
                'type' => 'text',
                'required' => true,
                'placeholder' => 'Masukkan NIK'
            ],
            'alamat_lengkap' => [
                'label' => 'Alamat Lengkap',
                'type' => 'textarea',
                'required' => true,
                'placeholder' => 'Masukkan alamat lengkap'
            ],
            'body_content' => [
                'label' => 'Isi Surat',
                'type' => 'textarea',
                'required' => true,
                'placeholder' => 'Masukkan isi surat keterangan'
            ]
        ];
    }

    private function generateTemplateHeader(): string
    {
        return "PEMERINTAH PROVINSI DKI JAKARTA\n" .
            "KOTA ADMINISTRASI JAKARTA SELATAN\n" .
            "KECAMATAN {{kecamatan}}\n" .
            "KELURAHAN {{kelurahan}}\n" .
            "RT {{rt_number}} / RW {{rw_number}}\n" .
            "Alamat: {{alamat_rt}}";
    }

    private function generateTemplateBody(): string
    {
        return "Adalah benar warga kami yang berdomisili di wilayah RT {{rt_number}}/RW {{rw_number}}, " .
            "Kelurahan {{kelurahan}}, Kecamatan {{kecamatan}}.";
    }

    private function generateTemplateFooter(): string
    {
        return "Surat keterangan ini dibuat atas dasar yang sebenarnya dan dapat dipertanggungjawabkan.\n\n" .
            "{{tempat}}, {{tanggal}}\n" .
            "Ketua RT {{rt_number}}\n\n\n" .
            "{{nama_ketua_rt}}\n" .
            "NIK: {{nik_ketua_rt}}";
    }

    private function generateTemplateVariables(): array
    {
        return [
            'rt_number' => '001',
            'rw_number' => '001',
            'kelurahan' => 'Kebayoran Baru',
            'kecamatan' => 'Kebayoran Baru',
            'alamat_rt' => 'Jl. Senopati No. 1, Jakarta Selatan',
            'nama_ketua_rt' => 'Budi Santoso',
            'nik_ketua_rt' => '3171234567890123',
            'tempat' => 'Jakarta',
            'tanggal' => '{{current_date}}'
        ];
    }

    public function active(): static
    {
        return $this->state(fn(array $attributes) => [
            'is_active' => true,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn(array $attributes) => [
            'is_active' => false,
        ]);
    }
}
