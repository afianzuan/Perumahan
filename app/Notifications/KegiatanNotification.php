<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class KegiatanNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $namaKegiatan,
        private string $deskripsi,
        private string $tanggal,
        private string $tempat,
        private ?string $url = null
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        return [
            'type' => 'kegiatan',
            'title' => '🎉 Kegiatan Baru',
            'message' => $this->namaKegiatan,
            'description' => "📅 {$this->tanggal}\n📍 {$this->tempat}\n\n{$this->deskripsi}",
            'nama_kegiatan' => $this->namaKegiatan,
            'tanggal' => $this->tanggal,
            'tempat' => $this->tempat,
            'url' => $this->url,
            'icon' => 'calendar',
            'color' => 'purple',
            'created_at' => now()->toISOString(),
        ];
    }
}
