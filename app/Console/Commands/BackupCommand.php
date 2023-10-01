<?php

namespace App\Console\Commands;

use App\Services\BackupService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class BackupCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'backup:create
                            {--type=full : Type of backup (full, database, files)}
                            {--verify : Verify backup after creation}
                            {--cleanup : Clean up old backups after creation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create application backup';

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
        if (!config('backup.enabled')) {
            $this->error('Backup is disabled in configuration');
            return Command::FAILURE;
        }

        $type = $this->option('type');
        $verify = $this->option('verify');
        $cleanup = $this->option('cleanup');

        $this->info("Starting {$type} backup...");

        try {
            $backupLog = match ($type) {
                'database' => $this->backupService->createDatabaseBackup(),
                'files' => $this->backupService->createFilesBackup(),
                'full' => $this->backupService->createFullBackup(),
                default => throw new \InvalidArgumentException("Invalid backup type: {$type}")
            };

            $this->info("Backup completed successfully!");
            $this->table(
                ['Property', 'Value'],
                [
                    ['ID', $backupLog->id],
                    ['Name', $backupLog->name],
                    ['Type', $backupLog->type_label],
                    ['Filename', $backupLog->filename],
                    ['Size', $backupLog->file_size_formatted],
                    ['Duration', $backupLog->duration_formatted],
                    ['Status', $backupLog->status_label],
                ]
            );

            // Verify backup if requested
            if ($verify) {
                $this->info('Verifying backup...');
                if ($this->backupService->verifyBackup($backupLog)) {
                    $this->info('✅ Backup verification successful');
                } else {
                    $this->error('❌ Backup verification failed');
                    return Command::FAILURE;
                }
            }

            // Cleanup old backups if requested
            if ($cleanup) {
                $this->info('Cleaning up old backups...');
                $deletedCount = $this->backupService->cleanupOldBackups();
                $this->info("🗑️  Cleaned up {$deletedCount} old backup(s)");
            }

            return Command::SUCCESS;
        } catch (\Exception $e) {
            $this->error("Backup failed: " . $e->getMessage());
            Log::error('Backup command failed', [
                'type' => $type,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return Command::FAILURE;
        }
    }
}
