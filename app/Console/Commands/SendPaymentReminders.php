<?php

namespace App\Console\Commands;

use App\Services\BillingAutomationService;
use Illuminate\Console\Command;

class SendPaymentReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billing:send-reminders {--days=3} {--overdue}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Kirim reminder pembayaran iuran (upcoming atau overdue)';

    /**
     * Execute the console command.
     */
    public function handle(BillingAutomationService $billingService): int
    {
        $isOverdue = $this->option('overdue');
        $days = $this->option('days');

        if ($isOverdue) {
            $this->info("🔔 Sending overdue payment reminders...");

            try {
                $results = $billingService->sendOverdueReminders();

                $this->newLine();
                $this->info("✅ Overdue reminders sent!");
                $this->newLine();

                $this->displayReminderResults($results);

                return Command::SUCCESS;
            } catch (\Exception $e) {
                $this->error("❌ Error sending overdue reminders: " . $e->getMessage());
                return Command::FAILURE;
            }
        } else {
            $this->info("🔔 Sending payment reminders ({$days} days before due date)...");

            try {
                $results = $billingService->sendPaymentReminders($days);

                $this->newLine();
                $this->info("✅ Payment reminders sent!");
                $this->newLine();

                $this->displayReminderResults($results);

                return Command::SUCCESS;
            } catch (\Exception $e) {
                $this->error("❌ Error sending payment reminders: " . $e->getMessage());
                return Command::FAILURE;
            }
        }
    }

    /**
     * Display reminder results in table format
     */
    private function displayReminderResults(array $results): void
    {
        if (!empty($results['notifications'])) {
            $this->table(
                ['User ID', 'Jenis Iuran', 'Nominal', 'Status', 'Overdue Days'],
                collect($results['notifications'])->map(function ($notification) {
                    return [
                        $notification['user_id'],
                        $notification['jenis_iuran'],
                        'Rp ' . number_format($notification['nominal'], 0, ',', '.'),
                        $notification['status'] === 'sent' ? '✅ Sent' : '❌ Failed',
                        $notification['overdue_days'] ?? '-'
                    ];
                })
            );
        }

        if (!empty($results['errors'])) {
            $this->newLine();
            $this->error('❌ Errors encountered:');
            foreach ($results['errors'] as $error) {
                if (is_array($error)) {
                    $this->line("   • User {$error['user_id']}: {$error['error']}");
                } else {
                    $this->line("   • {$error}");
                }
            }
        }

        $this->newLine();
        $this->info("📊 Summary:");
        $this->line("   • Total sent: {$results['total_sent']} notifications");
        $this->line("   • Total errors: " . count($results['errors']) . " notifications");
    }
}
