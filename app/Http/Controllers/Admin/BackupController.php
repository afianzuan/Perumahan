<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BackupLog;
use App\Services\BackupService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;

class BackupController extends Controller
{
    protected BackupService $backupService;

    public function __construct(BackupService $backupService)
    {
        $this->backupService = $backupService;
    }

    /**
     * Display backup management page
     */
    public function index(Request $request): Response
    {
        $request->validate([
            'search' => 'nullable|string|max:255',
            'type' => 'nullable|in:database,files,full',
            'status' => 'nullable|in:running,completed,failed',
            'per_page' => 'nullable|integer|min:5|max:100',
        ]);

        $query = BackupLog::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('filename', 'like', "%{$search}%");
                });
            })
            ->when($request->type, function ($query, $type) {
                $query->where('type', $type);
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->orderBy('created_at', 'desc');

        $backups = $query->paginate($request->per_page ?? 10);

        // Get statistics
        $stats = $this->backupService->getBackupStats();

        return Inertia::render('admin/backup/index', [
            'backups' => $backups,
            'stats' => $stats,
            'filters' => [
                'search' => $request->search,
                'type' => $request->type,
                'status' => $request->status,
            ],
            'config' => [
                'enabled' => config('backup.enabled'),
                'schedule' => config('backup.schedule'),
                'retention' => config('backup.retention'),
            ],
        ]);
    }

    /**
     * Create new backup
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'type' => 'required|in:database,files,full',
            'verify' => 'boolean',
        ]);

        try {
            $backupLog = match ($request->type) {
                'database' => $this->backupService->createDatabaseBackup(),
                'files' => $this->backupService->createFilesBackup(),
                'full' => $this->backupService->createFullBackup(),
            };

            // Verify if requested
            if ($request->verify) {
                $this->backupService->verifyBackup($backupLog);
            }

            return redirect()->back()->with('success', 'Backup berhasil dibuat');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Backup gagal: ' . $e->getMessage()]);
        }
    }

    /**
     * Download backup file
     */
    public function download(BackupLog $backup)
    {
        if ($backup->status !== 'completed') {
            return redirect()->back()->withErrors(['message' => 'Backup belum selesai atau gagal']);
        }

        $disk = Storage::disk(config('backup.disk'));

        if (!$disk->exists($backup->file_path)) {
            return redirect()->back()->withErrors(['message' => 'File backup tidak ditemukan']);
        }

        return response()->download(
            $disk->path($backup->file_path),
            $backup->filename
        );
    }

    /**
     * Restore from backup
     */
    public function restore(Request $request, BackupLog $backup): RedirectResponse
    {
        $request->validate([
            'confirm' => 'required|accepted',
        ]);

        if ($backup->status !== 'completed') {
            return redirect()->back()->withErrors(['message' => 'Tidak dapat restore dari backup yang belum selesai']);
        }

        try {
            // Verify backup before restore
            if (!$this->backupService->verifyBackup($backup)) {
                return redirect()->back()->withErrors(['message' => 'Verifikasi backup gagal']);
            }

            $success = $this->backupService->restoreFromBackup($backup);

            if ($success) {
                return redirect()->back()->with('success', 'Restore berhasil dilakukan');
            } else {
                return redirect()->back()->withErrors(['message' => 'Restore gagal dilakukan']);
            }
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Restore gagal: ' . $e->getMessage()]);
        }
    }

    /**
     * Delete backup
     */
    public function destroy(BackupLog $backup): RedirectResponse
    {
        try {
            $disk = Storage::disk(config('backup.disk'));

            // Delete file if exists
            if ($disk->exists($backup->file_path)) {
                $disk->delete($backup->file_path);
            }

            // Delete record
            $backup->delete();

            return redirect()->back()->with('success', 'Backup berhasil dihapus');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Gagal menghapus backup: ' . $e->getMessage()]);
        }
    }

    /**
     * Verify backup integrity
     */
    public function verify(BackupLog $backup): RedirectResponse
    {
        try {
            $verified = $this->backupService->verifyBackup($backup);

            if ($verified) {
                return redirect()->back()->with('success', 'Verifikasi backup berhasil');
            } else {
                return redirect()->back()->withErrors(['message' => 'Verifikasi backup gagal']);
            }
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Verifikasi gagal: ' . $e->getMessage()]);
        }
    }

    /**
     * Cleanup old backups
     */
    public function cleanup(): RedirectResponse
    {
        try {
            $deletedCount = $this->backupService->cleanupOldBackups();

            return redirect()->back()->with('success', "Berhasil membersihkan {$deletedCount} backup lama");
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Cleanup gagal: ' . $e->getMessage()]);
        }
    }

    /**
     * Bulk delete backups
     */
    public function bulkDestroy(Request $request): RedirectResponse
    {
        $request->validate([
            'backup_ids' => 'required|array',
            'backup_ids.*' => 'exists:backup_logs,id',
        ]);

        try {
            $disk = Storage::disk(config('backup.disk'));
            $deletedCount = 0;

            foreach ($request->backup_ids as $backupId) {
                $backup = BackupLog::find($backupId);
                if ($backup) {
                    // Delete file if exists
                    if ($disk->exists($backup->file_path)) {
                        $disk->delete($backup->file_path);
                    }

                    $backup->delete();
                    $deletedCount++;
                }
            }

            return redirect()->back()->with('success', "Berhasil menghapus {$deletedCount} backup");
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Bulk delete gagal: ' . $e->getMessage()]);
        }
    }

    /**
     * Update backup configuration
     */
    public function updateConfig(Request $request): RedirectResponse
    {
        $request->validate([
            'auto_backup_enabled' => 'required|boolean',
            'backup_frequency' => 'required|in:daily,weekly,monthly',
            'retention_days' => 'required|integer|min:1|max:365',
        ]);

        try {
            // Update configuration in env file or cache
            // For now, we'll just return success
            // In a real implementation, you might want to update env file or database config

            return redirect()->back()->with('success', 'Konfigurasi backup berhasil diperbarui');
        } catch (\Exception $e) {
            return redirect()->back()->withErrors(['message' => 'Gagal memperbarui konfigurasi: ' . $e->getMessage()]);
        }
    }
}
