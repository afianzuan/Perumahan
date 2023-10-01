<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class IuranReminderNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $jenisIuran,
        private int $jumlah,
        private string $bulan,
        private ?string $url = null
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        return [
            'type' => 'iuran_reminder',
            'title' => '💰 Reminder Pembayaran Iuran',
            'message' => $this->jenisIuran . ' - ' . $this->bulan,
            'description' => 'Jumlah: Rp ' . number_format($this->jumlah, 0, ',', '.'),
            'jenis_iuran' => $this->jenisIuran,
            'jumlah' => $this->jumlah,
            'bulan' => $this->bulan,
            'url' => $this->url,
            'icon' => 'credit-card',
            'color' => 'orange',
            'created_at' => now()->toISOString(),
        ];
    }
}
