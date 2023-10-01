<?php

namespace App\Utils;

use App\Enums\JenisKelamin;
use App\Enums\StatusPernikahan;
use App\Enums\Pendidikan;
use App\Enums\Agama;
use App\Enums\StatusDalamKeluarga;
use App\Enums\StatusWarga;
use Illuminate\Validation\Rule;

class WargaImportMapping
{
    /**
     * Standard field mapping untuk import warga
     * Key: field name in system
     * Value: possible header names in import file
     */
    public const FIELD_MAPPING = [
        'nik' => [
            'nik',
            'NIK',
            'no_nik',
            'nomor_nik',
            'nomor_induk_kependudukan'
        ],
        'nama_lengkap' => [
            'nama_lengkap',
            'nama',
            'Nama Lengkap',
            'full_name',
            'name'
        ],
        'jenis_kelamin' => [
            'jenis_kelamin',
            'Jenis Kelamin *',
            'Jenis Kelamin (L/P)',
            'gender',
            'sex',
            'kelamin'
        ],
        'tempat_lahir' => [
            'tempat_lahir',
            'Tempat Lahir',
            'place_of_birth',
            'birth_place'
        ],
        'tanggal_lahir' => [
            'tanggal_lahir',
            'Tanggal Lahir *',
            'Tanggal Lahir (YYYY-MM-DD)',
            'date_of_birth',
            'birth_date',
            'tgl_lahir'
        ],
        'agama' => [
            'agama',
            'Agama',
            'religion'
        ],
        'status_pernikahan' => [
            'status_pernikahan',
            'Status Pernikahan',
            'marital_status',
            'status_kawin'
        ],
        'pekerjaan' => [
            'pekerjaan',
            'Pekerjaan',
            'job',
            'occupation',
            'work'
        ],
        'pendidikan' => [
            'pendidikan',
            'Pendidikan',
            'education',
            'pendidikan_terakhir'
        ],
        'status_dalam_keluarga' => [
            'status_dalam_keluarga',
            'Status Dalam Keluarga',
            'family_status',
            'hubungan_keluarga'
        ],
        'status_warga' => [
            'status_warga',
            'Status Warga',
            'citizen_status',
            'status'
        ],
        'no_kk' => [
            'no_kk',
            'No KK *',
            'No. Kartu Keluarga',
            'nomor_kk',
            'family_card_number'
        ],
        'nama_kepala_keluarga' => [
            'nama_kepala_keluarga',
            'Nama Kepala Keluarga',
            'kepala_keluarga',
            'head_of_family'
        ],
        'nama_istri' => [
            'nama_istri',
            'Nama Istri',
            'istri',
            'wife_name'
        ],
        'nama_anak' => [
            'nama_anak_pisahkan_dengan_koma',
            'Nama Anak (pisahkan dengan koma)',
            'nama_anak',
            'children_names'
        ],
        'alamat_lengkap' => [
            'alamat',
            'Alamat *',
            'alamat_lengkap',
            'Alamat Lengkap',
            'alamat_kk',
            'Alamat KK',
            'address',
            'alamat_keluarga'
        ],
        'rt' => [
            'rt',
            'RT',
            'rukun_tetangga'
        ],
        'rw' => [
            'rw',
            'RW',
            'rukun_warga'
        ],
        'kelurahan' => [
            'kelurahan',
            'Kelurahan',
            'village',
            'desa'
        ],
        'kecamatan' => [
            'kecamatan',
            'Kecamatan',
            'district',
            'subdistrict'
        ],
        'kota' => [
            'kota',
            'Kota',
            'city',
            'kabupaten',
            'kab'
        ],
        'provinsi' => [
            'provinsi',
            'Provinsi',
            'province',
            'prov'
        ],
        'kode_pos' => [
            'kode_pos',
            'Kode Pos',
            'postal_code',
            'zip_code',
            'pos'
        ],
        'no_rumah' => [
            'no_rumah',
            'No. Rumah',
            'nomor_rumah',
            'house_number'
        ],
        'blok_rumah' => [
            'blok_rumah',
            'Blok Rumah',
            'blok',
            'block'
        ],
        'status_rumah' => [
            'status_rumah',
            'Status Rumah',
            'house_status',
            'kepemilikan_rumah'
        ],
        'status_kk' => [
            'status_kk',
            'Status KK',
            'family_card_status',
            'status_kartu_keluarga'
        ],
        'plat_kendaraan' => [
            'plat_kendaraan_pisahkan_dengan_koma',
            'Plat Kendaraan (pisahkan dengan koma)',
            'plat_kendaraan',
            'vehicle_plates'
        ],
        'no_telp' => [
            'no_telp',
            'No Telp',
            'no_telepon',
            'No. Telepon',
            'nomor_telepon',
            'phone',
            'telephone'
        ],
        'email' => [
            'email',
            'Email',
            'e_mail',
            'email_address'
        ],
        'username' => [
            'username',
            'Username',
            'user_name',
            'nama_user'
        ],
        'password' => [
            'password',
            'Password',
            'kata_sandi',
            'password_user'
        ],
    ];

    /**
     * Get standardized field mapping
     */
    public static function getFieldMapping(): array
    {
        return self::FIELD_MAPPING;
    }

    /**
     * Map import headers to system fields
     */
    public static function mapHeaders(array $headers): array
    {
        $mapped = [];
        $lowercaseHeaders = array_map('strtolower', $headers);

        foreach (self::FIELD_MAPPING as $systemField => $possibleHeaders) {
            foreach ($possibleHeaders as $possibleHeader) {
                $lowercasePossible = strtolower($possibleHeader);

                // Exact match
                if (in_array($lowercasePossible, $lowercaseHeaders)) {
                    $originalKey = array_search($lowercasePossible, $lowercaseHeaders);
                    $mapped[$systemField] = $headers[$originalKey];
                    break;
                }

                // Partial match (contains)
                foreach ($headers as $header) {
                    if (stripos($header, $possibleHeader) !== false) {
                        $mapped[$systemField] = $header;
                        break 2;
                    }
                }
            }
        }

        return $mapped;
    }

    /**
     * Get required fields for validation
     */
    public static function getRequiredFields(): array
    {
        return [
            'nik',
            'nama_lengkap',
            'tempat_lahir',
            'agama',
            'status_pernikahan',
            'status_dalam_keluarga'
        ];
    }

    /**
     * Get optional fields
     */
    public static function getOptionalFields(): array
    {
        return [
            'jenis_kelamin',
            'tanggal_lahir',
            'pekerjaan',
            'pendidikan',
            'status_warga',
            'no_kk',
            'alamat_lengkap',
            'rt',
            'rw',
            'kelurahan',
            'kecamatan',
            'kota',
            'provinsi',
            'kode_pos',
            'no_rumah',
            'status_kk',
            'no_telp',
            'email',
            'username',
            'password'
        ];
    }

    /**
     * Get validation rules for each field
     */
    public static function getValidationRules(): array
    {
        return [
            'nik' => 'required|string|size:16|unique:warga,nik',
            'nama_lengkap' => 'required|string|max:255',
            'jenis_kelamin' => 'nullable|in:L,P,l,p',
            'tempat_lahir' => 'required|string|max:100',
            'tanggal_lahir' => 'nullable',
            'agama' => ['required', Rule::enum(Agama::class)],
            'status_pernikahan' => ['required', Rule::enum(StatusPernikahan::class)],
            'pekerjaan' => 'nullable|string|max:100',
            'pendidikan' => ['nullable', Rule::enum(Pendidikan::class)],
            'status_dalam_keluarga' => ['required', Rule::enum(StatusDalamKeluarga::class)],
            'status_warga' => ['nullable', Rule::enum(StatusWarga::class)],
            'no_kk' => 'nullable|string|size:16',
            'alamat_lengkap' => 'nullable|string|max:255',
            'rt' => 'nullable|string|max:3',
            'rw' => 'nullable|string|max:3',
            'kelurahan' => 'nullable|string|max:100',
            'kecamatan' => 'nullable|string|max:100',
            'kota' => 'nullable|string|max:100',
            'provinsi' => 'nullable|string|max:100',
            'kode_pos' => 'nullable|string|max:10',
            'no_rumah' => 'nullable|string|max:10',
            'status_kk' => 'nullable|string|max:50',
            'no_telp' => 'nullable|string|max:15',
            'email' => 'nullable|email|max:255',
            'username' => 'nullable|string|max:255',
            'password' => 'nullable|string|min:6',
        ];
    }

    /**
     * Get field descriptions for UI
     */
    public static function getFieldDescriptions(): array
    {
        return [
            'nik' => 'Nomor Induk Kependudukan (16 digit)',
            'nama_lengkap' => 'Nama lengkap sesuai KTP',
            'jenis_kelamin' => 'L untuk Laki-laki, P untuk Perempuan',
            'tempat_lahir' => 'Tempat lahir sesuai KTP',
            'tanggal_lahir' => 'Format: YYYY-MM-DD (contoh: 1990-01-15)',
            'agama' => 'Islam, Kristen, Katolik, Hindu, Buddha, atau Khonghucu',
            'status_pernikahan' => 'Belum Menikah, Menikah, Cerai Hidup, atau Cerai Mati',
            'pekerjaan' => 'Pekerjaan saat ini (opsional)',
            'pendidikan' => 'Pendidikan terakhir (opsional)',
            'status_dalam_keluarga' => 'Kepala Keluarga, Istri, Anak, dll.',
            'status_warga' => 'active, moved, deceased, atau inactive (default: active)',
            'no_kk' => 'Nomor Kartu Keluarga (16 digit, opsional)',
            'alamat_lengkap' => 'Alamat lengkap sesuai Kartu Keluarga (opsional)',
            'rt' => 'Rukun Tetangga (contoh: 001)',
            'rw' => 'Rukun Warga (contoh: 001)',
            'kelurahan' => 'Nama kelurahan/desa',
            'kecamatan' => 'Nama kecamatan',
            'kota' => 'Nama kota/kabupaten',
            'provinsi' => 'Nama provinsi',
            'kode_pos' => 'Kode pos wilayah (opsional)',
            'no_rumah' => 'Nomor rumah (opsional)',
            'status_kk' => 'Status Kartu Keluarga (aktif, tidak aktif)',
            'no_telp' => 'Nomor telepon/HP (opsional)',
            'email' => 'Alamat email (opsional)',
            'username' => 'Username untuk akun pengguna (opsional)',
            'password' => 'Password untuk akun pengguna (opsional)',
        ];
    }

    /**
     * Normalize row data based on mapping
     */
    public static function normalizeRowData(array $row, array $mapping = []): array
    {
        $normalized = [];

        // If mapping is provided (header mapping), use it
        if (!empty($mapping)) {
            foreach ($mapping as $systemField => $headerName) {
                $value = $row[$headerName] ?? null;
                $normalized[$systemField] = self::normalizeFieldValue($systemField, $value);
            }
        } else {
            // Fallback: try to find values using field mapping
            $fieldMapping = self::getFieldMapping();
            foreach ($fieldMapping as $systemField => $possibleHeaders) {
                $value = null;

                // Try to find value in row
                foreach ($possibleHeaders as $header) {
                    if (isset($row[$header])) {
                        $value = $row[$header];
                        break;
                    }
                }

                // Apply field-specific normalization
                $normalized[$systemField] = self::normalizeFieldValue($systemField, $value);
            }
        }

        return $normalized;
    }

    /**
     * Normalize specific field value
     */
    public static function normalizeFieldValue(string $field, $value)
    {
        if ($value === null || $value === '') {
            return null;
        }

        switch ($field) {
            case 'nik':
            case 'no_kk':
                return preg_replace('/[^0-9]/', '', $value); // Keep only numbers

            case 'jenis_kelamin':
                return strtoupper(trim($value));

            case 'status_warga':
            case 'status_kk':
                return strtolower(trim($value));

            case 'email':
                return strtolower(trim($value));

            case 'no_telp':
                return preg_replace('/[^0-9+\-\s]/', '', $value); // Keep numbers, +, -, and spaces

            case 'username':
                return strtolower(trim($value));

            case 'rt':
            case 'rw':
                // Pad with zeros to 3 digits
                $cleaned = preg_replace('/[^0-9]/', '', $value);
                return $cleaned ? str_pad($cleaned, 3, '0', STR_PAD_LEFT) : null;

            case 'kode_pos':
                return preg_replace('/[^0-9]/', '', $value); // Keep only numbers

            default:
                return trim($value);
        }
    }
}
