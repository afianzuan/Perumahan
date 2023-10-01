<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreKategoriSuratRequest;
use App\Http\Requests\UpdateKategoriSuratRequest;
use App\Http\Resources\KategoriSuratResource;
use App\Http\Resources\KategoriSuratCollection;
use App\Models\KategoriSurat;
use App\Services\KategoriSuratService;
use App\Services\PdfService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class KategoriSuratController extends Controller
{
    /**
     * KategoriSurat service instance
     */
    protected KategoriSuratService $kategoriSuratService;

    /**
     * PDF service instance
     */
    protected PdfService $pdfService;

    /**
     * Constructor with dependency injection
     */
    public function __construct(KategoriSuratService $kategoriSuratService, PdfService $pdfService)
    {
        $this->kategoriSuratService = $kategoriSuratService;
        $this->pdfService = $pdfService;
    }

    /**
     * Display a listing of kategori surat with filters and search
     */
    public function index(Request $request)
    {
        try {
            // Get paginated kategori surat data
            $kategoriSurat = $this->kategoriSuratService->getPaginatedKategoriSurat($request);

            // Transform data using Resource Collection
            $kategoriSuratCollection = new KategoriSuratCollection($kategoriSurat);

            // Get statistics
            $stats = $this->kategoriSuratService->getKategoriSuratStatistics();

            return Inertia::render('admin/kategori-surat/index', [
                'kategoriSurat' => $kategoriSuratCollection,
                'stats' => $stats,
                'filters' => [
                    'search' => $request->get('search', ''),
                    'status' => $request->get('status', 'all'),
                ],
                'sortBy' => $request->get('sort_by', 'nama_kategori'),
                'sortOrder' => $request->get('sort_order', 'asc'),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@index: ' . $e->getMessage(), [
                'request' => $request->all(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()
                ->with('error', 'Terjadi kesalahan saat memuat data kategori surat.');
        }
    }

    /**
     * Show the form for creating a new kategori surat
     */
    public function create()
    {
        try {
            return Inertia::render('admin/kategori-surat/create');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@create: ' . $e->getMessage());

            return redirect()->route('admin.kategori-surat.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman tambah kategori surat.');
        }
    }

    /**
     * Store a newly created kategori surat
     */
    public function store(StoreKategoriSuratRequest $request)
    {
        try {
            $kategoriSurat = $this->kategoriSuratService->createKategoriSurat($request->validated());

            return redirect()->route('admin.kategori-surat.index')
                ->with('success', 'Kategori surat berhasil ditambahkan.');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@store: ' . $e->getMessage(), [
                'request_data' => $request->validated()
            ]);

            return redirect()->back()
                ->withInput()
                ->with('error', 'Gagal menambahkan kategori surat. Silakan coba lagi.');
        }
    }

    /**
     * Display the specified kategori surat
     */
    public function show(KategoriSurat $kategoriSurat)
    {
        try {
            $kategoriSuratWithRelations = $this->kategoriSuratService->getKategoriSuratWithRelations($kategoriSurat);

            // Convert to array directly instead of using Resource wrapper
            $kategoriSuratData = (new KategoriSuratResource($kategoriSuratWithRelations))->toArray(request());

            Log::info('KategoriSurat show data', [
                'kategori_id' => $kategoriSurat->id,
                'kategori_data' => $kategoriSuratData
            ]);

            return Inertia::render('admin/kategori-surat/show', [
                'kategoriSurat' => $kategoriSuratData,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@show: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id,
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->route('admin.kategori-surat.index')
                ->with('error', 'Terjadi kesalahan saat memuat detail kategori surat.');
        }
    }

    /**
     * Show the form for editing the specified kategori surat
     */
    public function edit(KategoriSurat $kategoriSurat)
    {
        try {
            // Load the kategori surat with pengaduan count for consistency
            $kategoriSuratWithData = $this->kategoriSuratService->getKategoriSuratWithRelations($kategoriSurat);

            // Convert to array directly instead of using Resource wrapper
            $kategoriSuratData = (new KategoriSuratResource($kategoriSuratWithData))->toArray(request());

            return Inertia::render('admin/kategori-surat/edit', [
                'kategoriSurat' => $kategoriSuratData,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@edit: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id
            ]);

            return redirect()->route('admin.kategori-surat.index')
                ->with('error', 'Terjadi kesalahan saat memuat halaman edit kategori surat.');
        }
    }

    /**
     * Update the specified kategori surat
     */
    public function update(UpdateKategoriSuratRequest $request, KategoriSurat $kategoriSurat)
    {
        try {
            $this->kategoriSuratService->updateKategoriSurat($kategoriSurat, $request->validated());

            return redirect()->route('admin.kategori-surat.index')
                ->with('success', 'Kategori surat berhasil diperbarui.');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@update: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id,
                'request_data' => $request->validated()
            ]);

            return redirect()->back()
                ->withInput()
                ->with('error', 'Gagal memperbarui kategori surat. Silakan coba lagi.');
        }
    }

    /**
     * Remove the specified kategori surat
     */
    public function destroy(KategoriSurat $kategoriSurat)
    {
        try {
            $this->kategoriSuratService->deleteKategoriSurat($kategoriSurat);

            return redirect()->route('admin.kategori-surat.index')
                ->with('success', 'Kategori surat berhasil dihapus.');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@destroy: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal menghapus kategori surat. Silakan coba lagi.');
        }
    }

    /**
     * Toggle status of the specified kategori surat
     */
    public function toggleStatus(KategoriSurat $kategoriSurat)
    {
        try {
            $this->kategoriSuratService->toggleStatus($kategoriSurat);

            $statusText = $kategoriSurat->fresh()->is_active ? 'diaktifkan' : 'dinonaktifkan';

            return redirect()->back()
                ->with('success', "Kategori surat berhasil {$statusText}.");
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@toggleStatus: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id
            ]);

            return redirect()->back()
                ->with('error', 'Gagal mengubah status kategori surat. Silakan coba lagi.');
        }
    }

    /**
     * Generate PDF for kategori surat
     */
    public function generatePdf(KategoriSurat $kategoriSurat, Request $request)
    {
        try {
            $customData = $request->validate([
                'kepada' => 'nullable|string',
                'alamat_tujuan' => 'nullable|string',
                'isi_surat' => 'nullable|string',
                'penandatangan.nama' => 'nullable|string',
                'penandatangan.jabatan' => 'nullable|string',
                // Template fields
                'template_header' => 'nullable|string',
                'template_body' => 'nullable|string',
                'template_footer' => 'nullable|string',
                'use_official_letterhead' => 'nullable|boolean',
                'template_type' => 'nullable|string',
                'paper_size' => 'nullable|string',
                'orientation' => 'nullable|string',
            ]);

            $pdfPath = $this->pdfService->generateOfficialLetter($kategoriSurat, $customData);

            return response()->download(storage_path('app/public/' . $pdfPath))
                ->deleteFileAfterSend(false);
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@generatePdf: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id,
                'request_data' => $request->all()
            ]);

            return redirect()->back()
                ->with('error', 'Gagal membuat PDF surat. Silakan coba lagi.');
        }
    }

    /**
     * Preview PDF template for kategori surat
     */
    public function previewPdf(KategoriSurat $kategoriSurat, Request $request)
    {
        try {
            $customData = $request->validate([
                'kepada' => 'nullable|string',
                'alamat_tujuan' => 'nullable|string',
                'isi_surat' => 'nullable|string',
                'penandatangan.nama' => 'nullable|string',
                'penandatangan.jabatan' => 'nullable|string',
                // Template fields
                'template_header' => 'nullable|string',
                'template_body' => 'nullable|string',
                'template_footer' => 'nullable|string',
                'use_official_letterhead' => 'nullable|boolean',
                'template_type' => 'nullable|string',
                'paper_size' => 'nullable|string',
                'orientation' => 'nullable|string',
            ]);

            $html = $this->pdfService->previewLetterTemplate($kategoriSurat, $customData);

            return response($html)->header('Content-Type', 'text/html');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@previewPdf: ' . $e->getMessage(), [
                'kategori_surat_id' => $kategoriSurat->id,
                'request_data' => $request->all()
            ]);

            return redirect()->back()
                ->with('error', 'Gagal menampilkan preview PDF. Silakan coba lagi.');
        }
    }

    /**
     * Preview PDF template for new kategori surat (without existing model)
     */
    public function previewTemplate(Request $request)
    {
        try {
            $customData = $request->validate([
                'kepada' => 'nullable|string',
                'alamat_tujuan' => 'nullable|string',
                'isi_surat' => 'nullable|string',
                'penandatangan.nama' => 'nullable|string',
                'penandatangan.jabatan' => 'nullable|string',
                // Template fields
                'template_header' => 'nullable|string',
                'template_body' => 'nullable|string',
                'template_footer' => 'nullable|string',
                'use_official_letterhead' => 'nullable|boolean',
                'template_type' => 'nullable|string',
                'paper_size' => 'nullable|string',
                'orientation' => 'nullable|string',
            ]);

            // Create a temporary kategori surat model for preview
            $tempKategoriSurat = new KategoriSurat();
            $tempKategoriSurat->nama_kategori = 'Preview Template';
            $tempKategoriSurat->template_header = $customData['template_header'] ?? '';
            $tempKategoriSurat->template_body = $customData['template_body'] ?? '';
            $tempKategoriSurat->template_footer = $customData['template_footer'] ?? '';
            $tempKategoriSurat->use_official_letterhead = $customData['use_official_letterhead'] ?? true;
            $tempKategoriSurat->template_type = $customData['template_type'] ?? 'official';
            $tempKategoriSurat->paper_size = $customData['paper_size'] ?? 'A4';
            $tempKategoriSurat->orientation = $customData['orientation'] ?? 'portrait';

            $html = $this->pdfService->previewLetterTemplate($tempKategoriSurat, $customData);

            return response($html)->header('Content-Type', 'text/html');
        } catch (\Exception $e) {
            Log::error('Error in KategoriSuratController@previewTemplate: ' . $e->getMessage(), [
                'request_data' => $request->all()
            ]);

            return redirect()->back()
                ->with('error', 'Gagal menampilkan preview template. Silakan coba lagi.');
        }
    }
}
