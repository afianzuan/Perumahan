<?php

namespace App\Services;

use App\Models\KartuKeluarga;
use App\Models\Warga;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class KartuKeluargaService
{
    /**
     * Get paginated kartu keluarga data with filters
     */
    public function getPaginatedKartuKeluarga(Request $request): LengthAwarePaginator
    {
        $query = $this->buildKartuKeluargaQuery($request);

        // Get page size from request, max 100 items per page
        $perPage = min($request->get('per_page', 15), 100);

        return $query->paginate($perPage)->withQueryString();
    }

    /**
     * Build kartu keluarga query with filters and search
     */
    private function buildKartuKeluargaQuery(Request $request): Builder
    {
        $query = KartuKeluarga::with([
            'kepalaKeluarga:nik,nama_lengkap,jenis_kelamin,no_telp',
            'warga' => function ($query) {
                $query->where('status_warga', 'active');
            }
        ])
            ->withCount(['warga as jumlah_anggota' => function ($query) {
                $query->where('status_warga', 'active');
            }])
            ->select([
                'id',
                'no_kk',
                'kepala_keluarga_nik',
                'alamat',
                'rt',
                'rw',
                'kelurahan',
                'kecamatan',
                'kota',
                'provinsi',
                'kode_pos',
                'no_rumah',
                'status_kk',
                'tgl_pindah',
                'created_at',
                'updated_at'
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
                $q->where('no_kk', 'like', "%{$search}%")
                    ->orWhere('alamat', 'like', "%{$search}%")
                    ->orWhere('kelurahan', 'like', "%{$search}%")
                    ->orWhere('kecamatan', 'like', "%{$search}%")
                    ->orWhere('kota', 'like', "%{$search}%")
                    ->orWhereHas('kepalaKeluarga', function ($qq) use ($search) {
                        $qq->where('nama_lengkap', 'like', "%{$search}%")
                            ->orWhere('nik', 'like', "%{$search}%");
                    });
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status_kk', $request->status);
        }

        // RT filter
        if ($request->filled('rt')) {
            $query->where('rt', $request->rt);
        }

        // RW filter
        if ($request->filled('rw')) {
            $query->where('rw', $request->rw);
        }

        // Kelurahan filter
        if ($request->filled('kelurahan')) {
            $query->where('kelurahan', 'like', "%{$request->kelurahan}%");
        }
    }

    /**
     * Apply sorting to query
     */
    private function applySorting(Builder $query, Request $request): void
    {
        $sortBy = $request->get('sort_by', 'no_kk');
        $sortOrder = $request->get('sort_order', 'asc');

        // Validate sort fields
        $allowedSortFields = [
            'no_kk',
            'alamat',
            'rt',
            'rw',
            'kelurahan',
            'kecamatan',
            'kota',
            'status_kk',
            'created_at',
            'updated_at'
        ];

        if (in_array($sortBy, $allowedSortFields)) {
            $query->orderBy($sortBy, $sortOrder === 'desc' ? 'desc' : 'asc');
        } else {
            $query->orderBy('no_kk', 'asc');
        }
    }

    /**
     * Get kartu keluarga statistics
     */
    public function getKartuKeluargaStatistics(): array
    {
        return [
            'total' => KartuKeluarga::count(),
            'active' => KartuKeluarga::where('status_kk', 'active')->count(),
            'moved' => KartuKeluarga::where('status_kk', 'moved')->count(),
            'inactive' => KartuKeluarga::where('status_kk', 'inactive')->count(),
            'total_anggota' => Warga::whereNotNull('no_kk')->where('status_warga', 'active')->count(),
        ];
    }

    /**
     * Get RT/RW options for filters
     */
    public function getRtRwOptions(): array
    {
        $rtRwData = KartuKeluarga::select('rt', 'rw')
            ->distinct()
            ->orderBy('rt')
            ->orderBy('rw')
            ->get()
            ->groupBy('rt')
            ->map(function ($group, $rt) {
                return [
                    'rt' => $rt,
                    'rw_list' => $group->pluck('rw')->unique()->sort()->values()->toArray()
                ];
            })
            ->values()
            ->toArray();

        return $rtRwData;
    }

    /**
     * Get warga options for kepala keluarga selection
     */
    public function getWargaOptions(): array
    {
        return Warga::select('nik', 'nama_lengkap', 'jenis_kelamin', 'status_warga')
            ->where('status_warga', 'active')
            ->orderBy('nama_lengkap')
            ->get()
            ->map(function ($warga) {
                return [
                    'nik' => $warga->nik,
                    'nama_lengkap' => $warga->nama_lengkap,
                    'jenis_kelamin' => $warga->jenis_kelamin,
                    'label' => "{$warga->nama_lengkap} ({$warga->nik})"
                ];
            })
            ->toArray();
    }

    /**
     * Create new kartu keluarga
     */
    public function createKartuKeluarga(array $data): KartuKeluarga
    {
        return DB::transaction(function () use ($data) {
            // Create kartu keluarga
            $kartuKeluarga = KartuKeluarga::create($data);

            // Update warga with no_kk if kepala keluarga exists
            if (!empty($data['kepala_keluarga_nik'])) {
                Warga::where('nik', $data['kepala_keluarga_nik'])
                    ->update(['no_kk' => $data['no_kk']]);
            }

            Log::info('KartuKeluarga created successfully', [
                'id' => $kartuKeluarga->id,
                'no_kk' => $kartuKeluarga->no_kk
            ]);

            return $kartuKeluarga;
        });
    }

    /**
     * Update kartu keluarga
     */
    public function updateKartuKeluarga(KartuKeluarga $kartuKeluarga, array $data): KartuKeluarga
    {
        return DB::transaction(function () use ($kartuKeluarga, $data) {
            $oldNoKk = $kartuKeluarga->no_kk;
            $oldKepalaKeluargaNik = $kartuKeluarga->kepala_keluarga_nik;

            // Update kartu keluarga
            $kartuKeluarga->update($data);

            // Update no_kk for all warga if no_kk changed
            if ($oldNoKk !== $data['no_kk']) {
                Warga::where('no_kk', $oldNoKk)
                    ->update(['no_kk' => $data['no_kk']]);
            }

            // Update kepala keluarga reference if changed
            if ($oldKepalaKeluargaNik !== $data['kepala_keluarga_nik']) {
                // Remove old kepala keluarga reference
                if ($oldKepalaKeluargaNik) {
                    Warga::where('nik', $oldKepalaKeluargaNik)
                        ->update(['no_kk' => null]);
                }

                // Set new kepala keluarga reference
                if (!empty($data['kepala_keluarga_nik'])) {
                    Warga::where('nik', $data['kepala_keluarga_nik'])
                        ->update(['no_kk' => $data['no_kk']]);
                }
            }

            Log::info('KartuKeluarga updated successfully', [
                'id' => $kartuKeluarga->id,
                'no_kk' => $kartuKeluarga->no_kk
            ]);

            return $kartuKeluarga;
        });
    }

    /**
     * Delete kartu keluarga and all its members
     */
    public function deleteKartuKeluarga(KartuKeluarga $kartuKeluarga): bool
    {
        return DB::transaction(function () use ($kartuKeluarga) {
            $noKk = $kartuKeluarga->no_kk;

            // Get all warga associated with this KK
            $wargaList = Warga::where('no_kk', $kartuKeluarga->no_kk)->get();
            $wargaCount = $wargaList->count();
            $wargaNames = $wargaList->pluck('nama_lengkap')->toArray();

            // Delete all warga first
            if ($wargaCount > 0) {
                // Delete associated users first (if any)
                $userIds = $wargaList->whereNotNull('user_id')->pluck('user_id')->toArray();
                if (!empty($userIds)) {
                    \App\Models\User::whereIn('id', $userIds)->delete();
                }

                // Delete all warga records
                Warga::where('no_kk', $kartuKeluarga->no_kk)->delete();

                Log::info('Warga members deleted before KartuKeluarga deletion', [
                    'no_kk' => $noKk,
                    'warga_count' => $wargaCount,
                    'warga_names' => $wargaNames,
                    'deleted_users' => count($userIds)
                ]);
            }

            // Now delete the kartu keluarga
            $result = $kartuKeluarga->delete();

            Log::info('KartuKeluarga deleted successfully', [
                'no_kk' => $noKk,
                'total_members_deleted' => $wargaCount
            ]);

            return $result;
        });
    }

    /**
     * Bulk delete kartu keluarga and all their members
     */
    public function bulkDeleteKartuKeluarga(array $ids): array
    {
        return DB::transaction(function () use ($ids) {
            $deletedCount = 0;
            $deletedMembersCount = 0;
            $errors = [];

            foreach ($ids as $id) {
                try {
                    $kartuKeluarga = KartuKeluarga::findOrFail($id);
                    $membersCount = $kartuKeluarga->warga()->count();

                    if ($this->deleteKartuKeluarga($kartuKeluarga)) {
                        $deletedCount++;
                        $deletedMembersCount += $membersCount;
                    }
                } catch (\Exception $e) {
                    $errors[] = "Error deleting KK ID {$id}: " . $e->getMessage();
                    Log::error('Error in bulk delete KartuKeluarga', [
                        'id' => $id,
                        'error' => $e->getMessage()
                    ]);
                }
            }

            return [
                'deleted_kartu_keluarga' => $deletedCount,
                'deleted_members' => $deletedMembersCount,
                'errors' => $errors
            ];
        });
    }

    /**
     * Add new family member to kartu keluarga
     */
    public function addFamilyMember(KartuKeluarga $kartuKeluarga, array $data): Warga
    {
        return DB::transaction(function () use ($kartuKeluarga, $data) {
            // Set no_kk and default status
            $data['no_kk'] = $kartuKeluarga->no_kk;
            $data['status_warga'] = 'active';

            // Create new warga
            $warga = Warga::create($data);

            Log::info('Family member added successfully', [
                'warga_id' => $warga->id,
                'kartu_keluarga_id' => $kartuKeluarga->id,
                'nik' => $warga->nik
            ]);

            return $warga;
        });
    }

    /**
     * Remove family member from kartu keluarga
     */
    public function removeFamilyMember(Warga $warga): void
    {
        DB::transaction(function () use ($warga) {
            // Set no_kk to null to remove from family
            $warga->update(['no_kk' => null]);

            Log::info('Family member removed successfully', [
                'warga_id' => $warga->id,
                'nik' => $warga->nik
            ]);
        });
    }

    /**
     * Get kartu keluarga with complete relations for view
     */
    public function getKartuKeluargaWithRelations(KartuKeluarga $kartuKeluarga): KartuKeluarga
    {
        return $kartuKeluarga->load([
            'kepalaKeluarga:nik,nama_lengkap,jenis_kelamin,tempat_lahir,tanggal_lahir,agama,status_pernikahan,pekerjaan,no_telp,email',
            'warga:id,nik,nama_lengkap,jenis_kelamin,tempat_lahir,tanggal_lahir,agama,status_pernikahan,pekerjaan,pendidikan,status_dalam_keluarga,status_warga,no_telp,email,no_kk'
        ]);
    }
}
