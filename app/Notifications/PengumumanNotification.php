<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\DatabaseMessage;
use Illuminate\Notifications\Notification;

class PengumumanNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $judul,
        private string $konten,
        private ?string $kategori = null,
        private ?string $url = null
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        return [
            'type' => 'pengumuman',
            'title' => '📢 Pengumuman Baru',
            'message' => $this->judul,
            'description' => $this->konten,
            'kategori' => $this->kategori,
            'url' => $this->url,
            'icon' => 'megaphone',
            'color' => 'blue',
            'created_at' => now()->toISOString(),
        ];
    }
}
