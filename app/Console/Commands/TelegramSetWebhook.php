<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramSetWebhook extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'telegram:set-webhook {--remove : Remove webhook instead of setting it}';

    /**
     * The console command description.
     */
    protected $description = 'Set or remove Telegram bot webhook';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $botToken = config('services.telegram.bot_token');
        $webhookUrl = config('services.telegram.webhook_url');

        if (!$botToken) {
            $this->error('Telegram bot token not configured!');
            $this->info('Please set TELEGRAM_BOT_TOKEN in your .env file');
            return 1;
        }

        $baseUrl = "https://api.telegram.org/bot{$botToken}";

        try {
            if ($this->option('remove')) {
                return $this->removeWebhook($baseUrl);
            }

            if (!$webhookUrl) {
                $this->error('Webhook URL not configured!');
                $this->info('Please set TELEGRAM_WEBHOOK_URL in your .env file');
                $this->info('Example: TELEGRAM_WEBHOOK_URL=https://yourdomain.com/telegram/webhook');
                return 1;
            }

            return $this->setWebhook($baseUrl, $webhookUrl);
        } catch (\Exception $e) {
            $this->error('Error: ' . $e->getMessage());
            Log::error('Telegram webhook command failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return 1;
        }
    }

    /**
     * Set webhook
     */
    private function setWebhook(string $baseUrl, string $webhookUrl): int
    {
        $this->info('Setting webhook...');

        $payload = [
            'url' => $webhookUrl,
            'allowed_updates' => ['message', 'callback_query']
        ];

        // Add secret token if configured
        $secretToken = config('services.telegram.webhook_secret');
        if ($secretToken) {
            $payload['secret_token'] = $secretToken;
            $this->info('Using secret token for webhook security');
        }

        $response = Http::timeout(30)->post("{$baseUrl}/setWebhook", $payload);

        if ($response->successful()) {
            $data = $response->json();

            if ($data['ok']) {
                $this->info("✅ Webhook set successfully!");
                $this->info("URL: {$webhookUrl}");
            } else {
                $this->error("❌ Failed to set webhook: " . ($data['description'] ?? 'Unknown error'));
                return 1;
            }
        } else {
            $this->error("❌ HTTP request failed: " . $response->status());
            return 1;
        }

        // Get webhook info to verify
        $this->info("\nVerifying webhook...");
        $this->getWebhookInfo($baseUrl);

        return 0;
    }

    /**
     * Remove webhook
     */
    private function removeWebhook(string $baseUrl): int
    {
        $this->info('Removing webhook...');

        $response = Http::timeout(30)->post("{$baseUrl}/deleteWebhook");

        if ($response->successful()) {
            $data = $response->json();

            if ($data['ok']) {
                $this->info("✅ Webhook removed successfully!");
            } else {
                $this->error("❌ Failed to remove webhook: " . ($data['description'] ?? 'Unknown error'));
                return 1;
            }
        } else {
            $this->error("❌ HTTP request failed: " . $response->status());
            return 1;
        }

        return 0;
    }

    /**
     * Get webhook info
     */
    private function getWebhookInfo(string $baseUrl): void
    {
        $response = Http::timeout(30)->post("{$baseUrl}/getWebhookInfo");

        if ($response->successful()) {
            $data = $response->json();

            if ($data['ok']) {
                $info = $data['result'];

                $this->info("\n📋 Webhook Info:");
                $this->info("URL: " . ($info['url'] ?: 'Not set'));
                $this->info("Has custom certificate: " . ($info['has_custom_certificate'] ? 'Yes' : 'No'));
                $this->info("Pending update count: " . $info['pending_update_count']);

                if (!empty($info['last_error_date'])) {
                    $this->warn("Last error: " . $info['last_error_message'] . " (at " . date('Y-m-d H:i:s', $info['last_error_date']) . ")");
                }

                if (!empty($info['max_connections'])) {
                    $this->info("Max connections: " . $info['max_connections']);
                }
            }
        }
    }
}
