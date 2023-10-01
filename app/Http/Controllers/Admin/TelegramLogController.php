<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TelegramLog;
use App\Models\Pengumuman;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TelegramLogController extends Controller
{
    public function index(Request $request): Response
    {
        $query = TelegramLog::with(['user', 'pengumuman'])
            ->when($request->search, function ($query, $search) {
                $query->where('message_content', 'like', "%{$search}%")
                    ->orWhere('chat_id', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            })
            ->when($request->message_type, function ($query, $type) {
                $query->where('message_type', $type);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->when($request->pengumuman_id, function ($query, $pengumumanId) {
                $query->where('pengumuman_id', $pengumumanId);
            });

        $telegramLogs = $query
            ->orderBy($request->sort_by ?? 'created_at', $request->sort_order ?? 'desc')
            ->paginate($request->per_page ?? 10)
            ->withQueryString();

        // Transform data untuk frontend
        $telegramLogs->through(function ($log) {
            return [
                'id' => $log->id,
                'user_id' => $log->user_id,
                'chat_id' => $log->chat_id,
                'message_type' => $log->message_type,
                'message_content' => $log->message_content,
                'telegram_message_id' => $log->telegram_message_id,
                'status' => $log->status,
                'error_message' => $log->error_message,
                'pengumuman_id' => $log->pengumuman_id,
                'created_at' => $log->created_at,
                'updated_at' => $log->updated_at,
                'user' => $log->user,
                'pengumuman' => $log->pengumuman,
                'message_type_label' => $this->getMessageTypeLabel($log->message_type),
                'status_label' => $this->getStatusLabel($log->status),
            ];
        });

        $stats = [
            'total' => TelegramLog::count(),
            'sent' => TelegramLog::where('status', 'sent')->count(),
            'failed' => TelegramLog::where('status', 'failed')->count(),
            'delivered' => TelegramLog::where('status', 'delivered')->count(),
        ];

        $filters = [
            'search' => $request->search,
            'message_type' => $request->message_type,
            'status' => $request->status,
            'pengumuman_id' => $request->pengumuman_id,
        ];

        $pengumumanOptions = Pengumuman::select('id', 'judul')
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get()
            ->map(function ($pengumuman) {
                return [
                    'label' => $pengumuman->judul,
                    'value' => (string) $pengumuman->id,
                ];
            });

        return Inertia::render('admin/telegram-log/index', [
            'telegram_logs' => $telegramLogs,
            'stats' => $stats,
            'filters' => $filters,
            'pengumuman_options' => $pengumumanOptions,
            'sortBy' => $request->sort_by ?? 'created_at',
            'sortOrder' => $request->sort_order ?? 'desc',
        ]);
    }

    private function getMessageTypeLabel(string $type): string
    {
        return match ($type) {
            'text' => 'Teks',
            'photo' => 'Foto',
            'document' => 'Dokumen',
            'notification' => 'Notifikasi',
            'connection' => 'Koneksi',
            'disconnection' => 'Pemutusan',
            default => ucfirst($type)
        };
    }

    private function getStatusLabel(string $status): string
    {
        return match ($status) {
            'sent' => 'Terkirim',
            'failed' => 'Gagal',
            'delivered' => 'Diterima',
            default => ucfirst($status)
        };
    }

    public function show(TelegramLog $telegramLog): Response
    {
        $telegramLog->load(['user', 'pengumuman']);

        return Inertia::render('admin/telegram-log/show', [
            'telegramLog' => [
                ...$telegramLog->toArray(),
                'message_type_label' => $this->getMessageTypeLabel($telegramLog->message_type),
                'status_label' => $this->getStatusLabel($telegramLog->status),
            ],
        ]);
    }

    public function destroy(TelegramLog $telegramLog)
    {
        $telegramLog->delete();

        return redirect()
            ->route('admin.telegram-log.index')
            ->with('success', 'Log Telegram berhasil dihapus.');
    }

    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:telegram_log,id'
        ]);

        TelegramLog::whereIn('id', $request->ids)->delete();

        return redirect()
            ->route('admin.telegram-log.index')
            ->with('success', count($request->ids) . ' log Telegram berhasil dihapus.');
    }

    public function clearOldLogs(Request $request)
    {
        $request->validate([
            'days' => 'required|integer|min:1|max:365'
        ]);

        $cutoffDate = now()->subDays($request->days);
        $deletedCount = TelegramLog::where('created_at', '<', $cutoffDate)->delete();

        return redirect()
            ->route('admin.telegram-log.index')
            ->with('success', "Berhasil menghapus {$deletedCount} log lama (lebih dari {$request->days} hari).");
    }
}
