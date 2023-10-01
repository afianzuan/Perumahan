<?php

namespace Database\Factories;

use App\Models\Pengaduan;
use App\Models\User;
use App\Models\KategoriSurat;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Pengaduan>
 */
class PengaduanFactory extends Factory
{
    protected $model = Pengaduan::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $status = $this->faker->randomElement(['diajukan', 'diproses', 'selesai', 'ditolak']);
        $prioritas = $this->faker->randomElement(['rendah', 'sedang', 'tinggi', 'mendesak']);
        $tanggalPengaduan = $this->faker->dateTimeThisYear();

        return [
            'kode_pengaduan' => 'PGD-' . date('ymd', $tanggalPengaduan->getTimestamp()) . '-' . $this->faker->unique()->randomNumber(3),
            'user_id' => User::factory(),
            'kategori_surat_id' => KategoriSurat::factory(),
            'judul' => $this->faker->sentence(4, true),
            'deskripsi' => $this->faker->paragraph(3),
            'lokasi_pengaduan' => $this->faker->randomElement([
                'Villa Wisdoro Permai Blok A',
                'Villa Wisdoro Permai Blok B',
                'Villa Wisdoro Permai Blok C',
                'Jalan Utama Villa',
                'Pos Keamanan',
                'Taman Bermain',
                'Area Parkir',
                'Masjid Al-Ikhlas',
                'Balai Warga',
                'Lapangan Olahraga'
            ]),
            'tanggal_kejadian' => $this->faker->dateTimeBetween('-1 month', 'now'),
            'nama_fasilitas' => $this->faker->optional(0.6)->randomElement([
                'Lampu Jalan',
                'CCTV',
                'Pagar',
                'Gerbang',
                'Jalan',
                'Saluran Air',
                'Taman',
                'Tempat Sampah',
                'Pos Keamanan',
                'Playground'
            ]),
            'tipe_pengaduan' => $this->faker->randomElement(['infrastruktur', 'keamanan', 'kebersihan', 'pelayanan', 'lainnya']),
            'sub_kategori' => $this->faker->optional(0.7)->randomElement([
                'Perbaikan Jalan',
                'Masalah Listrik',
                'Kebersihan Lingkungan',
                'Keamanan Area',
                'Pelayanan Administrasi',
                'Fasilitas Umum'
            ]),
            'prioritas' => $prioritas,
            'status_penyelesaian' => $status,
            'catatan_admin' => $this->faker->optional(0.4)->paragraph(),
            'file_pendukung' => $this->faker->optional(0.3)->filePath(),
            'file_surat_pdf' => $this->faker->optional(0.7)->filePath(),
            'pdf_path' => $this->faker->optional(0.7)->filePath(),
            'pdf_checksum' => $this->faker->optional(0.7)->sha256(),
            'pdf_generated_at' => $this->faker->optional(0.7)->dateTimeThisMonth(),
            'tgl_pengaduan' => $tanggalPengaduan,
            'tgl_selesai' => $status === 'selesai' ? $this->faker->dateTimeBetween($tanggalPengaduan, 'now') : null,
            'ditindaklanjuti_pada' => $status === 'diproses' ? $this->faker->dateTimeBetween($tanggalPengaduan, 'now') : null,
            'ditindaklanjuti_oleh' => $status === 'diproses' ? User::inRandomOrder()->first()?->id : null,
            'diselesaikan_pada' => $status === 'selesai' ? $this->faker->dateTimeBetween($tanggalPengaduan, 'now') : null,
            'diselesaikan_oleh' => $status === 'selesai' ? User::inRandomOrder()->first()?->id : null,
            'rating_kepuasan' => $status === 'selesai' ? $this->faker->numberBetween(1, 5) : null,
            'komentar_warga' => $status === 'selesai' ? $this->faker->optional(0.5)->sentence() : null,
        ];
    }

    public function diajukan(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_penyelesaian' => 'diajukan',
            'tgl_selesai' => null,
            'ditindaklanjuti_pada' => null,
            'ditindaklanjuti_oleh' => null,
            'diselesaikan_pada' => null,
            'diselesaikan_oleh' => null,
            'rating_kepuasan' => null,
            'komentar_warga' => null,
        ]);
    }

    public function diproses(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_penyelesaian' => 'diproses',
            'ditindaklanjuti_pada' => $this->faker->dateTimeBetween('-1 week', 'now'),
            'ditindaklanjuti_oleh' => 1, // Admin
            'tgl_selesai' => null,
            'diselesaikan_pada' => null,
            'diselesaikan_oleh' => null,
            'rating_kepuasan' => null,
            'komentar_warga' => null,
        ]);
    }

    public function selesai(): static
    {
        $tanggalPengaduan = $this->faker->dateTimeThisMonth();
        $tanggalTindakLanjut = $this->faker->dateTimeBetween($tanggalPengaduan, 'now');
        $tanggalSelesai = $this->faker->dateTimeBetween($tanggalTindakLanjut, 'now');

        return $this->state(fn(array $attributes) => [
            'status_penyelesaian' => 'selesai',
            'tgl_pengaduan' => $tanggalPengaduan,
            'ditindaklanjuti_pada' => $tanggalTindakLanjut,
            'ditindaklanjuti_oleh' => 1,
            'diselesaikan_pada' => $tanggalSelesai,
            'diselesaikan_oleh' => 1,
            'tgl_selesai' => $tanggalSelesai,
            'rating_kepuasan' => $this->faker->numberBetween(3, 5),
            'komentar_warga' => $this->faker->optional(0.7)->sentence(),
        ]);
    }

    public function prioritasTinggi(): static
    {
        return $this->state(fn(array $attributes) => [
            'prioritas' => 'tinggi',
        ]);
    }

    public function infrastruktur(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_pengaduan' => 'infrastruktur',
            'sub_kategori' => $this->faker->randomElement(['Perbaikan Jalan', 'Masalah Listrik', 'Fasilitas Umum']),
        ]);
    }

    public function keamanan(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_pengaduan' => 'keamanan',
            'sub_kategori' => 'Keamanan Area',
        ]);
    }
}
