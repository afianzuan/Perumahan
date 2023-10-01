<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class TelegramNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $title,
        private string $message,
        private string $type = 'telegram',
        private ?string $telegramChatId = null,
        private ?string $telegramMessageId = null,
        private array $extraData = []
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $icons = [
            'telegram' => 'message-square',
            'pengumuman' => 'megaphone',
            'pengaduan' => 'alert-circle',
            'iuran' => 'dollar-sign',
            'kegiatan' => 'calendar',
            'maintenance' => 'settings',
            'emergency' => 'alert-triangle'
        ];

        $colors = [
            'telegram' => 'blue',
            'pengumuman' => 'green',
            'pengaduan' => 'orange',
            'iuran' => 'yellow',
            'kegiatan' => 'purple',
            'maintenance' => 'gray',
            'emergency' => 'red'
        ];

        return [
            'type' => 'telegram',
            'subtype' => $this->type,
            'title' => $this->title,
            'message' => $this->message,
            'icon' => $icons[$this->type] ?? 'message-square',
            'color' => $colors[$this->type] ?? 'blue',
            'telegram_chat_id' => $this->telegramChatId,
            'telegram_message_id' => $this->telegramMessageId,
            'created_at' => now()->toISOString(),
            'extra_data' => $this->extraData,
        ];
    }
}
