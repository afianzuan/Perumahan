<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SystemNotification extends Notification
{
    use Queueable;

    public function __construct(
        private string $title,
        private string $message,
        private string $type = 'info', // info, warning, error, success
        private ?string $description = null,
        private ?string $url = null,
        private ?string $icon = null
    ) {}

    public function via($notifiable): array
    {
        return ['database'];
    }

    public function toDatabase($notifiable): array
    {
        $colors = [
            'info' => 'blue',
            'warning' => 'yellow',
            'error' => 'red',
            'success' => 'green',
            'maintenance' => 'orange',
            'emergency' => 'red'
        ];

        $icons = [
            'info' => 'info',
            'warning' => 'alert-triangle',
            'error' => 'x-circle',
            'success' => 'check-circle',
            'maintenance' => 'settings',
            'emergency' => 'alert-circle'
        ];

        return [
            'type' => 'system',
            'title' => $this->title,
            'message' => $this->message,
            'description' => $this->description,
            'notification_type' => $this->type,
            'url' => $this->url,
            'icon' => $this->icon ?? $icons[$this->type] ?? 'bell',
            'color' => $colors[$this->type] ?? 'gray',
            'created_at' => now()->toISOString(),
        ];
    }
}
