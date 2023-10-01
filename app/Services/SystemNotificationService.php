<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\PengumumanNotification;
use App\Notifications\PengaduanNotification;
use App\Notifications\IuranReminderNotification;
use App\Notifications\KegiatanNotification;
use App\Notifications\SystemNotification;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SystemNotificationService
{
    /**
     * Send pengumuman notification to system and telegram
     */
    public function sendPengumumanNotification(string $judul, string $konten, ?string $kategori = null, ?string $url = null): array
    {
        // Get all active users
        $users = User::where('status', 'active')->get();

        // Send system notification
        $notification = new PengumumanNotification($judul, $konten, $kategori, $url);
        Notification::send($users, $notification);

        // Send telegram notification
        $telegramService = app(TelegramNotificationService::class);
        $telegramResults = $telegramService->sendPengumumanNotification($judul, $konten, $kategori);

        Log::info('Pengumuman notification sent', [
            'judul' => $judul,
            'system_users_count' => $users->count(),
            'telegram_results' => $telegramResults
        ]);

        return [
            'system' => [
                'sent' => $users->count(),
                'success' => true
            ],
            'telegram' => $telegramResults
        ];
    }

    /**
     * Send pengaduan notification (role-based)
     */
    public function sendPengaduanNotification(
        string $kodePengaduan,
        string $judul,
        string $status,
        ?string $catatan = null,
        ?string $url = null,
        string $type = 'update',
        ?User $specificUser = null
    ): array {
        $notification = new PengaduanNotification($kodePengaduan, $judul, $status, $catatan, $url, $type);

        if ($type === 'new' || $type === 'cancelled') {
            // Send to admin for new pengaduan and cancellations
            $adminUsers = User::where('role', 'admin')
                ->where('status', 'active')
                ->get();

            Notification::send($adminUsers, $notification);

            // Send telegram to admin
            $telegramService = app(TelegramNotificationService::class);
            if ($type === 'new') {
                $telegramResults = $telegramService->sendPengaduanNotificationToAdmin(
                    $kodePengaduan,
                    $judul,
                    $specificUser?->name ?? 'Tidak diketahui',
                    'sedang',
                    'new'
                );
            } else { // $type === 'cancelled'
                $telegramResults = $telegramService->sendPengaduanNotificationToAdmin(
                    $kodePengaduan,
                    $judul,
                    $specificUser?->name ?? 'Tidak diketahui',
                    'dibatalkan',
                    'cancelled'
                );
            }

            return [
                'system' => ['sent' => $adminUsers->count()],
                'telegram' => $telegramResults
            ];
        } else {
            // Send to specific user (update status)
            if ($specificUser) {
                $specificUser->notify($notification);

                // Send telegram update
                if ($specificUser->telegram_chat_id) {
                    $telegramService = app(TelegramNotificationService::class);
                    $telegramSuccess = $telegramService->sendStatusUpdateToWarga(
                        $specificUser->telegram_chat_id,
                        $kodePengaduan,
                        $judul,
                        $status,
                        $catatan
                    );

                    return [
                        'system' => ['sent' => 1],
                        'telegram' => ['success' => $telegramSuccess]
                    ];
                }
            }

            return ['system' => ['sent' => $specificUser ? 1 : 0]];
        }
    }

    /**
     * Send iuran reminder notification
     */
    public function sendIuranReminderNotification(User $user, string $jenisIuran, int $jumlah, string $bulan, ?string $url = null): bool
    {
        // Send system notification
        $notification = new IuranReminderNotification($jenisIuran, $jumlah, $bulan, $url);
        $user->notify($notification);

        // Send telegram notification
        $telegramService = app(TelegramNotificationService::class);
        $telegramSuccess = $telegramService->sendIuranReminderNotification($user, $jenisIuran, $jumlah, $bulan);

        Log::info('Iuran reminder sent', [
            'user_id' => $user->id,
            'jenis_iuran' => $jenisIuran,
            'system_sent' => true,
            'telegram_sent' => $telegramSuccess
        ]);

        return true;
    }

    /**
     * Send kegiatan notification
     */
    public function sendKegiatanNotification(string $namaKegiatan, string $deskripsi, string $tanggal, string $tempat, ?string $url = null): array
    {
        // Get all active users
        $users = User::where('status', 'active')->get();

        // Send system notification
        $notification = new KegiatanNotification($namaKegiatan, $deskripsi, $tanggal, $tempat, $url);
        Notification::send($users, $notification);

        // Send telegram notification
        $telegramService = app(TelegramNotificationService::class);
        $telegramResults = $telegramService->sendKegiatanNotification($namaKegiatan, $deskripsi, $tanggal, $tempat);

        return [
            'system' => ['sent' => $users->count()],
            'telegram' => $telegramResults
        ];
    }

    /**
     * Send system notification (maintenance, emergency, etc)
     */
    public function sendSystemNotification(
        string $title,
        string $message,
        string $type = 'info',
        ?string $description = null,
        ?string $url = null,
        ?array $roleFilter = null
    ): array {
        $query = User::where('status', 'active');

        if ($roleFilter) {
            $query->whereIn('role', $roleFilter);
        }

        $users = $query->get();

        // Send system notification
        $notification = new SystemNotification($title, $message, $type, $description, $url);
        Notification::send($users, $notification);

        // Send telegram for important notifications
        if (in_array($type, ['emergency', 'maintenance'])) {
            $telegramService = app(TelegramNotificationService::class);

            if ($type === 'emergency') {
                $telegramResults = $telegramService->sendEmergencyNotification($message);
            } else {
                $telegramResults = $telegramService->sendMaintenanceNotification($title, $description ?? $message);
            }

            return [
                'system' => ['sent' => $users->count()],
                'telegram' => $telegramResults
            ];
        }

        return ['system' => ['sent' => $users->count()]];
    }

    /**
     * Get unread notifications count for user
     */
    public function getUnreadCount(User $user): int
    {
        return $user->unreadNotifications()->count();
    }

    /**
     * Get notifications for user with pagination
     */
    public function getUserNotifications(User $user, int $limit = 15, bool $unreadOnly = false)
    {
        $query = $unreadOnly ? $user->unreadNotifications() : $user->notifications();

        return $query->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get()
            ->map(function ($notification) {
                $data = $notification->data;
                $data['id'] = $notification->id;
                $data['read_at'] = $notification->read_at;
                $data['is_read'] = !is_null($notification->read_at);
                return $data;
            });
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(string $notificationId, User $user): bool
    {
        try {
            $notification = $user->notifications()->find($notificationId);
            if ($notification) {
                $notification->markAsRead();
                return true;
            }
            return false;
        } catch (\Exception $e) {
            Log::error('Failed to mark notification as read: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Mark all notifications as read for user
     */
    public function markAllAsRead(User $user): bool
    {
        try {
            $user->unreadNotifications->markAsRead();
            return true;
        } catch (\Exception $e) {
            Log::error('Failed to mark all notifications as read: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Delete notification
     */
    public function deleteNotification(User $user, string $notificationId): bool
    {
        $notification = $user->notifications()->where('id', $notificationId)->first();

        if ($notification) {
            $notification->delete();
            return true;
        }

        return false;
    }

    /**
     * Get notification statistics
     */
    public function getNotificationStats(): array
    {
        $totalUsers = User::where('status', 'active')->count();
        $today = now()->startOfDay();

        return [
            'total_users' => $totalUsers,
            'sent_today' => DB::table('notifications')
                ->where('created_at', '>=', $today)
                ->count(),
            'unread_total' => DB::table('notifications')
                ->whereNull('read_at')
                ->count(),
            'notification_types' => DB::table('notifications')
                ->select('data')
                ->get()
                ->map(fn($n) => json_decode($n->data, true)['type'] ?? 'unknown')
                ->countBy()
                ->toArray()
        ];
    }
}
