<?php

namespace App\Console\Commands;

use App\Services\BackupService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class BackupCleanupCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'backup:cleanup
                            {--dry-run : Show what would be deleted without actually deleting}
                            {--force : Force cleanup without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up old backups based on retention policy';

    protected BackupService $backupService;

    public function __construct(BackupService $backupService)
    {
        parent::__construct();
        $this->backupService = $backupService;
    }

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $dryRun = $this->option('dry-run');
        $force = $this->option('force');

        $this->info('Backup cleanup based on retention policy:');

        $retentionConfig = config('backup.retention');
        $this->table(
            ['Policy', 'Value'],
            [
                ['Keep daily backups for', $retentionConfig['keep_daily_backups_for_days'] . ' days'],
                ['Keep weekly backups for', $retentionConfig['keep_weekly_backups_for_weeks'] . ' weeks'],
                ['Keep monthly backups for', $retentionConfig['keep_monthly_backups_for_months'] . ' months'],
                ['Keep yearly backups for', $retentionConfig['keep_yearly_backups_for_years'] . ' years'],
            ]
        );

        try {
            if ($dryRun) {
                $this->info('🔍 Dry run mode - showing what would be deleted:');

                $expiredBackups = \App\Models\BackupLog::where('created_at', '<', now()->subDays($retentionConfig['keep_daily_backups_for_days']))
                    ->completed()
                    ->get();

                if ($expiredBackups->isEmpty()) {
                    $this->info('✅ No expired backups found');
                    return Command::SUCCESS;
                }

                $rows = $expiredBackups->map(function ($backup) {
                    return [
                        $backup->id,
                        $backup->name,
                        $backup->type_label,
                        $backup->file_size_formatted,
                        $backup->created_at->format('Y-m-d H:i:s'),
                        $backup->created_at->diffForHumans(),
                    ];
                })->toArray();

                $this->table(
                    ['ID', 'Name', 'Type', 'Size', 'Created', 'Age'],
                    $rows
                );

                $totalSize = $expiredBackups->sum('file_size');
                $this->info("Total size to be freed: " . $this->formatBytes($totalSize));

                return Command::SUCCESS;
            }

            // Confirm cleanup
            if (!$force) {
                if (!$this->confirm('Are you sure you want to delete expired backups? This action cannot be undone.')) {
                    $this->info('Cleanup cancelled');
                    return Command::SUCCESS;
                }
            }

            // Perform cleanup
            $this->info('🗑️  Starting cleanup...');
            $deletedCount = $this->backupService->cleanupOldBackups();

            if ($deletedCount > 0) {
                $this->info("✅ Successfully deleted {$deletedCount} expired backup(s)");

                Log::info('Backup cleanup completed', [
                    'deleted_count' => $deletedCount,
                    'executed_by' => 'console'
                ]);
            } else {
                $this->info('✅ No expired backups found to delete');
            }

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("Cleanup failed: " . $e->getMessage());
            Log::error('Backup cleanup failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return Command::FAILURE;
        }
    }

    private function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, 2) . ' ' . $units[$i];
    }
}
