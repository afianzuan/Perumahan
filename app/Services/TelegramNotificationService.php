<?php

namespace App\Services;

use App\Models\User;
use App\Models\TelegramLog;
use App\Notifications\TelegramNotification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Collection;

class TelegramNotificationService
{
    public function __construct(
        private TelegramService $telegramService
    ) {}

    /**
     * Send notification to single user
     */
    public function sendToUser(User $user, string $message, array $options = []): bool
    {
        $telegramSuccess = false;
        $telegramLog = null;

        // Try to send to Telegram if user has telegram_chat_id
        if (!empty($user->telegram_chat_id)) {
            // Check if there's an image to send
            if (isset($options['image_path']) || isset($options['image_url'])) {
                $result = $this->sendMessageWithImage($user->telegram_chat_id, $message, $options);
            } else {
                $result = $this->telegramService->sendMessage($user->telegram_chat_id, $message, $options);
            }

            $telegramSuccess = $result['success'];

            // Log the Telegram notification attempt
            $telegramLog = TelegramLog::create([
                'user_id' => $user->id,
                'chat_id' => $user->telegram_chat_id,
                'message_type' => 'notification',
                'message_content' => $message,
                'telegram_message_id' => $result['data']['result']['message_id'] ?? null,
                'status' => $result['success'] ? 'sent' : 'failed',
                'error_message' => $result['success'] ? null : ($result['error'] ?? 'Unknown error')
            ]);
        }

        // Always send to system notification tray
        $this->sendToNotificationTray($user, $message, $options, $telegramLog);

        // Return true if either telegram was successful or user doesn't have telegram
        // This ensures system notification is always sent
        return true;
    }

    /**
     * Send message with image to Telegram
     */
    private function sendMessageWithImage(string $chatId, string $message, array $options = []): array
    {
        try {
            // Send photo with caption
            if (isset($options['image_path'])) {
                return $this->telegramService->sendPhoto($chatId, $options['image_path'], $message, $options);
            } elseif (isset($options['image_url'])) {
                return $this->telegramService->sendPhotoFromUrl($chatId, $options['image_url'], $message, $options);
            }

            // Fallback to text message if no image
            return $this->telegramService->sendMessage($chatId, $message, $options);
        } catch (\Exception $e) {
            Log::error('Send message with image failed', [
                'chat_id' => $chatId,
                'error' => $e->getMessage()
            ]);

            // Fallback to text message
            return $this->telegramService->sendMessage($chatId, $message, $options);
        }
    }

    /**
     * Send notification to tray/database
     */
    private function sendToNotificationTray(User $user, string $message, array $options = [], ?TelegramLog $telegramLog = null): void
    {
        // Extract title and determine type from options or message
        $title = $options['title'] ?? $this->extractTitleFromMessage($message);
        $type = $options['type'] ?? $this->determineMessageType($message);

        // Determine channels used
        $channels = ['system']; // Always include system channel
        if ($telegramLog) {
            $channels[] = 'telegram';
        }

        $extraData = [
            'telegram_log_id' => $telegramLog?->id,
            'channels' => $channels,
            'telegram_success' => $telegramLog ? ($telegramLog->status === 'sent') : false
        ];

        $user->notify(new TelegramNotification(
            title: $title,
            message: $this->cleanMessageForTray($message),
            type: $type,
            telegramChatId: $user->telegram_chat_id,
            telegramMessageId: $telegramLog?->telegram_message_id,
            extraData: $extraData
        ));
    }

    /**
     * Extract title from telegram message
     */
    private function extractTitleFromMessage(string $message): string
    {
        // Extract title from markdown format
        if (preg_match('/\*([^*]+)\*/', $message, $matches)) {
            return trim($matches[1]);
        }

        // Extract first line as title
        $lines = explode("\n", $message);
        $firstLine = trim($lines[0]);

        // Remove emojis and markdown
        $title = preg_replace('/[\x{1F600}-\x{1F64F}]|[\x{1F300}-\x{1F5FF}]|[\x{1F680}-\x{1F6FF}]|[\x{1F1E0}-\x{1F1FF}]|[\x{2600}-\x{26FF}]|[\x{2700}-\x{27BF}]/u', '', $firstLine);
        $title = str_replace(['*', '_', '`'], '', $title);

        return trim($title) ?: 'Notifikasi Telegram';
    }

    /**
     * Determine message type from content
     */
    private function determineMessageType(string $message): string
    {
        $message = strtolower($message);

        if (str_contains($message, 'pengumuman')) return 'pengumuman';
        if (str_contains($message, 'pengaduan')) return 'pengaduan';
        if (str_contains($message, 'iuran') || str_contains($message, 'pembayaran')) return 'iuran';
        if (str_contains($message, 'kegiatan')) return 'kegiatan';
        if (str_contains($message, 'maintenance')) return 'maintenance';
        if (str_contains($message, 'darurat') || str_contains($message, 'emergency')) return 'emergency';

        return 'telegram';
    }

    /**
     * Clean message for tray display
     */
    private function cleanMessageForTray(string $message): string
    {
        // Remove excessive formatting
        $clean = preg_replace('/━+/', '', $message);
        $clean = preg_replace('/\*([^*]+)\*/', '$1', $clean);
        $clean = preg_replace('/\n{3,}/', "\n\n", $clean);
        $clean = preg_replace('/^\s*[\x{1F600}-\x{1F64F}]|[\x{1F300}-\x{1F5FF}]|[\x{1F680}-\x{1F6FF}]|[\x{1F1E0}-\x{1F1FF}]|[\x{2600}-\x{26FF}]|[\x{2700}-\x{27BF}]\s*/u', '', $clean);

        // Limit length
        if (strlen($clean) > 200) {
            $clean = substr($clean, 0, 197) . '...';
        }

        return trim($clean);
    }

    /**
     * Send notification to multiple users
     */
    public function sendToUsers(Collection $users, string $message, array $options = []): array
    {
        $results = [
            'sent' => 0,
            'failed' => 0,
            'system_only' => 0
        ];

        foreach ($users as $user) {
            $success = $this->sendToUser($user, $message, $options);

            if ($success) {
                $results['sent']++;
                // Count system-only notifications (users without telegram)
                if (empty($user->telegram_chat_id)) {
                    $results['system_only']++;
                }
            } else {
                $results['failed']++;
            }

            // Delay to prevent rate limiting
            usleep(100000); // 0.1 second delay
        }

        return $results;
    }

    /**
     * Send notification to all users (both with and without telegram)
     */
    public function sendToAllUsers(string $message, array $options = []): array
    {
        // Get all active users, regardless of telegram connection
        $allUsers = User::where('is_active', true)->get();

        return $this->sendToUsers($allUsers, $message, $options);
    }

    /**
     * Send notification to only telegram-connected users
     */
    public function sendToTelegramUsers(string $message, array $options = []): array
    {
        $connectedUsers = User::whereNotNull('telegram_chat_id')
            ->where('telegram_chat_id', '!=', '')
            ->where('is_active', true)
            ->get();

        return $this->sendToUsers($connectedUsers, $message, $options);
    }

    /**
     * Send welcome message to newly connected user
     */
    public function sendWelcomeMessage(User $user): bool
    {
        $appName = config('app.name', 'Sistem Perumahan');
        $botName = config('services.telegram.bot_name', 'ResidentBot');
        $adminContact = config('app.admin_contact', 'admin');

        $message = "🎉 *Selamat datang di {$botName}!*\n\n" .
            "Halo *{$user->name}*! 👋\n\n" .
            "Akun Telegram Anda berhasil terhubung dengan *{$appName}*.\n\n" .
            "🔔 *Notifikasi yang akan Anda terima:*\n" .
            "• 📢 Pengumuman penting warga\n" .
            "• 💰 Reminder pembayaran iuran\n" .
            "• 📝 Update status pengaduan\n" .
            "• 🎉 Informasi kegiatan perumahan\n" .
            "• 🚨 Pemberitahuan darurat\n\n" .
            "📱 *Perintah yang tersedia:*\n" .
            "/help - Bantuan penggunaan\n" .
            "/profile - Lihat profil Anda\n" .
            "/status - Cek status koneksi\n\n" .
            "❓ Butuh bantuan? Hubungi {$adminContact}.\n\n" .
            "Terima kasih sudah bergabung dengan {$appName}! 🏠";

        return $this->sendToUser($user, $message, [
            'title' => "Selamat Datang - {$appName}",
            'type' => 'welcome'
        ]);
    }

    /**
     * Send pengumuman notification
     */
    public function sendPengumumanNotification(string $judul, string $konten, ?string $kategori = null, ?string $imagePath = null, ?string $imageUrl = null): array
    {
        $appName = config('app.name', 'Sistem Perumahan');

        $message = "📢 *PENGUMUMAN - {$appName}*\n\n" .
            "🏷️ *{$judul}*\n\n" .
            $konten . "\n\n" .
            ($kategori ? "📂 *Kategori:* {$kategori}\n" : "") .
            "📅 *Tanggal:* " . now()->format('d/m/Y H:i') . "\n\n" .
            "━━━━━━━━━━━━━━━━━━\n" .
            "💻 Lihat selengkapnya di dashboard {$appName}";

        $options = [
            'title' => "Pengumuman: {$judul}",
            'type' => 'pengumuman'
        ];

        // Add image if provided
        if ($imagePath && file_exists($imagePath)) {
            $options['image_path'] = $imagePath;
        } elseif ($imageUrl) {
            $options['image_url'] = $imageUrl;
        }

        return $this->sendToAllUsers($message, $options);
    }

    /**
     * Send iuran reminder notification
     */
    public function sendIuranReminderNotification(User $user, string $jenisIuran, int $jumlah, string $bulan): bool
    {
        $message = "💰 *REMINDER PEMBAYARAN IURAN*\n\n" .
            "Hai *{$user->name}*,\n\n" .
            "Ini adalah pengingat pembayaran iuran:\n\n" .
            "🏷️ Jenis: *{$jenisIuran}*\n" .
            "💵 Jumlah: *Rp " . number_format($jumlah, 0, ',', '.') . "*\n" .
            "📅 Bulan: *{$bulan}*\n\n" .
            "Silakan lakukan pembayaran sebelum tanggal jatuh tempo.\n\n" .
            "💻 Akses dashboard untuk detail pembayaran\n" .
            "📞 Hubungi admin jika ada pertanyaan";

        return $this->sendToUser($user, $message, [
            'title' => "Reminder Iuran {$jenisIuran}",
            'type' => 'iuran'
        ]);
    }

    /**
     * Send pengaduan update notification
     */
    public function sendPengaduanUpdateNotification(User $user, string $judulPengaduan, string $status): bool
    {
        $statusEmoji = match (strtolower($status)) {
            'pending' => '⏳',
            'proses' => '🔄',
            'selesai' => '✅',
            'ditolak' => '❌',
            default => '📋'
        };

        $message = "📝 *UPDATE STATUS PENGADUAN*\n\n" .
            "Hai *{$user->name}*,\n\n" .
            "Ada update status pengaduan Anda:\n\n" .
            "🏷️ Judul: *{$judulPengaduan}*\n" .
            "📊 Status: {$statusEmoji} *{$status}*\n" .
            "📅 Update: " . now()->format('d/m/Y H:i') . "\n\n" .
            "💻 Lihat detail di dashboard\n" .
            "📞 Hubungi admin untuk informasi lebih lanjut";

        return $this->sendToUser($user, $message, [
            'title' => "Update Pengaduan: {$judulPengaduan}",
            'type' => 'pengaduan'
        ]);
    }

    /**
     * Send system maintenance notification
     */
    public function sendMaintenanceNotification(string $jadwal, string $durasi): array
    {
        $message = "🔧 *PEMBERITAHUAN MAINTENANCE SISTEM*\n\n" .
            "Sistem akan menjalani maintenance terjadwal:\n\n" .
            "📅 Jadwal: *{$jadwal}*\n" .
            "⏰ Durasi: *{$durasi}*\n\n" .
            "🚧 Selama maintenance, akses ke sistem mungkin terbatas.\n\n" .
            "Mohon maaf atas ketidaknyamanan ini.\n" .
            "Terima kasih atas pengertiannya! 🙏";

        return $this->sendToAllUsers($message, [
            'title' => 'Maintenance Sistem Terjadwal',
            'type' => 'maintenance'
        ]);
    }

    /**
     * Send emergency notification
     */
    public function sendEmergencyNotification(string $pesan): array
    {
        $message = "🚨 *PEMBERITAHUAN DARURAT*\n\n" .
            $pesan . "\n\n" .
            "📞 Hubungi admin segera jika diperlukan\n" .
            "🕐 " . now()->format('d/m/Y H:i:s');

        return $this->sendToAllUsers($message, [
            'title' => 'PEMBERITAHUAN DARURAT',
            'type' => 'emergency'
        ]);
    }

    /**
     * Send kegiatan notification
     */
    public function sendKegiatanNotification(string $namaKegiatan, string $deskripsi, string $tanggal, string $tempat, ?string $imagePath = null, ?string $imageUrl = null): array
    {
        $message = "🎉 *KEGIATAN BARU PERUMAHAN*\n\n" .
            "📅 *{$namaKegiatan}*\n\n" .
            "📝 *Deskripsi:*\n{$deskripsi}\n\n" .
            "📅 *Tanggal:* {$tanggal}\n" .
            "📍 *Tempat:* {$tempat}\n\n" .
            "━━━━━━━━━━━━━━━━━━\n" .
            "💻 Lihat detail lengkap di dashboard\n" .
            "📞 Hubungi admin untuk informasi lebih lanjut";

        $options = [
            'title' => "Kegiatan Baru: {$namaKegiatan}",
            'type' => 'kegiatan'
        ];

        // Add image if provided
        if ($imagePath && file_exists($imagePath)) {
            $options['image_path'] = $imagePath;
        } elseif ($imageUrl) {
            $options['image_url'] = $imageUrl;
        }

        return $this->sendToAllUsers($message, $options);
    }

    /**
     * Send pengaduan notification to admin
     */
    public function sendPengaduanNotificationToAdmin(string $kodePengaduan, string $judulPengaduan, string $namaWarga, string $status, string $type = 'new'): array
    {
        if ($type === 'cancelled') {
            $message = "❌ *PENGADUAN DIBATALKAN*\n\n" .
                "📋 *Kode:* {$kodePengaduan}\n" .
                "🏷️ *Judul:* {$judulPengaduan}\n" .
                "👤 *Dibatalkan oleh:* {$namaWarga}\n" .
                "📅 *Tanggal:* " . now()->format('d/m/Y H:i') . "\n\n" .
                "━━━━━━━━━━━━━━━━━━\n" .
                "🔔 Pengaduan telah dibatalkan oleh warga\n" .
                "⚡ Status: Dibatalkan";
        } else {
            // Original logic for new pengaduan
            $prioritasEmoji = match (strtolower($status)) {
                'rendah' => '🟢',
                'sedang' => '🟡',
                'tinggi' => '🟠',
                'darurat' => '🔴',
                default => '⚪'
            };

            $message = "🆘 *PENGADUAN WARGA BARU*\n\n" .
                "📋 *Kode:* {$kodePengaduan}\n" .
                "🏷️ *Judul:* {$judulPengaduan}\n" .
                "👤 *Pengadu:* {$namaWarga}\n" .
                "📊 *Prioritas:* {$prioritasEmoji} {$status}\n" .
                "📅 *Tanggal:* " . now()->format('d/m/Y H:i') . "\n\n" .
                "━━━━━━━━━━━━━━━━━━\n" .
                "💻 Segera tindaklanjuti di dashboard admin\n" .
                "⚡ Status: Menunggu Diproses";
        }

        // Send to admin users (both with and without telegram)
        $adminUsers = User::where('role', 'admin')
            ->where('is_active', true)
            ->get();

        $options = [
            'title' => $type === 'cancelled' ? 'Pengaduan Dibatalkan' : 'Pengaduan Baru',
            'type' => 'pengaduan'
        ];

        return $this->sendToUsers($adminUsers, $message, $options);
    }

    /**
     * Send notification to specific user (alias for sendToUser)
     */
    public function sendNotificationToUser($user, string $message, array $options = []): bool
    {
        return $this->sendToUser($user, $message, $options);
    }

    /**
     * Send notification with image to specific user
     */
    public function sendNotificationWithImageToUser(User $user, string $message, string $title, string $type, ?string $imagePath = null, ?string $imageUrl = null): bool
    {
        $options = [
            'title' => $title,
            'type' => $type
        ];

        if ($imagePath && file_exists($imagePath)) {
            $options['image_path'] = $imagePath;
        } elseif ($imageUrl) {
            $options['image_url'] = $imageUrl;
        }

        return $this->sendToUser($user, $message, $options);
    }

    /**
     * Send notification with image to all users
     */
    public function sendNotificationWithImageToAll(string $message, string $title, string $type, ?string $imagePath = null, ?string $imageUrl = null): array
    {
        $options = [
            'title' => $title,
            'type' => $type
        ];

        if ($imagePath && file_exists($imagePath)) {
            $options['image_path'] = $imagePath;
        } elseif ($imageUrl) {
            $options['image_url'] = $imageUrl;
        }

        return $this->sendToAllUsers($message, $options);
    }

    /**
     * Send status update notification to warga
     */
    public function sendStatusUpdateToWarga(string $chatId, string $kodePengaduan, string $judulPengaduan, string $status, ?string $catatan): bool
    {
        $statusLabels = [
            'diajukan' => '📝 Diajukan',
            'diproses' => '⏳ Sedang Diproses',
            'dalam_tindak_lanjut' => '🔄 Dalam Tindak Lanjut',
            'selesai' => '✅ Selesai',
            'ditolak' => '❌ Ditolak'
        ];

        $statusLabel = $statusLabels[$status] ?? ucfirst($status);

        $message = "🔔 *Update Status Pengaduan*\n\n";
        $message .= "📋 *Kode:* `{$kodePengaduan}`\n";
        $message .= "📝 *Judul:* {$judulPengaduan}\n";
        $message .= "📊 *Status:* {$statusLabel}\n";

        if ($catatan) {
            $message .= "💬 *Catatan Admin:*\n{$catatan}\n";
        }

        $message .= "\n📱 Cek detail lengkap di aplikasi sistem perumahan.";

        $result = $this->telegramService->sendMessage($chatId, $message, [
            'parse_mode' => 'Markdown'
        ]);

        // Log the notification
        TelegramLog::create([
            'chat_id' => $chatId,
            'message_type' => 'status_update',
            'message_content' => $message,
            'status' => $result['success'] ? 'sent' : 'failed',
            'metadata' => [
                'kode_pengaduan' => $kodePengaduan,
                'status' => $status
            ]
        ]);

        return $result['success'];
    }

    /**
     * Send overdue payment notification
     */
    public function sendOverduePaymentNotification(User $user, $payment): bool
    {
        $overdueDays = now()->diffInDays($payment->created_at);

        $message = "⚠️ *TUNGGAKAN PEMBAYARAN IURAN*\n\n" .
            "Hai *{$user->name}*,\n\n" .
            "Pembayaran iuran Anda sudah melewati jatuh tempo:\n\n" .
            "🏷️ Jenis: *{$payment->jenisIuran->nama_iuran}*\n" .
            "💵 Jumlah: *Rp " . number_format($payment->nominal, 0, ',', '.') . "*\n" .
            "📅 Periode: *" . \Carbon\Carbon::create($payment->tahun, $payment->bulan)->format('F Y') . "*\n" .
            "⏰ Terlambat: *{$overdueDays} hari*\n\n" .
            "🚨 Mohon segera lakukan pembayaran untuk menghindari denda keterlambatan.\n\n" .
            "💻 Akses dashboard untuk detail pembayaran\n" .
            "📞 Hubungi admin untuk konsultasi pembayaran";

        return $this->sendToUser($user, $message);
    }

    /**
     * Get notification statistics
     */
    public function getNotificationStats(): array
    {
        $total = User::where('is_active', true)->count();
        $connected = User::whereNotNull('telegram_chat_id')
            ->where('telegram_chat_id', '!=', '')
            ->where('is_active', true)
            ->count();

        $today = now()->startOfDay();

        // Telegram-specific stats
        $telegramSentToday = TelegramLog::where('created_at', '>=', $today)
            ->where('message_type', 'notification')
            ->where('status', 'sent')
            ->count();

        $telegramFailedToday = TelegramLog::where('created_at', '>=', $today)
            ->where('message_type', 'notification')
            ->where('status', 'failed')
            ->count();

        // System notification stats (from notifications table)
        $systemNotificationsToday = DB::table('notifications')
            ->where('created_at', '>=', $today)
            ->whereJsonContains('data->extraData->channels', 'system')
            ->count();

        return [
            'total_users' => $total,
            'connected_users' => $connected,
            'connection_rate' => $total > 0 ? round(($connected / $total) * 100, 2) : 0,
            'telegram_sent_today' => $telegramSentToday,
            'telegram_failed_today' => $telegramFailedToday,
            'telegram_success_rate_today' => ($telegramSentToday + $telegramFailedToday) > 0 ?
                round(($telegramSentToday / ($telegramSentToday + $telegramFailedToday)) * 100, 2) : 0,
            'system_notifications_today' => $systemNotificationsToday,
            'total_notifications_today' => $systemNotificationsToday
        ];
    }
}
