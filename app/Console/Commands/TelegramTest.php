<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\TelegramService;
use Illuminate\Support\Facades\Http;

class TelegramTest extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'telegram:test {--chat-id= : Test chat ID to send message}';

    /**
     * The console command description.
     */
    protected $description = 'Test Telegram bot functionality';

    public function __construct(
        private TelegramService $telegramService
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $botToken = config('services.telegram.bot_token');

        if (!$botToken) {
            $this->error('Telegram bot token not configured!');
            return 1;
        }

        $this->info('🤖 Testing Telegram bot...');

        // Test bot connection
        if (!$this->testBotConnection()) {
            return 1;
        }

        // Test webhook info
        $this->testWebhookInfo();

        // Test send message if chat ID provided
        $chatId = $this->option('chat-id');
        if ($chatId) {
            $this->testSendMessage($chatId);
        }

        $this->info("\n✅ Bot test completed!");
        return 0;
    }

    /**
     * Test bot connection
     */
    private function testBotConnection(): bool
    {
        $this->info("\n📡 Testing bot connection...");

        try {
            $botToken = config('services.telegram.bot_token');
            $response = Http::timeout(10)->get("https://api.telegram.org/bot{$botToken}/getMe");

            if ($response->successful()) {
                $data = $response->json();

                if ($data['ok']) {
                    $bot = $data['result'];
                    $this->info("✅ Bot connected successfully!");
                    $this->info("🤖 Bot name: " . $bot['first_name']);
                    $this->info("📛 Username: @" . $bot['username']);
                    $this->info("🆔 Bot ID: " . $bot['id']);
                    return true;
                }
            }

            $this->error("❌ Bot connection failed");
            return false;
        } catch (\Exception $e) {
            $this->error("❌ Error connecting to bot: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Test webhook info
     */
    private function testWebhookInfo(): void
    {
        $this->info("\n🔗 Checking webhook info...");

        try {
            $botToken = config('services.telegram.bot_token');
            $response = Http::timeout(10)->post("https://api.telegram.org/bot{$botToken}/getWebhookInfo");

            if ($response->successful()) {
                $data = $response->json();

                if ($data['ok']) {
                    $info = $data['result'];

                    if (empty($info['url'])) {
                        $this->warn("⚠️  No webhook set");
                        $this->info("💡 Run 'php artisan telegram:set-webhook' to set webhook");
                    } else {
                        $this->info("✅ Webhook URL: " . $info['url']);
                        $this->info("📊 Pending updates: " . $info['pending_update_count']);

                        if (!empty($info['last_error_date'])) {
                            $this->warn("⚠️  Last error: " . $info['last_error_message']);
                        }
                    }
                }
            }
        } catch (\Exception $e) {
            $this->error("❌ Error checking webhook: " . $e->getMessage());
        }
    }

    /**
     * Test send message
     */
    private function testSendMessage(string $chatId): void
    {
        $this->info("\n💬 Testing send message to chat ID: {$chatId}");

        try {
            $message = "🧪 *Test Message*\n\n" .
                "Bot sistem perumahan berjalan dengan baik!\n\n" .
                "📅 Waktu: " . now()->format('d/m/Y H:i:s') . "\n" .
                "🤖 Status: Online";

            $result = $this->telegramService->sendMessage($chatId, $message);

            if ($result['success']) {
                $this->info("✅ Test message sent successfully!");
            } else {
                $this->error("❌ Failed to send test message: " . ($result['error'] ?? 'Unknown error'));
            }
        } catch (\Exception $e) {
            $this->error("❌ Error sending test message: " . $e->getMessage());
        }
    }
}
