<?php

namespace App\Services;

use App\Models\User;
use App\Models\TelegramLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TelegramService
{
    private string $botToken;
    private string $baseUrl;

    public function __construct()
    {
        $this->botToken = config('services.telegram.bot_token');
        $this->baseUrl = "https://api.telegram.org/bot{$this->botToken}";
    }

    /**
     * Generate verification code for user
     */
    public function generateVerificationCode(string $chatId): array
    {
        try {
            $code = str_pad(random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
            $cacheKey = "telegram_verification_{$chatId}";

            // Store code in cache for 10 minutes
            Cache::put($cacheKey, $code, 600);

            $message = "🔐 Kode verifikasi Anda: *{$code}*\n\nKode ini berlaku selama 10 menit.";

            $response = $this->sendMessage($chatId, $message);

            if ($response['success']) {
                return [
                    'success' => true,
                    'message' => 'Kode verifikasi telah dikirim ke Telegram Anda.'
                ];
            }

            return [
                'success' => false,
                'message' => 'Gagal mengirim kode verifikasi. Pastikan Chat ID benar dan bot sudah distart.'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram verification code generation failed', [
                'chat_id' => $chatId,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Terjadi kesalahan sistem. Silakan coba lagi.'
            ];
        }
    }

    /**
     * Verify code and connect user to telegram
     */
    public function verifyAndConnect(User $user, string $code): array
    {
        try {
            $chatId = session('telegram_chat_id_temp');

            if (!$chatId) {
                return [
                    'success' => false,
                    'message' => 'Session expired. Silakan ulangi proses dari awal.'
                ];
            }

            $cacheKey = "telegram_verification_{$chatId}";
            $storedCode = Cache::get($cacheKey);

            if (!$storedCode || $storedCode !== $code) {
                return [
                    'success' => false,
                    'message' => 'Kode verifikasi tidak valid atau sudah expired.'
                ];
            }

            // Get chat info to retrieve username
            $chatInfo = $this->getChatInfo($chatId);
            $username = $chatInfo['username'] ?? null;

            // Update user with telegram info
            $user->update([
                'telegram_chat_id' => $chatId,
                'telegram_username' => $username
            ]);

            // Clear cache and session
            Cache::forget($cacheKey);
            session()->forget('telegram_chat_id_temp');
            session()->forget('telegram_connection_skipped');

            // Log successful connection
            TelegramLog::create([
                'user_id' => $user->id,
                'chat_id' => $chatId,
                'message_type' => 'connection',
                'message_content' => 'User connected to Telegram',
                'status' => 'sent'
            ]);

            return [
                'success' => true,
                'message' => 'Berhasil terhubung ke Telegram!'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram verification failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Terjadi kesalahan sistem. Silakan coba lagi.'
            ];
        }
    }

    /**
     * Send message to telegram chat
     */
    public function sendMessage(string $chatId, string $message, array $options = []): array
    {
        try {
            $payload = array_merge([
                'chat_id' => $chatId,
                'text' => $message,
                'parse_mode' => 'Markdown'
            ], $options);

            $response = Http::timeout(30)->post("{$this->baseUrl}/sendMessage", $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'data' => $data
                ];
            }

            return [
                'success' => false,
                'error' => $response->json()['description'] ?? 'Unknown error'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram send message failed', [
                'chat_id' => $chatId,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Send photo with caption to telegram chat
     */
    public function sendPhoto(string $chatId, string $photoPath, string $caption = '', array $options = []): array
    {
        try {
            // Check if photo file exists
            if (!file_exists($photoPath)) {
                return [
                    'success' => false,
                    'error' => 'Photo file not found'
                ];
            }

            // Use multipart form data for file upload
            $response = Http::timeout(60)
                ->attach('photo', file_get_contents($photoPath), basename($photoPath))
                ->post("{$this->baseUrl}/sendPhoto", array_merge([
                    'chat_id' => $chatId,
                    'caption' => $caption,
                    'parse_mode' => 'Markdown'
                ], $options));

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'data' => $data
                ];
            }

            return [
                'success' => false,
                'error' => $response->json()['description'] ?? 'Unknown error'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram send photo failed', [
                'chat_id' => $chatId,
                'photo_path' => $photoPath,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Send photo from URL to telegram chat
     */
    public function sendPhotoFromUrl(string $chatId, string $photoUrl, string $caption = '', array $options = []): array
    {
        try {
            $payload = array_merge([
                'chat_id' => $chatId,
                'photo' => $photoUrl,
                'caption' => $caption,
                'parse_mode' => 'Markdown'
            ], $options);

            $response = Http::timeout(60)->post("{$this->baseUrl}/sendPhoto", $payload);

            if ($response->successful()) {
                $data = $response->json();
                return [
                    'success' => true,
                    'data' => $data
                ];
            }

            return [
                'success' => false,
                'error' => $response->json()['description'] ?? 'Unknown error'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram send photo from URL failed', [
                'chat_id' => $chatId,
                'photo_url' => $photoUrl,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Get chat information
     */
    public function getChatInfo(string $chatId): array
    {
        try {
            $response = Http::timeout(30)->post("{$this->baseUrl}/getChat", [
                'chat_id' => $chatId
            ]);

            if ($response->successful()) {
                $data = $response->json();
                return $data['result'] ?? [];
            }

            return [];
        } catch (\Exception $e) {
            Log::error('Get chat info failed', [
                'chat_id' => $chatId,
                'error' => $e->getMessage()
            ]);

            return [];
        }
    }

    /**
     * Disconnect user from telegram
     */
    public function disconnect(User $user): array
    {
        try {
            $user->update([
                'telegram_chat_id' => null,
                'telegram_username' => null
            ]);

            // Log disconnection
            TelegramLog::create([
                'user_id' => $user->id,
                'chat_id' => null,
                'message_type' => 'connection',
                'message_content' => 'User disconnected from Telegram',
                'status' => 'sent'
            ]);

            return [
                'success' => true,
                'message' => 'Berhasil memutus koneksi Telegram.'
            ];
        } catch (\Exception $e) {
            Log::error('Telegram disconnection failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Gagal memutus koneksi. Silakan coba lagi.'
            ];
        }
    }

    /**
     * Check if user is connected to telegram
     */
    public function isConnected(User $user): bool
    {
        return !empty($user->telegram_chat_id);
    }

    /**
     * Get bot username
     */
    public function getBotUsername(): ?string
    {
        try {
            $response = Http::timeout(30)->get("{$this->baseUrl}/getMe");

            if ($response->successful()) {
                $data = $response->json();
                return $data['result']['username'] ?? null;
            }

            return null;
        } catch (\Exception $e) {
            Log::error('Get bot username failed', ['error' => $e->getMessage()]);
            return null;
        }
    }

    /**
     * Generate one-click connection token for user
     */
    public function generateConnectionToken(User $user): array
    {
        try {
            $token = bin2hex(random_bytes(16));

            $user->update(['telegram_token' => $token]);

            return [
                'success' => true,
                'token' => $token
            ];
        } catch (\Exception $e) {
            Log::error('Generate connection token failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Gagal membuat token koneksi.'
            ];
        }
    }

    /**
     * Process token-based connection from webhook
     */
    public function processTokenConnection(string $chatId, string $token, ?string $username): array
    {
        try {
            // Find user by token
            $user = User::where('telegram_token', $token)->first();

            if (!$user) {
                return [
                    'success' => false,
                    'message' => 'Token tidak valid atau sudah expired.'
                ];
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

            return [
                'success' => true,
                'user' => $user,
                'message' => 'Akun berhasil terhubung!'
            ];
        } catch (\Exception $e) {
            Log::error('Process token connection failed', [
                'chat_id' => $chatId,
                'token' => $token,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Terjadi kesalahan sistem.'
            ];
        }
    }

    /**
     * Set webhook URL
     */
    public function setWebhook(string $webhookUrl): array
    {
        try {
            $response = Http::timeout(30)->post("{$this->baseUrl}/setWebhook", [
                'url' => $webhookUrl,
                'allowed_updates' => ['message', 'callback_query']
            ]);

            if ($response->successful()) {
                $data = $response->json();

                if ($data['ok']) {
                    return [
                        'success' => true,
                        'message' => 'Webhook berhasil diatur.'
                    ];
                }

                return [
                    'success' => false,
                    'message' => $data['description'] ?? 'Gagal mengatur webhook.'
                ];
            }

            return [
                'success' => false,
                'message' => 'Koneksi ke Telegram API gagal.'
            ];
        } catch (\Exception $e) {
            Log::error('Set webhook failed', [
                'webhook_url' => $webhookUrl,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'message' => 'Terjadi kesalahan sistem.'
            ];
        }
    }

    /**
     * Get webhook info
     */
    public function getWebhookInfo(): array
    {
        try {
            $response = Http::timeout(30)->post("{$this->baseUrl}/getWebhookInfo");

            if ($response->successful()) {
                $data = $response->json();

                if ($data['ok']) {
                    return [
                        'success' => true,
                        'data' => $data['result']
                    ];
                }
            }

            return [
                'success' => false,
                'message' => 'Gagal mengambil informasi webhook.'
            ];
        } catch (\Exception $e) {
            Log::error('Get webhook info failed', ['error' => $e->getMessage()]);

            return [
                'success' => false,
                'message' => 'Terjadi kesalahan sistem.'
            ];
        }
    }
}
