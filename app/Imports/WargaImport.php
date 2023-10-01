<?php

namespace App\Imports;

use Carbon\Carbon;
use App\Enums\Agama;
use App\Models\User;
use App\Models\Warga;
use App\Enums\StatusWarga;
use App\Enums\JenisKelamin;
use App\Models\KartuKeluarga;
use App\Enums\StatusPernikahan;
use App\Utils\WargaImportMapping;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Artisan;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithLimit;
use Maatwebsite\Excel\Events\AfterImport;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\BeforeImport;
use Maatwebsite\Excel\Events\ImportFailed;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithBatchInserts;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithCustomCsvSettings;
use Maatwebsite\Excel\Concerns\WithCalculatedFormulas;

class WargaImport implements
    ToModel,
    WithHeadingRow,
    WithChunkReading,
    WithBatchInserts,
    WithEvents,
    WithCustomCsvSettings,
    WithStartRow,
    SkipsEmptyRows,
    WithCalculatedFormulas
{
    use Importable;

    private $rowCount = 0;
    private $delimiter;
    private $encoding;
    private $dateFormat;
    private $skipFirstRow;
    private $customHeaders;
    private $excludedRows = []; // Track excluded rows for selective import

    public function __construct($options = [])
    {
        $this->delimiter = $options['delimiter'] ?? ',';
        $this->encoding = $options['encoding'] ?? 'UTF-8';
        $this->dateFormat = $options['date_format'] ?? 'Y-m-d';
        $this->skipFirstRow = $options['skip_first_row'] ?? false;
        $this->customHeaders = $options['headers'] ?? [];
        $this->excludedRows = $options['excluded_rows'] ?? [];
    }

    public function startRow(): int
    {
        return 2; // Always start from row 2 since row 1 is headers
    }

    public function getCsvSettings(): array
    {
        return [
            'delimiter' => $this->delimiter,
            'enclosure' => '"',
            'escape' => '\\',
            'contiguous' => false,
            'input_encoding' => $this->encoding,
            'use_bom' => true, // Handle BOM for UTF-8 files
        ];
    }

    public function model(array $row)
    {
        $this->rowCount++;

        // Skip empty rows
        if (empty(array_filter($row))) {
            return null;
        }

        // Normalize row data - use WargaImportMapping for consistency
        $normalizedRow = WargaImportMapping::normalizeRowData($row);

        // Map custom headers if provided
        if (!empty($this->customHeaders)) {
            $mappedRow = [];
            foreach ($this->customHeaders as $csvHeader => $systemHeader) {
                if (isset($normalizedRow[$csvHeader])) {
                    $mappedRow[$systemHeader] = $normalizedRow[$csvHeader];
                }
            }
            $normalizedRow = array_merge($normalizedRow, $mappedRow);
        }

        // Basic validation - skip row if required fields are missing
        if (empty($normalizedRow['nik']) || empty($normalizedRow['nama_lengkap'])) {
            return null; // Skip rows with missing required data
        }

        // Check for duplicate NIK (skip if exists)
        if (Warga::where('nik', $normalizedRow['nik'])->exists()) {
            return null; // Skip duplicate NIK
        }

        // Check if KK exists, create if needed (without kepala_keluarga_nik initially)
        $kartuKeluarga = null;
        if (!empty($normalizedRow['no_kk'])) {
            try {
                $kartuKeluarga = KartuKeluarga::firstOrCreate(
                    ['no_kk' => $normalizedRow['no_kk']],
                    [
                        'kepala_keluarga_nik' => null,
                        'alamat' => $normalizedRow['alamat_kk'] ?? 'Alamat tidak tersedia',
                        'rt' => $normalizedRow['rt'] ?? '001',
                        'rw' => $normalizedRow['rw'] ?? '001',
                        'kelurahan' => $normalizedRow['kelurahan'] ?? 'Kelurahan tidak tersedia',
                        'kecamatan' => $normalizedRow['kecamatan'] ?? 'Kecamatan tidak tersedia',
                        'kota' => $normalizedRow['kota'] ?? 'Kota tidak tersedia',
                        'provinsi' => $normalizedRow['provinsi'] ?? 'Provinsi tidak tersedia',
                        'kode_pos' => $normalizedRow['kode_pos'] ?? null,
                        'no_rumah' => $normalizedRow['no_rumah'] ?? null,
                        'status_kk' => 'active',
                    ]
                );
            } catch (\Exception $e) {
                Log::warning('Failed to create/find KartuKeluarga', [
                    'no_kk' => $normalizedRow['no_kk'],
                    'error' => $e->getMessage(),
                    'row' => $this->rowCount
                ]);
                $kartuKeluarga = null;
            }
        }

        // Create user if user data is provided or can be auto-filled
        $user = null;
        $namaUser = $normalizedRow['nama_user'] ?? '';
        $emailUser = $normalizedRow['email_user'] ?? '';
        $passwordUser = $normalizedRow['password_user'] ?? '';

        // Auto-fill nama_user from nama_lengkap if empty
        if (empty($namaUser) && !empty($normalizedRow['nama_lengkap'])) {
            $namaUser = $normalizedRow['nama_lengkap'];
        }

        // Auto-fill email_user from email if empty
        if (empty($emailUser) && !empty($normalizedRow['email'])) {
            $emailUser = $normalizedRow['email'];
        }

        // Set default password if empty
        if (empty($passwordUser)) {
            $passwordUser = 'password123';
        }

        // Create user if we have at least name and email
        if (!empty($namaUser) && !empty($emailUser) && filter_var($emailUser, FILTER_VALIDATE_EMAIL)) {
            try {
                $userData = [
                    'name' => $namaUser,
                    'email' => $emailUser,
                    'password' => Hash::make($passwordUser),
                    'email_verified_at' => now(),
                ];

                $user = User::firstOrCreate(
                    ['email' => $emailUser],
                    $userData
                );
            } catch (\Exception $e) {
                Log::warning('Failed to create/find User', [
                    'email' => $emailUser,
                    'error' => $e->getMessage(),
                    'row' => $this->rowCount
                ]);
                $user = null;
            }
        }

        // Validate and clean data before creating Warga
        $cleanData = [
            'nik' => trim($normalizedRow['nik']),
            'nama_lengkap' => trim($normalizedRow['nama_lengkap']),
            'jenis_kelamin' => $this->normalizeEnumValue('jenis_kelamin', $normalizedRow['jenis_kelamin'] ?? 'L'),
            'tempat_lahir' => trim($normalizedRow['tempat_lahir'] ?? ''),
            'tanggal_lahir' => $this->parseDate($normalizedRow['tanggal_lahir'] ?? ''),
            'agama' => $this->normalizeEnumValue('agama', $normalizedRow['agama'] ?? 'Islam'),
            'status_pernikahan' => $this->normalizeEnumValue('status_pernikahan', $normalizedRow['status_pernikahan'] ?? 'Belum Menikah'),
            'pekerjaan' => !empty($normalizedRow['pekerjaan']) ? trim($normalizedRow['pekerjaan']) : null,
            'pendidikan' => !empty($normalizedRow['pendidikan']) ? trim($normalizedRow['pendidikan']) : null,
            'status_dalam_keluarga' => $this->normalizeEnumValue('status_dalam_keluarga', $normalizedRow['status_dalam_keluarga'] ?? 'Anak'),
            'status_warga' => $this->normalizeEnumValue('status_warga', $normalizedRow['status_warga'] ?? 'aktif'),
            'no_kk' => !empty($normalizedRow['no_kk']) ? trim($normalizedRow['no_kk']) : null,
            'no_telp' => !empty($normalizedRow['no_telp']) ? trim($normalizedRow['no_telp']) : null,
            'email' => !empty($normalizedRow['email']) && filter_var($normalizedRow['email'], FILTER_VALIDATE_EMAIL) ? trim($normalizedRow['email']) : null,
            'user_id' => $user ? $user->id : null,
        ];

        // Skip if required fields are still empty after cleaning
        if (empty($cleanData['nik']) || empty($cleanData['nama_lengkap']) || empty($cleanData['tempat_lahir'])) {
            return null;
        }

        try {
            return new Warga($cleanData);
        } catch (\Exception $e) {
            // Skip this row if there's an error creating the model
            return null;
        }
    }

    public function chunkSize(): int
    {
        // Reduce chunk size for better memory management and timeout prevention
        return 50;
    }

    public function batchSize(): int
    {
        // Smaller batch size to prevent database timeout
        return 25;
    }

    public function registerEvents(): array
    {
        return [
            BeforeImport::class => function (BeforeImport $event) {
                // Reset row count for each import
                $this->rowCount = 0;

                // Set higher memory limit for large imports
                ini_set('memory_limit', '512M');

                // Set longer execution time
                set_time_limit(300); // 5 minutes

                Log::info('Starting flexible warga import', [
                    'memory_limit' => ini_get('memory_limit'),
                    'max_execution_time' => ini_get('max_execution_time')
                ]);
            },

            AfterImport::class => function (AfterImport $event) {
                Log::info('Completed flexible warga import', [
                    'total_rows_processed' => $this->rowCount,
                    'memory_usage' => memory_get_peak_usage(true) / 1024 / 1024 . ' MB'
                ]);

                // Update kepala_keluarga_nik for all KartuKeluarga records that don't have one set
                Artisan::call('sync:kartu-keluarga');

                // Clean up memory
                gc_collect_cycles();
            },

            ImportFailed::class => function (ImportFailed $event) {
                Log::error('Flexible warga import failed', [
                    'exception' => $event->getException()->getMessage(),
                    'rows_processed' => $this->rowCount
                ]);
            }
        ];
    }

    public function getRowCount(): int
    {
        return $this->rowCount;
    }

    private function parseDate($date)
    {
        if (empty($date)) {
            return null;
        }

        try {
            // Try different date formats
            if (is_numeric($date)) {
                // Excel serial date
                return Carbon::createFromFormat('Y-m-d', '1900-01-01')->addDays($date - 2)->format('Y-m-d');
            }

            // Try common date formats
            $formats = [
                'Y-m-d',
                'd/m/Y',
                'm/d/Y',
                'd-m-Y',
                'm-d-Y',
                'Y/m/d',
                'd.m.Y',
                'm.d.Y',
                'Y.m.d',
                'Y-m-d H:i:s',
                'd/m/Y H:i:s',
                'm/d/Y H:i:s',
            ];

            foreach ($formats as $format) {
                try {
                    return Carbon::createFromFormat($format, $date)->format('Y-m-d');
                } catch (\Exception $e) {
                    continue;
                }
            }

            // Last resort: try Carbon's general parse
            return Carbon::parse($date)->format('Y-m-d');
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Detect delimiter from file content
     */
    public static function detectDelimiter(string $content): string
    {
        $delimiters = [',', ';', "\t", '|', ':'];
        $counts = [];

        foreach ($delimiters as $delimiter) {
            $counts[$delimiter] = substr_count($content, $delimiter);
        }

        // Return the delimiter with highest count
        arsort($counts);
        return array_key_first($counts);
    }

    /**
     * Detect encoding from file content
     */
    public static function detectEncoding(string $content): string
    {
        $encodings = ['UTF-8', 'ISO-8859-1', 'Windows-1252', 'ASCII'];

        foreach ($encodings as $encoding) {
            if (mb_check_encoding($content, $encoding)) {
                return $encoding;
            }
        }

        return 'UTF-8';
    }

    /**
     * Get file format info
     */
    public static function getFileInfo(string $filePath): array
    {
        $extension = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
        $content = file_get_contents($filePath, false, null, 0, 1024); // Read first 1KB

        return [
            'extension' => $extension,
            'is_csv' => in_array($extension, ['csv', 'txt']),
            'is_excel' => in_array($extension, ['xlsx', 'xls']),
            'detected_delimiter' => $extension === 'csv' ? self::detectDelimiter($content) : null,
            'detected_encoding' => self::detectEncoding($content),
            'file_size' => filesize($filePath),
        ];
    }

    /**
     * Normalize enum values using enum classes
     */
    private function normalizeEnumValue(string $field, $value): string
    {
        if (empty($value)) {
            // Return default values for each field
            return match ($field) {
                'jenis_kelamin' => JenisKelamin::LAKI_LAKI->value,
                'agama' => Agama::ISLAM->value,
                'status_pernikahan' => StatusPernikahan::BELUM_MENIKAH->value,
                'status_dalam_keluarga' => StatusDalamKeluarga::ANAK->value,
                'status_warga' => StatusWarga::AKTIF->value,
                default => ''
            };
        }

        $normalizedValue = strtolower(trim($value));

        return match ($field) {
            'jenis_kelamin' => $this->normalizeJenisKelamin($normalizedValue),
            'agama' => $this->normalizeAgama($normalizedValue),
            'status_pernikahan' => $this->normalizeStatusPernikahan($normalizedValue),
            'status_dalam_keluarga' => $this->normalizeStatusDalamKeluarga($normalizedValue),
            'status_warga' => $this->normalizeStatusWarga($normalizedValue),
            default => $value
        };
    }

    /**
     * Normalize jenis kelamin values
     */
    private function normalizeJenisKelamin(string $value): string
    {
        $mappings = [
            'l' => JenisKelamin::LAKI_LAKI->value,
            'p' => JenisKelamin::PEREMPUAN->value,
            'laki-laki' => JenisKelamin::LAKI_LAKI->value,
            'perempuan' => JenisKelamin::PEREMPUAN->value,
            'male' => JenisKelamin::LAKI_LAKI->value,
            'female' => JenisKelamin::PEREMPUAN->value,
            'm' => JenisKelamin::LAKI_LAKI->value,
            'f' => JenisKelamin::PEREMPUAN->value,
            '1' => JenisKelamin::LAKI_LAKI->value,
            '2' => JenisKelamin::PEREMPUAN->value,
        ];

        return $mappings[$value] ?? JenisKelamin::LAKI_LAKI->value;
    }

    /**
     * Normalize agama values
     */
    private function normalizeAgama(string $value): string
    {
        $mappings = [
            'islam' => Agama::ISLAM->value,
            'kristen' => Agama::KRISTEN->value,
            'katolik' => Agama::KATOLIK->value,
            'hindu' => Agama::HINDU->value,
            'buddha' => Agama::BUDDHA->value,
            'budha' => Agama::BUDDHA->value,
            'konghucu' => Agama::KONGHUCU->value,
        ];

        return $mappings[$value] ?? Agama::ISLAM->value;
    }

    /**
     * Normalize status pernikahan values
     */
    private function normalizeStatusPernikahan(string $value): string
    {
        $mappings = [
            'belum menikah' => StatusPernikahan::BELUM_MENIKAH->value,
            'menikah' => StatusPernikahan::MENIKAH->value,
            'cerai hidup' => StatusPernikahan::CERAI_HIDUP->value,
            'cerai mati' => StatusPernikahan::CERAI_MATI->value,
            'single' => StatusPernikahan::BELUM_MENIKAH->value,
            'married' => StatusPernikahan::MENIKAH->value,
            'divorced' => StatusPernikahan::CERAI_HIDUP->value,
            'widowed' => StatusPernikahan::CERAI_MATI->value,
            'janda' => StatusPernikahan::CERAI_MATI->value,
            'duda' => StatusPernikahan::CERAI_MATI->value,
        ];

        return $mappings[$value] ?? StatusPernikahan::BELUM_MENIKAH->value;
    }

    /**
     * Normalize status dalam keluarga values
     */
    private function normalizeStatusDalamKeluarga(string $value): string
    {
        $mappings = [
            'kepala keluarga' => StatusDalamKeluarga::KEPALA_KELUARGA->value,
            'suami' => StatusDalamKeluarga::KEPALA_KELUARGA->value,
            'istri' => StatusDalamKeluarga::ISTRI->value,
            'anak' => StatusDalamKeluarga::ANAK->value,
            'menantu' => StatusDalamKeluarga::MENANTU->value,
            'cucu' => StatusDalamKeluarga::CUCU->value,
            'orang tua' => StatusDalamKeluarga::ORANG_TUA->value,
            'mertua' => StatusDalamKeluarga::MERTUA->value,
            'famili lain' => StatusDalamKeluarga::LAINNYA->value,
            'pembantu' => StatusDalamKeluarga::LAINNYA->value,
            'lainnya' => StatusDalamKeluarga::LAINNYA->value,
            'head' => StatusDalamKeluarga::KEPALA_KELUARGA->value,
            'wife' => StatusDalamKeluarga::ISTRI->value,
            'child' => StatusDalamKeluarga::ANAK->value,
            'parent' => StatusDalamKeluarga::ORANG_TUA->value,
        ];

        return $mappings[$value] ?? StatusDalamKeluarga::ANAK->value;
    }

    /**
     * Normalize status warga values
     */
    private function normalizeStatusWarga(string $value): string
    {
        $mappings = [
            'aktif' => StatusWarga::AKTIF->value,
            'active' => StatusWarga::AKTIF->value,
            'pindah' => StatusWarga::PINDAH->value,
            'moved' => StatusWarga::PINDAH->value,
            'meninggal' => StatusWarga::MENINGGAL->value,
            'mati' => StatusWarga::MENINGGAL->value,
            'dead' => StatusWarga::MENINGGAL->value,
            'wafat' => StatusWarga::MENINGGAL->value,
            'tidak aktif' => StatusWarga::TIDAK_AKTIF->value,
            'tidak_aktif' => StatusWarga::TIDAK_AKTIF->value,
            'inactive' => StatusWarga::TIDAK_AKTIF->value,
            'nonaktif' => StatusWarga::TIDAK_AKTIF->value,
            'non_aktif' => StatusWarga::TIDAK_AKTIF->value,
        ];

        return $mappings[$value] ?? StatusWarga::AKTIF->value;
    }
}
