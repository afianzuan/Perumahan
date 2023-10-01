<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PengaduanCollection;
use App\Models\Pengaduan;
use App\Models\Warga;
use App\Models\User;
use App\Services\PdfService;
use App\Services\TelegramNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;
use Barryvdh\DomPDF\Facade\Pdf;

class PengaduanController extends Controller
{
    protected $pdfService;
    protected $telegramService;
    protected $signatureService;

    public function __construct(
        PdfService $pdfService,
        TelegramNotificationService $telegramService,
    ) {
        $this->pdfService = $pdfService;
        $this->telegramService = $telegramService;
    }

    public function index(Request $request): Response
    {
        $query = Pengaduan::with(['user.warga.kartuKeluarga', 'kategoriSurat'])
            ->when($request->search, function ($query, $search) {
                $query->where('judul', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%")
                    ->orWhere('kode_pengaduan', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status_penyelesaian', $status);
            })
            ->when($request->kategori_surat_id, function ($query, $kategoriSuratId) {
                $query->where('kategori_surat_id', $kategoriSuratId);
            })
            ->when($request->prioritas, function ($query, $prioritas) {
                $query->where('prioritas', $prioritas);
            });

        $pengaduan = $query
            ->orderBy($request->sort_by ?? 'created_at', $request->sort_order ?? 'desc')
            ->paginate(10)
            ->withQueryString();

        $stats = [
            'total' => Pengaduan::count(),
            'diajukan' => Pengaduan::where('status_penyelesaian', 'diajukan')->count(),
            'diproses' => Pengaduan::where('status_penyelesaian', 'diproses')->count(),
            'selesai' => Pengaduan::where('status_penyelesaian', 'selesai')->count(),
            'ditolak' => Pengaduan::where('status_penyelesaian', 'ditolak')->count(),
            'dibatalkan' => Pengaduan::where('status_penyelesaian', 'dibatalkan')->count(),
        ];

        $filters = [
            'search' => $request->search,
            'status' => $request->status,
            'kategori_surat_id' => $request->kategori_surat_id,
            'prioritas' => $request->prioritas,
        ];

        $kategoriSurat = \App\Models\KategoriSurat::where('is_active', true)
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('admin/pengaduan/index', [
            'pengaduan' => new PengaduanCollection($pengaduan),
            'stats' => $stats,
            'filters' => $filters,
            'kategoriSurat' => $kategoriSurat,
            'sortBy' => $request->sort_by ?? 'created_at',
            'sortOrder' => $request->sort_order ?? 'desc',
        ]);
    }

    public function show(Pengaduan $pengaduan): Response
    {
        $pengaduan->load(['user.warga', 'kategoriSurat', 'verifiedBy', 'rejectedBy', 'signedBy']);

        // Get PDF info with complete structure for frontend
        $pdfExists = $pengaduan->pdf_path && Storage::disk('public')->exists($pengaduan->pdf_path);
        $pdfInfo = [
            'exists' => $pdfExists,
            'path' => $pengaduan->pdf_path,
            'size' => $pdfExists ? Storage::disk('public')->size($pengaduan->pdf_path) : 0,
            'generated_at' => $pengaduan->pdf_generated_at,
            'checksum' => $pengaduan->pdf_checksum,
            'verification' => [
                'valid' => $pdfExists,
                'stored_checksum' => $pengaduan->pdf_checksum,
                'current_checksum' => null,
                'message' => $pdfExists ? 'File PDF tersedia' : 'PDF belum dibuat',
                'error' => null
            ],
            'signed' => !empty($pengaduan->digital_signature),
            'signature_metadata' => $pengaduan->digital_signature ? [
                'signed_at' => $pengaduan->signed_at?->toISOString(),
                'signed_by' => $pengaduan->signedBy?->name ?? 'Unknown',
                'signature_type' => 'digital',
                'checksum_method' => 'sha256'
            ] : null,
            'file_exists' => $pdfExists
        ];

        return Inertia::render('admin/pengaduan/show', [
            'pengaduan' => $pengaduan,
            'pdfInfo' => $pdfInfo,
        ]);
    }

    public function edit(Pengaduan $pengaduan): Response
    {
        $pengaduan->load(['warga', 'kartuKeluarga', 'kategoriSurat']);

        $kategoriSurat = \App\Models\KategoriSurat::where('is_active', true)
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('admin/pengaduan/edit', [
            'pengaduan' => $pengaduan,
            'kategoriSurat' => $kategoriSurat,
        ]);
    }

    public function update(Request $request, Pengaduan $pengaduan)
    {
        $validated = $request->validate([
            'status_penyelesaian' => 'required|in:diajukan,diproses,dalam_tindak_lanjut,selesai,ditolak,dibatalkan',
            'prioritas' => 'required|in:rendah,sedang,tinggi,darurat',
            'catatan_admin' => 'nullable|string|max:1000',
            'judul' => 'sometimes|required|string|max:255',
            'deskripsi' => 'sometimes|required|string|max:2000',
            'lokasi_pengaduan' => 'sometimes|nullable|string|max:255',
            'tanggal_kejadian' => 'sometimes|nullable|date',
            'nama_fasilitas' => 'sometimes|nullable|string|max:255',
            'kategori_surat_id' => 'sometimes|required|exists:kategori_surat,id',
        ]);

        // Update pengaduan data
        $updateData = [
            'status_penyelesaian' => $validated['status_penyelesaian'],
            'prioritas' => $validated['prioritas'],
            'catatan_admin' => $validated['catatan_admin'],
        ];

        // Add basic pengaduan fields if provided
        if (isset($validated['judul'])) {
            $updateData['judul'] = $validated['judul'];
        }
        if (isset($validated['deskripsi'])) {
            $updateData['deskripsi'] = $validated['deskripsi'];
        }
        if (isset($validated['lokasi_pengaduan'])) {
            $updateData['lokasi_pengaduan'] = $validated['lokasi_pengaduan'];
        }
        if (isset($validated['tanggal_kejadian'])) {
            $updateData['tanggal_kejadian'] = $validated['tanggal_kejadian'];
        }
        if (isset($validated['nama_fasilitas'])) {
            $updateData['nama_fasilitas'] = $validated['nama_fasilitas'];
        }
        if (isset($validated['kategori_surat_id'])) {
            $updateData['kategori_surat_id'] = $validated['kategori_surat_id'];
        }

        // Set completion date if status is completed
        if ($validated['status_penyelesaian'] === 'selesai') {
            $updateData['tgl_selesai'] = now()->toDateString();
        } else {
            $updateData['tgl_selesai'] = null;
        }

        // Set verification/rejection timestamps
        if ($validated['status_penyelesaian'] === 'diproses' && $pengaduan->status_penyelesaian === 'diajukan') {
            $updateData['verified_at'] = now();
            $updateData['verified_by'] = Auth::id();
        } elseif ($validated['status_penyelesaian'] === 'ditolak' && $pengaduan->status_penyelesaian === 'diajukan') {
            $updateData['rejected_at'] = now();
            $updateData['rejected_by'] = Auth::id();
        }

        $pengaduan->update($updateData);

        // Send notification to warga about status update
        try {
            $user = $pengaduan->user ?? User::find($pengaduan->warga_id);
            if ($user && $user->telegram_chat_id) {
                $this->telegramService->sendPengaduanUpdateNotification(
                    $user,
                    $pengaduan->judul,
                    $validated['status_penyelesaian']
                );
            }
        } catch (\Exception $e) {
            Log::error('Failed to send Telegram notification for pengaduan update: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Pengaduan berhasil diperbarui.');
    }

    public function destroy(Pengaduan $pengaduan)
    {
        // Delete associated PDF file if exists
        if ($pengaduan->pdf_path && Storage::disk('public')->exists($pengaduan->pdf_path)) {
            Storage::disk('public')->delete($pengaduan->pdf_path);
        }

        $pengaduan->delete();

        return redirect()->back()->with('success', 'Pengaduan berhasil dihapus.');
    }

    public function generatePdf(Pengaduan $pengaduan)
    {
        try {
            // Validate essential data - check both warga_id and user_id paths
            $hasValidData = false;
            if (isset($pengaduan->warga_id) && $pengaduan->warga) {
                $hasValidData = true;
            } elseif (isset($pengaduan->user_id) && $pengaduan->user) {
                $hasValidData = true;
            }

            if (!$hasValidData) {
                throw new \Exception('Data warga atau user tidak ditemukan untuk pengaduan ini');
            }

            // Use PDF service for consistent generation
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);

            return redirect()->back()->with('success', "PDF berhasil dibuat untuk pengaduan {$pengaduan->kode_pengaduan}");
        } catch (\Exception $e) {
            Log::error('Failed to generate PDF', [
                'pengaduan_id' => $pengaduan->id,
                'kode_pengaduan' => $pengaduan->kode_pengaduan,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()->with('error', "Gagal membuat PDF: " . $e->getMessage());
        }
    }

    public function viewPdf(Pengaduan $pengaduan)
    {
        try {
            // Use PDF service for consistent generation - regenerate to ensure latest data
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);

            // Return PDF file from storage
            $fullPath = Storage::disk('public')->path($pdfPath);
            return response()->file($fullPath, [
                'Content-Type' => 'application/pdf',
                'Content-Disposition' => 'inline; filename="' . $pengaduan->kode_pengaduan . '.pdf"'
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to view PDF: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Gagal membuka PDF pengaduan.');
        }
    }

    public function downloadPdf(Pengaduan $pengaduan)
    {
        try {
            Log::info('Download PDF request', [
                'pengaduan_id' => $pengaduan->id,
                'kode_pengaduan' => $pengaduan->kode_pengaduan,
                'pdf_path' => $pengaduan->pdf_path,
                'user_agent' => request()->header('User-Agent')
            ]);

            // Use PDF service for consistent generation to ensure same result as preview
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);

            $fullPath = Storage::disk('public')->path($pdfPath);
            $fileSize = Storage::disk('public')->size($pdfPath);

            Log::info('Generated consistent PDF for download', [
                'path' => $fullPath,
                'file_size' => $fileSize,
                'exists' => file_exists($fullPath),
                'readable' => is_readable($fullPath)
            ]);

            if (!file_exists($fullPath)) {
                throw new \Exception("File PDF tidak ditemukan di path: {$fullPath}");
            }

            if (!is_readable($fullPath)) {
                throw new \Exception("File PDF tidak dapat dibaca: {$fullPath}");
            }

            return response()->download(
                $fullPath,
                "Pengaduan_{$pengaduan->kode_pengaduan}.pdf",
                [
                    'Content-Type' => 'application/pdf',
                    'Content-Length' => $fileSize,
                    'Cache-Control' => 'no-cache, no-store, must-revalidate',
                    'Pragma' => 'no-cache',
                    'Expires' => '0'
                ]
            );
        } catch (\Exception $e) {
            Log::error('Failed to download PDF', [
                'pengaduan_id' => $pengaduan->id,
                'kode_pengaduan' => $pengaduan->kode_pengaduan,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()->with('error', "Gagal mengunduh PDF pengaduan {$pengaduan->kode_pengaduan}: " . $e->getMessage());
        }
    }

    public function addSignature(Request $request, Pengaduan $pengaduan)
    {
        $validated = $request->validate([
            'signature_file' => 'required|file|mimes:png,jpg,jpeg|max:2048',
            'signer_name' => 'required|string|max:255',
            'signer_position' => 'required|string|max:255',
        ]);

        try {
            // Handle signature file upload
            $signatureFile = $request->file('signature_file');
            $signaturePath = $signatureFile->store('signatures', 'public');

            // Prepare signature data for PDF generation
            $signatureData = [
                'signature_image' => $signaturePath,
                'signer_name' => $validated['signer_name'],
                'signer_position' => $validated['signer_position'],
                'signed_at' => now(),
                'signed_by' => Auth::id(),
                'verification_code' => 'TTD-' . date('YmdHis') . '-' . strtoupper(substr(md5($pengaduan->id . time()), 0, 8))
            ];

            // Update pengaduan with signature data first
            $pengaduan->update([
                'digital_signature' => json_encode($signatureData),
                'signed_at' => now(),
                'signed_by' => Auth::id(),
                'signature_metadata' => $signatureData
            ]);

            // Generate new PDF with embedded signature using PDF service
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);

            // Log successful signature addition
            Log::info('Signature successfully added', [
                'pengaduan_id' => $pengaduan->id,
                'signature_path' => $signaturePath,
                'signer_name' => $validated['signer_name'],
                'signer_position' => $validated['signer_position']
            ]);

            return redirect()->back()->with('success', 'Dokumen berhasil ditandatangani dan PDF telah diperbarui.');
        } catch (\Exception $e) {
            Log::error('Failed to add signature to PDF', [
                'pengaduan_id' => $pengaduan->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()->with('error', 'Gagal menandatangani dokumen: ' . $e->getMessage());
        }
    }

    public function create(): Response
    {
        $users = \App\Models\User::with('warga.kartuKeluarga')
            ->whereHas('warga', function ($query) {
                $query->where('status_warga', 'active');
            })
            ->orderBy('name')
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'warga_nama' => $user->warga->nama_lengkap ?? '',
                    'no_kk' => $user->warga->kartuKeluarga->no_kk ?? '-',
                    'rt' => $user->warga->kartuKeluarga->rt ?? '-',
                    'rw' => $user->warga->kartuKeluarga->rw ?? '-',
                ];
            });

        $kategoriSurat = \App\Models\KategoriSurat::where('is_active', true)
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('admin/pengaduan/create', [
            'users' => $users,
            'kategoriSurat' => $kategoriSurat,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'judul' => 'required|string|max:255',
            'deskripsi' => 'required|string',
            'kategori_surat_id' => 'required|exists:kategori_surat,id',
            'prioritas' => 'required|string|in:rendah,sedang,tinggi,darurat',
            'lokasi_pengaduan' => 'nullable|string|max:255',
            'tanggal_kejadian' => 'nullable|date',
            'nama_fasilitas' => 'nullable|string|max:255',
        ]);

        // Generate kode pengaduan
        $kodePengaduan = 'PG-' . date('Ymd') . '-' . str_pad(Pengaduan::whereDate('created_at', today())->count() + 1, 3, '0', STR_PAD_LEFT);

        $pengaduan = Pengaduan::create([
            'kode_pengaduan' => $kodePengaduan,
            'user_id' => $validated['user_id'],
            'kategori_surat_id' => $validated['kategori_surat_id'],
            'judul' => $validated['judul'],
            'deskripsi' => $validated['deskripsi'],
            'prioritas' => $validated['prioritas'],
            'lokasi_pengaduan' => $validated['lokasi_pengaduan'],
            'tanggal_kejadian' => $validated['tanggal_kejadian'],
            'nama_fasilitas' => $validated['nama_fasilitas'],
            'status_penyelesaian' => 'diajukan', // Status awal sesuai dengan database enum
            'tgl_pengaduan' => today(),
        ]);

        return redirect()->route('admin.pengaduan.show', $pengaduan)
            ->with('success', 'Pengaduan berhasil dibuat dengan kode: ' . $kodePengaduan);
    }

    /**
     * Verify pengaduan - change from 'diajukan' to 'diproses'
     */
    public function verify(Request $request, Pengaduan $pengaduan)
    {
        $validated = $request->validate([
            'catatan_admin' => 'nullable|string|max:1000',
        ]);

        // Only allow verification if status is 'diajukan'
        if ($pengaduan->status_penyelesaian !== 'diajukan') {
            return redirect()->back()->with('error', 'Pengaduan ini sudah diverifikasi atau tidak dapat diverifikasi.');
        }

        $pengaduan->update([
            'status_penyelesaian' => 'diproses',
            'catatan_admin' => $validated['catatan_admin'],
            'verified_at' => now(),
            'verified_by' => Auth::id(),
        ]);

        // Send notification to warga about verification
        try {
            $user = $pengaduan->user ?? User::find($pengaduan->warga_id);
            if ($user && $user->telegram_chat_id) {
                $this->telegramService->sendPengaduanUpdateNotification(
                    $user,
                    $pengaduan->judul,
                    'diproses'
                );
            }
        } catch (\Exception $e) {
            Log::error('Failed to send Telegram notification for pengaduan verification: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Pengaduan berhasil diverifikasi dan status diubah menjadi "Diproses".');
    }

    /**
     * Reject pengaduan - change from 'diajukan' to 'ditolak'
     */
    public function reject(Request $request, Pengaduan $pengaduan)
    {
        $validated = $request->validate([
            'catatan_admin' => 'required|string|max:1000',
        ]);

        // Only allow rejection if status is 'diajukan'
        if ($pengaduan->status_penyelesaian !== 'diajukan') {
            return redirect()->back()->with('error', 'Pengaduan ini sudah diverifikasi atau tidak dapat ditolak.');
        }

        $pengaduan->update([
            'status_penyelesaian' => 'ditolak',
            'catatan_admin' => $validated['catatan_admin'],
            'rejected_at' => now(),
            'rejected_by' => Auth::id(),
        ]);

        // Send notification to warga about rejection
        try {
            $user = $pengaduan->user ?? User::find($pengaduan->warga_id);
            if ($user && $user->telegram_chat_id) {
                $this->telegramService->sendPengaduanUpdateNotification(
                    $user,
                    $pengaduan->judul,
                    'ditolak'
                );
            }
        } catch (\Exception $e) {
            Log::error('Failed to send Telegram notification for pengaduan rejection: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Pengaduan berhasil ditolak.');
    }

    /**
     * Bulk verify multiple pengaduan
     */
    public function bulkVerify(Request $request)
    {
        $validated = $request->validate([
            'pengaduan_ids' => 'required|array',
            'pengaduan_ids.*' => 'exists:pengaduan,id',
            'catatan_admin' => 'nullable|string|max:1000',
        ]);

        $verifiedCount = 0;
        $errors = [];

        foreach ($validated['pengaduan_ids'] as $pengaduanId) {
            $pengaduan = Pengaduan::find($pengaduanId);

            if ($pengaduan && $pengaduan->status_penyelesaian === 'diajukan') {
                $pengaduan->update([
                    'status_penyelesaian' => 'diproses',
                    'catatan_admin' => $validated['catatan_admin'],
                    'verified_at' => now(),
                    'verified_by' => Auth::id(),
                ]);

                // Send notification
                try {
                    $user = $pengaduan->user ?? User::find($pengaduan->warga_id);
                    if ($user && $user->telegram_chat_id) {
                        $this->telegramService->sendPengaduanUpdateNotification(
                            $user,
                            $pengaduan->judul,
                            'diproses'
                        );
                    }
                } catch (\Exception $e) {
                    Log::error('Failed to send Telegram notification for bulk verification: ' . $e->getMessage());
                }

                $verifiedCount++;
            } else {
                $errors[] = "Pengaduan {$pengaduan->kode_pengaduan} tidak dapat diverifikasi";
            }
        }

        $message = "{$verifiedCount} pengaduan berhasil diverifikasi.";
        if (!empty($errors)) {
            $message .= " " . implode(', ', $errors);
        }

        return redirect()->back()->with('success', $message);
    }

    /**
     * Change the status of pengaduan
     */
    public function changeStatus(Request $request, Pengaduan $pengaduan)
    {
        $request->validate([
            'status' => 'required|in:diajukan,diproses,dalam_tindak_lanjut,selesai,ditolak,dibatalkan',
            'catatan_admin' => 'nullable|string|max:1000'
        ]);

        $oldStatus = $pengaduan->status_penyelesaian;
        $newStatus = $request->status;

        // Update pengaduan
        $pengaduan->update([
            'status_penyelesaian' => $newStatus,
            'catatan_admin' => $request->catatan_admin,
            'tgl_selesai' => $newStatus === 'selesai' ? now() : null,
            'updated_by' => Auth::id(),
        ]);

        // Log the status change
        Log::info("Pengaduan status changed", [
            'kode_pengaduan' => $pengaduan->kode_pengaduan,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
            'admin_id' => Auth::id(),
            'catatan' => $request->catatan_admin
        ]);

        // Send notification to warga via Telegram
        try {
            $user = $pengaduan->user ?? User::find($pengaduan->warga_id);
            if ($user && $user->telegram_chat_id) {
                $this->telegramService->sendPengaduanUpdateNotification(
                    $user,
                    $pengaduan->judul,
                    $newStatus
                );
            }
        } catch (\Exception $e) {
            Log::error('Failed to send status update notification: ' . $e->getMessage());
        }

        return redirect()->back()->with('success', 'Status pengaduan berhasil diubah.');
    }

    public function previewPdf(Pengaduan $pengaduan)
    {
        try {
            // Use PDF service for consistent generation for preview
            $pdf = $this->pdfService->generatePengaduanPdf($pengaduan, false);

            // Return PDF for inline preview
            return $pdf->stream("Preview_{$pengaduan->kode_pengaduan}.pdf");
        } catch (\Exception $e) {
            Log::error('Failed to preview PDF', [
                'pengaduan_id' => $pengaduan->id,
                'kode_pengaduan' => $pengaduan->kode_pengaduan,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->back()->with('error', "Gagal menampilkan preview PDF pengaduan {$pengaduan->kode_pengaduan}: " . $e->getMessage());
        }
    }
}
