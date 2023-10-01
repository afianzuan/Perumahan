<?php

namespace Database\Factories;

use App\Models\KartuKeluarga;
use App\Models\Warga;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\KartuKeluarga>
 */
class KartuKeluargaFactory extends Factory
{
    protected $model = KartuKeluarga::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $rt = str_pad($this->faker->numberBetween(1, 15), 3, '0', STR_PAD_LEFT);
        $rw = str_pad($this->faker->numberBetween(1, 5), 3, '0', STR_PAD_LEFT);
        $noRumah = $this->faker->numberBetween(1, 200);

        return [
            'no_kk' => $this->faker->unique()->numerify('################'),
            'kepala_keluarga_nik' => $this->faker->unique()->numerify('32#############'),
            'nama_kepala_keluarga' => $this->faker->name('male'),
            'nama_istri' => $this->faker->optional(0.8)->name('female'),
            'nama_anak' => $this->faker->optional(0.6)->name(),
            'alamat' => $this->faker->randomElement([
                'Alamat tidak tersedia',
                'Jl. Villa Wisdoro Permai',
                'Jl. Permata Hijau',
                'Jl. Bunga Raya',
                'Jl. Melati Indah',
                'Jl. Kenanga Asri',
                'Jl. Mawar Putih',
                'Jl. Anggrek Merah',
                'Jl. Dahlia Kuning'
            ]),
            'rt' => $rt,
            'rw' => $rw,
            'kelurahan' => $this->faker->randomElement([
                'Suka Maju',
                'Limbanang',
                'Tanjung Morawa',
                'Bandar Khalipah',
                'Kwala Madu',
                'Sei Semayang'
            ]),
            'kecamatan' => 'Tanjung Morawa',
            'kota' => 'Deli Serdang',
            'provinsi' => 'Sumatera Utara',
            'kode_pos' => '20362',
            'no_rumah' => "No. {$noRumah}",
            'blok_rumah' => $this->faker->optional(0.7)->randomElement(['A', 'B', 'C', 'D', 'E']),
            'status_rumah' => $this->faker->randomElement(['milik_sendiri', 'sewa', 'menumpang', 'kontrak', 'warisan', 'wakaf', 'tanah_negara', 'lainnya']),
            'plat_kendaraan' => $this->faker->optional(0.6)->randomElements([
                'BK ' . $this->faker->randomNumber(4, true) . ' ' . $this->faker->randomLetter() . $this->faker->randomLetter(),
                'BD ' . $this->faker->randomNumber(4, true) . ' ' . $this->faker->randomLetter() . $this->faker->randomLetter(),
            ], $this->faker->numberBetween(0, 2)),
            'status_kk' => $this->faker->randomElement(['active', 'inactive', 'moved']),
            'tgl_pindah' => null,
        ];
    }

    public function active(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_kk' => 'active',
            'tgl_pindah' => null,
        ]);
    }

    public function moved(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_kk' => 'moved',
            'tgl_pindah' => $this->faker->dateTimeThisYear(),
        ]);
    }

    public function withWarga(): static
    {
        return $this->afterCreating(function (KartuKeluarga $kartuKeluarga) {
            // Buat kepala keluarga
            Warga::factory()->create([
                'nik' => $kartuKeluarga->kepala_keluarga_nik,
                'no_kk' => $kartuKeluarga->no_kk,
                'nama_lengkap' => $kartuKeluarga->nama_kepala_keluarga,
                'status_dalam_keluarga' => 'Kepala Keluarga',
                'jenis_kelamin' => 'L',
                'status_warga' => 'active',
            ]);

            // Buat istri jika ada
            if ($kartuKeluarga->nama_istri) {
                Warga::factory()->create([
                    'no_kk' => $kartuKeluarga->no_kk,
                    'nama_lengkap' => $kartuKeluarga->nama_istri,
                    'status_dalam_keluarga' => 'Istri',
                    'jenis_kelamin' => 'P',
                    'status_warga' => 'active',
                ]);
            }

            // Buat anak-anak (1-3 anak)
            $jumlahAnak = $this->faker->numberBetween(0, 3);
            for ($i = 0; $i < $jumlahAnak; $i++) {
                Warga::factory()->create([
                    'no_kk' => $kartuKeluarga->no_kk,
                    'status_dalam_keluarga' => 'Anak',
                    'status_warga' => 'active',
                    'tanggal_lahir' => $this->faker->dateTimeBetween('-25 years', '-5 years')->format('Y-m-d'),
                ]);
            }
        });
    }
}
