<?php

namespace App\Console\Commands;

use App\Services\BillingAutomationService;
use Illuminate\Console\Command;

class GenerateMonthlyBills extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billing:generate-monthly {--month=} {--year=} {--force}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate tagihan bulanan otomatis untuk semua jenis iuran bulanan';

    /**
     * Execute the console command.
     */
    public function handle(BillingAutomationService $billingService): int
    {
        $month = $this->option('month') ?? now()->month;
        $year = $this->option('year') ?? now()->year;
        $force = $this->option('force');

        $this->info("🔄 Generating monthly bills for {$month}/{$year}...");

        if (!$force) {
            $confirm = $this->confirm("Generate tagihan bulanan untuk periode {$month}/{$year}?");
            if (!$confirm) {
                $this->info('⚠️ Operasi dibatalkan.');
                return Command::SUCCESS;
            }
        }

        try {
            $results = $billingService->generateMonthlyBills($month, $year);

            $this->newLine();
            $this->info("✅ Monthly bills generation completed!");
            $this->newLine();

            // Display results
            $this->table(
                ['Jenis Iuran', 'Status', 'Generated', 'Skipped', 'Message'],
                collect($results['generated_bills'])
                    ->merge($results['skipped_bills'])
                    ->map(function ($bill) {
                        return [
                            $bill['jenis_iuran_nama'],
                            $bill['success'] ? '✅ Success' : '⚠️ Skipped',
                            $bill['generated_count'] ?? 0,
                            $bill['skipped_count'] ?? 0,
                            $bill['message']
                        ];
                    })
            );

            if (!empty($results['errors'])) {
                $this->newLine();
                $this->error('❌ Errors encountered:');
                foreach ($results['errors'] as $error) {
                    $this->line("   • {$error}");
                }
            }

            $totalGenerated = collect($results['generated_bills'])->sum('generated_count');
            $totalSkipped = collect($results['skipped_bills'])->sum('skipped_count');

            $this->newLine();
            $this->info("📊 Summary:");
            $this->line("   • Total generated: {$totalGenerated} bills");
            $this->line("   • Total skipped: {$totalSkipped} bills");

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("❌ Error generating monthly bills: " . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
