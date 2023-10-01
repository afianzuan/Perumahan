<?php

namespace Database\Factories;

use App\Models\Warga;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Warga>
 */
class WargaFactory extends Factory
{
    protected $model = Warga::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $jenisKelamin = $this->faker->randomElement(['L', 'P']);
        $statusPernikahan = $this->faker->randomElement(['belum_menikah', 'menikah', 'cerai_hidup', 'cerai_mati']);
        $statusDalamKeluarga = $this->faker->randomElement(['Kepala Keluarga', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Pembantu', 'Lainnya']);

        return [
            'nik' => $this->faker->unique()->numerify('32#############'),
            'no_kk' => $this->faker->numerify('################'),
            'user_id' => null,
            'nama_lengkap' => $this->faker->name(),
            'jenis_kelamin' => $jenisKelamin,
            'tempat_lahir' => $this->faker->city(),
            'tanggal_lahir' => $this->faker->dateTimeBetween('-70 years', '-10 years')->format('Y-m-d'),
            'agama' => $this->faker->randomElement(['islam', 'kristen', 'katolik', 'hindu', 'buddha', 'khonghucu']),
            'status_pernikahan' => $statusPernikahan,
            'pekerjaan' => $this->faker->randomElement([
                'Belum/Tidak Bekerja',
                'Mengurus Rumah Tangga',
                'Pelajar/Mahasiswa',
                'Pensiunan',
                'Pegawai Negeri Sipil',
                'TNI',
                'POLRI',
                'Perdagangan',
                'Petani/Pekebun',
                'Peternak',
                'Nelayan/Perikanan',
                'Industri',
                'Konstruksi',
                'Transportasi',
                'Karyawan Swasta',
                'Karyawan BUMN',
                'Karyawan BUMD',
                'Karyawan Honorer',
                'Buruh Harian Lepas',
                'Buruh Tani/Perkebunan',
                'Buruh Nelayan/Perikanan',
                'Buruh Peternakan',
                'Pembantu Rumah Tangga',
                'Tukang Cukur',
                'Tukang Listrik',
                'Tukang Batu',
                'Tukang Kayu',
                'Tukang Sol Sepatu',
                'Tukang Las/Pandai Besi',
                'Tukang Jahit',
                'Mekanik',
                'Seniman',
                'Dosen',
                'Guru',
                'Pilot',
                'Pengacara',
                'Notaris',
                'Arsitek',
                'Akuntan',
                'Konsultan',
                'Dokter',
                'Bidan',
                'Perawat',
                'Apoteker',
                'Sopir',
                'Pedagang',
                'Wiraswasta',
                'Lainnya'
            ]),
            'pendidikan' => $this->faker->randomElement(['tidak_sekolah', 'belum_tamat_sd', 'tamat_sd', 'sltp', 'slta', 'diploma_i', 'diploma_ii', 'diploma_iii', 'diploma_iv', 's1', 's2', 's3']),
            'status_dalam_keluarga' => $statusDalamKeluarga,
            'status_warga' => $this->faker->randomElement(['active', 'pending', 'inactive']),
            'tgl_pindah' => null,
            'tgl_meninggal' => null,
            'no_telp' => $this->faker->phoneNumber(),
            'email' => $this->faker->optional(0.7)->unique()->safeEmail(),
            'foto_profil' => null,
            'verified_at' => $this->faker->optional(0.8)->dateTimeThisYear(),
            'verified_by' => $this->faker->optional(0.8)->numberBetween(1, 5),
            'verification_notes' => $this->faker->optional(0.3)->sentence(),
            'rejected_at' => null,
            'rejected_by' => null,
            'rejection_reason' => null,
        ];
    }

    public function active(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_warga' => 'active',
            'verified_at' => $this->faker->dateTimeThisYear(),
            'verified_by' => 1,
        ]);
    }

    public function pending(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_warga' => 'pending',
            'verified_at' => null,
            'verified_by' => null,
        ]);
    }

    public function kepalaKeluarga(): static
    {
        return $this->state(fn(array $attributes) => [
            'status_dalam_keluarga' => 'Kepala Keluarga',
        ]);
    }

    public function withUser(): static
    {
        return $this->state(fn(array $attributes) => [
            'user_id' => User::factory(),
        ]);
    }
}
