<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\TelegramLog;
use App\Services\TelegramService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class TelegramWebhookController extends Controller
{
    public function __construct(
        private TelegramService $telegramService
    ) {}

    /**
     * Handle incoming webhook from Telegram
     */
    public function handle(Request $request): JsonResponse
    {
        try {
            $update = $request->all();

            Log::info('Telegram webhook received', ['update' => $update]);

            // Handle different types of updates
            if (isset($update['message'])) {
                $this->handleMessage($update['message']);
            }

            return response()->json(['ok' => true]);
        } catch (\Exception $e) {
            Log::error('Telegram webhook error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json(['ok' => false], 500);
        }
    }

    /**
     * Handle incoming message
     */
    private function handleMessage(array $message): void
    {
        $chatId = $message['chat']['id'] ?? null;
        $text = $message['text'] ?? '';
        $username = $message['from']['username'] ?? null;
        $firstName = $message['from']['first_name'] ?? 'User';

        if (!$chatId) {
            return;
        }

        // Log the message
        TelegramLog::create([
            'user_id' => null,
            'chat_id' => $chatId,
            'message_type' => 'text',
            'message_content' => $text,
            'status' => 'sent'
        ]);

        // Handle /start command
        if (str_starts_with($text, '/start')) {
            $this->handleStartCommand($chatId, $text, $username, $firstName);
            return;
        }

        // Handle other commands or messages
        $this->handleOtherMessage($chatId, $text, $username, $firstName);
    }

    /**
     * Handle /start command
     */
    private function handleStartCommand(string $chatId, string $text, ?string $username, string $firstName): void
    {
        // Extract token from /start command if present
        $parts = explode(' ', $text, 2);
        $token = $parts[1] ?? null;

        if ($token) {
            // Handle 1-click connection with token
            $this->handleTokenConnection($chatId, $token, $username, $firstName);
        } else {
            // Handle regular start command
            $this->handleRegularStart($chatId, $username, $firstName);
        }
    }

    /**
     * Handle token-based connection (1-click)
     */
    private function handleTokenConnection(string $chatId, string $token, ?string $username, string $firstName): void
    {
        try {
            // Find user by token
            $user = User::where('telegram_token', $token)->first();

            if (!$user) {
                $message = "❌ *Token tidak valid atau sudah expired*\n\n" .
                    "Silakan buka halaman koneksi Telegram di website dan coba lagi.";

                $this->telegramService->sendMessage($chatId, $message);
                return;
            }

            // Update user with telegram info
            $user->update([
                'telegram_chat_id' => $chatId,
                'telegram_username' => $username,
                'telegram_token' => null // Clear token after use
            ]);

            // Log successful connection
            TelegramLog::create([
                'user_id' => $user->id,
                'chat_id' => $chatId,
                'message_type' => 'connection',
                'message_content' => 'User connected via 1-click method',
                'status' => 'sent'
            ]);

            // Send success message
            $appName = config('app.name', 'Sistem Perumahan');
            $message = "✅ *Selamat! Berhasil Terhubung*\n\n" .
                "Akun Telegram Anda berhasil terhubung dengan *{$appName}*:\n\n" .
                "👤 *Nama:* {$user->name}\n" .
                "📧 *Email:* {$user->email}\n" .
                "👥 *Role:* " . ucfirst($user->role) . "\n\n" .
                "🔔 Anda akan menerima notifikasi penting dari {$appName} di chat ini.\n\n" .
                "📋 Gunakan /help untuk melihat perintah yang tersedia.\n" .
                "🎉 Selamat datang di komunitas digital {$appName}!";

            $this->telegramService->sendMessage($chatId, $message);
        } catch (\Exception $e) {
            Log::error('Token connection failed', [
                'chat_id' => $chatId,
                'token' => $token,
                'error' => $e->getMessage()
            ]);

            $message = "❌ *Terjadi kesalahan*\n\n" .
                "Gagal menghubungkan akun. Silakan coba lagi atau gunakan cara manual.";

            $this->telegramService->sendMessage($chatId, $message);
        }
    }

    /**
     * Handle regular start command (without token)
     */
    private function handleRegularStart(string $chatId, ?string $username, string $firstName): void
    {
        $appName = config('app.name', 'Sistem Perumahan');
        $appUrl = config('app.url', 'https://perumahan.laravel.cloud');
        $botName = config('services.telegram.bot_name', 'ResidentBot');

        $message = "👋 *Selamat datang di {$botName}!*\n\n" .
            "Halo *{$firstName}*! 😊\n\n" .
            "Bot ini terhubung dengan *{$appName}* untuk memberikan notifikasi dan informasi penting kepada warga.\n\n" .
            "🔗 *Untuk menghubungkan akun:*\n\n" .
            "🆔 *Chat ID Anda:* `{$chatId}`\n" .
            "📋 1. Salin Chat ID di atas\n" .
            "🌐 2. Buka {$appUrl}\n" .
            "📝 3. Masukkan Chat ID di halaman koneksi Telegram\n" .
            "✅ 4. Ikuti instruksi selanjutnya\n\n" .
            "💡 *Tips:* Gunakan link koneksi langsung dari dashboard untuk cara yang lebih mudah!\n\n" .
            "📋 Ketik /help untuk melihat perintah yang tersedia.\n" .
            "📞 Hubungi admin jika mengalami kesulitan.";

        $this->telegramService->sendMessage($chatId, $message);
    }

    /**
     * Handle other messages and commands
     */
    private function handleOtherMessage(string $chatId, string $text, ?string $username, string $firstName): void
    {
        // Check if user is connected
        $user = User::where('telegram_chat_id', $chatId)->first();

        if (!$user) {
            $message = "❌ *Akun belum terhubung*\n\n" .
                "Silakan hubungkan akun Telegram Anda terlebih dahulu.\n" .
                "Ketik /start untuk memulai proses koneksi.";

            $this->telegramService->sendMessage($chatId, $message);
            return;
        }

        // Handle commands for connected users
        switch (strtolower(trim($text))) {
            case '/help':
                $this->sendHelpMessage($chatId, $user);
                break;

            case '/profile':
                $this->sendProfileInfo($chatId, $user);
                break;

            case '/status':
                $this->sendStatusInfo($chatId, $user);
                break;

            default:
                $this->sendUnknownCommandMessage($chatId, $user);
                break;
        }
    }

    /**
     * Send help message
     */
    private function sendHelpMessage(string $chatId, User $user): void
    {
        $appName = config('app.name', 'Sistem Perumahan');
        $adminContact = config('app.admin_contact', 'admin');

        $message = "📋 *Bantuan - {$appName}*\n\n" .
            "🤖 Hai *{$user->name}*! Selamat datang di bot {$appName}.\n\n" .
            "🔸 *Perintah yang tersedia:*\n" .
            "• `/help` - Tampilkan pesan bantuan ini\n" .
            "• `/profile` - Lihat informasi profil lengkap\n" .
            "• `/status` - Cek status koneksi dan sistem\n" .
            "• `/start` - Mulai ulang bot atau koneksi\n\n" .
            "� *Notifikasi yang akan Anda terima:*\n" .
            "• 📢 Pengumuman penting warga\n" .
            "• 💰 Reminder pembayaran iuran\n" .
            "• 📝 Update status pengaduan\n" .
            "• 🎉 Informasi kegiatan perumahan\n" .
            "• 🚨 Pemberitahuan darurat\n\n" .
            "💡 *Tips:*\n" .
            "• Pastikan notifikasi Telegram aktif\n" .
            "• Jangan blokir bot ini\n" .
            "• Simpan chat ini untuk akses mudah\n\n" .
            "❓ *Butuh bantuan?* Hubungi {$adminContact}";

        $this->telegramService->sendMessage($chatId, $message);
    }

    /**
     * Send profile information
     */
    private function sendProfileInfo(string $chatId, User $user): void
    {
        try {
            Log::info('Sending profile info', ['chat_id' => $chatId, 'user_id' => $user->id]);

            $appName = config('app.name', 'Sistem Perumahan');

            // Load user dengan relasi warga
            $user->load('warga');

            $message = "👤 *Informasi Profil - {$appName}*\n\n";

            // Basic user info
            $message .= "📛 *Nama:* {$user->name}\n";
            $message .= "📧 *Email:* {$user->email}\n";

            if ($user->username) {
                $message .= "� *Username:* {$user->username}\n";
            }

            $message .= "�👥 *Role:* " . ucfirst($user->role) . "\n";

            // Phone info
            if ($user->phone) {
                $message .= "📱 *Telepon:* {$user->phone}\n";
            }

            // Last login info
            if ($user->last_login_at) {
                $message .= "🕐 *Login Terakhir:* " . $user->last_login_at->format('d/m/Y H:i') . "\n";
            }

            // Warga specific info
            if ($user->warga) {
                $message .= "\n🏠 *Data Warga:*\n";
                $message .= "🆔 *NIK:* {$user->warga->nik}\n";
                $message .= "📋 *No. KK:* {$user->warga->no_kk}\n";
                $message .= "🚻 *Jenis Kelamin:* {$user->warga->jenis_kelamin}\n";
                $message .= "📍 *Status:* {$user->warga->status_warga}\n";

                if ($user->warga->alamat) {
                    $message .= "🏡 *Alamat:* {$user->warga->alamat}\n";
                }

                if ($user->warga->rt && $user->warga->rw) {
                    $message .= "🏘️ *RT/RW:* {$user->warga->rt}/{$user->warga->rw}\n";
                }
            }

            // Telegram info
            $message .= "\n📱 *Telegram:*\n";
            $message .= "🆔 *Chat ID:* `{$chatId}`\n";

            if ($user->telegram_username) {
                $message .= "👤 *Username:* @{$user->telegram_username}\n";
            }

            $message .= "📅 *Terdaftar:* " . $user->created_at->format('d/m/Y H:i') . "\n";
            $message .= "🔄 *Update terakhir:* " . $user->updated_at->format('d/m/Y H:i') . "\n";

            $message .= "\n✅ *Status:* Terhubung dengan {$appName}";

            Log::info('Profile message prepared', ['message_length' => strlen($message)]);

            $result = $this->telegramService->sendMessage($chatId, $message);

            Log::info('Profile message send result', ['result' => $result]);

            if (!$result['success']) {
                Log::error('Failed to send profile info via Telegram', [
                    'chat_id' => $chatId,
                    'user_id' => $user->id,
                    'error' => $result['error'] ?? 'Unknown error'
                ]);
            }
        } catch (\Exception $e) {
            Log::error('Error in sendProfileInfo', [
                'chat_id' => $chatId,
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            // Send error message to user
            $this->telegramService->sendMessage($chatId, "❌ Terjadi kesalahan saat mengambil informasi profil. Silakan coba lagi.");
        }
    }

    /**
     * Send status information
     */
    private function sendStatusInfo(string $chatId, User $user): void
    {
        $appName = config('app.name', 'Sistem Perumahan');
        $botName = config('services.telegram.bot_name', 'ResidentBot');

        $message = "📊 *Status Koneksi - {$appName}*\n\n" .
            "✅ *Telegram:* Terhubung\n" .
            "🤖 *Bot:* {$botName}\n" .
            "🆔 *Chat ID:* `{$chatId}`\n" .
            "👤 *User:* {$user->name}\n" .
            "👥 *Role:* " . ucfirst($user->role) . "\n" .
            "📅 *Terkoneksi sejak:* " . $user->updated_at->format('d/m/Y H:i') . "\n\n" .
            "🔔 *Status Notifikasi:* Aktif\n" .
            "📡 *Server:* Online\n" .
            "⚡ *Koneksi:* Stabil";

        $this->telegramService->sendMessage($chatId, $message);
    }

    /**
     * Send unknown command message
     */
    private function sendUnknownCommandMessage(string $chatId, User $user): void
    {
        $message = "❓ *Perintah tidak dikenali*\n\n" .
            "Ketik /help untuk melihat daftar perintah yang tersedia.";

        $this->telegramService->sendMessage($chatId, $message);
    }
}
