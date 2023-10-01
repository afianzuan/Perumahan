<?php

namespace App\Services;

use App\Models\BackupLog;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use ZipArchive;
use Carbon\Carbon;

class BackupService
{
    protected $disk;
    protected $backupDirectory;

    public function __construct()
    {
        $this->disk = Storage::disk(config('backup.disk'));
        $this->backupDirectory = config('backup.backup_directory');
    }

    /**
     * Create a full backup (database + files)
     */
    public function createFullBackup(): BackupLog
    {
        $backupLog = $this->createBackupLog('Full Backup', 'full');

        try {
            $this->ensureBackupDirectoryExists();

            $timestamp = now()->format('Y-m-d_H-i-s');
            $filename = "full_backup_{$timestamp}.zip";
            $filePath = $this->backupDirectory . '/' . $filename;

            $zip = new ZipArchive();
            $tempPath = storage_path('app/temp/' . $filename);

            // Ensure temp directory exists
            if (!File::exists(dirname($tempPath))) {
                File::makeDirectory(dirname($tempPath), 0755, true);
            }

            if ($zip->open($tempPath, ZipArchive::CREATE) !== TRUE) {
                throw new \Exception("Cannot create zip file: {$tempPath}");
            }

            // Add database backup
            $this->addDatabaseToZip($zip);

            // Add files backup
            $this->addFilesToZip($zip);

            $zip->close();

            // Move to final location
            $this->disk->put($filePath, File::get($tempPath));
            File::delete($tempPath);

            // Update backup log
            $backupLog->update([
                'filename' => $filename,
                'file_path' => $filePath,
                'file_size' => $this->disk->size($filePath),
                'checksum' => md5($this->disk->get($filePath)),
            ]);

            $backupLog->markAsCompleted();

            // Send notification
            $this->sendNotification('success', $backupLog);

            return $backupLog;
        } catch (\Exception $e) {
            Log::error('Backup failed: ' . $e->getMessage());
            $backupLog->markAsFailed($e->getMessage());
            $this->sendNotification('error', $backupLog, $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create database only backup
     */
    public function createDatabaseBackup(): BackupLog
    {
        $backupLog = $this->createBackupLog('Database Backup', 'database');

        try {
            $this->ensureBackupDirectoryExists();

            $timestamp = now()->format('Y-m-d_H-i-s');
            $filename = "database_backup_{$timestamp}.sql";
            $filePath = $this->backupDirectory . '/' . $filename;

            $databasePath = database_path('database.sqlite');

            if (!File::exists($databasePath)) {
                throw new \Exception("Database file not found: {$databasePath}");
            }

            // For SQLite, we just copy the file
            if (config('backup.database.compress')) {
                $compressedFilename = "database_backup_{$timestamp}.sql.gz";
                $compressedPath = $this->backupDirectory . '/' . $compressedFilename;

                $compressed = gzencode(File::get($databasePath));
                $this->disk->put($compressedPath, $compressed);

                $filename = $compressedFilename;
                $filePath = $compressedPath;
            } else {
                $this->disk->put($filePath, File::get($databasePath));
            }

            // Update backup log
            $backupLog->update([
                'filename' => $filename,
                'file_path' => $filePath,
                'file_size' => $this->disk->size($filePath),
                'checksum' => md5($this->disk->get($filePath)),
            ]);

            $backupLog->markAsCompleted();

            // Send notification
            $this->sendNotification('success', $backupLog);

            return $backupLog;
        } catch (\Exception $e) {
            Log::error('Database backup failed: ' . $e->getMessage());
            $backupLog->markAsFailed($e->getMessage());
            $this->sendNotification('error', $backupLog, $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create files only backup
     */
    public function createFilesBackup(): BackupLog
    {
        $backupLog = $this->createBackupLog('Files Backup', 'files');

        try {
            $this->ensureBackupDirectoryExists();

            $timestamp = now()->format('Y-m-d_H-i-s');
            $filename = "files_backup_{$timestamp}.zip";
            $filePath = $this->backupDirectory . '/' . $filename;

            $zip = new ZipArchive();
            $tempPath = storage_path('app/temp/' . $filename);

            // Ensure temp directory exists
            if (!File::exists(dirname($tempPath))) {
                File::makeDirectory(dirname($tempPath), 0755, true);
            }

            if ($zip->open($tempPath, ZipArchive::CREATE) !== TRUE) {
                throw new \Exception("Cannot create zip file: {$tempPath}");
            }

            $this->addFilesToZip($zip);
            $zip->close();

            // Move to final location
            $this->disk->put($filePath, File::get($tempPath));
            File::delete($tempPath);

            // Update backup log
            $backupLog->update([
                'filename' => $filename,
                'file_path' => $filePath,
                'file_size' => $this->disk->size($filePath),
                'checksum' => md5($this->disk->get($filePath)),
            ]);

            $backupLog->markAsCompleted();

            // Send notification
            $this->sendNotification('success', $backupLog);

            return $backupLog;
        } catch (\Exception $e) {
            Log::error('Files backup failed: ' . $e->getMessage());
            $backupLog->markAsFailed($e->getMessage());
            $this->sendNotification('error', $backupLog, $e->getMessage());
            throw $e;
        }
    }

    /**
     * Restore from backup
     */
    public function restoreFromBackup(BackupLog $backupLog): bool
    {
        try {
            if (!$this->disk->exists($backupLog->file_path)) {
                throw new \Exception("Backup file not found: {$backupLog->file_path}");
            }

            $backupContent = $this->disk->get($backupLog->file_path);

            // Verify checksum
            if ($backupLog->checksum && md5($backupContent) !== $backupLog->checksum) {
                throw new \Exception("Backup file integrity check failed");
            }

            switch ($backupLog->type) {
                case 'database':
                    return $this->restoreDatabase($backupContent, $backupLog->filename);

                case 'files':
                    return $this->restoreFiles($backupContent);

                case 'full':
                    return $this->restoreFullBackup($backupContent);

                default:
                    throw new \Exception("Unknown backup type: {$backupLog->type}");
            }
        } catch (\Exception $e) {
            Log::error('Restore failed: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Clean up old backups based on retention policy
     */
    public function cleanupOldBackups(): int
    {
        $deletedCount = 0;
        $retentionConfig = config('backup.retention');

        $expiredBackups = BackupLog::where('created_at', '<', now()->subDays($retentionConfig['keep_daily_backups_for_days']))
            ->completed()
            ->get();

        foreach ($expiredBackups as $backup) {
            try {
                if ($this->disk->exists($backup->file_path)) {
                    $this->disk->delete($backup->file_path);
                }
                $backup->delete();
                $deletedCount++;
            } catch (\Exception $e) {
                Log::error("Failed to delete backup {$backup->id}: " . $e->getMessage());
            }
        }

        return $deletedCount;
    }

    /**
     * Verify backup integrity
     */
    public function verifyBackup(BackupLog $backupLog): bool
    {
        try {
            if (!$this->disk->exists($backupLog->file_path)) {
                return false;
            }

            $backupContent = $this->disk->get($backupLog->file_path);

            // Check file size
            if ($this->disk->size($backupLog->file_path) !== $backupLog->file_size) {
                return false;
            }

            // Check checksum
            if ($backupLog->checksum && md5($backupContent) !== $backupLog->checksum) {
                return false;
            }

            $backupLog->update(['verified' => true]);
            return true;
        } catch (\Exception $e) {
            Log::error("Backup verification failed for {$backupLog->id}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Get backup statistics
     */
    public function getBackupStats(): array
    {
        return [
            'total_backups' => BackupLog::count(),
            'completed_backups' => BackupLog::completed()->count(),
            'failed_backups' => BackupLog::failed()->count(),
            'running_backups' => BackupLog::running()->count(),
            'total_size' => BackupLog::completed()->sum('file_size'),
            'latest_backup' => BackupLog::completed()->latest()->first(),
            'oldest_backup' => BackupLog::completed()->oldest()->first(),
        ];
    }

    /**
     * Private helper methods
     */
    private function createBackupLog(string $name, string $type): BackupLog
    {
        return BackupLog::create([
            'name' => $name,
            'type' => $type,
            'status' => 'running',
            'started_at' => now(),
        ]);
    }

    private function ensureBackupDirectoryExists(): void
    {
        if (!$this->disk->exists($this->backupDirectory)) {
            $this->disk->makeDirectory($this->backupDirectory);
        }
    }

    private function addDatabaseToZip(ZipArchive $zip): void
    {
        $databasePath = database_path('database.sqlite');

        if (File::exists($databasePath)) {
            $zip->addFile($databasePath, 'database/database.sqlite');
        }
    }

    private function addFilesToZip(ZipArchive $zip): void
    {
        $directories = config('backup.files.directories');
        $excludePatterns = config('backup.files.exclude', []);

        foreach ($directories as $directory) {
            $fullPath = base_path($directory);

            if (File::exists($fullPath)) {
                if (File::isFile($fullPath)) {
                    $zip->addFile($fullPath, $directory);
                } else {
                    $this->addDirectoryToZip($zip, $fullPath, $directory, $excludePatterns);
                }
            }
        }
    }

    private function addDirectoryToZip(ZipArchive $zip, string $sourcePath, string $zipPath, array $excludePatterns): void
    {
        $iterator = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator($sourcePath),
            \RecursiveIteratorIterator::SELF_FIRST
        );

        foreach ($iterator as $file) {
            if ($file->isFile()) {
                $filePath = $file->getRealPath();
                $relativePath = $zipPath . '/' . substr($filePath, strlen($sourcePath) + 1);

                // Check if file should be excluded
                $shouldExclude = false;
                foreach ($excludePatterns as $pattern) {
                    if (fnmatch($pattern, $relativePath)) {
                        $shouldExclude = true;
                        break;
                    }
                }

                if (!$shouldExclude) {
                    $zip->addFile($filePath, $relativePath);
                }
            }
        }
    }

    private function restoreDatabase(string $backupContent, string $filename): bool
    {
        $databasePath = database_path('database.sqlite');

        // Create backup of current database
        if (File::exists($databasePath)) {
            File::copy($databasePath, $databasePath . '.backup.' . now()->timestamp);
        }

        // Restore database
        if (str_ends_with($filename, '.gz')) {
            $content = gzdecode($backupContent);
        } else {
            $content = $backupContent;
        }

        File::put($databasePath, $content);

        return true;
    }

    private function restoreFiles(string $backupContent): bool
    {
        $tempPath = storage_path('app/temp/restore_' . now()->timestamp . '.zip');
        File::put($tempPath, $backupContent);

        $zip = new ZipArchive();
        if ($zip->open($tempPath) === TRUE) {
            $zip->extractTo(base_path());
            $zip->close();
            File::delete($tempPath);
            return true;
        }

        return false;
    }

    private function restoreFullBackup(string $backupContent): bool
    {
        $tempPath = storage_path('app/temp/restore_full_' . now()->timestamp . '.zip');
        File::put($tempPath, $backupContent);

        $zip = new ZipArchive();
        if ($zip->open($tempPath) === TRUE) {
            $zip->extractTo(base_path());
            $zip->close();
            File::delete($tempPath);
            return true;
        }

        return false;
    }

    private function sendNotification(string $type, BackupLog $backupLog, ?string $errorMessage = null): void
    {
        if (!config('backup.notifications.enabled')) {
            return;
        }

        $message = $type === 'success'
            ? "Backup berhasil: {$backupLog->name} ({$backupLog->file_size_formatted})"
            : "Backup gagal: {$backupLog->name}. Error: {$errorMessage}";

        // Log notification
        Log::info("Backup notification: {$message}");

        // TODO: Implement email and Telegram notifications
        // This can be extended based on your notification preferences
    }
}
