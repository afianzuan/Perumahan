<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PengumumanCollection;
use App\Models\Pengumuman;
use App\Services\TelegramNotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PengumumanController extends Controller
{
    public function __construct(
        private TelegramNotificationService $telegramNotificationService
    ) {}

    public function index(Request $request): Response
    {
        $query = Pengumuman::with('user')
            ->when($request->search, function ($query, $search) {
                $query->where('judul', 'like', "%{$search}%")
                    ->orWhere('konten', 'like', "%{$search}%");
            })
            ->when($request->tipe, function ($query, $tipe) {
                $query->where('tipe_pengumuman', $tipe);
            })
            ->when($request->status, function ($query, $status) {
                switch ($status) {
                    case 'active':
                        $query->active();
                        break;
                    case 'draft':
                        $query->where('is_published', false);
                        break;
                    case 'terjadwal':
                        $query->scheduled();
                        break;
                    case 'kadaluarsa':
                        $query->expired();
                        break;
                }
            })
            ->when($request->target_audience, function ($query, $target) {
                $query->where('target_audience', $target);
            });

        $pengumuman = $query
            ->orderBy($request->sort_by ?? 'created_at', $request->sort_order ?? 'desc')
            ->paginate(10)
            ->withQueryString();

        $stats = [
            'total' => Pengumuman::count(),
            'aktif' => Pengumuman::active()->count(),
            'draft' => Pengumuman::where('is_published', false)->count(),
            'terjadwal' => Pengumuman::scheduled()->count(),
            'kadaluarsa' => Pengumuman::expired()->count(),
        ];

        $filters = [
            'search' => $request->search,
            'tipe' => $request->tipe,
            'status' => $request->status,
            'target_audience' => $request->target_audience,
        ];

        return Inertia::render('admin/pengumuman/index', [
            'pengumuman' => new PengumumanCollection($pengumuman),
            'stats' => $stats,
            'filters' => $filters,
            'sortBy' => $request->sort_by ?? 'created_at',
            'sortOrder' => $request->sort_order ?? 'desc',
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/pengumuman/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'konten' => 'required|string',
            'tipe_pengumuman' => 'required|in:informasi,urgent,kegiatan,keuangan',
            'target_audience' => 'required|in:semua,kepala_keluarga,admin',
            'is_published' => 'boolean',
            'publish_date' => 'nullable|date',
            'expire_date' => 'nullable|date|after_or_equal:publish_date',
            'foto_kegiatan' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:10240',
            'send_telegram' => 'boolean',
        ], [
            'judul.required' => 'Judul pengumuman wajib diisi.',
            'judul.max' => 'Judul pengumuman maksimal 255 karakter.',
            'konten.required' => 'Konten pengumuman wajib diisi.',
            'tipe_pengumuman.required' => 'Tipe pengumuman wajib dipilih.',
            'tipe_pengumuman.in' => 'Tipe pengumuman tidak valid.',
            'target_audience.required' => 'Target audience wajib dipilih.',
            'target_audience.in' => 'Target audience tidak valid.',
            'publish_date.date' => 'Format tanggal publikasi tidak valid.',
            'expire_date.date' => 'Format tanggal kadaluarsa tidak valid.',
            'expire_date.after_or_equal' => 'Tanggal kadaluarsa harus sama atau setelah tanggal publikasi.',
            'foto_kegiatan.image' => 'File harus berupa gambar.',
            'foto_kegiatan.mimes' => 'Format file gambar harus jpeg, png, jpg, atau gif.',
            'foto_kegiatan.max' => 'Ukuran file gambar maksimal 10MB.',
        ]);

        // Handle file upload
        if ($request->hasFile('foto_kegiatan')) {
            $validated['foto_kegiatan'] = $request->file('foto_kegiatan')->store('pengumuman', 'public');
        }

        $validated['created_by'] = Auth::id();

        $pengumuman = Pengumuman::create($validated);

        // Kirim notifikasi Telegram jika diperlukan
        if ($validated['send_telegram'] ?? false) {
            $this->sendTelegramNotification($pengumuman);
        }

        return redirect()
            ->route('admin.pengumuman.index')
            ->with('success', 'Pengumuman berhasil ditambahkan.');
    }

    public function show(Pengumuman $pengumuman): Response
    {
        $pengumuman->load('user');

        return Inertia::render('admin/pengumuman/show', [
            'pengumuman' => [
                ...$pengumuman->toArray(),
                'is_aktif' => $pengumuman->is_aktif,
                'tipe_pengumuman_label' => $pengumuman->tipe_pengumuman_label,
                'target_audience_label' => $pengumuman->target_audience_label,
                'status_label' => $pengumuman->status_label,
            ],
        ]);
    }

    public function edit(Pengumuman $pengumuman): Response
    {
        return Inertia::render('admin/pengumuman/edit', [
            'pengumuman' => $pengumuman,
        ]);
    }

    public function update(Request $request, Pengumuman $pengumuman)
    {
        // Debug incoming request
        Log::info('Update request received:', [
            'all_data' => $request->all(),
            'method' => $request->method(),
            'has_files' => $request->hasFile('foto_kegiatan'),
            'content_type' => $request->header('Content-Type'),
        ]);

        $validated = $request->validate([
            'judul' => 'required|string|max:255',
            'konten' => 'required|string',
            'tipe_pengumuman' => 'required|in:informasi,urgent,kegiatan,keuangan',
            'target_audience' => 'required|in:semua,kepala_keluarga,admin',
            'is_published' => 'boolean',
            'publish_date' => 'nullable|date',
            'expire_date' => 'nullable|date|after_or_equal:publish_date',
            'foto_kegiatan' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:10240',
            'send_telegram' => 'boolean',
        ], [
            'judul.required' => 'Judul pengumuman wajib diisi.',
            'judul.max' => 'Judul pengumuman maksimal 255 karakter.',
            'konten.required' => 'Konten pengumuman wajib diisi.',
            'tipe_pengumuman.required' => 'Tipe pengumuman wajib dipilih.',
            'tipe_pengumuman.in' => 'Tipe pengumuman tidak valid.',
            'target_audience.required' => 'Target audience wajib dipilih.',
            'target_audience.in' => 'Target audience tidak valid.',
            'publish_date.date' => 'Format tanggal publikasi tidak valid.',
            'expire_date.date' => 'Format tanggal kadaluarsa tidak valid.',
            'expire_date.after_or_equal' => 'Tanggal kadaluarsa harus sama atau setelah tanggal publikasi.',
            'foto_kegiatan.image' => 'File harus berupa gambar.',
            'foto_kegiatan.mimes' => 'Format file gambar harus jpeg, png, jpg, atau gif.',
            'foto_kegiatan.max' => 'Ukuran file gambar maksimal 10MB.',
        ]);

        // Handle file upload
        if ($request->hasFile('foto_kegiatan')) {
            // Delete old file if exists
            if ($pengumuman->foto_kegiatan) {
                Storage::disk('public')->delete($pengumuman->foto_kegiatan);
            }
            $validated['foto_kegiatan'] = $request->file('foto_kegiatan')->store('pengumuman', 'public');
        }

        $pengumuman->update($validated);

        // Kirim notifikasi Telegram jika diperlukan dan belum pernah dikirim
        if (($validated['send_telegram'] ?? false) && !$pengumuman->telegram_sent_at) {
            $this->sendTelegramNotification($pengumuman);
        }

        return redirect()
            ->route('admin.pengumuman.index')
            ->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function destroy(Pengumuman $pengumuman)
    {
        // Delete associated file if exists
        if ($pengumuman->foto_kegiatan) {
            Storage::disk('public')->delete($pengumuman->foto_kegiatan);
        }

        $pengumuman->delete();

        return redirect()
            ->route('admin.pengumuman.index')
            ->with('success', 'Pengumuman berhasil dihapus.');
    }

    public function togglePublish(Pengumuman $pengumuman)
    {
        $pengumuman->update([
            'is_published' => !$pengumuman->is_published
        ]);

        $status = $pengumuman->is_published ? 'dipublikasikan' : 'dinonaktifkan';
        return redirect()->back()->with('success', "Pengumuman berhasil {$status}.");
    }

    /**
     * Kirim ulang notifikasi Telegram untuk pengumuman
     */
    public function sendTelegram(Pengumuman $pengumuman)
    {
        try {
            // Pastikan pengumuman sudah dipublikasi
            if (!$pengumuman->is_published) {
                return redirect()->back()->with('error', 'Pengumuman harus dipublikasi terlebih dahulu sebelum dikirim ke Telegram.');
            }

            // Kirim notifikasi Telegram
            $this->sendTelegramNotification($pengumuman);

            return redirect()->back()->with('success', 'Pengumuman berhasil dikirim ke Telegram!');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send telegram notification', [
                'pengumuman_id' => $pengumuman->id,
                'error' => $e->getMessage()
            ]);

            return redirect()->back()->with('error', 'Gagal mengirim pengumuman ke Telegram. Silakan coba lagi.');
        }
    }

    /**
     * Kirim notifikasi Telegram untuk pengumuman
     */
    private function sendTelegramNotification(Pengumuman $pengumuman): void
    {
        try {
            // Prepare image path if exists
            $imagePath = null;
            if ($pengumuman->foto_kegiatan) {
                $imagePath = storage_path('app/public/' . $pengumuman->foto_kegiatan);
            }

            // Kirim notifikasi menggunakan service method yang baru
            $results = $this->telegramNotificationService->sendPengumumanNotification(
                $pengumuman->judul,
                $pengumuman->konten,
                $pengumuman->tipe_pengumuman_label,
                $imagePath
            );

            // Update pengumuman dengan status pengiriman
            $pengumuman->update([
                'telegram_sent_at' => now()
            ]);

            // Log hasil pengiriman
            \App\Models\TelegramLog::create([
                'user_id' => Auth::id(),
                'chat_id' => 'broadcast',
                'message_type' => 'notification',
                'message_content' => $this->formatPengumumanMessage($pengumuman),
                'status' => ($results['failed'] ?? 0) > 0 ? 'failed' : 'sent',
                'error_message' => ($results['failed'] ?? 0) > 0 ?
                    "Berhasil: {$results['sent']}, Gagal: {$results['failed']}" .
                    (isset($results['system_only']) ? ", Sistem saja: {$results['system_only']}" : '') : null,
                'metadata' => [
                    'pengumuman_id' => $pengumuman->id,
                    'has_image' => !is_null($imagePath),
                    'results' => $results
                ]
            ]);
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send telegram notification for pengumuman', [
                'pengumuman_id' => $pengumuman->id,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Format pesan pengumuman untuk Telegram
     */
    private function formatPengumumanMessage(Pengumuman $pengumuman): string
    {
        $tipeEmoji = match ($pengumuman->tipe_pengumuman) {
            'urgent' => '🚨',
            'kegiatan' => '🎉',
            'keuangan' => '💰',
            default => '📢'
        };

        $targetLabel = match ($pengumuman->target_audience) {
            'kepala_keluarga' => 'Kepala Keluarga',
            'admin' => 'Admin',
            default => 'Semua Warga'
        };

        return "{$tipeEmoji} *PENGUMUMAN WARGA*\n\n" .
            "🏷️ *{$pengumuman->judul}*\n\n" .
            "{$pengumuman->konten}\n\n" .
            "👥 Target: {$targetLabel}\n" .
            "📂 Kategori: {$pengumuman->tipe_pengumuman_label}\n" .
            "📅 " . $pengumuman->created_at->format('d/m/Y H:i') . "\n\n" .
            "━━━━━━━━━━━━━━━━━━\n" .
            "💻 Lihat selengkapnya di dashboard";
    }
}
