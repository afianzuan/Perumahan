<?php

namespace App\Services;

use App\Models\KategoriSurat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\Eloquent\Builder;

class KategoriSuratService
{
    /**
     * Get paginated kategori surat with filters
     */
    public function getPaginatedKategoriSurat(Request $request)
    {
        $query = KategoriSurat::query();

        // Add pengaduan count
        $query->withCount('pengaduan');

        // Apply search filter
        if ($request->filled('search')) {
            $search = $request->get('search');
            $query->where(function (Builder $q) use ($search) {
                $q->where('nama_kategori', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%");
            });
        }

        // Apply status filter
        if ($request->filled('status')) {
            $status = $request->get('status');
            if ($status === 'active') {
                $query->where('is_active', true);
            } elseif ($status === 'inactive') {
                $query->where('is_active', false);
            }
            // If status is 'all' or empty, don't apply any filter
        }

        // Apply sorting
        $sortBy = $request->get('sort_by', 'nama_kategori');
        $sortOrder = $request->get('sort_order', 'asc');

        $allowedSortFields = ['nama_kategori', 'created_at', 'updated_at'];
        if (in_array($sortBy, $allowedSortFields)) {
            $query->orderBy($sortBy, $sortOrder);
        }

        // Get paginated results
        $perPage = $request->get('per_page', 10);
        $perPage = min(max($perPage, 5), 100); // Limit between 5-100

        return $query->paginate($perPage);
    }

    /**
     * Get kategori surat statistics
     */
    public function getKategoriSuratStatistics()
    {
        return [
            'total' => KategoriSurat::count(),
            'active' => KategoriSurat::where('is_active', true)->count(),
            'inactive' => KategoriSurat::where('is_active', false)->count(),
            'with_pengaduan' => KategoriSurat::has('pengaduan')->count(),
        ];
    }

    /**
     * Create new kategori surat
     */
    public function createKategoriSurat(array $data)
    {
        try {
            DB::beginTransaction();

            $kategoriSurat = KategoriSurat::create([
                'nama_kategori' => $data['nama_kategori'],
                'deskripsi' => $data['deskripsi'] ?? null,
                'template_surat' => $data['template_surat'] ?? null,
                'is_active' => $data['is_active'] ?? true,
                // Template fields
                'template_header' => $data['template_header'] ?? null,
                'template_body' => $data['template_body'] ?? null,
                'template_footer' => $data['template_footer'] ?? null,
                'use_official_letterhead' => $data['use_official_letterhead'] ?? true,
                'template_type' => $data['template_type'] ?? 'official',
                'paper_size' => $data['paper_size'] ?? 'A4',
                'orientation' => $data['orientation'] ?? 'portrait',
            ]);

            DB::commit();

            Log::info('Kategori surat created successfully', [
                'kategori_id' => $kategoriSurat->id,
                'nama_kategori' => $kategoriSurat->nama_kategori
            ]);

            return $kategoriSurat;
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to create kategori surat', [
                'error' => $e->getMessage(),
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * Update kategori surat
     */
    public function updateKategoriSurat(KategoriSurat $kategoriSurat, array $data)
    {
        try {
            DB::beginTransaction();

            $kategoriSurat->update([
                'nama_kategori' => $data['nama_kategori'],
                'deskripsi' => $data['deskripsi'] ?? $kategoriSurat->deskripsi,
                'template_surat' => $data['template_surat'] ?? $kategoriSurat->template_surat,
                'is_active' => $data['is_active'] ?? $kategoriSurat->is_active,
                // Template fields
                'template_header' => $data['template_header'] ?? $kategoriSurat->template_header,
                'template_body' => $data['template_body'] ?? $kategoriSurat->template_body,
                'template_footer' => $data['template_footer'] ?? $kategoriSurat->template_footer,
                'use_official_letterhead' => $data['use_official_letterhead'] ?? $kategoriSurat->use_official_letterhead,
                'template_type' => $data['template_type'] ?? $kategoriSurat->template_type,
                'paper_size' => $data['paper_size'] ?? $kategoriSurat->paper_size,
                'orientation' => $data['orientation'] ?? $kategoriSurat->orientation,
            ]);

            DB::commit();

            Log::info('Kategori surat updated successfully', [
                'kategori_id' => $kategoriSurat->id,
                'nama_kategori' => $kategoriSurat->nama_kategori
            ]);

            return $kategoriSurat->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to update kategori surat', [
                'error' => $e->getMessage(),
                'kategori_id' => $kategoriSurat->id,
                'data' => $data
            ]);
            throw $e;
        }
    }

    /**
     * Delete kategori surat
     */
    public function deleteKategoriSurat(KategoriSurat $kategoriSurat)
    {
        try {
            DB::beginTransaction();

            // Check if kategori has related pengaduan
            if ($kategoriSurat->pengaduan()->exists()) {
                throw new \Exception('Tidak dapat menghapus kategori surat yang memiliki pengaduan terkait');
            }

            $kategoriSurat->delete();

            DB::commit();

            Log::info('Kategori surat deleted successfully', [
                'kategori_id' => $kategoriSurat->id,
                'nama_kategori' => $kategoriSurat->nama_kategori
            ]);

            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to delete kategori surat', [
                'error' => $e->getMessage(),
                'kategori_id' => $kategoriSurat->id
            ]);
            throw $e;
        }
    }

    /**
     * Get active kategori surat for dropdown
     */
    public function getActiveKategoriSurat()
    {
        return KategoriSurat::active()
            ->orderBy('nama_kategori')
            ->get(['id', 'nama_kategori']);
    }

    /**
     * Toggle kategori surat status
     */
    public function toggleStatus(KategoriSurat $kategoriSurat)
    {
        try {
            DB::beginTransaction();

            $kategoriSurat->update([
                'is_active' => !$kategoriSurat->is_active
            ]);

            DB::commit();

            Log::info('Kategori surat status toggled', [
                'kategori_id' => $kategoriSurat->id,
                'new_status' => $kategoriSurat->is_active
            ]);

            return $kategoriSurat->fresh();
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to toggle kategori surat status', [
                'error' => $e->getMessage(),
                'kategori_id' => $kategoriSurat->id
            ]);
            throw $e;
        }
    }
    /**
     * Get kategori surat with relations for detail view
     * Loads pengaduan_count without actually loading the relations to avoid SQL errors
     */
    public function getKategoriSuratWithRelations(KategoriSurat $kategoriSurat)
    {
        try {
            // Get the pengaduan count without loading the actual relations
            $pengaduanCount = $kategoriSurat->pengaduan()->count();
            $kategoriSurat->setAttribute('pengaduan_count', $pengaduanCount);

            return $kategoriSurat;
        } catch (\Exception $e) {
            Log::error('Error loading kategori surat relations', [
                'error' => $e->getMessage(),
                'kategori_id' => $kategoriSurat->id
            ]);

            // Return the kategori without relations if there's an error
            $kategoriSurat->setAttribute('pengaduan_count', 0);
            return $kategoriSurat;
        }
    }
}
