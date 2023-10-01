<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PengaduanNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $kodePengaduan,
        private string $judul,
        private string $status,
        private ?string $catatan = null,
        private ?string $url = null,
        private string $type = 'update' // 'new' or 'update'
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $statusEmojis = [
            'diajukan' => '📝',
            'diproses' => '⏳',
            'dalam_tindak_lanjut' => '🔄',
            'selesai' => '✅',
            'ditolak' => '❌'
        ];

        $statusColors = [
            'diajukan' => 'blue',
            'diproses' => 'yellow',
            'dalam_tindak_lanjut' => 'orange',
            'selesai' => 'green',
            'ditolak' => 'red'
        ];

        $title = $this->type === 'new' ? '🆘 Pengaduan Baru' : '🔔 Update Pengaduan';
        $emoji = $statusEmojis[$this->status] ?? '📋';

        return [
            'type' => 'pengaduan',
            'title' => $title,
            'message' => $this->kodePengaduan . ' - ' . $this->judul,
            'description' => $emoji . ' Status: ' . ucfirst($this->status) . ($this->catatan ? "\n💬 " . $this->catatan : ''),
            'status' => $this->status,
            'kode_pengaduan' => $this->kodePengaduan,
            'url' => $this->url,
            'icon' => 'file-text',
            'color' => $statusColors[$this->status] ?? 'gray',
            'created_at' => now()->toISOString(),
        ];
    }
}
