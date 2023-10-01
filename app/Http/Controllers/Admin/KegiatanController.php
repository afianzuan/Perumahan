<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\KegiatanCollection;
use App\Models\Kegiatan;
use App\Services\TelegramNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class KegiatanController extends Controller
{
    public function __construct(
        private TelegramNotificationService $telegramService
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $kategori = $request->input('kategori');
        $status = $request->input('status');
        $sortBy = $request->input('sort_by', 'tanggal_kegiatan');
        $sortOrder = $request->input('sort_order', 'desc');

        $query = Kegiatan::with('createdBy:id,name');

        // Apply filters
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('judul', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%")
                    ->orWhere('lokasi', 'like', "%{$search}%");
            });
        }

        if ($kategori && $kategori !== 'all') {
            $query->where('kategori', $kategori);
        }

        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        // Sorting
        $query->orderBy($sortBy, $sortOrder);

        $kegiatan = $query->paginate(10)->withQueryString();

        // Statistics
        $stats = [
            'total' => Kegiatan::count(),
            'terjadwal' => Kegiatan::where('status', 'terjadwal')->count(),
            'berlangsung' => Kegiatan::where('status', 'berlangsung')->count(),
            'selesai' => Kegiatan::where('status', 'selesai')->count(),
            'upcoming' => Kegiatan::upcoming()->count(),
        ];

        return Inertia::render('admin/kegiatan/index', [
            'kegiatan' => new KegiatanCollection($kegiatan),
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'kategori' => $kategori,
                'status' => $status,
            ],
            'sortBy' => $sortBy,
            'sortOrder' => $sortOrder,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('admin/kegiatan/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'deskripsi' => 'required|string',
            'kategori' => 'required|in:sosial,kerja_bakti,rapat,keamanan,olahraga,keagamaan,lainnya',
            'tanggal_kegiatan' => 'required|date',
            'waktu_mulai' => 'nullable|date_format:H:i',
            'waktu_selesai' => 'nullable|date_format:H:i|after:waktu_mulai',
            'lokasi' => 'nullable|string|max:255',
            'foto_kegiatan' => 'nullable|image|mimes:jpeg,png,jpg,gif,webp|max:10240',
            'status' => 'required|in:terjadwal,berlangsung,selesai,dibatalkan',
            'is_published' => 'boolean',
            'max_peserta' => 'nullable|integer|min:1',
            'catatan' => 'nullable|string',
        ], [
            'judul.required' => 'Judul kegiatan wajib diisi',
            'deskripsi.required' => 'Deskripsi kegiatan wajib diisi',
            'kategori.required' => 'Kategori kegiatan wajib dipilih',
            'tanggal_kegiatan.required' => 'Tanggal kegiatan wajib diisi',
            'waktu_selesai.after' => 'Waktu selesai harus setelah waktu mulai',
            'foto_kegiatan.image' => 'File foto harus berupa gambar',
            'foto_kegiatan.max' => 'Ukuran foto maksimal 2MB',
        ]);

        // Handle file upload
        if ($request->hasFile('foto_kegiatan')) {
            $validated['foto_kegiatan'] = $request->file('foto_kegiatan')->store('kegiatan', 'public');
        }

        $validated['created_by'] = Auth::id();

        $kegiatan = Kegiatan::create($validated);

        // Send Telegram notification if kegiatan is published
        if ($validated['is_published'] ?? false) {
            try {
                $tanggalFormatted = \Carbon\Carbon::parse($kegiatan->tanggal_kegiatan)->translatedFormat('d F Y');

                // Prepare image path if exists
                $imagePath = null;
                if (isset($validated['foto_kegiatan'])) {
                    $imagePath = storage_path('app/public/' . $validated['foto_kegiatan']);
                }

                $this->telegramService->sendKegiatanNotification(
                    $kegiatan->judul,
                    $kegiatan->deskripsi,
                    $tanggalFormatted,
                    $kegiatan->lokasi ?? 'Lokasi akan ditentukan',
                    $imagePath
                );

                Log::info('Telegram notification sent for new kegiatan: ' . $kegiatan->judul);
            } catch (\Exception $e) {
                Log::error('Failed to send Telegram notification for kegiatan: ' . $e->getMessage());
            }
        }

        return redirect()
            ->route('admin.kegiatan.index')
            ->with('success', 'Kegiatan berhasil ditambahkan.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Kegiatan $kegiatan): Response
    {
        $kegiatan->load('createdBy:id,name');

        return Inertia::render('admin/kegiatan/show', [
            'kegiatan' => [
                ...$kegiatan->toArray(),
                'kategori_label' => $kegiatan->kategori_label,
                'status_label' => $kegiatan->status_label,
                'status_color' => $kegiatan->status_color,
                'is_upcoming' => $kegiatan->is_upcoming,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Kegiatan $kegiatan): Response
    {
        return Inertia::render('admin/kegiatan/edit', [
            'kegiatan' => $kegiatan,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Kegiatan $kegiatan)
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'deskripsi' => 'required|string',
            'kategori' => 'required|in:sosial,kerja_bakti,rapat,keamanan,olahraga,keagamaan,lainnya',
            'tanggal_kegiatan' => 'required|date',
            'waktu_mulai' => 'nullable|date_format:H:i',
            'waktu_selesai' => 'nullable|date_format:H:i|after:waktu_mulai',
            'lokasi' => 'nullable|string|max:255',
            'foto_kegiatan' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:10240',
            'status' => 'required|in:terjadwal,berlangsung,selesai,dibatalkan',
            'is_published' => 'boolean',
            'max_peserta' => 'nullable|integer|min:1',
            'catatan' => 'nullable|string',
        ], [
            'judul.required' => 'Judul kegiatan wajib diisi',
            'deskripsi.required' => 'Deskripsi kegiatan wajib diisi',
            'kategori.required' => 'Kategori kegiatan wajib dipilih',
            'tanggal_kegiatan.required' => 'Tanggal kegiatan wajib diisi',
            'waktu_selesai.after' => 'Waktu selesai harus setelah waktu mulai',
            'foto_kegiatan.image' => 'File foto harus berupa gambar',
            'foto_kegiatan.max' => 'Ukuran foto maksimal 2MB',
        ]);

        // Handle file upload
        if ($request->hasFile('foto_kegiatan')) {
            // Delete old file if exists
            if ($kegiatan->foto_kegiatan) {
                Storage::disk('public')->delete($kegiatan->foto_kegiatan);
            }
            $validated['foto_kegiatan'] = $request->file('foto_kegiatan')->store('kegiatan', 'public');
        }

        $kegiatan->update($validated);

        return redirect()
            ->route('admin.kegiatan.index')
            ->with('success', 'Kegiatan berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Kegiatan $kegiatan)
    {
        // Delete associated file if exists
        if ($kegiatan->foto_kegiatan) {
            Storage::disk('public')->delete($kegiatan->foto_kegiatan);
        }

        $kegiatan->delete();

        return redirect()
            ->route('admin.kegiatan.index')
            ->with('success', 'Kegiatan berhasil dihapus.');
    }

    /**
     * Toggle publish status
     */
    public function togglePublish(Kegiatan $kegiatan)
    {
        $kegiatan->update([
            'is_published' => !$kegiatan->is_published
        ]);

        $status = $kegiatan->is_published ? 'dipublikasikan' : 'disembunyikan';
        return redirect()->back()->with('success', "Kegiatan berhasil {$status}.");
    }

    /**
     * Update status kegiatan
     */
    public function updateStatus(Request $request, Kegiatan $kegiatan)
    {
        $validated = $request->validate([
            'status' => 'required|in:terjadwal,berlangsung,selesai,dibatalkan',
        ]);

        $kegiatan->update($validated);

        return redirect()->back()->with('success', 'Status kegiatan berhasil diperbarui.');
    }
}
