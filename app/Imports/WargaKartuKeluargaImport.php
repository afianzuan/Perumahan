<?php

namespace App\Imports;

use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Models\User;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Concerns\Importable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

class WargaKartuKeluargaImport implements ToCollection, WithHeadingRow, WithValidation
{
    use Importable;

    protected $errors = [];
    protected $warnings = [];
    protected $validRows = 0;
    protected $errorRows = 0;
    protected $warningRows = 0;

    public function collection(Collection $rows)
    {
        DB::beginTransaction();

        try {
            foreach ($rows as $rowIndex => $row) {
                $this->processRow($row, $rowIndex + 2); // +2 because of heading row and 0-based index
            }

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    protected function processRow($row, $rowNumber)
    {
        $errors = [];
        $warnings = [];

        // Validate required fields
        if (empty($row['nik'])) {
            $errors[] = "NIK tidak boleh kosong";
        }

        if (empty($row['nama_lengkap'])) {
            $errors[] = "Nama lengkap tidak boleh kosong";
        }

        // Check if NIK already exists
        if (!empty($row['nik']) && Warga::where('nik', $row['nik'])->exists()) {
            $errors[] = "NIK {$row['nik']} sudah terdaftar";
        }

        // Validate NIK format
        if (!empty($row['nik']) && strlen($row['nik']) !== 16) {
            $errors[] = "NIK harus 16 digit";
        }

        // Validate gender
        $jenis_kelamin = null;
        if (!empty($row['jenis_kelamin'])) {
            $gender = strtolower(trim($row['jenis_kelamin']));
            if (in_array($gender, ['l', 'laki-laki', 'laki', 'male'])) {
                $jenis_kelamin = 'L';
            } elseif (in_array($gender, ['p', 'perempuan', 'wanita', 'female'])) {
                $jenis_kelamin = 'P';
            } else {
                $errors[] = "Jenis kelamin tidak valid. Gunakan L/P atau Laki-laki/Perempuan";
            }
        } else {
            $errors[] = "Jenis kelamin tidak boleh kosong";
        }

        // Validate birth date
        $tanggal_lahir = null;
        if (!empty($row['tanggal_lahir'])) {
            try {
                $tanggal_lahir = Carbon::parse($row['tanggal_lahir'])->format('Y-m-d');
            } catch (\Exception $e) {
                $errors[] = "Format tanggal lahir tidak valid";
            }
        }

        // Process KK data if provided
        $kartuKeluarga = null;
        if (!empty($row['no_kk'])) {
            // Check if KK already exists
            $kartuKeluarga = KartuKeluarga::where('no_kk', $row['no_kk'])->first();

            if (!$kartuKeluarga && !empty($row['alamat'])) {
                // Create new KK if all required fields are provided
                if (
                    empty($row['kepala_keluarga']) || empty($row['nik_kepala_keluarga']) ||
                    empty($row['rt']) || empty($row['rw'])
                ) {
                    $warnings[] = "Data KK tidak lengkap, akan dibuat KK minimal";
                }

                try {
                    $kartuKeluarga = KartuKeluarga::create([
                        'no_kk' => $row['no_kk'],
                        'kepala_keluarga_nik' => $row['nik_kepala_keluarga'] ?? $row['nik'],
                        'alamat' => $row['alamat'] ?? 'Alamat belum lengkap',
                        'rt' => $row['rt'] ?? '001',
                        'rw' => $row['rw'] ?? '001',
                        'kelurahan' => $row['kelurahan'] ?? 'Kelurahan belum diisi',
                        'kecamatan' => $row['kecamatan'] ?? 'Kecamatan belum diisi',
                        'kota' => $row['kota'] ?? 'Kota belum diisi',
                        'provinsi' => $row['provinsi'] ?? 'Provinsi belum diisi',
                        'kode_pos' => $row['kode_pos'],
                        'no_rumah' => $row['no_rumah'],
                    ]);
                } catch (\Exception $e) {
                    $errors[] = "Gagal membuat Kartu Keluarga: " . $e->getMessage();
                }
            }
        }

        // If there are errors, skip this row
        if (!empty($errors)) {
            $this->errors[] = "Baris {$rowNumber}: " . implode(', ', $errors);
            $this->errorRows++;
            return;
        }

        // Create User if requested
        $user = null;
        $shouldCreateUser = !empty($row['buat_user_login']) &&
            strtolower(trim($row['buat_user_login'])) === 'ya';

        if ($shouldCreateUser) {
            $email = $row['email'] ?? null;
            $username = $row['username'] ?? null;
            $password = $row['password'] ?? null;

            // Generate email if not provided
            if (empty($email)) {
                $email = strtolower(str_replace(' ', '.', $row['nama_lengkap'])) . '@perumahan.local';
            }

            // Generate username if not provided
            if (empty($username)) {
                $username = strtolower(str_replace(' ', '.', $row['nama_lengkap']));
            }

            // Generate password if not provided
            if (empty($password)) {
                $password = 'password123';
                $warnings[] = "Password default digunakan: password123";
            }

            // Check if user already exists
            $existingUser = User::where('email', $email)->orWhere('username', $username)->first();

            if (!$existingUser) {
                try {
                    $user = User::create([
                        'name' => $row['nama_lengkap'],
                        'username' => $username,
                        'email' => $email,
                        'password' => Hash::make($password),
                        'email_verified_at' => now(),
                    ]);
                    $warnings[] = "User berhasil dibuat dengan username: {$username}";
                } catch (\Exception $e) {
                    $warnings[] = "Gagal membuat user: " . $e->getMessage();
                }
            } else {
                $user = $existingUser;
                $warnings[] = "User sudah ada, menggunakan user yang sudah ada";
            }
        } elseif (!empty($row['email'])) {
            // Try to find existing user by email
            $user = User::where('email', $row['email'])->first();
        }

        // Create Warga
        try {
            Warga::create([
                'nik' => $row['nik'],
                'no_kk' => $row['no_kk'],
                'user_id' => $user?->id,
                'nama_lengkap' => $row['nama_lengkap'],
                'jenis_kelamin' => $jenis_kelamin,
                'tempat_lahir' => $row['tempat_lahir'] ?? '',
                'tanggal_lahir' => $tanggal_lahir,
                'agama' => $this->validateAgama($row['agama'] ?? ''),
                'status_pernikahan' => $this->validateStatusPernikahan($row['status_pernikahan'] ?? ''),
                'pekerjaan' => $row['pekerjaan'],
                'pendidikan' => $row['pendidikan'],
                'status_dalam_keluarga' => $this->validateStatusKeluarga($row['status_dalam_keluarga'] ?? 'Lainnya'),
                'status_warga' => $this->validateStatusWarga($row['status_warga'] ?? 'active'),
                'no_telp' => $row['no_telp'],
                'email' => $row['email'],
            ]);

            if (!empty($warnings)) {
                $this->warnings[] = "Baris {$rowNumber}: " . implode(', ', $warnings);
                $this->warningRows++;
            } else {
                $this->validRows++;
            }
        } catch (\Exception $e) {
            $this->errors[] = "Baris {$rowNumber}: Gagal menyimpan data warga - " . $e->getMessage();
            $this->errorRows++;
        }
    }

    protected function validateAgama($agama)
    {
        $validAgama = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu'];
        $agama = ucfirst(strtolower(trim($agama)));

        return in_array($agama, $validAgama) ? $agama : 'Islam';
    }

    protected function validateStatusPernikahan($status)
    {
        $validStatus = ['Belum Menikah', 'Menikah', 'Cerai Hidup', 'Cerai Mati'];
        $status = ucwords(strtolower(trim($status)));

        // Handle common variations
        $mapping = [
            'belum kawin' => 'Belum Menikah',
            'kawin' => 'Menikah',
            'cerai' => 'Cerai Hidup',
            'janda' => 'Cerai Mati',
            'duda' => 'Cerai Mati',
        ];

        if (isset($mapping[strtolower($status)])) {
            return $mapping[strtolower($status)];
        }

        return in_array($status, $validStatus) ? $status : 'Belum Menikah';
    }

    protected function validateStatusKeluarga($status)
    {
        $validStatus = [
            'Kepala Keluarga',
            'Istri',
            'Anak',
            'Menantu',
            'Cucu',
            'Orang Tua',
            'Mertua',
            'Famili Lain',
            'Pembantu',
            'Lainnya'
        ];
        $status = ucwords(strtolower(trim($status)));

        return in_array($status, $validStatus) ? $status : 'Lainnya';
    }

    protected function validateStatusWarga($status)
    {
        $validStatus = ['active', 'moved', 'deceased', 'inactive'];
        $status = strtolower(trim($status));

        return in_array($status, $validStatus) ? $status : 'active';
    }

    public function rules(): array
    {
        return [
            'nik' => 'required|string|size:16',
            'nama_lengkap' => 'required|string|max:255',
            'jenis_kelamin' => 'required|string',
            'tanggal_lahir' => 'nullable|date',
            'email' => 'nullable|email',
            'no_kk' => 'nullable|string|size:16',
            'buat_user_login' => 'nullable|string|in:Ya,ya,Tidak,tidak',
            'username' => 'nullable|string|max:255',
            'password' => 'nullable|string|max:255',
        ];
    }

    public function getErrors()
    {
        return $this->errors;
    }

    public function getWarnings()
    {
        return $this->warnings;
    }

    public function getSummary()
    {
        return [
            'valid_rows' => $this->validRows,
            'error_rows' => $this->errorRows,
            'warning_rows' => $this->warningRows,
            'total_rows' => $this->validRows + $this->errorRows + $this->warningRows,
        ];
    }
}
