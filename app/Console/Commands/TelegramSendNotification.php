<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use App\Services\TelegramNotificationService;

class TelegramSendNotification extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'telegram:send-notification
                            {type : Type of notification (welcome|pengumuman|iuran|pengaduan|maintenance|emergency|test)}
                            {--user= : User ID to send to (for specific notifications)}
                            {--message= : Custom message (for test notifications)}
                            {--all : Send to all connected users}';

    /**
     * The console command description.
     */
    protected $description = 'Send telegram notifications to users';

    public function __construct(
        private TelegramNotificationService $notificationService
    ) {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $type = $this->argument('type');
        $userId = $this->option('user');
        $sendToAll = $this->option('all');
        $customMessage = $this->option('message');

        try {
            switch ($type) {
                case 'welcome':
                    return $this->sendWelcomeNotification($userId);

                case 'pengumuman':
                    return $this->sendPengumumanNotification();

                case 'iuran':
                    return $this->sendIuranNotification($userId);

                case 'pengaduan':
                    return $this->sendPengaduanNotification($userId);

                case 'maintenance':
                    return $this->sendMaintenanceNotification();

                case 'emergency':
                    return $this->sendEmergencyNotification();

                case 'test':
                    return $this->sendTestNotification($userId, $sendToAll, $customMessage);

                default:
                    $this->error('Invalid notification type. Available types: welcome, pengumuman, iuran, pengaduan, maintenance, emergency, test');
                    return 1;
            }
        } catch (\Exception $e) {
            $this->error('Error sending notification: ' . $e->getMessage());
            return 1;
        }
    }

    /**
     * Send welcome notification
     */
    private function sendWelcomeNotification(?string $userId): int
    {
        if (!$userId) {
            $this->error('User ID is required for welcome notification');
            return 1;
        }

        $user = User::find($userId);
        if (!$user) {
            $this->error('User not found');
            return 1;
        }

        $this->info("Sending welcome notification to {$user->name}...");

        $success = $this->notificationService->sendWelcomeMessage($user);

        if ($success) {
            $this->info('✅ Welcome notification sent successfully!');
            return 0;
        } else {
            $this->error('❌ Failed to send welcome notification');
            return 1;
        }
    }

    /**
     * Send pengumuman notification
     */
    private function sendPengumumanNotification(): int
    {
        $judul = $this->ask('Enter announcement title:');
        $konten = $this->ask('Enter announcement content:');
        $kategori = $this->ask('Enter category (optional):');

        $this->info('Sending pengumuman notification to all connected users...');

        $results = $this->notificationService->sendPengumumanNotification($judul, $konten, $kategori);

        $this->info("✅ Sent: {$results['sent']}");
        $this->info("❌ Failed: {$results['failed']}");
        $this->info("⏭️ Skipped: {$results['skipped']}");

        return 0;
    }

    /**
     * Send iuran notification
     */
    private function sendIuranNotification(?string $userId): int
    {
        if (!$userId) {
            $this->error('User ID is required for iuran notification');
            return 1;
        }

        $user = User::find($userId);
        if (!$user) {
            $this->error('User not found');
            return 1;
        }

        $jenisIuran = $this->ask('Enter jenis iuran:');
        $jumlah = (int) $this->ask('Enter jumlah (number only):');
        $bulan = $this->ask('Enter bulan:');

        $this->info("Sending iuran notification to {$user->name}...");

        $success = $this->notificationService->sendIuranReminderNotification($user, $jenisIuran, $jumlah, $bulan);

        if ($success) {
            $this->info('✅ Iuran notification sent successfully!');
            return 0;
        } else {
            $this->error('❌ Failed to send iuran notification');
            return 1;
        }
    }

    /**
     * Send pengaduan notification
     */
    private function sendPengaduanNotification(?string $userId): int
    {
        if (!$userId) {
            $this->error('User ID is required for pengaduan notification');
            return 1;
        }

        $user = User::find($userId);
        if (!$user) {
            $this->error('User not found');
            return 1;
        }

        $judulPengaduan = $this->ask('Enter judul pengaduan:');
        $status = $this->choice('Select status:', ['pending', 'proses', 'selesai', 'ditolak']);

        $this->info("Sending pengaduan notification to {$user->name}...");

        $success = $this->notificationService->sendPengaduanUpdateNotification($user, $judulPengaduan, $status);

        if ($success) {
            $this->info('✅ Pengaduan notification sent successfully!');
            return 0;
        } else {
            $this->error('❌ Failed to send pengaduan notification');
            return 1;
        }
    }

    /**
     * Send maintenance notification
     */
    private function sendMaintenanceNotification(): int
    {
        $jadwal = $this->ask('Enter maintenance schedule:');
        $durasi = $this->ask('Enter maintenance duration:');

        $this->info('Sending maintenance notification to all connected users...');

        $results = $this->notificationService->sendMaintenanceNotification($jadwal, $durasi);

        $this->info("✅ Sent: {$results['sent']}");
        $this->info("❌ Failed: {$results['failed']}");
        $this->info("⏭️ Skipped: {$results['skipped']}");

        return 0;
    }

    /**
     * Send emergency notification
     */
    private function sendEmergencyNotification(): int
    {
        $pesan = $this->ask('Enter emergency message:');

        if (!$this->confirm('Are you sure you want to send an EMERGENCY notification to ALL users?')) {
            $this->info('Emergency notification cancelled.');
            return 0;
        }

        $this->info('Sending emergency notification to all connected users...');

        $results = $this->notificationService->sendEmergencyNotification($pesan);

        $this->info("✅ Sent: {$results['sent']}");
        $this->info("❌ Failed: {$results['failed']}");
        $this->info("⏭️ Skipped: {$results['skipped']}");

        return 0;
    }

    /**
     * Send test notification
     */
    private function sendTestNotification(?string $userId, bool $sendToAll, ?string $customMessage): int
    {
        $message = $customMessage ?: "🧪 *Test Notification*\n\nThis is a test message from the housing system bot.\n\n📅 " . now()->format('d/m/Y H:i:s');

        if ($sendToAll) {
            $this->info('Sending test notification to all connected users...');

            $results = $this->notificationService->sendToAllUsers($message);

            $this->info("✅ Sent: {$results['sent']}");
            $this->info("❌ Failed: {$results['failed']}");
            $this->info("⏭️ Skipped: {$results['skipped']}");

            return 0;
        }

        if (!$userId) {
            // Show notification stats
            $stats = $this->notificationService->getNotificationStats();

            $this->info('📊 Notification Statistics:');
            $this->info("Total Users: {$stats['total_users']}");
            $this->info("Connected Users: {$stats['connected_users']} ({$stats['connection_rate']}%)");
            $this->info("Sent Today: {$stats['sent_today']}");
            $this->info("Failed Today: {$stats['failed_today']}");
            $this->info("Success Rate Today: {$stats['success_rate_today']}%");

            return 0;
        }

        $user = User::find($userId);
        if (!$user) {
            $this->error('User not found');
            return 1;
        }

        $this->info("Sending test notification to {$user->name}...");

        $success = $this->notificationService->sendToUser($user, $message);

        if ($success) {
            $this->info('✅ Test notification sent successfully!');
            return 0;
        } else {
            $this->error('❌ Failed to send test notification');
            return 1;
        }
    }
}
