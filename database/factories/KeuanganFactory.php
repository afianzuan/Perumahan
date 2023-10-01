<?php

namespace Database\Factories;

use App\Models\Keuangan;
use App\Models\JenisIuran;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Keuangan>
 */
class KeuanganFactory extends Factory
{
    protected $model = Keuangan::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tipeTransaksi = $this->faker->randomElement(['pemasukan', 'pengeluaran']);
        $tanggal = $this->faker->dateTimeThisYear();
        $kodeTransaksi = 'TRX-' . $tanggal->format('ymd') . '-' . strtoupper(substr($tipeTransaksi, 0, 3)) . '-' . $this->faker->randomNumber(3);

        // Nominal berbeda untuk pemasukan dan pengeluaran
        if ($tipeTransaksi === 'pemasukan') {
            $nominal = $this->faker->randomElement([
                25000,   // Iuran sampah
                50000,   // Iuran keamanan
                75000,   // Iuran kebersihan
                100000,  // Iuran maintenance
                500000,  // Iuran tahunan
                1000000, // Sumbangan
                2500000, // Dana pembangunan
                5000000, // Dana khusus
            ]);
        } else {
            $nominal = $this->faker->randomElement([
                50000,   // Pembelian supplies
                100000,  // Maintenance kecil
                250000,  // Gaji security
                500000,  // Maintenance besar
                750000,  // Listrik/air
                1000000, // Renovasi
                2000000, // Pembangunan
                3000000, // Proyek besar
            ]);
        }

        $deskripsiPemasukan = [
            'Pembayaran Iuran Sampah - ' . $this->faker->name(),
            'Pembayaran Iuran Keamanan - ' . $this->faker->name(),
            'Pembayaran Iuran Kebersihan - ' . $this->faker->name(),
            'Pembayaran Iuran Maintenance - ' . $this->faker->name(),
            'Sumbangan Pembangunan Masjid',
            'Dana Sosial Warga',
            'Iuran Tahunan Perumahan',
            'Kontribusi Kegiatan 17 Agustus',
            'Dana Pembangunan Fasilitas Umum',
        ];

        $deskripsiPengeluaran = [
            'Pembayaran Gaji Security',
            'Pembelian Alat Kebersihan',
            'Maintenance Lampu Jalan',
            'Perbaikan Pagar Perumahan',
            'Pembayaran Listrik Fasilitas Umum',
            'Pembelian Tanaman Taman',
            'Perbaikan Jalan Rusak',
            'Renovasi Pos Keamanan',
            'Pembayaran Internet CCTV',
            'Pembelian Cat untuk Gerbang',
        ];

        return [
            'kode_transaksi' => $kodeTransaksi,
            'tipe_transaksi' => $tipeTransaksi,
            'jenis_iuran_id' => $tipeTransaksi === 'pemasukan' ? JenisIuran::inRandomOrder()->first()?->id : null,
            'deskripsi' => $tipeTransaksi === 'pemasukan'
                ? $this->faker->randomElement($deskripsiPemasukan)
                : $this->faker->randomElement($deskripsiPengeluaran),
            'nominal' => $nominal,
            'tanggal' => $tanggal,
            'bukti_transaksi' => $this->faker->optional(0.6)->filePath(),
            'sumber_dana' => $tipeTransaksi === 'pemasukan'
                ? $this->faker->randomElement(['iuran_warga', 'sumbangan', 'dana_sosial', 'lainnya'])
                : $this->faker->randomElement(['kas_perumahan', 'dana_darurat', 'anggaran_rutin', 'proyek_khusus']),
            'created_by' => User::inRandomOrder()->first()?->id ?? 1,
        ];
    }

    public function pemasukan(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pemasukan',
            'jenis_iuran_id' => JenisIuran::inRandomOrder()->first()?->id,
            'sumber_dana' => $this->faker->randomElement(['iuran_warga', 'sumbangan', 'dana_sosial']),
            'nominal' => $this->faker->randomElement([25000, 50000, 75000, 100000, 500000, 1000000]),
        ]);
    }

    public function pengeluaran(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pengeluaran',
            'jenis_iuran_id' => null,
            'sumber_dana' => $this->faker->randomElement(['kas_perumahan', 'dana_darurat', 'anggaran_rutin']),
            'nominal' => $this->faker->randomElement([50000, 100000, 250000, 500000, 750000, 1000000]),
        ]);
    }

    public function iuranSampah(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pemasukan',
            'nominal' => 25000,
            'deskripsi' => 'Pembayaran Iuran Sampah - ' . $this->faker->name(),
            'sumber_dana' => 'iuran_warga',
        ]);
    }

    public function iuranKeamanan(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pemasukan',
            'nominal' => 50000,
            'deskripsi' => 'Pembayaran Iuran Keamanan - ' . $this->faker->name(),
            'sumber_dana' => 'iuran_warga',
        ]);
    }

    public function gajiSecurity(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pengeluaran',
            'nominal' => 2500000,
            'deskripsi' => 'Pembayaran Gaji Security Bulan ' . $this->faker->monthName(),
            'sumber_dana' => 'kas_perumahan',
            'jenis_iuran_id' => null,
        ]);
    }

    public function maintenance(): static
    {
        return $this->state(fn(array $attributes) => [
            'tipe_transaksi' => 'pengeluaran',
            'nominal' => $this->faker->randomElement([100000, 250000, 500000, 750000]),
            'deskripsi' => $this->faker->randomElement([
                'Perbaikan Lampu Jalan',
                'Maintenance Pagar',
                'Perbaikan Saluran Air',
                'Pengecatan Fasilitas Umum'
            ]),
            'sumber_dana' => 'anggaran_rutin',
            'jenis_iuran_id' => null,
        ]);
    }
}
