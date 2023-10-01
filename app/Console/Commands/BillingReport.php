<?php

namespace App\Console\Commands;

use App\Services\BillingAutomationService;
use Illuminate\Console\Command;

class BillingReport extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'billing:report {--month=} {--year=} {--export}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate laporan billing untuk periode tertentu';

    /**
     * Execute the console command.
     */
    public function handle(BillingAutomationService $billingService): int
    {
        $month = $this->option('month') ?? now()->month;
        $year = $this->option('year') ?? now()->year;
        $export = $this->option('export');

        $this->info("📊 Generating billing report for {$month}/{$year}...");

        try {
            $report = $billingService->getBillingReport($month, $year);

            $this->newLine();
            $this->info("✅ Billing Report - {$report['period']['month_name']}");
            $this->newLine();

            // Summary
            $this->displaySummary($report['summary']);

            $this->newLine();

            // Detail by Jenis Iuran
            if (!empty($report['by_jenis_iuran'])) {
                $this->info("📋 Detail by Jenis Iuran:");
                $this->table(
                    ['Jenis Iuran', 'Total Bills', 'Paid', 'Pending', 'Payment Rate', 'Total Amount', 'Paid Amount', 'Pending Amount'],
                    collect($report['by_jenis_iuran'])->map(function ($item) {
                        return [
                            $item['nama_iuran'],
                            $item['total_bills'],
                            $item['total_paid'],
                            $item['total_pending'],
                            $item['payment_rate'] . '%',
                            'Rp ' . number_format($item['total_amount'], 0, ',', '.'),
                            'Rp ' . number_format($item['paid_amount'], 0, ',', '.'),
                            'Rp ' . number_format($item['pending_amount'], 0, ',', '.')
                        ];
                    })
                );
            } else {
                $this->warn("⚠️ No billing data found for this period.");
            }

            if ($export) {
                $this->exportReport($report);
            }

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("❌ Error generating billing report: " . $e->getMessage());
            return Command::FAILURE;
        }
    }

    /**
     * Display summary information
     */
    private function displaySummary(array $summary): void
    {
        $this->info("📊 Summary:");
        $this->table(
            ['Metric', 'Value'],
            [
                ['Total Bills', $summary['total_bills']],
                ['Total Paid', $summary['total_paid']],
                ['Total Pending', $summary['total_pending']],
                ['Payment Rate', $summary['payment_rate'] . '%'],
                ['Total Amount', 'Rp ' . number_format($summary['total_amount'], 0, ',', '.')],
                ['Paid Amount', 'Rp ' . number_format($summary['paid_amount'], 0, ',', '.')],
                ['Pending Amount', 'Rp ' . number_format($summary['pending_amount'], 0, ',', '.')]
            ]
        );
    }

    /**
     * Export report to file
     */
    private function exportReport(array $report): void
    {
        $filename = "billing_report_{$report['period']['month']}_{$report['period']['year']}.json";
        $filepath = storage_path("app/reports/{$filename}");

        // Create directory if not exists
        $directory = dirname($filepath);
        if (!is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        file_put_contents($filepath, json_encode($report, JSON_PRETTY_PRINT));

        $this->newLine();
        $this->info("💾 Report exported to: {$filepath}");
    }
}
