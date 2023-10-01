<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Models\Pengaduan;
use App\Models\KategoriSurat;
use App\Services\PdfService;
use App\Services\TelegramNotificationService;
use App\Services\SystemNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;

class PengaduanController extends Controller
{
    public function __construct(
        private PdfService $pdfService,
        private TelegramNotificationService $telegramService,
        private SystemNotificationService $systemNotificationService
    ) {}

    /**
     * Display a listing of pengaduan for warga.
     */
    public function index(): Response
    {
        $user = Auth::user();

        $pengaduanList = Pengaduan::where('user_id', $user->id)
            ->with(['kategoriSurat'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return Inertia::render('warga/pengaduan/index', [
            'pengaduanList' => $pengaduanList,
        ]);
    }

    /**
     * Show the form for creating a new pengaduan.
     */
    public function create(): Response
    {
        $kategoriSurat = KategoriSurat::where('is_active', true)
            ->orderBy('nama_kategori')
            ->get();

        return Inertia::render('warga/pengaduan/create', [
            'kategoriSurat' => $kategoriSurat,
        ]);
    }

    /**
     * Store a newly created pengaduan.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'deskripsi' => ['required', 'string'],
            'lokasi_pengaduan' => ['required', 'string', 'max:255'],
            'tanggal_kejadian' => ['required', 'date'],
            'prioritas' => ['required', Rule::in(['rendah', 'sedang', 'tinggi', 'darurat'])],
            'kategori_surat_id' => ['required', 'exists:kategori_surat,id'],
            'nama_fasilitas' => ['nullable', 'string', 'max:255'],
            'file_pendukung' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'], // 5MB max
        ]);

        $user = Auth::user();

        // Handle file upload
        $filePendukungPath = null;
        if ($request->hasFile('file_pendukung')) {
            $filePendukungPath = $request->file('file_pendukung')->store('pengaduan/file_pendukung', 'public');
        }

        $pengaduan = Pengaduan::create([
            'kode_pengaduan' => Pengaduan::generateKodePengaduan(),
            'user_id' => $user->id,
            'kategori_surat_id' => $validated['kategori_surat_id'],
            'judul' => $validated['judul'],
            'deskripsi' => $validated['deskripsi'],
            'lokasi_pengaduan' => $validated['lokasi_pengaduan'],
            'tanggal_kejadian' => Carbon::parse($validated['tanggal_kejadian'])->format('Y-m-d'),
            'prioritas' => $validated['prioritas'],
            'nama_fasilitas' => $validated['nama_fasilitas'] ?? null,
            'file_pendukung' => $filePendukungPath,
            'status_penyelesaian' => 'diajukan', // Status awal sesuai dengan database enum
            'tgl_pengaduan' => now()->toDateString(),
        ]);

        // Auto-generate PDF after pengaduan is created
        try {
            $pengaduan->load(['user.warga', 'kategoriSurat']);

            // Generate PDF using PdfService
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);

            Log::info("Pengaduan created and PDF generated successfully: {$pengaduan->kode_pengaduan}");
        } catch (\Exception $e) {
            Log::error("Failed to generate PDF for pengaduan {$pengaduan->kode_pengaduan}: " . $e->getMessage());
            // Don't fail the pengaduan creation if PDF generation fails
        }

        // Send notification to admin (both system and telegram)
        try {
            $warga = $user->warga;

            $this->systemNotificationService->sendPengaduanNotification(
                $pengaduan->kode_pengaduan,
                $pengaduan->judul,
                'diajukan',
                'Pengaduan baru dari ' . ($warga ? $warga->nama_lengkap : $user->name),
                route('admin.pengaduan.show', $pengaduan->id),
                'new',
                $user
            );

            Log::info("Pengaduan notification sent to admin: {$pengaduan->kode_pengaduan}");
        } catch (\Exception $e) {
            Log::error('Failed to send notification for pengaduan: ' . $e->getMessage());
        }

        return redirect()->route('warga.pengaduan.show', $pengaduan->id)
            ->with('success', 'Pengaduan berhasil disubmit dan PDF surat telah dibuat secara otomatis. Anda dapat mengunduh PDF dari halaman detail pengaduan.');
    }

    /**
     * Display the specified pengaduan.
     */
    public function show(Pengaduan $pengaduan): Response
    {
        $user = Auth::user();

        // Ensure user can only see their own pengaduan
        if ($pengaduan->user_id !== $user->id) {
            abort(403, 'Unauthorized access to pengaduan.');
        }

        $pengaduan->load(['kategoriSurat', 'warga']);

        return Inertia::render('warga/pengaduan/show', [
            'pengaduan' => $pengaduan,
        ]);
    }

    /**
     * Generate and download PDF for pengaduan.
     */
    public function downloadPdf(Pengaduan $pengaduan)
    {
        $user = Auth::user();

        // Ensure user can only download their own pengaduan PDF
        if ($pengaduan->user_id !== $user->id) {
            abort(403, 'Unauthorized access to pengaduan PDF.');
        }

        $pengaduan->load(['kategoriSurat', 'user']);

        try {
            // Check if PDF already exists
            if ($pengaduan->pdf_path && Storage::disk('public')->exists($pengaduan->pdf_path)) {
                $filePath = Storage::disk('public')->path($pengaduan->pdf_path);
                return response()->download($filePath, "surat-pengaduan-{$pengaduan->kode_pengaduan}.pdf");
            }

            // Generate new PDF using PdfService
            $pdfPath = $this->pdfService->generatePengaduanPdf($pengaduan, true);
            $filePath = Storage::disk('public')->path($pdfPath);

            // Return direct download
            return response()->download($filePath, "surat-pengaduan-{$pengaduan->kode_pengaduan}.pdf");
        } catch (\Exception $e) {
            return back()->with('error', 'Gagal membuat PDF: ' . $e->getMessage());
        }
    }

    /**
     * View PDF for pengaduan (inline)
     */
    public function viewPdf(Pengaduan $pengaduan)
    {
        $user = Auth::user();

        // Ensure user can only view their own pengaduan PDF
        if ($pengaduan->user_id !== $user->id) {
            abort(403, 'Unauthorized access to pengaduan PDF.');
        }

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

    /**
     * Preview PDF for pengaduan
     */
    public function previewPdf(Pengaduan $pengaduan)
    {
        $user = Auth::user();

        // Ensure user can only preview their own pengaduan PDF
        if ($pengaduan->user_id !== $user->id) {
            abort(403, 'Unauthorized access to pengaduan PDF.');
        }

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

    /**
     * Cancel pengaduan (only if status is 'pending' or 'diproses').
     */
    public function cancel(Pengaduan $pengaduan)
    {
        $user = Auth::user();

        // Ensure user can only cancel their own pengaduan
        if ($pengaduan->user_id !== $user->id) {
            abort(403, 'Unauthorized access to pengaduan.');
        }

        // Only allow cancellation if status is 'diajukan' or 'diproses'
        if (!in_array($pengaduan->status_penyelesaian, ['diajukan', 'diproses'])) {
            return back()->with('error', 'Pengaduan tidak dapat dibatalkan karena sudah selesai atau ditolak.');
        }

        $pengaduan->update([
            'status_penyelesaian' => 'dibatalkan',
            'catatan_admin' => 'Dibatalkan oleh warga',
        ]);

        // Send notification to admin about cancellation
        try {
            $warga = $user->warga;

            $this->systemNotificationService->sendPengaduanNotification(
                $pengaduan->kode_pengaduan,
                $pengaduan->judul,
                'dibatalkan',
                'Pengaduan dibatalkan oleh ' . ($warga ? $warga->nama_lengkap : $user->name),
                route('admin.pengaduan.show', $pengaduan->id),
                'cancelled',
                $user
            );

            Log::info("Pengaduan cancellation notification sent to admin: {$pengaduan->kode_pengaduan}");
        } catch (\Exception $e) {
            Log::error('Failed to send cancellation notification for pengaduan: ' . $e->getMessage());
        }

        return redirect()->route('warga.pengaduan.index')
            ->with('success', 'Pengaduan berhasil dibatalkan.');
    }

    /**
     * Get status label
     */
    private function getStatusLabel(string $status): string
    {
        $labels = [
            'pending' => 'Menunggu',
            'diproses' => 'Diproses',
            'selesai' => 'Selesai',
            'dibatalkan' => 'Dibatalkan',
            'ditolak' => 'Ditolak',
        ];

        return $labels[$status] ?? $status;
    }
}
