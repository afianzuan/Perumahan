<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class BackupLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'type',
        'status',
        'filename',
        'file_path',
        'file_size',
        'included_files',
        'excluded_files',
        'error_message',
        'started_at',
        'completed_at',
        'duration',
        'checksum',
        'verified',
    ];

    protected $casts = [
        'included_files' => 'array',
        'excluded_files' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'verified' => 'boolean',
        'file_size' => 'integer',
        'duration' => 'integer',
    ];

    // Scopes
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }

    public function scopeRunning($query)
    {
        return $query->where('status', 'running');
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    // Accessors
    public function getFileSizeFormattedAttribute()
    {
        if (!$this->file_size) {
            return 'N/A';
        }

        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $bytes = $this->file_size;

        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }

        return round($bytes, 2) . ' ' . $units[$i];
    }

    public function getDurationFormattedAttribute()
    {
        if (!$this->duration) {
            return 'N/A';
        }

        if ($this->duration < 60) {
            return $this->duration . ' detik';
        } elseif ($this->duration < 3600) {
            return round($this->duration / 60, 1) . ' menit';
        } else {
            return round($this->duration / 3600, 1) . ' jam';
        }
    }

    public function getStatusColorAttribute()
    {
        return match ($this->status) {
            'completed' => 'green',
            'failed' => 'red',
            'running' => 'yellow',
            default => 'gray',
        };
    }

    public function getStatusLabelAttribute()
    {
        return match ($this->status) {
            'completed' => 'Selesai',
            'failed' => 'Gagal',
            'running' => 'Berjalan',
            default => 'Unknown',
        };
    }

    public function getTypeLabelAttribute()
    {
        return match ($this->type) {
            'database' => 'Database',
            'files' => 'Files',
            'full' => 'Full Backup',
            default => 'Unknown',
        };
    }

    // Methods
    public function markAsCompleted()
    {
        $this->update([
            'status' => 'completed',
            'completed_at' => now(),
            'duration' => $this->started_at ? now()->diffInSeconds($this->started_at) : null,
        ]);
    }

    public function markAsFailed($errorMessage = null)
    {
        $this->update([
            'status' => 'failed',
            'completed_at' => now(),
            'duration' => $this->started_at ? now()->diffInSeconds($this->started_at) : null,
            'error_message' => $errorMessage,
        ]);
    }

    public function isExpired()
    {
        $retentionConfig = config('backup.retention');
        $createdDate = $this->created_at;

        // Check daily retention
        if ($createdDate->diffInDays(now()) > $retentionConfig['keep_daily_backups_for_days']) {
            return true;
        }

        return false;
    }
}
