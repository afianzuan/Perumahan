<?php

namespace App\Services;

use App\Models\Warga;
use App\Models\KartuKeluarga;
use App\Models\User;
use App\Exceptions\WargaException;
use App\Imports\WargaImport;
use App\Imports\WargaKartuKeluargaImport;
use App\Exports\WargaKartuKeluargaExport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Http\UploadedFile;
use Carbon\Carbon;

class WargaService
{
    /**
     * Get paginated warga data with filters and search
     */
    public function getPaginatedWarga(Request $request): LengthAwarePaginator
    {
        $query = $this->buildWargaQuery($request);

        $perPage = min($request->get('per_page', 15), 100); // Max 100 items per page

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Build warga query with filters and search
     */
    private function buildWargaQuery(Request $request): Builder
    {
        $query = Warga::with(['user:id,name,email', 'verifier:id,name,email', 'rejecter:id,name,email', 'kartuKeluarga:no_kk,rt,rw,alamat,no_rumah,kelurahan,kecamatan,kota'])
            ->select([
                'id',
                'nik',
                'no_kk',
                'user_id',
                'nama_lengkap',
                'jenis_kelamin',
                'tempat_lahir',
                'tanggal_lahir',
                'agama',
                'status_pernikahan',
                'pekerjaan',
                'pendidikan',
                'status_dalam_keluarga',
                'status_warga',
                'no_telp',
                'email',
                'tgl_pindah',
                'tgl_meninggal',
                'verified_at',
                'verified_by',
                'verification_notes',
                'rejected_at',
                'rejected_by',
                'rejection_reason',
                'created_at'
            ]);

        // Apply search filters
        $this->applySearchFilters($query, $request);

        // Apply sorting
        $this->applySorting($query, $request);

        return $query;
    }

    /**
     * Apply search and filter conditions
     */
    private function applySearchFilters(Builder $query, Request $request): void
    {
        // Global search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhere('no_kk', 'like', "%{$search}%")
                    ->orWhere('no_telp', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status_warga', $request->status);
        }

        // Gender filter
        if ($request->filled('jenis_kelamin')) {
            $query->where('jenis_kelamin', $request->jenis_kelamin);
        }

        // RT/RW filters
        if ($request->filled('rt') || $request->filled('rw')) {
            $query->whereHas('kartuKeluarga', function ($q) use ($request) {
                if ($request->filled('rt')) {
                    $q->where('rt', $request->rt);
                }
                if ($request->filled('rw')) {
                    $q->where('rw', $request->rw);
                }
            });
        }
    }

    /**
     * Apply sorting to query
     */
    private function applySorting(Builder $query, Request $request): void
    {
        $sortBy = $request->get('sort_by', 'nama_lengkap');
        $sortOrder = $request->get('sort_order', 'asc');

        // Validate sort order
        $sortOrder = in_array($sortOrder, ['asc', 'desc']) ? $sortOrder : 'asc';

        // Handle sorting for related fields
        if ($sortBy === 'kartu_keluarga.rt') {
            $query->leftJoin('kartu_keluarga as kk_sort', 'warga.no_kk', '=', 'kk_sort.no_kk')
                ->orderBy('kk_sort.rt', $sortOrder)
                ->select('warga.*');
        } elseif ($sortBy === 'kartu_keluarga.rw') {
            $query->leftJoin('kartu_keluarga as kk_sort', 'warga.no_kk', '=', 'kk_sort.no_kk')
                ->orderBy('kk_sort.rw', $sortOrder)
                ->select('warga.*');
        } else {
            // Validate sortable columns
            $sortableColumns = [
                'nama_lengkap',
                'nik',
                'jenis_kelamin',
                'tempat_lahir',
                'tanggal_lahir',
                'agama',
                'status_pernikahan',
                'pekerjaan',
                'pendidikan',
                'status_dalam_keluarga',
                'status_warga',
                'created_at'
            ];

            if (in_array($sortBy, $sortableColumns)) {
                $query->orderBy($sortBy, $sortOrder);
            } else {
                $query->orderBy('nama_lengkap', 'asc');
            }
        }
    }

    /**
     * Get warga statistics
     */
    public function getWargaStatistics(): array
    {
        return [
            'total' => Warga::count(),
            'pending' => Warga::where('status_warga', 'pending')->count(),
            'active' => Warga::where('status_warga', 'active')->count(),
            'moved' => Warga::where('status_warga', 'moved')->count(),
            'deceased' => Warga::where('status_warga', 'deceased')->count(),
            'inactive' => Warga::where('status_warga', 'inactive')->count(),
            'rejected' => Warga::where('status_warga', 'rejected')->count(),
            'laki_laki' => Warga::where('jenis_kelamin', 'L')->count(),
            'perempuan' => Warga::where('jenis_kelamin', 'P')->count(),
        ];
    }

    /**
     * Get RT/RW filter options
     */
    public function getRtRwOptions(): array
    {
        return KartuKeluarga::select('rt', 'rw')
            ->distinct()
            ->orderBy('rt')
            ->orderBy('rw')
            ->get()
            ->map(function ($item) {
                return [
                    'value' => $item->rt . '/' . $item->rw,
                    'label' => "RT {$item->rt} / RW {$item->rw}",
                    'rt' => $item->rt,
                    'rw' => $item->rw,
                ];
            })
            ->toArray();
    }

    /**
     * Get kartu keluarga options for forms
     */
    public function getKartuKeluargaOptions(): array
    {
        return KartuKeluarga::active()
            ->with('kepalaKeluarga:nik,nama_lengkap')
            ->orderBy('no_kk')
            ->get()
            ->map(function ($kk) {
                return [
                    'value' => $kk->no_kk,
                    'label' => "{$kk->no_kk} - RT {$kk->rt}/RW {$kk->rw}" .
                        ($kk->kepalaKeluarga ? " ({$kk->kepalaKeluarga->nama_lengkap})" : ""),
                    'rt' => $kk->rt,
                    'rw' => $kk->rw,
                    'alamat' => $kk->alamat_lengkap,
                ];
            })
            ->toArray();
    }

    /**
     * Get available users for warga assignment
     */
    public function getAvailableUsers(?int $excludeWargaId = null): array
    {
        $query = User::whereDoesntHave('warga');

        if ($excludeWargaId) {
            $warga = Warga::find($excludeWargaId);
            if ($warga && $warga->user_id) {
                $query->orWhere('id', $warga->user_id);
            }
        }

        return $query->select('id', 'name', 'email')
            ->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'value' => $user->id,
                    'label' => "{$user->name} ({$user->email})",
                ];
            })
            ->toArray();
    }

    /**
     * Create new warga with transaction
     */
    public function createWarga(array $data): Warga
    {
        return DB::transaction(function () use ($data) {
            $warga = Warga::create($data);

            Log::info('Warga created successfully', [
                'warga_id' => $warga->id,
                'nik' => $warga->nik,
                'nama_lengkap' => $warga->nama_lengkap
            ]);

            return $warga;
        });
    }

    /**
     * Update warga with transaction
     */
    public function updateWarga(Warga $warga, array $data): Warga
    {
        return DB::transaction(function () use ($warga, $data) {
            $originalData = $warga->toArray();

            $warga->update($data);

            Log::info('Warga updated successfully', [
                'warga_id' => $warga->id,
                'nik' => $warga->nik,
                'changes' => array_diff_assoc($data, $originalData)
            ]);

            return $warga;
        });
    }

    /**
     * Delete warga with validation
     */
    public function deleteWarga(Warga $warga): void
    {
        DB::transaction(function () use ($warga) {
            // Check if warga is kepala keluarga
            if ($warga->status_dalam_keluarga === 'Kepala Keluarga' && $warga->kartuKeluarga) {
                $anggotaLain = $warga->kartuKeluarga->warga()
                    ->where('id', '!=', $warga->id)
                    ->where('status_warga', 'active')
                    ->exists();

                if ($anggotaLain) {
                    throw WargaException::cannotDeleteKepalaKeluarga();
                }
            }

            $warga->delete();

            Log::info('Warga deleted successfully', [
                'warga_id' => $warga->id,
                'nik' => $warga->nik,
                'nama_lengkap' => $warga->nama_lengkap
            ]);
        });
    }

    /**
     * Get warga with complete relations for view
     */
    public function getWargaWithRelations(Warga $warga): Warga
    {
        return $warga->load([
            'user:id,name,email',
            'verifier:id,name,email',
            'kartuKeluarga:no_kk,rt,rw,alamat,no_rumah,kelurahan,kecamatan,kota,provinsi',
            'kartuKeluarga.kepalaKeluarga:nik,nama_lengkap',
            'kartuKeluarga.warga:id,nik,nama_lengkap,status_dalam_keluarga,status_warga'
        ]);
    }

    /**
     * Preview import data before actual import
     */
    public function previewImportData(UploadedFile $file): array
    {
        try {
            // Import menggunakan collection untuk preview
            $collection = Excel::toCollection(new \App\Imports\WargaImport(), $file);
            $rows = $collection->first();

            // Filter hanya baris yang memiliki data (tidak kosong)
            $nonEmptyRows = $rows->filter(function ($row) {
                return $this->isRowNotEmpty($row->toArray());
            });

            $preview = [];
            $errors = [];
            $warnings = [];
            $summary = [
                'total_rows' => $nonEmptyRows->count(),
                'empty_rows_skipped' => $rows->count() - $nonEmptyRows->count(),
                'valid_rows' => 0,
                'error_rows' => 0,
                'warning_rows' => 0,
            ];

            // Process first 100 non-empty rows for preview
            $previewRows = $nonEmptyRows->take(100);

            foreach ($previewRows as $index => $row) {
                $rowNumber = $index + 2; // +1 for header, +1 for 1-based indexing
                $rowData = $this->mapImportRowFromArray($row->toArray());
                $rowErrors = $this->validateImportRow($rowData, $rowNumber);
                $rowWarnings = $this->checkImportWarnings($rowData, $rowNumber);

                $status = 'valid';
                if (!empty($rowErrors)) {
                    $summary['error_rows']++;
                    $status = 'error';
                } elseif (!empty($rowWarnings)) {
                    $summary['warning_rows']++;
                    $status = 'warning';
                } else {
                    $summary['valid_rows']++;
                }

                $preview[] = [
                    'row_number' => $rowNumber,
                    'data' => $rowData,
                    'errors' => $rowErrors,
                    'warnings' => $rowWarnings,
                    'status' => $status
                ];
            }

            return [
                'data' => $preview,
                'summary' => $summary,
                'errors' => [], // Global errors if any
                'warnings' => [], // Global warnings if any
            ];
        } catch (\Exception $e) {
            Log::error('Error in previewImportData: ' . $e->getMessage());

            return [
                'data' => [],
                'summary' => [
                    'total_rows' => 0,
                    'empty_rows_skipped' => 0,
                    'valid_rows' => 0,
                    'error_rows' => 0,
                    'warning_rows' => 0,
                ],
                'errors' => ['Gagal memproses file: ' . $e->getMessage()],
                'warnings' => [],
            ];
        }
    }

    /**
     * Check if row has meaningful data (not empty)
     */
    private function isRowNotEmpty(array $row): bool
    {
        // Check essential fields that should be present for a valid warga record
        $essentialFields = [
            'nik',
            'nama_lengkap',
            'jenis_kelamin',
            'tempat_lahir',
            'agama'
        ];

        foreach ($essentialFields as $field) {
            $value = $row[$field];
            // If any essential field has meaningful data, consider row as not empty
            if (!empty(trim($value)) && trim($value) !== '-' && trim($value) !== 'NULL' && trim($value) !== '') {
                return true;
            }
        }

        // Also check if at least 3 fields in the row have data
        $nonEmptyCount = 0;
        foreach ($row as $value) {
            if (!empty(trim($value)) && trim($value) !== '-' && trim($value) !== 'NULL') {
                $nonEmptyCount++;
            }
        }

        return $nonEmptyCount >= 3;
    }
    /**
     * Map import row from array (for WithHeadingRow imports)
     */
    private function mapImportRowFromArray(array $row): array
    {
        return [
            'nik' => $row['nik'] ?? '',
            'nama_lengkap' => $row['nama_lengkap'] ?? '',
            'jenis_kelamin' => strtoupper($row['jenis_kelamin'] ?? ''),
            'tempat_lahir' => $row['tempat_lahir'] ?? '',
            'tanggal_lahir' => $row['tanggal_lahir'] ?? '',
            'agama' => $row['agama'] ?? '',
            'status_pernikahan' => $row['status_pernikahan'] ?? '',
            'pekerjaan' => $row['pekerjaan'] ?? '',
            'pendidikan' => $row['pendidikan'] ?? '',
            'status_dalam_keluarga' => $row['status_dalam_keluarga'] ?? '',
            'status_warga' => strtolower($row['status_warga'] ?? 'active'),
            'no_kk' => $row['no_kk'] ?? '',
            'no_telp' => $row['no_telp'] ?? '',
            'email' => $row['email'] ?? '',
            'alamat' => $row['alamat'] ?? '',
            'rt' => $row['rt'] ?? '',
            'rw' => $row['rw'] ?? '',
            'kelurahan' => $row['kelurahan'] ?? '',
            'kecamatan' => $row['kecamatan'] ?? '',
            'kota' => $row['kota'] ?? '',
            'provinsi' => $row['provinsi'] ?? '',
            'kode_pos' => $row['kode_pos'] ?? '',
            'no_rumah' => $row['no_rumah'] ?? '',
            'status_kk' => $row['status_kk'] ?? 'aktif',
            'username' => $row['username'] ?? '',
            'password' => $row['password'] ?? '',
        ];
    }

    /**
     * Validate import row data
     */
    private function validateImportRow(array $data, int $rowNumber): array
    {
        $errors = [];

        // Required fields validation
        if (empty($data['nik'])) {
            $errors[] = "Baris {$rowNumber}: NIK wajib diisi";
        } elseif (strlen($data['nik']) !== 16) {
            $errors[] = "Baris {$rowNumber}: NIK harus 16 digit";
        } elseif (Warga::where('nik', $data['nik'])->exists()) {
            $errors[] = "Baris {$rowNumber}: NIK sudah terdaftar";
        }

        if (empty($data['nama_lengkap'])) {
            $errors[] = "Baris {$rowNumber}: Nama lengkap wajib diisi";
        }

        if (empty($data['jenis_kelamin']) || !in_array(strtoupper($data['jenis_kelamin']), ['L', 'P'])) {
            $errors[] = "Baris {$rowNumber}: Jenis kelamin harus L atau P";
        }

        if (empty($data['tempat_lahir'])) {
            $errors[] = "Baris {$rowNumber}: Tempat lahir wajib diisi";
        }

        if (empty($data['tanggal_lahir'])) {
            $errors[] = "Baris {$rowNumber}: Tanggal lahir wajib diisi";
        }

        if (empty($data['agama']) || !in_array($data['agama'], ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Khonghucu'])) {
            $errors[] = "Baris {$rowNumber}: Agama tidak valid";
        }

        if (empty($data['status_pernikahan']) || !in_array($data['status_pernikahan'], ['Belum Menikah', 'Menikah', 'Cerai Hidup', 'Cerai Mati'])) {
            $errors[] = "Baris {$rowNumber}: Status pernikahan tidak valid";
        }

        if (empty($data['status_dalam_keluarga']) || !in_array($data['status_dalam_keluarga'], ['Kepala Keluarga', 'Suami', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Pembantu', 'Lainnya'])) {
            $errors[] = "Baris {$rowNumber}: Status dalam keluarga tidak valid";
        }

        // Email validation if provided
        if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Baris {$rowNumber}: Format email tidak valid";
        }

        // User email validation if provided
        if (!empty($data['email_user_opsional']) && !filter_var($data['email_user_opsional'], FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Baris {$rowNumber}: Format email user tidak valid";
        }

        return $errors;
    }

    /**
     * Check for warnings in import row data
     */
    private function checkImportWarnings(array $data, int $rowNumber): array
    {
        $warnings = [];

        // Check if KK exists
        if (!empty($data['no_kk'])) {
            if (!KartuKeluarga::where('no_kk', $data['no_kk'])->exists()) {
                $warnings[] = "Baris {$rowNumber}: Kartu Keluarga akan dibuat otomatis";
            }
        } else {
            $warnings[] = "Baris {$rowNumber}: Tidak ada nomor KK, warga tidak akan terhubung dengan KK";
        }

        // Check if user will be created
        if (!empty($data['nama_user_opsional']) && !empty($data['email_user_opsional'])) {
            if (\App\Models\User::where('email', $data['email_user_opsional'])->exists()) {
                $warnings[] = "Baris {$rowNumber}: Email user sudah terdaftar, akun existing akan digunakan";
            } else {
                $warnings[] = "Baris {$rowNumber}: Akun user baru akan dibuat";
            }
        }

        return $warnings;
    }

    /**
     * Import warga data from file
     */
    public function importWargaData(UploadedFile $file): array
    {
        try {
            $import = new \App\Imports\WargaKartuKeluargaImport();
            Excel::import($import, $file);

            $summary = $import->getSummary();
            $errors = $import->getErrors();
            $warnings = $import->getWarnings();

            Log::info('Import completed', [
                'summary' => $summary,
                'error_count' => count($errors),
                'warning_count' => count($warnings)
            ]);

            return [
                'success' => true,
                'summary' => $summary,
                'errors' => $errors,
                'warnings' => $warnings,
            ];
        } catch (\Exception $e) {
            Log::error('Error in importWargaData: ' . $e->getMessage());
            throw new \Exception('Gagal mengimpor data: ' . $e->getMessage());
        }
    }

    /**
     * Export warga data with comprehensive information
     */
    public function exportWargaDataComprehensive(array $filters = [], string $format = 'xlsx'): array
    {
        try {
            $export = new \App\Exports\WargaKartuKeluargaExport($filters);
            $fileName = 'data-warga-lengkap-' . date('Y-m-d-H-i-s') . '.' . $format;

            // Get count of records that will be exported
            $query = Warga::with(['kartuKeluarga']);

            // Apply filters if any
            if (!empty($filters['search'])) {
                $query->where(function ($q) use ($filters) {
                    $q->where('nama_lengkap', 'like', '%' . $filters['search'] . '%')
                        ->orWhere('nik', 'like', '%' . $filters['search'] . '%');
                });
            }

            if (!empty($filters['status'])) {
                $query->where('status_warga', $filters['status']);
            }

            if (!empty($filters['jenis_kelamin'])) {
                $query->where('jenis_kelamin', $filters['jenis_kelamin']);
            }

            if (!empty($filters['rt'])) {
                $query->whereHas('kartuKeluarga', function ($q) use ($filters) {
                    $q->where('rt', $filters['rt']);
                });
            }

            if (!empty($filters['rw'])) {
                $query->whereHas('kartuKeluarga', function ($q) use ($filters) {
                    $q->where('rw', $filters['rw']);
                });
            }

            $count = $query->count();

            Log::info('Exporting comprehensive warga data', [
                'filters' => $filters,
                'format' => $format,
                'filename' => $fileName,
                'count' => $count
            ]);

            return [
                'filename' => $fileName,
                'count' => $count,
                'export' => $export
            ];
        } catch (\Exception $e) {
            Log::error('Error in exportWargaDataComprehensive: ' . $e->getMessage());
            throw new \Exception('Gagal mengekspor data: ' . $e->getMessage());
        }
    }

    /**
     * Generate import template with comprehensive fields
     */
    public function generateImportTemplate(): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        try {
            $export = new \App\Exports\WargaKartuKeluargaExport([]);
            $fileName = 'template-import-warga-lengkap.xlsx';

            Log::info('Generating comprehensive import template');

            return Excel::download($export, $fileName);
        } catch (\Exception $e) {
            Log::error('Error in generateImportTemplate: ' . $e->getMessage());
            throw new \Exception('Gagal membuat template: ' . $e->getMessage());
        }
    }
}
