<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Warga;
use App\Models\KartuKeluarga;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class WargaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Buat Kartu Keluarga untuk testing
        $kk1 = KartuKeluarga::create([
            'no_kk' => '1234567890123456',
            'kepala_keluarga_nik' => '1234567890123456', // NIK sama dengan warga
            'alamat' => 'Jl. Perumahan No. 123',
            'rt' => '001',
            'rw' => '005',
            'kelurahan' => 'Kelurahan Test',
            'kecamatan' => 'Kecamatan Test',
            'kota' => 'Jakarta',
            'provinsi' => 'DKI Jakarta',
            'kode_pos' => '12345',
        ]);

        $kk2 = KartuKeluarga::create([
            'no_kk' => '6543210987654321',
            'kepala_keluarga_nik' => '6543210987654321', // NIK sama dengan warga
            'alamat' => 'Jl. Perumahan No. 456',
            'rt' => '002',
            'rw' => '005',
            'kelurahan' => 'Kelurahan Test',
            'kecamatan' => 'Kecamatan Test',
            'kota' => 'Jakarta',
            'provinsi' => 'DKI Jakarta',
            'kode_pos' => '12345',
        ]);

        // Cari user warga
        $userWarga1 = User::where('email', 'warga@test.com')->first();
        $userWarga2 = User::where('email', 'warga2@test.com')->first();

        // Buat data warga
        if ($userWarga1) {
            Warga::create([
                'nik' => '1234567890123456',
                'no_kk' => $kk1->no_kk,
                'user_id' => $userWarga1->id,
                'nama_lengkap' => 'John Doe',
                'jenis_kelamin' => 'L',
                'tempat_lahir' => 'Jakarta',
                'tanggal_lahir' => '1985-05-15',
                'agama' => 'Islam',
                'status_pernikahan' => 'Menikah',
                'pekerjaan' => 'Karyawan Swasta',
                'pendidikan' => 'S1',
                'status_dalam_keluarga' => 'Kepala Keluarga',
                'status_warga' => 'active',
                'no_telp' => '081234567890',
                'email' => 'warga@test.com',
            ]);
        }

        if ($userWarga2) {
            Warga::create([
                'nik' => '6543210987654321',
                'no_kk' => $kk2->no_kk,
                'user_id' => $userWarga2->id,
                'nama_lengkap' => 'Jane Smith',
                'jenis_kelamin' => 'P',
                'tempat_lahir' => 'Bandung',
                'tanggal_lahir' => '1990-08-20',
                'agama' => 'Kristen',
                'status_pernikahan' => 'Menikah',
                'pekerjaan' => 'Guru',
                'pendidikan' => 'S1',
                'status_dalam_keluarga' => 'Kepala Keluarga',
                'status_warga' => 'active',
                'no_telp' => '081987654321',
                'email' => 'warga2@test.com',
            ]);
        }

        // Tambah anggota keluarga lain untuk KK pertama
        Warga::create([
            'nik' => '1111222233334444',
            'no_kk' => $kk1->no_kk,
            'user_id' => null,
            'nama_lengkap' => 'Mary Doe',
            'jenis_kelamin' => 'P',
            'tempat_lahir' => 'Jakarta',
            'tanggal_lahir' => '1987-03-10',
            'agama' => 'Islam',
            'status_pernikahan' => 'Menikah',
            'pekerjaan' => 'Ibu Rumah Tangga',
            'pendidikan' => 'SMA',
            'status_dalam_keluarga' => 'Istri',
            'status_warga' => 'active',
            'no_telp' => '081234567891',
            'email' => null,
        ]);

        Warga::create([
            'nik' => '5555666677778888',
            'no_kk' => $kk1->no_kk,
            'user_id' => null,
            'nama_lengkap' => 'Bobby Doe',
            'jenis_kelamin' => 'L',
            'tempat_lahir' => 'Jakarta',
            'tanggal_lahir' => '2010-12-05',
            'agama' => 'Islam',
            'status_pernikahan' => 'Belum Menikah',
            'pekerjaan' => 'Pelajar',
            'pendidikan' => 'SMP',
            'status_dalam_keluarga' => 'Anak',
            'status_warga' => 'active',
            'no_telp' => null,
            'email' => null,
        ]);
    }
}
