<?php

namespace App\Console\Commands;

use App\Models\BackupLog;
use App\Services\BackupService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class RestoreCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'backup:restore
                            {backup? : Backup ID to restore}
                            {--list : List available backups}
                            {--latest : Restore from latest backup}
                            {--force : Force restore without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Restore application from backup';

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
        if ($this->option('list')) {
            return $this->listBackups();
        }

        $backupId = $this->argument('backup');
        $latest = $this->option('latest');
        $force = $this->option('force');

        if (!$backupId && !$latest) {
            $this->error('Please specify a backup ID or use --latest option');
            return Command::FAILURE;
        }

        try {
            if ($latest) {
                $backup = BackupLog::completed()->latest()->first();
                if (!$backup) {
                    $this->error('No completed backups found');
                    return Command::FAILURE;
                }
            } else {
                $backup = BackupLog::find($backupId);
                if (!$backup) {
                    $this->error("Backup with ID {$backupId} not found");
                    return Command::FAILURE;
                }
            }

            if ($backup->status !== 'completed') {
                $this->error("Cannot restore from backup with status: {$backup->status}");
                return Command::FAILURE;
            }

            // Show backup details
            $this->info("Backup details:");
            $this->table(
                ['Property', 'Value'],
                [
                    ['ID', $backup->id],
                    ['Name', $backup->name],
                    ['Type', $backup->type_label],
                    ['Filename', $backup->filename],
                    ['Size', $backup->file_size_formatted],
                    ['Created', $backup->created_at->format('Y-m-d H:i:s')],
                    ['Verified', $backup->verified ? '✅ Yes' : '❌ No'],
                ]
            );

            // Confirm restore
            if (!$force) {
                if (!$this->confirm('Are you sure you want to restore from this backup? This will overwrite current data.')) {
                    $this->info('Restore cancelled');
                    return Command::SUCCESS;
                }
            }

            // Verify backup before restore
            $this->info('Verifying backup integrity...');
            if (!$this->backupService->verifyBackup($backup)) {
                $this->error('❌ Backup verification failed. Restore aborted.');
                return Command::FAILURE;
            }
            $this->info('✅ Backup verification successful');

            // Perform restore
            $this->info('Starting restore process...');
            if ($this->backupService->restoreFromBackup($backup)) {
                $this->info('✅ Restore completed successfully!');

                Log::info('Backup restored successfully', [
                    'backup_id' => $backup->id,
                    'backup_name' => $backup->name,
                    'restored_by' => 'console'
                ]);

                return Command::SUCCESS;
            } else {
                $this->error('❌ Restore failed');
                return Command::FAILURE;
            }
        } catch (\Exception $e) {
            $this->error("Restore failed: " . $e->getMessage());
            Log::error('Restore command failed', [
                'backup_id' => $backup->id ?? null,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return Command::FAILURE;
        }
    }

    private function listBackups(): int
    {
        $backups = BackupLog::orderBy('created_at', 'desc')->get();

        if ($backups->isEmpty()) {
            $this->info('No backups found');
            return Command::SUCCESS;
        }

        $rows = $backups->map(function ($backup) {
            return [
                $backup->id,
                $backup->name,
                $backup->type_label,
                $backup->status_label,
                $backup->file_size_formatted,
                $backup->created_at->format('Y-m-d H:i:s'),
                $backup->verified ? '✅' : '❌',
            ];
        })->toArray();

        $this->table(
            ['ID', 'Name', 'Type', 'Status', 'Size', 'Created', 'Verified'],
            $rows
        );

        return Command::SUCCESS;
    }
}
